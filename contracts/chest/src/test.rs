#![cfg(test)]
extern crate std;
use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger},
    token::StellarAssetClient,
};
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
const IN_PARAGUAY: Place = Place { lat: -2561520, lon: -5467872, country: 600 };
const ELSEWHERE: Place = Place { lat: 5110000, lon: 1700000, country: 0 };

struct World {
    e: Env,
    alerts: Registry<'static>,
}

fn world(now: u64) -> World {
    let e = Env::new_with_config(soroban_sdk::testutils::EnvTestConfig { capture_snapshot_at_drop: false });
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
        name: String::from_str(e, "Test chest"),
        hazards: hazard::ALL,
        grid: 1,
        organiser: Address::generate(e),
        witness: None,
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
    assert_eq!((a.hazards, a.began), (hazard::STORM, PARAGUAY));
    assert_eq!(a.incidents, Vec::from_array(&w.e, [a.reference.clone()]));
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
    s.chest.enrol(&home(&w.e, 1), &Place { lat: 5510221, lon: -8734651, country: 124 }, &Address::generate(&w.e));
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
    assert_eq!(code(s.chest.try_pay(&id, &0, &list(1))), Error::PaidForThis as u32);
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
    assert_eq!(refused(&|r| r.min_certainty = 4), Error::TooMild as u32);
    assert_eq!(refused(&|r| r.hazards = hazard::STORM), 0);
    assert_eq!(refused(&|r| r.hazards = hazard::ALL & !hazard::STORM), Error::OtherHazard as u32);
    assert_eq!(refused(&|r| r.signers = 2), Error::NotSignedByAll as u32);
    assert_eq!(refused(&|r| r.senders.push_back(Bytes::from_slice(&w.e, b"other"))), Error::OtherSender as u32);
    assert_eq!(refused(&|r| r.practice = false), Error::EnrolledTooLate as u32);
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
    let e = Env::new_with_config(soroban_sdk::testutils::EnvTestConfig { capture_snapshot_at_drop: false });
    e.cost_estimate().budget().reset_unlimited();
    e.ledger().set_timestamp(1796083300); // 2026-12-01, minutes after the invented alerts
    let issuer = |key: &[u8; 256]| Issuer { modulus: BytesN::from_array(&e, key), ..issuer!(&e, "1", b"") };
    let issuers = Vec::from_array(
        &e,
        [issuer(include_bytes!("../../../fixtures/made-up/a.key")), issuer(include_bytes!("../../../fixtures/made-up/b.key"))],
    );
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

/// Adding the key's own number to a signature gives another number that proves the same thing. Only the first is a signature.
#[test]
fn a_signature_has_one_valid_form_and_a_short_key_has_none() {
    let (doc, sig) = made_up!("storm", "a");
    let key = include_bytes!("../../../fixtures/made-up/a.key");
    let mut sum = [0u8; 256];
    let mut carry = 0;
    for i in (0..256).rev() {
        let x = sig[i] as u32 + key[i] as u32 + carry;
        sum[i] = x as u8;
        carry = x >> 8;
    }
    assert_eq!(carry, 0);
    let (e, alerts) = two_agencies();
    assert_eq!(submit(&e, &alerts, 0, (doc, &sum)), 1);
    assert_eq!(submit(&e, &alerts, 0, (doc, sig)), 0);

    let short = Issuer { modulus: BytesN::from_array(&e, include_bytes!("../../../fixtures/made-up/short.key")), ..issuer!(&e, "1", b"") };
    let alerts = Registry::new(&e, &e.register(Alerts, (Vec::from_array(&e, [short]),)));
    assert_eq!(submit(&e, &alerts, 0, made_up!("storm", "short")), 1);
}

const INVENTED: u64 = 1796083200; // 2026-12-01T00:00:00Z

#[test]
fn a_message_counts_from_ten_minutes_early_to_thirty_days_old() {
    for (now, err) in [(INVENTED - 601, 7), (INVENTED - 600, 0), (INVENTED + 30 * DAY_S, 0), (INVENTED + 30 * DAY_S + 1, 6)] {
        let (e, alerts) = two_agencies();
        e.ledger().set_timestamp(now);
        assert_eq!(submit(&e, &alerts, 0, made_up!("cancel-own", "a")), err);
    }
}

/// Storage on Stellar runs out. A withdrawal must be kept longer than an alert can be sent again.
#[test]
fn a_withdrawal_is_kept_for_weeks_and_twice_is_as_good_as_once() {
    let (e, alerts) = two_agencies();
    assert_eq!(submit(&e, &alerts, 0, made_up!("cancel-own", "a")), 0);
    assert_eq!(submit(&e, &alerts, 0, made_up!("cancel-own", "a")), 0);
    let storm = made_up!("storm", "a");
    let later = |days: u32| e.ledger().with_mut(|l| l.sequence_number += days * 17280);
    later(31);
    assert_eq!(submit(&e, &alerts, 0, storm), 0);
    later(6);
    let id = e.crypto().sha256(&Bytes::from_slice(&e, storm.0)).to_bytes();
    assert_eq!(code(alerts.try_active(&id, &0)), 10);
}

/// Agencies often end an alert with an update that expires at once or names no area.
#[test]
fn an_update_that_cannot_be_paid_on_still_retires_the_alert_before_it() {
    for end in [made_up!("over", "a"), made_up!("no-area", "a")] {
        for update_first in [false, true] {
            let (e, alerts) = two_agencies();
            let storm = made_up!("storm", "a");
            let order = if update_first { [end, storm] } else { [storm, end] };
            order.iter().for_each(|m| assert_eq!(submit(&e, &alerts, 0, *m), 0));
            let id = |m: (&[u8], &[u8])| e.crypto().sha256(&Bytes::from_slice(&e, m.0)).to_bytes();
            assert_eq!(code(alerts.try_active(&id(storm), &0)), 10);
            assert_eq!(code(alerts.try_active(&id(end), &0)), 9);
        }
    }
    // One that retires nothing is still refused.
    let (e, alerts) = two_agencies();
    assert_eq!(submit(&e, &alerts, 0, made_up!("no-area-alone", "a")), 8);
}

/// Canada, Fort Severn: the update expired the second it was sent, nine hours before the alert it ended.
#[test]
fn a_real_alert_that_ended_early_is_over() {
    let w = world(1798276237 + 60); // 2026-12-26T09:10:37Z
    let (doc, sigs) = load(&w.e, file!("canada-snow"));
    let id = w.alerts.record(&doc, &sigs, &0);
    assert_eq!(code(w.alerts.try_active(&id, &0)), 0);
    let (doc, sigs) = load(&w.e, file!("canada-snow-over"));
    let end = w.alerts.record(&doc, &sigs, &0);
    assert_eq!(code(w.alerts.try_active(&id, &0)), 10);
    assert_eq!(code(w.alerts.try_active(&end, &0)), 9);
}

/// The third message names only the second, which stores no alert. All three are one disaster.
#[test]
fn an_update_without_an_area_keeps_a_disaster_together() {
    let (e, alerts) = two_agencies();
    let (storm, last) = (made_up!("storm", "a"), made_up!("after-no-area", "a"));
    assert_eq!(submit(&e, &alerts, 0, storm), 0);
    let first = alerts.active(&e.crypto().sha256(&Bytes::from_slice(&e, storm.0)).to_bytes(), &0);
    assert_eq!(submit(&e, &alerts, 0, made_up!("no-area", "a")), 0);
    assert_eq!(submit(&e, &alerts, 0, last), 0);
    let after = alerts.active(&e.crypto().sha256(&Bytes::from_slice(&e, last.0)).to_bytes(), &0);
    assert_eq!(after.incidents, first.incidents);
}

#[test]
fn a_signed_alert_with_an_open_area_is_refused() {
    let (e, alerts) = two_agencies();
    assert_eq!(submit(&e, &alerts, 0, made_up!("open-area", "a")), 3);
}

// Real alerts about other hazards, and what each kind of chest makes of them.

fn sent(doc: &[u8], prefix: &[u8]) -> u64 {
    use stormchest_shared::cap::{text, time};
    time(text(doc, prefix, b"sent").unwrap()).unwrap()
}

/// Records a real alert a minute after it was sent and asks a chest to pay a home in it.
fn asked((doc, sigs): (&[u8], &[u8]), prefix: &[u8], place: Place, change: impl Fn(&mut Rules)) -> (u32, u32) {
    let w = world(sent(doc, prefix) + 60);
    let e = &w.e;
    let (doc, sigs) = load(e, (doc, sigs));
    let id = w.alerts.record(&doc, &sigs, &0);
    let s = chest(&w, change);
    s.chest.enrol(&home(e, 1), &place, &Address::generate(e));
    (w.alerts.active(&id, &0).hazards, code(s.chest.try_pay(&id, &0, &Vec::from_array(e, [home(e, 1)]))))
}

const BELIZE_CITY: Place = Place { lat: 1750000, lon: -8819000, country: 84 };
const BANDAR_ABBAS: Place = Place { lat: 2718000, lon: 5628000, country: 364 };
const MANAMA: Place = Place { lat: 2623000, lon: 5059000, country: 48 };
const GUAYAQUIL: Place = Place { lat: -219000, lon: -7989000, country: 218 };
const TRIPOLI: Place = Place { lat: 3289000, lon: 1319000, country: 434 };
const SKIDEGATE: Place = Place { lat: 5327000, lon: -13200000, country: 124 };
const TAOLAGNARO: Place = Place { lat: -2503000, lon: 4700000, country: 450 };
const FLOODS: u32 = hazard::FLOOD | hazard::RAIN;
const FISHING: u32 = hazard::MARINE | hazard::WIND;

#[test]
fn a_small_craft_warning_pays_fishers_but_not_a_home_on_land() {
    let warning = file!("belize-small-craft");
    let named = hazard::WIND | hazard::MARINE;
    assert_eq!(asked(warning, b"cap:", BELIZE_CITY, |r| r.hazards = FLOODS), (named, Error::OtherHazard as u32));
    // Even a chest that accepts wind refuses, because the warning is for boats.
    assert_eq!(asked(warning, b"cap:", BELIZE_CITY, |r| r.hazards = hazard::ALL & !hazard::MARINE), (named, Error::OtherHazard as u32));
    assert_eq!(asked(warning, b"cap:", BELIZE_CITY, |r| r.hazards = FISHING), (named, 0));
}

#[test]
fn a_severe_flood_pays_a_flood_chest() {
    let flood = file!("canada-flood");
    let both = |r: &mut Rules| {
        r.signers = 0b110;
        r.hazards = FLOODS;
    };
    // The agency calls it likely later today, so a chest that wants "now" refuses it.
    assert_eq!(asked(flood, b"", SKIDEGATE, both), (hazard::FLOOD, Error::TooMild as u32));
    assert_eq!(
        asked(flood, b"", SKIDEGATE, |r| {
            both(r);
            r.min_urgency = 2
        }),
        (hazard::FLOOD, 0)
    );
    assert_eq!(
        asked(flood, b"", BELIZE_CITY, |r| {
            both(r);
            r.min_urgency = 2
        })
        .1,
        Error::Outside as u32
    );
}

/// The payments version 3 made wrongly on 28 December 2026, with the original messages.
#[test]
fn irans_marine_warning_pays_nobody_on_land_and_nobody_abroad() {
    let warning = file!("iran-marine");
    let named = hazard::WINTER | hazard::MARINE;
    let land = |r: &mut Rules| r.hazards = hazard::ALL & !hazard::MARINE;
    let any = |r: &mut Rules| r.hazards = hazard::ALL;
    assert_eq!(asked(warning, b"cap:", BANDAR_ABBAS, land), (named, Error::OtherHazard as u32));
    assert_eq!(asked(warning, b"cap:", MANAMA, land), (named, Error::OtherHazard as u32));
    // Even a chest that takes every hazard refuses the home in Bahrain.
    assert_eq!(asked(warning, b"cap:", BANDAR_ABBAS, any), (named, 0));
    assert_eq!(asked(warning, b"cap:", MANAMA, any), (named, Error::OtherCountry as u32));
}

#[test]
fn ecuadors_unlinked_messages_about_one_forecast_pay_once() {
    let (first, second) = (file!("ecuador-rain-1"), file!("ecuador-rain-2"));
    let w = world(sent(second.0, b"cap:") + 60);
    let e = &w.e;
    let record = |file| {
        let (doc, sigs) = load(e, file);
        w.alerts.record(&doc, &sigs, &0)
    };
    let (one, two) = (record(first), record(second));
    let (a, b) = (w.alerts.active(&one, &0), w.alerts.active(&two, &0));
    assert!(a.incidents != b.incidents && a.country == 218);
    let s = chest(&w, |r| r.payments_per_home = 5);
    s.chest.enrol(&home(e, 1), &GUAYAQUIL, &Address::generate(e));
    let list = Vec::from_array(e, [home(e, 1)]);
    s.chest.pay(&one, &0, &list);
    // A day later the waiting time is over. Version 3 paid again here.
    e.ledger().set_timestamp(e.ledger().timestamp() + DAY_S);
    assert_eq!(code(s.chest.try_pay(&two, &0, &list)), Error::StillCovered as u32);
    assert_eq!(s.chest.books().payments, 1);
}

#[test]
fn an_arabic_alert_is_read_by_its_code() {
    assert_eq!(asked(file!("libya-rain"), b"cap:", TRIPOLI, |r| r.hazards = FLOODS), (hazard::RAIN, 0));
}

#[test]
fn a_severe_flood_that_is_only_possible_is_too_mild() {
    let place = Place { lat: 387000, lon: 1152000, country: 120 };
    assert_eq!(asked(file!("cameroon-flash-flood"), b"cap:", place, |r| r.hazards = FLOODS), (hazard::FLOOD, Error::TooMild as u32));
}

#[test]
fn updates_of_one_disaster_pay_a_home_once() {
    let messages = [file!("madagascar-sea-1"), file!("madagascar-sea-2"), file!("madagascar-sea-3")];
    let first = sent(messages[0].0, b"cap:");
    let w = world(first - 3600);
    let e = &w.e;
    let s = chest(&w, |r| {
        r.practice = false;
        r.payments_per_home = 5;
        r.cooldown = 0;
        r.hazards = FISHING;
    });
    s.chest.enrol(&home(e, 1), &TAOLAGNARO, &Address::generate(e));
    e.ledger().set_timestamp(first + 3600);
    s.chest.enrol(&home(e, 2), &TAOLAGNARO, &Address::generate(e));
    let mut stories = Vec::new(e);
    for (n, m) in messages.into_iter().enumerate() {
        e.ledger().set_timestamp(sent(m.0, b"cap:") + 3700);
        let (doc, sigs) = load(e, m);
        let id = w.alerts.record(&doc, &sigs, &0);
        let alert = w.alerts.active(&id, &0);
        stories.push_back(alert.incidents);
        assert_eq!(alert.began, first);
        let pay = |n| code(s.chest.try_pay(&id, &0, &Vec::from_array(e, [home(e, n)])));
        // The second message calls the danger only possible; the third says it is here again.
        assert_eq!(pay(1), [0, Error::TooMild as u32, Error::PaidForThis as u32][n]);
        // This home joined after the first message, so no update can pay it.
        assert_eq!(pay(2), [Error::EnrolledTooLate as u32, Error::TooMild as u32, Error::EnrolledTooLate as u32][n]);
    }
    assert!(stories.iter().all(|s| s == stories.get(0).unwrap()));
    assert_eq!(s.chest.books().payments, 1);
}

#[test]
fn updates_are_tied_together_in_any_order() {
    let messages = [file!("madagascar-sea-1"), file!("madagascar-sea-2"), file!("madagascar-sea-3")];
    let w = world(sent(messages[2].0, b"cap:") + 60);
    let mut seen = Vec::new(&w.e);
    for n in [2, 0, 1] {
        let (doc, sigs) = load(&w.e, messages[n]);
        let id = w.alerts.record(&doc, &sigs, &0);
        // Only the newest is still in force.
        assert_eq!(code(w.alerts.try_active(&id, &0)), if n == 2 { 0 } else { 10 });
        if n == 2 {
            let alert = w.alerts.active(&id, &0);
            // It names the messages before it with their times, so the start is known without them.
            assert_eq!(alert.began, sent(messages[0].0, b"cap:"));
            seen.push_back(alert.incidents);
        }
    }
    let (doc, sigs) = load(&w.e, messages[2]);
    let id = w.alerts.record(&doc, &sigs, &0);
    assert_eq!(w.alerts.active(&id, &0).incidents, seen.get(0).unwrap());
    assert_eq!(seen.get(0).unwrap().len(), 1);
}
