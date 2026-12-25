#![cfg(test)]
extern crate std;
use super::*;
use soroban_sdk::{testutils::{Address as _, Ledger}, token::StellarAssetClient};
use stormchest_alerts::{Alerts, AlertsClient as Registry, Issuer, Signature};

macro_rules! issuer {
    ($e:expr, $n:literal, $prefix:literal) => {
        Issuer {
            name: Bytes::from_slice($e, $n.as_bytes()),
            modulus: BytesN::from_array($e, include_bytes!(concat!("../../../fixtures/issuer-", $n, ".key"))),
            before: Bytes::from_slice($e, include_bytes!(concat!("../../../fixtures/issuer-", $n, ".before"))),
            after: Bytes::from_slice($e, include_bytes!(concat!("../../../fixtures/issuer-", $n, ".after"))),
            prefix: Bytes::from_slice($e, $prefix),
        }
    };
}
macro_rules! file {
    ($name:literal) => {
        (
            include_bytes!(concat!("../../../fixtures/", $name, "/document.xml")) as &[u8],
            include_bytes!(concat!("../../../fixtures/", $name, "/signatures.bin")) as &[u8],
        )
    };
}

// Unix times taken from the published alerts.
const PARAGUAY: u64 = 1797538094; // 2026-12-17T20:08:14Z
const PARAGUAY_ENDS: u64 = 1797746400; // 2026-12-20T06:00:00Z
const CANADA: u64 = 1798236538; // 2026-12-25T22:08:58Z
const DAY_S: u64 = 86400;
const IN_PARAGUAY: Place = Place { lat: -2561520, lon: -5467872 };
const ELSEWHERE: Place = Place { lat: 5110000, lon: 1700000 };

struct World {
    e: Env,
    alerts: Registry<'static>,
}

fn world(now: u64) -> World {
    let e = Env::default();
    e.mock_all_auths();
    e.cost_estimate().budget().reset_unlimited();
    e.ledger().set_timestamp(now);
    let issuers = Vec::from_array(&e, [issuer!(&e, "0", b"cap:"), issuer!(&e, "1", b""), issuer!(&e, "2", b""), issuer!(&e, "3", b"")]);
    let id = e.register(Alerts, (issuers,));
    World { alerts: Registry::new(&e, &id), e }
}

fn load(e: &Env, (doc, sigs): (&[u8], &[u8])) -> (Bytes, Vec<Signature>) {
    let mut out = Vec::new(e);
    for s in sigs.chunks(257) {
        out.push_back(Signature { issuer: s[0] as u32, value: BytesN::from_array(e, s[1..].try_into().unwrap()) });
    }
    (Bytes::from_slice(e, doc), out)
}

fn code<T, E>(r: Result<T, Result<soroban_sdk::Error, E>>) -> u32 {
    match r {
        Err(Ok(err)) => err.get_code(),
        _ => 0,
    }
}

struct Setup {
    chest: ChestClient<'static>,
    token: TokenClient<'static>,
    donor: Address,
    rules: Rules,
}

fn chest(w: &World, change: impl Fn(&mut Rules)) -> Setup {
    let e = &w.e;
    let sac = e.register_stellar_asset_contract_v2(Address::generate(e));
    let donor = Address::generate(e);
    StellarAssetClient::new(e, &sac.address()).mint(&donor, &1000);
    let mut rules = Rules {
        organiser: Address::generate(e),
        token: sac.address(),
        alerts: w.alerts.address.clone(),
        signers: 1,
        senders: Vec::new(e),
        min_severity: 3,
        min_urgency: 3,
        min_certainty: 3,
        amount: 100,
        payments_per_home: 1,
        cooldown: DAY_S,
        daily_limit: 500,
        closes: e.ledger().timestamp() + 30 * DAY_S,
        practice: true,
    };
    change(&mut rules);
    let id = e.register(Chest, (rules.clone(),));
    let chest = ChestClient::new(e, &id);
    chest.donate(&donor, &1000);
    Setup { chest, token: TokenClient::new(e, &sac.address()), donor, rules }
}

fn home(e: &Env, n: u8) -> BytesN<32> {
    BytesN::from_array(e, &[n; 32])
}

fn paraguay(w: &World) -> BytesN<32> {
    let (doc, sigs) = load(&w.e, file!("paraguay-storm"));
    w.alerts.record(&doc, &sigs, &0)
}

