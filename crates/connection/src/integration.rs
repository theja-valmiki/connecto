//! Loopback transport tests, no physical LAN claims.
use super::*;
use dualconnect_security::identity::{Identity, fingerprint};
async fn handshake(wrong: bool) -> Result<()> {
    let a = Identity::generate().ok_or(Fault::Identity)?;
    let b = Identity::generate().ok_or(Fault::Identity)?;
    let listener = TcpListener::bind("127.0.0.1:0").await?;
    let address = listener.local_addr()?;
    let primary = async {
        let (stream, _) = listener.accept().await?;
        let mut c = transport::negotiate(stream, &a, true).await?;
        assert_eq!(c.peer, fingerprint(b.cert()));
        pairing::prove(&mut c, &fingerprint(a.cert()), true, "123456").await?;
        send(&mut c.wire, &protocol::Decision::Accepted(u128::MAX)).await?;
        read::<_, String>(&mut c.wire).await
    };
    let companion = async {
        let mut c = transport::negotiate(dial(address).await?, &b, false).await?;
        pairing::prove(
            &mut c,
            &fingerprint(b.cert()),
            false,
            if wrong { "654321" } else { "123456" },
        )
        .await?;
        assert!(matches!(
            read(&mut c.wire).await?,
            protocol::Decision::Accepted(u128::MAX)
        ));
        send(&mut c.wire, &"verified").await
    };
    let (a, b) = tokio::join!(primary, companion);
    if wrong {
        assert!(a.is_err());
        assert_eq!(b, Err(Fault::Authentication));
    } else {
        b?;
        assert_eq!(a?, "verified");
    }
    Ok(())
}
#[tokio::test]
async fn real_tls_and_opaque() -> Result<()> {
    Box::pin(timed(15, handshake(false))).await
}
#[tokio::test]
async fn wrong_code_denied() -> Result<()> {
    Box::pin(timed(15, handshake(true))).await
}

#[cfg(windows)]
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn approval_permissions_and_pin_reuse() -> Result<()> {
    timed(45, exercise()).await
}
#[cfg(windows)]
#[allow(
    clippy::too_many_lines,
    reason = "Keep the ordered two-device scenario together for review"
)]
async fn exercise() -> Result<()> {
    use tokio::sync::mpsc;
    let one = "dc-loop-primary";
    let two = "dc-loop-companion";
    trust::forget(one)?;
    trust::forget(two)?;
    for remembered in [false, true] {
        let port = TcpListener::bind("127.0.0.1:0").await?.local_addr()?.port();
        let (tx1, rx1) = mpsc::channel(8);
        let (tx2, rx2) = mpsc::channel(8);
        let (a, mut events) = mpsc::unbounded_channel();
        let (b, mut remote) = mpsc::unbounded_channel();
        let host = tokio::spawn(run(
            Config {
                primary: false,
                name: "Host".into(),
                profile: one.into(),
                target: None,
                port,
                code: String::new().into(),
                retry: 15,
                selected: None,
                remote: false,
            },
            rx1,
            move |e| {
                let _ = a.send(e);
            },
        ));
        let Some(Event::Waiting { code, .. }) = events.recv().await else {
            return Err(Fault::Storage);
        };
        let mut join = tokio::spawn(run(
            Config {
                primary: true,
                name: "Peer".into(),
                profile: two.into(),
                target: Some(SocketAddr::from(([127, 0, 0, 1], port))),
                port,
                code: if remembered { String::new() } else { code }.into(),
                retry: 0,
                selected: None,
                remote: false,
            },
            rx2,
            move |e| {
                let _ = b.send(e);
            },
        ));
        if !remembered {
            let Some(Event::Approval { request, .. }) = events.recv().await else {
                return Err(Fault::Authentication);
            };
            tx1.send(Action::Approve { request })
                .await
                .map_err(|_| Fault::Disconnected)?;
        }
        assert!(
            matches!(events.recv().await,Some(Event::Connected{trusted,..}) if trusted==remembered)
        );
        assert!(matches!(remote.recv().await, Some(Event::Pending)));
        assert!(
            matches!(remote.recv().await,Some(Event::Connected{trusted,..}) if trusted==remembered)
        );
        if !remembered {
            for tx in [&tx1, &tx2] {
                tx.send(Action::Remember)
                    .await
                    .map_err(|_| Fault::Storage)?;
            }
            assert!(matches!(events.recv().await, Some(Event::Remembered)));
            assert!(matches!(remote.recv().await, Some(Event::Remembered)));
        }
        let permission = Permission::Window;
        tx2.send(Action::Request { permission })
            .await
            .map_err(|_| Fault::Disconnected)?;
        assert!(matches!(events.recv().await, Some(Event::Requested { .. })));
        for allow in [true, false] {
            tx1.send(Action::Grant { permission, allow })
                .await
                .map_err(|_| Fault::Disconnected)?;
            assert!(matches!(remote.recv().await,Some(Event::Permission{allow:v,..}) if v==allow));
        }
        if remembered {
            // Drop the entire peer without sending a disconnect frame.
            join.abort();
            let _ = join.await;
            for _ in 0..2 {
                assert!(matches!(
                    events.recv().await,
                    Some(Event::Permission { .. })
                ));
            }
            assert!(matches!(events.recv().await, Some(Event::Reconnecting)));
            let (_keep, rx) = mpsc::channel(8);
            join = tokio::spawn(run(
                Config {
                    primary: true,
                    name: "Peer".into(),
                    profile: two.into(),
                    target: Some(SocketAddr::from(([127, 0, 0, 1], port))),
                    port,
                    code: String::new().into(),
                    retry: 0,
                    selected: None,
                    remote: false,
                },
                rx,
                |_| {},
            ));
            assert!(matches!(
                events.recv().await,
                Some(Event::Connected { trusted: true, .. })
            ));
            tx1.send(Action::Disconnect)
                .await
                .map_err(|_| Fault::Disconnected)?;
            host.await.map_err(|_| Fault::Disconnected)??;
            join.await.map_err(|_| Fault::Disconnected)??;
            continue;
        }
        tx1.send(Action::Disconnect)
            .await
            .map_err(|_| Fault::Disconnected)?;
        host.await.map_err(|_| Fault::Disconnected)??;
        join.await.map_err(|_| Fault::Disconnected)??;
    }
    trust::forget(one)?;
    trust::forget(two)?;
    assert!(trust::devices(two)?.1.is_none());
    Ok(())
}
