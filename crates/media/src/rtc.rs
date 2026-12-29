//! Single-interface ICE-lite sender. The remote IP is fixed by the TLS socket.
use super::stream::Failure;
use std::{
    io::ErrorKind,
    net::{IpAddr, UdpSocket},
    time::{Duration, Instant},
};
use str0m::{
    Candidate, Event, IceConnectionState, Input, Output, Rtc, RtcConfig,
    bwe::{Bitrate, BweKind},
    change::SdpOffer,
    media::{MediaTime, Mid},
    net::{Protocol, Receive},
};
type Result<T> = std::result::Result<T, Failure>;
pub(super) struct Sender {
    rtc: Rtc,
    socket: UdpSocket,
    peer: IpAddr,
    relay: Option<IpAddr>,
    mid: Option<Mid>,
    pub estimate: Option<u64>,
    pub keyframe: bool,
    deadline: Instant,
}
impl Sender {
    pub fn open(local: IpAddr, peer: IpAddr, sdp: &str, rate: u32) -> Result<(Self, String)> {
        Self::negotiate(local, peer, sdp, rate, false)
    }
    pub fn negotiate(
        local: IpAddr,
        peer: IpAddr,
        sdp: &str,
        rate: u32,
        audio: bool,
    ) -> Result<(Self, String)> {
        let error = Failure::Negotiation;
        let socket = UdpSocket::bind((local, 0)).map_err(|_| error)?;

        let addr = socket.local_addr().map_err(|_| error)?;
        let mapped = crate::STUN
            .read()
            .ok()
            .and_then(|s| *s)
            .filter(|s| s.is_ipv4() == addr.is_ipv4())
            .and_then(|s| {
                stunclient::StunClient::new(s)
                    .set_timeout(Duration::from_millis(1500))
                    .query_external_address(&socket)
                    .ok()
            })
            .filter(|s| *s != addr && s.ip() != addr.ip());
        socket.set_nonblocking(true).map_err(|_| error)?;
        let mut config = RtcConfig::new()
            .set_crypto_provider(std::sync::Arc::new(str0m::crypto::from_feature_flags()))
            .set_fingerprint_verification(true)
            .set_ice_lite(true)
            .clear_codecs()
            .enable_bwe(Some(Bitrate::bps(rate.into())));
        if audio {
            config = config.enable_opus(true, false);
        } else {
            config
                .codec_config()
                .add_h264(123.into(), Some(119.into()), true, 0x004d_001f);
        }
        let mut rtc = config.build(Instant::now());
        rtc.add_local_candidate(Candidate::host(addr, "udp").map_err(|_| error)?)
            .ok_or(error)?;
        if let Some(public) = mapped {
            rtc.add_local_candidate(
                Candidate::server_reflexive(public, addr, "udp").map_err(|_| error)?,
            )
            .ok_or(error)?;
        }
        let offer = SdpOffer::from_sdp_string(sdp).map_err(|_| error)?;
        let answer = rtc
            .sdp_api()
            .accept_offer(offer)
            .map_err(|_| error)?
            .to_sdp_string();
        let answer = if mapped.is_some() {
            answer
                .lines()
                .filter(|l| !l.starts_with("a=candidate:") || l.contains(" typ srflx"))
                .collect::<Vec<_>>()
                .join("\r\n")
                + "\r\n"
        } else {
            answer
        };
        if !answer.contains("a=sendonly")
            || !answer.to_ascii_lowercase().contains(if audio {
                "opus/48000/2"
            } else {
                "h264/90000"
            })
            || !answer.contains("a=candidate:")
        {
            return Err(error);
        }
        Ok((
            Self {
                rtc,
                socket,
                peer,
                relay: crate::relay(),
                mid: None,
                estimate: None,
                keyframe: false,
                deadline: Instant::now() + Duration::from_secs(15),
            },
            answer,
        ))
    }
    pub fn poll(&mut self) -> Result<bool> {
        let err = Failure::Interrupted;
        for _ in 0..64 {
            match self.rtc.poll_output().map_err(|_| err)? {
                Output::Transmit(t) => {
                    if t.destination.ip().to_canonical() != self.peer
                        && Some(t.destination.ip().to_canonical()) != self.relay
                    {
                        return Err(err);
                    }
                    if let Err(e) = self.socket.send_to(&t.contents, t.destination)
                        && e.kind() != ErrorKind::WouldBlock
                    {
                        return Err(err);
                    }
                }
                Output::Event(e) => match e {
                    Event::MediaAdded(m) => self.mid = Some(m.mid),
                    Event::KeyframeRequest(_) => self.keyframe = true,
                    Event::EgressBitrateEstimate(
                        BweKind::Twcc { estimate, .. } | BweKind::Remb { estimate, .. },
                    ) => self.estimate = Some(estimate.as_u64()),
                    Event::IceConnectionStateChange(IceConnectionState::Disconnected) => {
                        return Err(err);
                    }
                    _ => {}
                },
                Output::Timeout(at) => {
                    let now = Instant::now();
                    let mut buf = [0; 2048];
                    let input = match self.socket.recv_from(&mut buf) {
                        Ok((n, source)) => {
                            if source.ip().to_canonical() != self.peer
                                && Some(source.ip().to_canonical()) != self.relay
                            {
                                continue;
                            }
                            let Ok(contents) = buf[..n].try_into() else {
                                continue;
                            };
                            Input::Receive(
                                now,
                                Receive {
                                    proto: Protocol::Udp,
                                    source,
                                    destination: self.socket.local_addr().map_err(|_| err)?,
                                    contents,
                                },
                            )
                        }
                        Err(e) if e.kind() == ErrorKind::WouldBlock => {
                            if at > now {
                                break;
                            }
                            Input::Timeout(now)
                        }
                        Err(_) => return Err(err),
                    };
                    self.rtc.handle_input(input).map_err(|_| err)?;
                }
            }
        }
        if self.rtc.is_connected() && self.mid.is_some() {
            return Ok(true);
        }
        if Instant::now() >= self.deadline {
            return Err(Failure::Negotiation);
        }
        Ok(false)
    }
    pub fn write(&mut self, time: Duration, bytes: Vec<u8>) -> Result<()> {
        let err = Failure::Negotiation;
        let writer = self.rtc.writer(self.mid.ok_or(err)?).ok_or(err)?;
        let pt = writer.payload_params().next().ok_or(err)?.pt();
        let t = MediaTime::from_micros(u64::try_from(time.as_micros()).map_err(|_| err)?);
        // Map WASAPI and WGC capture timestamps onto the common monotonic RTCP clock.
        let now = Instant::now();
        let delay = dualconnect_audio::clock()
            .saturating_sub(time)
            .min(Duration::from_secs(1));
        writer
            .write(pt, now.checked_sub(delay).unwrap_or(now), t, bytes)
            .map_err(|_| err)
    }
}
impl Drop for Sender {
    fn drop(&mut self) {
        self.rtc.disconnect();
    }
}

