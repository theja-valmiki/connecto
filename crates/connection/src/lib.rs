//! Native `DualConnect` LAN control transport.
use serde::{Deserialize, Serialize};
use std::{
    net::{IpAddr, SocketAddr},
    time::Duration,
};
use tokio::{
    io::{AsyncRead, AsyncReadExt, AsyncWrite, AsyncWriteExt},
    net::{TcpListener, TcpStream},
    time::timeout,
};

/// Sanitized failures suitable for IPC.
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[allow(missing_docs, reason = "Self-describing IPC error codes")]
pub enum Fault {
    Address,
    Port,
    Unreachable,
    Timeout,
    Protocol,
    Version,
    Identity,
    Authentication,
    Expired,
    Rejected,
    Disconnected,
    Busy,
    Discovery,
    Storage,
    Denied,
    Attempts,
}
type Result<T> = std::result::Result<T, Fault>;
impl From<std::io::Error> for Fault {
    fn from(_: std::io::Error) -> Self {
        Self::Disconnected
    }
}
async fn timed<T>(secs: u64, f: impl Future<Output = Result<T>>) -> Result<T> {
    timeout(Duration::from_secs(secs), f)
        .await
        .map_err(|_| Fault::Timeout)?
}
const MAX: usize = 16384;
async fn send<W: AsyncWrite + Unpin, T: Serialize>(w: &mut W, v: &T) -> Result<()> {
    let b = serde_json::to_vec(v).map_err(|_| Fault::Protocol)?;
    if b.len() > MAX {
        return Err(Fault::Protocol);
    }
    w.write_u32(u32::try_from(b.len()).map_err(|_| Fault::Protocol)?)
        .await?;
    w.write_all(&b).await?;
    w.flush().await?;
    Ok(())
}
async fn read<R: AsyncRead + Unpin, T: serde::de::DeserializeOwned>(r: &mut R) -> Result<T> {
    let len = r.read_u32().await? as usize;
    if !(1..=MAX).contains(&len) {
        return Err(Fault::Protocol);
    }
    let mut b = vec![0; len];
    r.read_exact(&mut b).await?;
    serde_json::from_slice(&b).map_err(|_| Fault::Protocol)
}
fn local(ip: IpAddr) -> bool {
    let ip = ip.to_canonical();
    if ip.is_loopback() {
        return true;
    }
    if !match ip {
        IpAddr::V4(v) => v.is_private() || v.is_link_local(),
        IpAddr::V6(v) => v.is_unique_local(),
    } {
        return false;
    }
    if_addrs::get_if_addrs().is_ok_and(|list| {
        list.iter().any(|a| match (ip, &a.addr) {
            (IpAddr::V4(v), if_addrs::IfAddr::V4(i)) => {
                i.broadcast != Some(v)
                    && u32::from(i.netmask) != 0
                    && (u32::from(v) & u32::from(i.netmask))
                        == (u32::from(i.ip) & u32::from(i.netmask))
            }
            (IpAddr::V6(v), if_addrs::IfAddr::V6(i)) => {
                u128::from(i.netmask) != 0
                    && (u128::from(v) & u128::from(i.netmask))
                        == (u128::from(i.ip) & u128::from(i.netmask))
            }
            _ => false,
        })
    })
}
fn endpoint(ip: IpAddr, port: u16) -> Result<SocketAddr> {
    if port < 1024 {
        return Err(Fault::Port);
    }
    if !local(ip) {
        return Err(Fault::Address);
    }
    Ok(SocketAddr::new(ip.to_canonical(), port))
}
async fn dial(addr: SocketAddr) -> Result<TcpStream> {
    timed(6, async {
        TcpStream::connect(endpoint(addr.ip(), addr.port())?)
            .await
            .map_err(|_| Fault::Unreachable)
    })
    .await
}
async fn listen(port: u16) -> Result<TcpListener> {
    if port < 1024 {
        return Err(Fault::Port);
    }
    TcpListener::bind((if cfg!(test) { "127.0.0.1" } else { "0.0.0.0" }, port))
        .await
        .map_err(|_| Fault::Port)
}
#[cfg(test)]
mod tests {
    use super::*;
    #[tokio::test]
    async fn reject_oversized_frame() {
        let bytes = u32::MAX.to_be_bytes();
        assert_eq!(
            read::<_, String>(&mut bytes.as_slice()).await,
            Err(Fault::Protocol)
        );
    }
    #[test]
    fn reject_internet_and_reserved_ports() {
        assert!(!local(IpAddr::from([8, 8, 8, 8])));
        assert_eq!(endpoint(IpAddr::from([127, 0, 0, 1]), 80), Err(Fault::Port));
    }
}
pub mod discovery;
fn valid_name(s: &str) -> bool {
    !s.trim().is_empty()
        && s.chars().count() <= 64
        && s.len() <= 240
        && !s.chars().any(char::is_control)
}

