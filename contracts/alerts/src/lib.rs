#![no_std]
//! Official public alerts, proven on chain by the publisher's own signature.
//!
//! Anyone may submit an alert. The keys are fixed at deployment and there is no
//! admin, so nobody can invent an alert or refuse a genuine one.
extern crate alloc;
use alloc::vec;
use soroban_sdk::{contract, contracterror, contractevent, contractimpl, contracttype, panic_with_error, Bytes, BytesN, Env, Vec};

mod rsa;
pub use stormchest_shared::{cap, hazard, Alert};

#[contract]
pub struct Alerts;

/// A signing key and the exact XML it signs around the document's hash.
#[contracttype]
#[derive(Clone)]
pub struct Issuer {
    pub name: Bytes,
    pub modulus: BytesN<256>,
    pub before: Bytes,
    pub after: Bytes,
    /// XML namespace prefix, such as `cap:`.
    pub prefix: Bytes,
}

#[contracttype]
#[derive(Clone)]
pub struct Signature {
    pub issuer: u32,
    pub value: BytesN<256>,
}

#[contracttype]
pub enum Key {
    Issuers,
    Alert(BytesN<32>, u32),
    /// Which issuers signed the withdrawal of this alert, as a bit mask.
    Replaced(BytesN<32>),
    /// Which disaster a message belongs to, by the message's reference.
    Story(BytesN<32>),
}

/// Ties updates to the first message about the same disaster.
#[contracttype]
#[derive(Clone)]
pub struct Story {
    pub incidents: Vec<BytesN<32>>,
    pub began: u64,
}

#[contracterror]
#[derive(Copy, Clone, Debug, PartialEq)]
pub enum Error {
    BadSignature = 1,
    UnknownIssuer = 2,
    Malformed = 3,
    NotActual = 4,
    NotPublic = 5,
    Expired = 6,
    FromTheFuture = 7,
    NoArea = 8,
    Unknown = 9,
    Replaced = 10,
}

#[contractevent]
pub struct Recorded {
    #[topic]
    pub id: BytesN<32>,
    pub info: u32,
    pub severity: u32,
    pub hazards: u32,
    pub expires: u64,
}

const MAX_AHEAD: u64 = 600;
/// Older alerts are refused, and a withdrawal is remembered for longer than that.
const MAX_AGE: u64 = 30 * 86400;
const REMEMBER: u32 = 60 * DAY;
const MAX_REFERENCES: usize = 40;
const DAY: u32 = 17280;

fn grade(value: &[u8], names: [&[u8]; 4]) -> u32 {
    names.iter().position(|n| *n == value).map_or(0, |i| i as u32 + 1)
}

fn base64(hash: &[u8; 32]) -> [u8; 44] {
    const A: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = [b'='; 44];
    for (i, c) in hash.chunks(3).enumerate() {
        let x = (c[0] as u32) << 16 | (c.get(1).copied().unwrap_or(0) as u32) << 8 | c.get(2).copied().unwrap_or(0) as u32;
        for k in 0..=c.len() {
            out[i * 4 + k] = A[(x >> (18 - 6 * k)) as usize & 63];
        }
    }
    out
}

#[contractimpl]
impl Alerts {
    pub fn __constructor(e: Env, issuers: Vec<Issuer>) {
        e.storage().instance().set(&Key::Issuers, &issuers);
    }

