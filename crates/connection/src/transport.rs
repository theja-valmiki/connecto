//! The TLS handshake proves certificate possession. Until OPAQUE or
//! a stored pin succeeds the stream remains quarantined.
use super::{Fault, Result, TcpStream, read, send};
use dualconnect_security::identity::{Identity, fingerprint};
use std::sync::Arc;
use tokio_rustls::{
    TlsAcceptor, TlsConnector, TlsStream,
    rustls::{
        self, ClientConfig, RootCertStore, ServerConfig,
        pki_types::{CertificateDer, PrivatePkcs8KeyDer},
        server::WebPkiClientVerifier,
    },
};

pub(super) type Wire = TlsStream<TcpStream>;
pub(super) struct Channel {
    pub wire: Wire,
    pub peer: String,
    pub binding: [u8; 32],
}
pub(super) async fn negotiate(mut tcp: TcpStream, id: &Identity, primary: bool) -> Result<Channel> {
    tcp.set_nodelay(true)?;
    send(&mut tcp, &(1u8, id.cert())).await?;
    let (version, cert): (u8, Vec<u8>) = read(&mut tcp).await?;
    if version != 1 {
        return Err(Fault::Version);
    }
    if cert.len() > 4096 || cert == id.cert() {
        return Err(Fault::Identity);
    }
    let peer = fingerprint(&cert);
    let remote = CertificateDer::from(cert);
    let mut roots = RootCertStore::empty();
    roots.add(remote.clone()).map_err(|_| Fault::Identity)?;
    let own = vec![CertificateDer::from(id.cert().to_vec())];
    let key = PrivatePkcs8KeyDer::from(id.pkcs8().to_vec()).into();
    let versions = &[&rustls::version::TLS13];
    #[allow(
        deprecated,
        reason = "Use the configured ring TLS 1.3 provider on MSVC"
    )]
    let provider = Arc::new(rustls::crypto::ring::default_provider());
    let wire: Wire = if primary {
        let verify = WebPkiClientVerifier::builder_with_provider(Arc::new(roots), provider.clone())
            .build()
            .map_err(|_| Fault::Identity)?;
        let mut cfg = ServerConfig::builder_with_provider(provider)
            .with_protocol_versions(versions)
            .map_err(|_| Fault::Protocol)?
            .with_client_cert_verifier(verify)
            .with_single_cert(own, key)
            .map_err(|_| Fault::Identity)?;
        cfg.send_tls13_tickets = 0;
        TlsAcceptor::from(Arc::new(cfg))
            .accept(tcp)
            .await
            .map_err(|_| Fault::Identity)?
            .into()
    } else {
        let cfg = ClientConfig::builder_with_provider(provider)
            .with_protocol_versions(versions)
            .map_err(|_| Fault::Protocol)?
            .with_root_certificates(roots)
            .with_client_auth_cert(own, key)
            .map_err(|_| Fault::Identity)?;
        TlsConnector::from(Arc::new(cfg))
            .connect(
                "dualconnect.local"
                    .try_into()
                    .map_err(|_| Fault::Protocol)?,
                tcp,
            )
            .await
            .map_err(|_| Fault::Identity)?
            .into()
    };
    let tls = wire.get_ref().1;
    if tls.peer_certificates().and_then(|v| v.first()) != Some(&remote) {
        return Err(Fault::Identity);
    }
    let binding = match &wire {
        TlsStream::Client(c) => {
            c.get_ref()
                .1
                .export_keying_material([0; 32], b"EXPORTER-Channel-Binding", None)
        }
        TlsStream::Server(c) => {
            c.get_ref()
                .1
                .export_keying_material([0; 32], b"EXPORTER-Channel-Binding", None)
        }
    }
    .map_err(|_| Fault::Authentication)?;
    Ok(Channel {
        wire,
        peer,
        binding,
    })
}