#[test]
fn genuine_alert_is_read_correctly() {
    let w = world(PARAGUAY + 60);
    let a = w.alerts.active(&paraguay(&w), &0);
    assert_eq!((a.severity, a.urgency, a.certainty, a.signers), (3, 3, 3, 1));
    assert_eq!((a.sent, a.expires), (PARAGUAY, PARAGUAY_ENDS));
    assert_eq!(a.sender, Bytes::from_slice(&w.e, b"pronosticos@meteorologia.gov.py"));
    assert!(covers(&a, &IN_PARAGUAY) && !covers(&a, &ELSEWHERE));
}

#[test]
fn canada_needs_and_has_two_signatures() {
    let w = world(CANADA + 60);
    let (doc, sigs) = load(&w.e, file!("canada-winter-storm"));
    let both = w.alerts.record(&doc, &sigs, &0);
    assert_eq!(w.alerts.active(&both, &0).signers, 0b110);
    let one = Vec::from_array(&w.e, [sigs.get(0).unwrap()]);
    let id = w.alerts.record(&doc, &one, &1);
    let s = chest(&w, |r| r.signers = 0b110);
    s.chest.enrol(&home(&w.e, 1), &Place { lat: 5510221, lon: -8734651 }, &Address::generate(&w.e));
    assert_eq!(code(s.chest.try_pay(&id, &1, &Vec::from_array(&w.e, [home(&w.e, 1)]))), Error::NotSignedByAll as u32);
    s.chest.pay(&both, &0, &Vec::from_array(&w.e, [home(&w.e, 1)]));
}

#[test]
fn any_changed_byte_is_refused() {
    let w = world(PARAGUAY + 60);
    let (raw, sigs) = file!("paraguay-storm");
    let (_, good) = load(&w.e, (raw, sigs));
    for at in (0..raw.len()).step_by(701) {
        let mut bad = raw.to_vec();
        bad[at] ^= 1;
        assert_eq!(code(w.alerts.try_record(&Bytes::from_slice(&w.e, &bad), &good, &0)), 1);
    }
    for at in (1..257).step_by(37) {
        let mut bad = sigs.to_vec();
        bad[at] ^= 1;
        let (doc, bad) = load(&w.e, (raw, &bad));
        assert_eq!(code(w.alerts.try_record(&doc, &bad, &0)), 1);
    }
}

#[test]
fn wrong_key_no_signature_and_unknown_issuer_are_refused() {
    let w = world(PARAGUAY + 60);
    let (doc, sigs) = load(&w.e, file!("paraguay-storm"));
    let value = sigs.get(0).unwrap().value;
    let with = |issuer| Vec::from_array(&w.e, [Signature { issuer, value: value.clone() }]);
    assert_eq!(code(w.alerts.try_record(&doc, &with(1), &0)), 1);
    assert_eq!(code(w.alerts.try_record(&doc, &with(9), &0)), 2);
    assert_eq!(code(w.alerts.try_record(&doc, &Vec::new(&w.e), &0)), 1);
}

#[test]
fn test_message_with_a_genuine_signature_is_refused() {
    let w = world(1797503000);
    let (doc, sigs) = load(&w.e, file!("test-message"));
    assert_eq!(code(w.alerts.try_record(&doc, &sigs, &0)), 4);
}

#[test]
fn expired_and_early_alerts_are_refused() {
    let (raw, sigs) = file!("paraguay-storm");
    for (now, err) in [(PARAGUAY_ENDS, 6), (PARAGUAY - 3600, 7)] {
        let w = world(now);
        let (doc, sigs) = load(&w.e, (raw, sigs));
        assert_eq!(code(w.alerts.try_record(&doc, &sigs, &0)), err);
    }
    let w = world(PARAGUAY_ENDS - 1);
    let id = paraguay(&w);
    w.alerts.active(&id, &0);
    w.e.ledger().set_timestamp(PARAGUAY_ENDS);
    assert_eq!(code(w.alerts.try_active(&id, &0)), 6);
}

#[test]
fn official_cancellation_stops_the_alert() {
    let (doc, _) = file!("cancelled");
    let field = |n: &[u8]| cap(doc, n);
    let w = world(field(b"sent") + 1);
    let (doc, sigs) = load(&w.e, file!("cancelled"));
    let id = w.alerts.record(&doc, &sigs, &0);
    w.alerts.active(&id, &0);
    let (doc, sigs) = load(&w.e, file!("cancel"));
    w.e.ledger().set_timestamp(cap(file!("cancel").0, b"sent") + 1);
    w.alerts.record(&doc, &sigs, &0);
    assert_ne!(code(w.alerts.try_active(&id, &0)), 0);
    // Recording the withdrawn alert again does not bring it back.
    w.e.ledger().set_timestamp(field(b"sent") + 2);
    let (doc, sigs) = load(&w.e, file!("cancelled"));
    w.alerts.record(&doc, &sigs, &0);
    assert_eq!(code(w.alerts.try_active(&id, &0)), 10);
}