    /// Checks every signature over `document` and stores its `info` block.
    ///
    /// `document` is the canonical XML without its signatures. Its hash is the id.
    pub fn record(e: Env, document: Bytes, signatures: Vec<Signature>, info: u32) -> BytesN<32> {
        let fail = |err: Error| -> ! { panic_with_error!(&e, err) };
        let digest = e.crypto().sha256(&document);
        let encoded = base64(&digest.to_array());
        let issuers: Vec<Issuer> = e.storage().instance().get(&Key::Issuers).unwrap();
        let mut signers = 0u32;
        let mut prefix = Bytes::new(&e);
        if signatures.is_empty() {
            fail(Error::BadSignature)
        }
        for s in signatures.iter() {
            let issuer = issuers.get(s.issuer).unwrap_or_else(|| fail(Error::UnknownIssuer));
            let mut signed = issuer.before.clone();
            signed.extend_from_array(&encoded);
            signed.append(&issuer.after);
            let hash = e.crypto().sha256(&signed).to_array();
            if !rsa::verify(&issuer.modulus.to_array(), &s.value.to_array(), &hash) {
                fail(Error::BadSignature)
            }
            signers |= 1 << s.issuer;
            prefix = issuer.prefix;
        }

        let mut xml = vec![0u8; document.len() as usize];
        document.copy_into_slice(&mut xml);
        let prefix = prefix.to_alloc_vec();
        let need = |t: Option<&[u8]>| -> alloc::vec::Vec<u8> { t.unwrap_or_else(|| fail(Error::Malformed)).to_vec() };
        let head = cap::header(&xml, &prefix);

        if need(cap::text(head, &prefix, b"status")) != b"Actual" {
            fail(Error::NotActual)
        }
        if need(cap::text(head, &prefix, b"scope")) != b"Public" {
            fail(Error::NotPublic)
        }
        let sender = need(cap::text(head, &prefix, b"sender"));
        let identifier = need(cap::text(head, &prefix, b"identifier"));
        let sent_text = need(cap::text(head, &prefix, b"sent"));
        let sent = cap::time(&sent_text).unwrap_or_else(|| fail(Error::Malformed));
        let now = e.ledger().timestamp();
        if sent > now + MAX_AHEAD {
            fail(Error::FromTheFuture)
        }
        if sent + MAX_AGE < now {
            fail(Error::Expired)
        }
        let kind = need(cap::text(head, &prefix, b"msgType"));
        let cancel = kind == b"Cancel";
        if !cancel && kind != b"Alert" && kind != b"Update" {
            fail(Error::Malformed)
        }
        let id = digest.to_bytes();
        let mut reference = sender.clone();
        reference.push(b',');
        reference.extend_from_slice(&identifier);
        reference.push(b',');
        reference.extend_from_slice(&sent_text);
        let reference = e.crypto().sha256(&Bytes::from_slice(&e, &reference)).to_bytes();
        // This message and the earlier ones it continues, newest first.
        let mut linked = Vec::from_array(&e, [reference.clone()]);
        let mut began = sent;

        // An update or a cancellation retires the alerts it names, but only alerts
        // of the same sender, signed by a key that also signed this one.
        if kind != b"Alert" {
            let named = cap::text(head, &prefix, b"references").unwrap_or(&[]);
            let own = |r: &&[u8]| r.strip_prefix(sender.as_slice()).is_some_and(|rest| rest.starts_with(b","));
            for r in named.split(|c| c.is_ascii_whitespace()).filter(own).rev().take(MAX_REFERENCES) {
                let earlier = e.crypto().sha256(&Bytes::from_slice(&e, r)).to_bytes();
                let key = Key::Replaced(earlier.clone());
                let by: u32 = e.storage().temporary().get(&key).unwrap_or(0);
                e.storage().temporary().set(&key, &(by | signers));
                e.storage().temporary().extend_ttl(&key, REMEMBER, REMEMBER);
                // The reference ends with the time the earlier message was sent.
                if let Some(t) = r.rsplit(|c| *c == b',').next().and_then(cap::time) {
                    began = began.min(t);
                }
                linked.push_back(earlier);
            }
        }
        // Failing would undo the marks above. So an update that cannot be paid on is still
        // accepted when it retires something: it ties the messages together and stores no alert.
        let retires = linked.len() > 1;
        let only_retire = |linked: Vec<BytesN<32>>| {
            Self::join(&e, linked, began);
            Recorded { id: id.clone(), info, severity: 0, hazards: 0, expires: 0 }.publish(&e);
            id.clone()
        };
        if cancel {
            return only_retire(linked);
        }

        let mut from = 0;
        let mut block: &[u8] = &[];
        for _ in 0..=info {
            let (b, end) = cap::element(&xml, &prefix, b"info", from).unwrap_or_else(|| fail(Error::Malformed));
            block = b;
            from = end;
        }
        let expires = cap::time(&need(cap::text(block, &prefix, b"expires"))).unwrap_or_else(|| fail(Error::Malformed));
        if expires <= now {
            if retires {
                return only_retire(linked);
            }
            fail(Error::Expired)
        }
        let mut areas = Vec::new(&e);
        let mut at = 0;
        while let Some((ring, end)) = cap::element(block, &prefix, b"polygon", at) {
            let packed = cap::polygon(ring).unwrap_or_else(|| fail(Error::Malformed));
            areas.push_back(Bytes::from_slice(&e, &packed));
            at = end;
        }
        if areas.is_empty() {
            if retires {
                return only_retire(linked);
            }
            fail(Error::NoArea)
        }

        let story = Self::join(&e, linked, began);
        let hazards = hazard::of(block, &prefix);
        let severity = grade(&need(cap::text(block, &prefix, b"severity")), [b"Minor", b"Moderate", b"Severe", b"Extreme"]);
        let key = Key::Alert(id.clone(), info);
        // Sending the alert again with fewer signatures must not weaken the record.
        let known: Option<Alert> = e.storage().temporary().get(&key);
        let alert = Alert {
            signers: signers | known.map_or(0, |a| a.signers),
            reference,
            sender: Bytes::from_slice(&e, &sender),
            country: cap::country(&identifier),
            event: Bytes::from_slice(&e, &need(cap::text(block, &prefix, b"event"))),
            hazards,
            incidents: story.incidents,
            began: story.began,
            sent,
            expires,
            severity,
            urgency: grade(&need(cap::text(block, &prefix, b"urgency")), [b"Past", b"Future", b"Expected", b"Immediate"]),
            certainty: grade(&need(cap::text(block, &prefix, b"certainty")), [b"Unlikely", b"Possible", b"Likely", b"Observed"]),
            areas,
        };
        e.storage().temporary().set(&key, &alert);
        e.storage().temporary().extend_ttl(&key, 7 * DAY, 7 * DAY);
        Recorded { id: id.clone(), info, severity, hazards, expires }.publish(&e);
        id
    }