/// Validate a manual endpoint without DNS or network probes.
/// # Errors
/// Reject public, off-subnet, or reserved destinations.
pub fn manual(address: &str) -> std::result::Result<SocketAddr, Fault> {
    let a: SocketAddr = address.parse().map_err(|_| Fault::Address)?;
    endpoint(a.ip(), a.port())
}
/// Validate a user-entered numeric route. Off-LAN connections additionally
/// require an exact previously paired device on both ends.
/// # Errors
/// Reject unsuitable addresses and system ports.
pub fn routed(address: &str) -> std::result::Result<SocketAddr, Fault> {
    let addr: SocketAddr = address.parse().map_err(|_| Fault::Address)?;
    let ip = addr.ip().to_canonical();
    if addr.port() < 1024
        || ip.is_unspecified()
        || ip.is_multicast()
        || matches!(ip,IpAddr::V4(v) if v.is_broadcast() || v.octets()[0]==0)
    {
        return Err(Fault::Address);
    }
    Ok(SocketAddr::new(ip, addr.port()))
}
/// Candidate local addresses. This does not imply public reachability.
#[must_use]
pub fn interfaces() -> Vec<IpAddr> {
    if_addrs::get_if_addrs()
        .unwrap_or_default()
        .iter()
        .filter(|a| !a.is_loopback())
        .map(if_addrs::Interface::ip)
        .collect()
}
struct Listeners(TcpListener, Option<TcpListener>);
impl Listeners {
    async fn open(port: u16) -> Result<Self> {
        let v4 = listen(port).await?;
        let v6 = TcpListener::bind((if cfg!(test) { "::1" } else { "::" }, port))
            .await
            .ok();
        Ok(Self(v4, v6))
    }
    async fn accept(&self, remote: bool) -> Result<(TcpStream, SocketAddr)> {
        loop {
            let pair = if let Some(v6) = &self.1 {
                tokio::select! {a=self.0.accept()=>a?,b=v6.accept()=>b?}
            } else {
                self.0.accept().await?
            };
            if remote || local(pair.1.ip()) {
                return Ok(pair);
            }
        }
    }
}
#[test]
fn manual_requires_local_numeric_destination() {
    assert!(manual("[::1]:47921").is_ok());
    assert!(manual("localhost:47921").is_err());
    assert!(manual("127.0.0.1:65536").is_err());
}
mod pairing;
mod transport;
pub mod trust;

mod control;
pub mod management;
mod protocol;
mod session;
mod signaling;
pub use protocol::{Action, Event, Permission};
pub use session::{Config, run, run_detailed};
#[cfg(test)]
mod integration;

mod video;

mod audio;

/// Authenticated session audio signals for the local recording gate.
pub use dualconnect_audio::protocol::Signal as AudioSignal;
/// Authenticated session video signals for the local recording gate.
pub use video::Signal as VideoSignal;

#[test]
fn routed_requires_numeric_unicast_and_non_system_port() {
    assert!(routed("192.0.2.1:47921").is_ok());
    assert!(routed("[2001:db8::1]:47921").is_ok());
    for bad in [
        "localhost:47921",
        "224.0.0.1:47921",
        "[::]:47921",
        "192.0.2.1:80",
    ] {
        assert_eq!(routed(bad), Err(Fault::Address));
    }
}