fn cap(doc: &[u8], name: &[u8]) -> u64 {
    use stormchest_shared::cap::{text, time};
    time(text(doc, b"cap:", name).unwrap()).unwrap()
}

#[test]
fn home_inside_is_paid_once_and_home_outside_never() {
    let w = world(PARAGUAY + 60);
    let e = &w.e;
    let s = chest(&w, |_| ());
    let (near, far) = (Address::generate(e), Address::generate(e));
    s.chest.enrol(&home(e, 1), &IN_PARAGUAY, &near);
    s.chest.enrol(&home(e, 2), &ELSEWHERE, &far);
    let id = paraguay(&w);
    let list = |n| Vec::from_array(e, [home(e, n)]);
    s.chest.pay(&id, &0, &list(1));
    assert_eq!(s.token.balance(&near), 100);
    assert_eq!(code(s.chest.try_pay(&id, &0, &list(1))), Error::PaidEnough as u32);
    assert_eq!(code(s.chest.try_pay(&id, &0, &list(2))), Error::Outside as u32);
    assert_eq!(code(s.chest.try_pay(&id, &0, &list(3))), Error::NotEnrolled as u32);
    assert_eq!(code(s.chest.try_pay(&home(e, 9), &0, &list(1))), 9);
    assert_eq!(s.token.balance(&far), 0);
}

#[test]
fn rules_are_enforced() {
    let w = world(PARAGUAY + 60);
    let e = &w.e;
    let id = paraguay(&w);
    let refused = |change: &dyn Fn(&mut Rules)| {
        let s = chest(&w, change);
        s.chest.enrol(&home(e, 1), &IN_PARAGUAY, &Address::generate(e));
        code(s.chest.try_pay(&id, &0, &Vec::from_array(e, [home(e, 1)])))
    };
    assert_eq!(refused(&|_| ()), 0);
    assert_eq!(refused(&|r| r.min_severity = 4), Error::TooMild as u32);
    assert_eq!(refused(&|r| r.min_urgency = 4), Error::TooMild as u32);
    assert_eq!(refused(&|r| r.signers = 2), Error::NotSignedByAll as u32);
    assert_eq!(refused(&|r| r.senders.push_back(Bytes::from_slice(&w.e, b"other"))), Error::OtherSender as u32);
    assert_eq!(refused(&|r| r.practice = false), Error::EnrolledTooLate as u32);
}

#[test]
fn cooldown_and_daily_limit_hold() {
    let w = world(PARAGUAY + 60);
    let e = &w.e;
    let id = paraguay(&w);
    let s = chest(&w, |r| {
        r.payments_per_home = 2;
        r.cooldown = 3600;
        r.daily_limit = 200;
    });
    for n in 1..=3 {
        s.chest.enrol(&home(e, n), &IN_PARAGUAY, &Address::generate(e));
    }
    let list = |n: &[u8]| {
        let mut v = Vec::new(e);
        n.iter().for_each(|n| v.push_back(home(e, *n)));
        v
    };
    assert_eq!(code(s.chest.try_pay(&id, &0, &list(&[1, 1]))), Error::TooSoon as u32);
    assert_eq!(code(s.chest.try_pay(&id, &0, &list(&[1, 2, 3]))), Error::DailyLimit as u32);
    assert_eq!(s.token.balance(&s.chest.address), 1000);
    s.chest.pay(&id, &0, &list(&[1, 2]));
    e.ledger().set_timestamp(PARAGUAY + DAY_S);
    s.chest.pay(&id, &0, &list(&[1]));
}

#[test]
fn donors_share_what_is_left() {
    let w = world(PARAGUAY + 60);
    let e = &w.e;
    let s = chest(&w, |_| ());
    let second = Address::generate(e);
    StellarAssetClient::new(e, &s.rules.token).mint(&second, &1000);
    s.chest.donate(&second, &1000);
    s.chest.enrol(&home(e, 1), &IN_PARAGUAY, &Address::generate(e));
    s.chest.pay(&paraguay(&w), &0, &Vec::from_array(e, [home(e, 1)]));
    assert_eq!(code(s.chest.try_take_back(&s.donor)), Error::StillOpen as u32);
    e.ledger().set_timestamp(s.rules.closes);
    assert_eq!(code(s.chest.try_donate(&second, &1)), Error::Closed as u32);
    assert_eq!((s.chest.take_back(&s.donor), s.chest.take_back(&second)), (950, 950));
    assert_eq!(code(s.chest.try_take_back(&s.donor)), Error::NothingToTake as u32);
    assert_eq!(s.token.balance(&s.chest.address), 0);
}