    /// A recorded alert that is still in force. Fails otherwise.
    pub fn active(e: Env, id: BytesN<32>, info: u32) -> Alert {
        let alert: Alert = e.storage().temporary().get(&Key::Alert(id, info)).unwrap_or_else(|| panic_with_error!(&e, Error::Unknown));
        if alert.expires <= e.ledger().timestamp() {
            panic_with_error!(&e, Error::Expired)
        }
        let by: u32 = e.storage().temporary().get(&Key::Replaced(alert.reference.clone())).unwrap_or(0);
        if by & alert.signers != 0 {
            panic_with_error!(&e, Error::Replaced)
        }
        alert
    }

    pub fn issuers(e: Env) -> Vec<Issuer> {
        e.storage().instance().get(&Key::Issuers).unwrap()
    }
}

impl Alerts {
    /// Finds the disaster the linked messages belong to and remembers it for each of them.
    ///
    /// Messages may arrive in any order. If they were known as separate disasters, the
    /// result names all of them, so a payment for any one of them still counts.
    fn join(e: &Env, linked: Vec<BytesN<32>>, began: u64) -> Story {
        let store = e.storage().temporary();
        let mut story = Story { incidents: Vec::new(e), began };
        for m in linked.iter() {
            if let Some(known) = store.get::<_, Story>(&Key::Story(m)) {
                story.began = story.began.min(known.began);
                for i in known.incidents.iter().filter(|i| !story.incidents.contains(i)).collect::<alloc::vec::Vec<_>>() {
                    story.incidents.push_back(i);
                }
            }
        }
        if story.incidents.is_empty() {
            story.incidents.push_back(linked.last_unchecked());
        }
        for m in linked.iter() {
            let key = Key::Story(m);
            store.set(&key, &story);
            store.extend_ttl(&key, REMEMBER, REMEMBER);
        }
        story
    }
}
