//! mDNS advertisements carry hints only.
use super::{Fault, Result, endpoint};
use mdns_sd::{ServiceDaemon, ServiceEvent, ServiceInfo};
use std::collections::BTreeMap;

const KIND: &str = "_dualconnect._tcp.local.";
pub(crate) struct Beacon(ServiceDaemon, Option<String>);
impl Drop for Beacon {
    fn drop(&mut self) {
        if let Some(name) = &self.1 {
            let _ = self.0.unregister(name);
        } else {
            let _ = self.0.stop_browse(KIND);
        }
        let _ = self.0.shutdown();
    }
}
pub(crate) fn advertise(id: &str, name: &str, port: u16) -> Result<Beacon> {
    let host = format!("dc-{}", &id[..16]);
    let info = ServiceInfo::new(
        KIND,
        &host,
        &format!("{host}.local."),
        "",
        port,
        &[("name", name), ("role", "COM1"), ("v", "1")][..],
    )
    .map_err(|_| Fault::Discovery)?
    .enable_addr_auto();
    let beacon = Beacon(
        ServiceDaemon::new().map_err(|_| Fault::Discovery)?,
        Some(info.get_fullname().to_owned()),
    );
    beacon.0.register(info).map_err(|_| Fault::Discovery)?;
    Ok(beacon)
}
/// A candidate is never used as proof of identity.
#[derive(Clone, serde::Serialize)]
pub struct Candidate {
    pub(crate) instance: String,
    /// Unverified display label.
    pub name: String,
    /// Validated endpoint.
    pub address: std::net::SocketAddr,
}
/// Discover current primary endpoints until the caller cancels.
/// # Errors
/// Returns a discovery failure when mDNS is unavailable.
pub async fn browse(mut update: impl FnMut(Vec<Candidate>)) -> std::result::Result<(), Fault> {
    let daemon = Beacon(ServiceDaemon::new().map_err(|_| Fault::Discovery)?, None);
    let rx = daemon.0.browse(KIND).map_err(|_| Fault::Discovery)?;
    let mut found = BTreeMap::new();
    while let Ok(event) = rx.recv_async().await {
        match event {
            ServiceEvent::ServiceResolved(s) => {
                let key = s.get_fullname().to_owned();
                found.remove(&key);
                if found.len() < 64
                    && s.get_property_val_str("role") == Some("COM1")
                    && s.get_property_val_str("v") == Some("1")
                {
                    let name = s.get_property_val_str("name").unwrap_or("").to_string();
                    if super::valid_name(&name) {
                        let mut items: Vec<_> = s
                            .get_addresses()
                            .iter()
                            .filter_map(|a| endpoint(a.to_ip_addr(), s.get_port()).ok())
                            .filter(|a| !a.ip().is_loopback())
                            .map(|address| Candidate {
                                instance: key.clone(),
                                name: name.clone(),
                                address,
                            })
                            .take(8)
                            .collect();
                        items.sort_by_key(|c| c.address);
                        found.insert(key, items);
                    }
                }
            }
            ServiceEvent::ServiceRemoved(_, key) => {
                found.remove(&key);
            }
            _ => continue,
        }
        update(found.values().flatten().cloned().collect());
    }
    Err(Fault::Discovery)
}