#[test]
fn only_the_organiser_enrols() {
    let w = world(PARAGUAY + 60);
    let s = chest(&w, |_| ());
    w.e.set_auths(&[]);
    assert!(s.chest.try_enrol(&home(&w.e, 1), &IN_PARAGUAY, &Address::generate(&w.e)).is_err());
}

#[test]
fn sending_fewer_signatures_later_does_not_weaken_a_record() {
    let w = world(CANADA + 60);
    let (doc, sigs) = load(&w.e, file!("canada-winter-storm"));
    let id = w.alerts.record(&doc, &sigs, &0);
    w.alerts.record(&doc, &Vec::from_array(&w.e, [sigs.get(1).unwrap()]), &0);
    assert_eq!(w.alerts.active(&id, &0).signers, 0b110);
}

#[test]
fn an_old_alert_cannot_outlive_its_withdrawal() {
    let w = world(PARAGUAY + 31 * DAY_S);
    let (doc, sigs) = load(&w.e, file!("paraguay-storm"));
    assert_eq!(code(w.alerts.try_record(&doc, &sigs, &0)), 6);
}

// Invented alerts signed with throwaway keys `a` and `b`; see scripts/made_up.py.
macro_rules! made_up {
    ($name:literal, $key:literal) => {
        (
            include_bytes!(concat!("../../../fixtures/made-up/", $name, ".xml")) as &[u8],
            include_bytes!(concat!("../../../fixtures/made-up/", $name, ".", $key, ".sig")) as &[u8],
        )
    };
}

fn two_agencies() -> (Env, Registry<'static>) {
    let e = Env::default();
    e.cost_estimate().budget().reset_unlimited();
    e.ledger().set_timestamp(1796083300); // 2026-12-01, minutes after the invented alerts
    let issuer = |key: &[u8; 256]| Issuer { modulus: BytesN::from_array(&e, key), ..issuer!(&e, "1", b"") };
    let issuers = Vec::from_array(&e, [issuer(include_bytes!("../../../fixtures/made-up/a.key")), issuer(include_bytes!("../../../fixtures/made-up/b.key"))]);
    let id = e.register(Alerts, (issuers,));
    (e.clone(), Registry::new(&e, &id))
}

fn submit(e: &Env, alerts: &Registry, issuer: u32, (doc, sig): (&[u8], &[u8])) -> u32 {
    let value = BytesN::from_array(e, sig.try_into().unwrap());
    code(alerts.try_record(&Bytes::from_slice(e, doc), &Vec::from_array(e, [Signature { issuer, value }]), &0))
}

#[test]
fn only_the_same_sender_with_the_same_key_can_withdraw_an_alert() {
    let (e, alerts) = two_agencies();
    let storm = made_up!("storm", "a");
    assert_eq!(submit(&e, &alerts, 0, storm), 0);
    let id = e.crypto().sha256(&Bytes::from_slice(&e, storm.0)).to_bytes();
    assert_eq!(submit(&e, &alerts, 0, made_up!("cancel-other", "a")), 0);
    assert_eq!(code(alerts.try_active(&id, &0)), 0);
    assert_eq!(submit(&e, &alerts, 0, made_up!("cancel-lookalike", "a")), 0);
    assert_eq!(code(alerts.try_active(&id, &0)), 0);
    assert_eq!(submit(&e, &alerts, 1, made_up!("cancel-own", "b")), 0);
    assert_eq!(code(alerts.try_active(&id, &0)), 0);
    assert_eq!(submit(&e, &alerts, 0, made_up!("cancel-own", "a")), 0);
    assert_eq!(code(alerts.try_active(&id, &0)), 10);
}

#[test]
fn a_withdrawal_that_arrives_first_still_counts() {
    let (e, alerts) = two_agencies();
    let storm = made_up!("storm", "a");
    assert_eq!(submit(&e, &alerts, 0, made_up!("cancel-own", "a")), 0);
    assert_eq!(submit(&e, &alerts, 0, storm), 0);
    let id = e.crypto().sha256(&Bytes::from_slice(&e, storm.0)).to_bytes();
    assert_eq!(code(alerts.try_active(&id, &0)), 10);
}

#[test]
fn a_signed_alert_with_an_open_area_is_refused() {
    let (e, alerts) = two_agencies();
    assert_eq!(submit(&e, &alerts, 0, made_up!("open-area", "a")), 3);
}