#[test]
fn negotiate_video_only() -> std::result::Result<(), String> {
    use str0m::{
        change::SdpAnswer,
        media::{Direction, MediaKind},
    };
    let mut config = RtcConfig::new()
        .set_crypto_provider(std::sync::Arc::new(str0m::crypto::from_feature_flags()))
        .clear_codecs();
    config
        .codec_config()
        .add_h264(123.into(), Some(119.into()), true, 0x004d_001f);
    let mut client = config.build(Instant::now());
    let mut changes = client.sdp_api();
    changes.add_media(MediaKind::Video, Direction::RecvOnly, None, None, None);
    let (offer, pending) = changes.apply().ok_or("missing offer")?;
    let ip = std::net::Ipv4Addr::LOCALHOST.into();
    let (_sender, answer) =
        Sender::open(ip, ip, &offer.to_sdp_string(), 3_000_000).map_err(|e| format!("{e:?}"))?;
    assert!(answer.contains("a=fingerprint:sha-256 "));
    assert!(!answer.contains("m=audio"));
    let parsed = SdpAnswer::from_sdp_string(&answer).map_err(|e| e.to_string())?;
    client
        .sdp_api()
        .accept_answer(pending, parsed)
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[test]
fn negotiate_opus_only() -> std::result::Result<(), String> {
    use dualconnect_audio::{Profile, protocol::Signal};
    use str0m::{
        change::SdpAnswer,
        media::{Direction, MediaKind},
    };
    let mut client = RtcConfig::new()
        .set_crypto_provider(std::sync::Arc::new(str0m::crypto::from_feature_flags()))
        .clear_codecs()
        .enable_opus(true, false)
        .build(Instant::now());
    let mut change = client.sdp_api();
    change.add_media(MediaKind::Audio, Direction::RecvOnly, None, None, None);
    let (offer, pending) = change.apply().ok_or("offer")?;
    let sdp = offer.to_sdp_string();
    let ip = std::net::Ipv4Addr::LOCALHOST.into();
    let (_sender, answer) =
        Sender::negotiate(ip, ip, &sdp, 128_000, true).map_err(|e| format!("{e:?}"))?;
    let offer = Signal::Offer {
        source: 1,
        ticket: 1,
        sdp,
        profile: Profile::High,
    };
    assert!(offer.valid(false));
    assert!(!offer.valid(true));
    let parsed = SdpAnswer::from_sdp_string(&answer).map_err(|e| e.to_string())?;
    assert!(
        Signal::Answer {
            source: 1,
            ticket: 1,
            sdp: answer
        }
        .valid(true)
    );
    client
        .sdp_api()
        .accept_answer(pending, parsed)
        .map_err(|e| e.to_string())?;
    Ok(())
}
