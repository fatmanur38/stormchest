//! Money and enrolment, with a stand-in for the alerts contract so that any alert can be made.
extern crate std;
use super::*;
use soroban_sdk::{
    contract, contractimpl, symbol_short,
    testutils::{
        storage::{Instance as _, Persistent as _, Temporary as _},
        Address as _, Events, Ledger, MockAuth, MockAuthInvoke,
    },
    token::StellarAssetClient,
    vec, IntoVal,
};
use std::panic::{catch_unwind, AssertUnwindSafe};

const NOW: u64 = 1_800_000_000;
const HERE: Place = Place { lat: 100_000, lon: 100_000, country: 1 };
const ONE: i128 = 10_000_000;

#[contract]
struct AnyAlert;
#[contractimpl]
impl AnyAlert {
    pub fn set(e: Env, id: BytesN<32>, alert: Alert) {
        e.storage().persistent().set(&id, &alert)
    }
    pub fn active(e: Env, id: BytesN<32>, _info: u32) -> Alert {
        e.storage().persistent().get(&id).unwrap()
    }
}

/// A token whose transfers out of a chest always fail.
#[contract]
struct StuckToken;
#[contractimpl]
impl StuckToken {
    pub fn transfer(e: Env, from: Address, _to: Address, _amount: i128) {
        if e.storage().instance().get(&symbol_short!("stuck")) == Some(from) {
            panic!("frozen")
        }
    }
    pub fn stick(e: Env, who: Address) {
        e.storage().instance().set(&symbol_short!("stuck"), &who)
    }
    pub fn balance(_e: Env, _id: Address) -> i128 {
        0
    }
}

struct Town {
    e: Env,
    chest: ChestClient<'static>,
    token: TokenClient<'static>,
    alerts: Address,
    organiser: Address,
}

fn id(e: &Env, n: u32) -> BytesN<32> {
    let mut b = [0; 32];
    b[..4].copy_from_slice(&n.to_be_bytes());
    BytesN::from_array(e, &b)
}

fn town(change: impl Fn(&mut Rules)) -> Town {
    let e = Env::new_with_config(soroban_sdk::testutils::EnvTestConfig { capture_snapshot_at_drop: false });
    e.mock_all_auths();
    e.cost_estimate().budget().reset_unlimited();
    e.ledger().set_timestamp(NOW);
    let organiser = Address::generate(&e);
    let mut rules = Rules {
        name: String::from_str(&e, "Test chest"),
        organiser: organiser.clone(),
        witness: None,
        token: e.register_stellar_asset_contract_v2(Address::generate(&e)).address(),
        alerts: e.register(AnyAlert, ()),
        signers: 1,
        senders: Vec::new(&e),
        hazards: hazard::FLOOD,
        min_severity: 3,
        min_urgency: 3,
        min_certainty: 3,
        amount: 10 * ONE,
        payments_per_home: 3,
        cooldown: 3600,
        daily_limit: 50 * ONE,
        closes: NOW + 30 * 86400,
        grid: 1000,
        practice: false,
    };
    change(&mut rules);
    let chest = ChestClient::new(&e, &e.register(Chest, (rules.clone(),)));
    Town { token: TokenClient::new(&e, &rules.token), alerts: rules.alerts, chest, organiser, e }
}

impl Town {
    fn give(&self, amount: i128) -> Address {
        let donor = Address::generate(&self.e);
        StellarAssetClient::new(&self.e, &self.token.address).mint(&donor, &amount);
        self.chest.donate(&donor, &amount);
        donor
    }
    fn home(&self, n: u32) -> Address {
        let payee = Address::generate(&self.e);
        self.chest.enrol(&id(&self.e, n), &HERE, &payee);
        payee
    }
    /// An alert over `HERE`, sent now, about its own disaster `n` unless changed.
    fn alert(&self, n: u32, change: impl Fn(&mut Alert)) -> BytesN<32> {
        let e = &self.e;
        let sent = e.ledger().timestamp();
        let square = stormchest_shared::cap::polygon(b"0,0 0,2 2,2 2,0 0,0").unwrap();
        let mut alert = Alert {
            signers: 1,
            reference: id(e, n),
            sender: Bytes::new(e),
            event: Bytes::new(e),
            country: 1,
            hazards: hazard::FLOOD,
            incidents: vec![e, id(e, n)],
            began: sent,
            sent,
            expires: sent + 86400,
            severity: 3,
            urgency: 3,
            certainty: 3,
            areas: vec![e, Bytes::from_slice(e, &square)],
        };
        change(&mut alert);
        AnyAlertClient::new(e, &self.alerts).set(&id(e, n), &alert);
        id(e, n)
    }
    fn pay(&self, alert: &BytesN<32>, homes: &[u32]) -> Option<Error> {
        let mut list = Vec::new(&self.e);
        homes.iter().for_each(|n| list.push_back(id(&self.e, *n)));
        refusal(self.chest.try_pay(alert, &0, &list))
    }
    fn wait(&self, seconds: u64) {
        self.e.ledger().set_timestamp(self.e.ledger().timestamp() + seconds)
    }
    fn balanced(&self) {
        let b = self.chest.books();
        assert_eq!(b.donated, b.paid + b.returned + self.token.balance(&self.chest.address));
    }
}

fn refusal<T: core::fmt::Debug, C: core::fmt::Debug>(
    r: Result<Result<T, C>, Result<soroban_sdk::Error, soroban_sdk::InvokeError>>,
) -> Option<Error> {
    const ALL: [Error; 24] = [
        Error::BadRules,
        Error::Closed,
        Error::StillOpen,
        Error::BadAmount,
        Error::AlreadyEnrolled,
        Error::NotEnrolled,
        Error::NotSignedByAll,
        Error::OtherSender,
        Error::TooMild,
        Error::Outside,
        Error::EnrolledTooLate,
        Error::PaidEnough,
        Error::TooSoon,
        Error::DailyLimit,
        Error::NothingToTake,
        Error::OtherHazard,
        Error::UnknownHazard,
        Error::PaidForThis,
        Error::TooPrecise,
        Error::NotConfirmed,
        Error::AccountTaken,
        Error::OtherCountry,
        Error::StillCovered,
        Error::NoCountry,
    ];
    match r {
        Ok(_) => None,
        Err(Ok(err)) if err.is_type(soroban_sdk::xdr::ScErrorType::Contract) => Some(ALL[err.get_code() as usize - 101]),
        Err(other) => panic!("not a refusal by the chest: {other:?}"),
    }
}

#[test]
fn hazards_are_checked_before_anything_is_paid() {
    let t = town(|r| r.hazards = hazard::FLOOD | hazard::RAIN);
    t.give(100 * ONE);
    t.home(1);
    t.wait(60);
    for (n, hazards, expected) in [
        (1, 0, Some(Error::UnknownHazard)),
        (2, hazard::MARINE, Some(Error::OtherHazard)),
        (3, hazard::FLOOD | hazard::MARINE, Some(Error::OtherHazard)),
        (4, hazard::FLOOD | hazard::RAIN, None),
    ] {
        assert_eq!(t.pay(&t.alert(n, |a| a.hazards = hazards), &[1]), expected);
    }
    // Each kind of chest accepts its own hazard and refuses each of the others.
    for bit in 0..hazard::ALL.count_ones() {
        let t = town(|r| r.hazards = 1 << bit);
        t.give(100 * ONE);
        t.home(1);
        t.wait(60);
        for other in 0..hazard::ALL.count_ones() {
            let refused = (other != bit).then_some(Error::OtherHazard);
            assert_eq!(t.pay(&t.alert(other, |a| a.hazards = 1 << other), &[1]), refused);
        }
    }
}

#[test]
fn impossible_rules_are_refused() {
    type Change = fn(&mut Rules);
    let bad: [Change; 11] = [
        |r| r.amount = 0,
        |r| r.daily_limit = r.amount - 1,
        |r| r.payments_per_home = 0,
        |r| r.signers = 0,
        |r| r.closes = NOW,
        |r| r.hazards = 0,
        |r| r.hazards = hazard::ALL + 1,
        |r| r.hazards = u32::MAX,
        |r| r.grid = 0,
        |r| r.grid = 100_001,
        |r| r.name = String::from_str(r.name.env(), &"x".repeat(65)),
    ];
    for change in bad {
        assert!(catch_unwind(AssertUnwindSafe(|| town(change))).is_err());
    }
    // The last values that are still allowed.
    town(|r| (r.daily_limit, r.grid, r.name) = (r.amount, 100_000, String::from_str(r.name.env(), &"x".repeat(64))));
}

#[test]
fn a_disaster_pays_a_home_once_and_the_next_one_again() {
    let t = town(|r| (r.cooldown, r.hazards) = (0, hazard::FLOOD | hazard::WIND));
    t.give(100 * ONE);
    let payee = t.home(1);
    t.wait(60);
    let began = t.e.ledger().timestamp();
    assert_eq!(t.pay(&t.alert(1, |_| ()), &[1, 1]), Some(Error::PaidForThis));
    assert_eq!(t.pay(&t.alert(1, |_| ()), &[1]), None);
    t.wait(60);
    // An update, and a message that joins two disasters of which one was paid.
    assert_eq!(t.pay(&t.alert(2, |a| (a.incidents, a.began) = (vec![&t.e, id(&t.e, 1)], began)), &[1]), Some(Error::PaidForThis));
    assert_eq!(t.pay(&t.alert(3, |a| a.incidents = vec![&t.e, id(&t.e, 3), id(&t.e, 1)]), &[1]), Some(Error::PaidForThis));
    // A refused call leaves no mark, so disaster 3 alone can still pay.
    assert_eq!(t.pay(&t.alert(3, |a| a.hazards = hazard::WIND), &[1]), None);
    assert_eq!(t.token.balance(&payee), 20 * ONE);
    t.balanced();
}

#[test]
fn limits_per_home_per_day_and_between_payments() {
    let t = town(|_| ());
    t.give(1000 * ONE);
    (1..=7).for_each(|n| drop(t.home(n)));
    t.wait(60);
    assert_eq!(t.pay(&t.alert(1, |_| ()), &[1, 2, 3, 4, 5, 6]), Some(Error::DailyLimit));
    assert_eq!(t.chest.books().payments, 0);
    let brief = t.e.ledger().timestamp() + 60;
    assert_eq!(t.pay(&t.alert(1, |a| a.expires = brief), &[1, 2, 3, 4, 5]), None);
    assert_eq!(t.pay(&t.alert(1, |_| ()), &[6]), Some(Error::DailyLimit));
    assert_eq!(t.pay(&t.alert(2, |_| ()), &[1]), Some(Error::StillCovered));
    t.wait(60);
    assert_eq!(t.pay(&t.alert(2, |_| ()), &[1]), Some(Error::TooSoon));
    t.wait(86400);
    assert_eq!(t.pay(&t.alert(3, |_| ()), &[1]), None);
    t.wait(86400);
    assert_eq!(t.pay(&t.alert(4, |_| ()), &[1]), None);
    t.wait(86400);
    assert_eq!(t.pay(&t.alert(5, |_| ()), &[1]), Some(Error::PaidEnough));
    assert_eq!(t.pay(&t.alert(5, |_| ()), &[7]), None);
    t.balanced();
}

#[test]
fn a_home_enrolled_after_the_disaster_began_is_not_paid() {
    let t = town(|_| ());
    t.give(100 * ONE);
    let began = t.e.ledger().timestamp();
    t.home(1);
    t.wait(3600);
    assert_eq!(t.pay(&t.alert(1, |a| a.began = began), &[1]), Some(Error::EnrolledTooLate));
    assert_eq!(t.pay(&t.alert(1, |a| a.began = began + 1), &[1]), None);
}

#[test]
fn a_neighbouring_countrys_warning_does_not_pay() {
    let t = town(|_| ());
    t.give(100 * ONE);
    t.home(1);
    t.wait(60);
    // The area covers the home in both cases.
    assert_eq!(t.pay(&t.alert(1, |a| a.country = 2), &[1]), Some(Error::OtherCountry));
    // A message that names no country cannot vouch for one either.
    assert_eq!(t.pay(&t.alert(2, |a| a.country = 0), &[1]), Some(Error::OtherCountry));
    assert_eq!(t.pay(&t.alert(3, |_| ()), &[1]), None);
}

#[test]
fn a_home_without_a_country_is_only_for_practice() {
    let nowhere = Place { country: 0, ..HERE };
    let t = town(|_| ());
    let payee = Address::generate(&t.e);
    assert_eq!(refusal(t.chest.try_enrol(&id(&t.e, 1), &nowhere, &payee)), Some(Error::NoCountry));
    let t = town(|r| r.practice = true);
    t.give(100 * ONE);
    assert_eq!(refusal(t.chest.try_enrol(&id(&t.e, 1), &nowhere, &Address::generate(&t.e))), None);
    assert_eq!(t.pay(&t.alert(1, |a| a.country = 2), &[1]), None);
}

/// Agencies renew a warning as a fresh message that does not name the first.
#[test]
fn an_unlinked_renewal_pays_nothing_while_the_paid_warning_runs() {
    let t = town(|r| r.hazards = hazard::FLOOD | hazard::WIND);
    t.give(100 * ONE);
    t.home(1);
    t.wait(60);
    let first = t.e.ledger().timestamp();
    let paid = t.alert(1, |a| a.expires = first + 5 * 86400);
    assert_eq!(t.pay(&paid, &[1]), None);
    let until = t.chest.home(&id(&t.e, 1)).unwrap().covered;
    assert_eq!(until, first + 5 * 86400);

    // The waiting time of an hour is long over.
    t.wait(2 * 86400);
    assert_eq!(t.pay(&t.alert(2, |a| a.expires = first + 9 * 86400), &[1]), Some(Error::StillCovered));
    // One shared hazard is enough.
    assert_eq!(t.pay(&t.alert(3, |a| a.hazards = hazard::FLOOD | hazard::WIND), &[1]), Some(Error::StillCovered));
    // Another hazard is another disaster, and it does not shorten what is covered.
    assert_eq!(t.pay(&t.alert(4, |a| a.hazards = hazard::WIND), &[1]), None);
    assert_eq!(t.chest.home(&id(&t.e, 1)).unwrap().covered, until);
    t.wait(3600);
    assert_eq!(t.pay(&t.alert(5, |_| ()), &[1]), Some(Error::StillCovered));
    assert_eq!(t.pay(&t.alert(6, |a| a.hazards = hazard::WIND), &[1]), Some(Error::StillCovered));

    // The second it runs out, a new warning counts again.
    t.e.ledger().set_timestamp(until - 1);
    assert_eq!(t.pay(&t.alert(7, |_| ()), &[1]), Some(Error::StillCovered));
    t.e.ledger().set_timestamp(until);
    assert_eq!(t.pay(&t.alert(7, |_| ()), &[1]), None);
    assert_eq!(t.chest.home(&id(&t.e, 1)).unwrap().covered_for, hazard::FLOOD);
    t.balanced();
}

#[test]
fn enrolment_is_once_by_the_organiser_and_never_exact() {
    let t = town(|_| ());
    let e = &t.e;
    let payee = t.home(1);
    let other = Address::generate(e);
    let enrol = |n, lat, lon| refusal(t.chest.try_enrol(&id(e, n), &Place { lat, lon, country: 1 }, &other));
    assert_eq!(enrol(1, 0, 0), Some(Error::AlreadyEnrolled));
    assert_eq!(enrol(2, 100_001, 100_000), Some(Error::TooPrecise));
    assert_eq!(enrol(2, 100_000, -99_999), Some(Error::TooPrecise));
    assert_eq!(enrol(2, -101_000, -99_000), None);
    assert_eq!(e.events().all().filter_by_contract(&t.chest.address).events().len(), 1);
    assert_eq!(t.chest.home(&id(e, 2)).unwrap().since, NOW);
    assert_eq!(t.chest.books().homes, 2);

    assert_eq!(refusal(t.chest.try_enrol(&id(e, 3), &HERE, &payee)), Some(Error::AccountTaken));
    assert_eq!(refusal(t.chest.try_enrol(&id(e, 3), &HERE, &t.organiser)), Some(Error::AccountTaken));
    let payee = Address::generate(e);
    let try_as = |who: &Address| {
        let args = (id(e, 3), HERE, payee.clone()).into_val(e);
        let invoke = MockAuthInvoke { contract: &t.chest.address, fn_name: "enrol", args, sub_invokes: &[] };
        t.chest.mock_auths(&[MockAuth { address: who, invoke: &invoke }]).try_enrol(&id(e, 3), &HERE, &payee).is_ok()
    };
    assert!(!try_as(&Address::generate(e)));
    assert!(try_as(&t.organiser));
}

/// With a witness, the organiser alone cannot turn homes that do not exist into money.
#[test]
fn a_home_counts_only_from_the_moment_the_witness_confirms_it() {
    let witness = std::cell::RefCell::new(None);
    let t = town(|r| {
        let w = Address::generate(r.organiser.env());
        *witness.borrow_mut() = Some(w.clone());
        r.witness = Some(w);
    });
    let (e, witness) = (&t.e, witness.into_inner().unwrap());
    t.give(100 * ONE);
    t.home(1);
    t.home(2);
    assert_eq!(t.chest.books().homes, 0);
    t.wait(60);
    assert_eq!(t.pay(&t.alert(1, |_| ()), &[1]), Some(Error::NotConfirmed));

    let one = vec![e, id(e, 1)];
    let try_as = |who: &Address| {
        let invoke = MockAuthInvoke { contract: &t.chest.address, fn_name: "confirm", args: (one.clone(),).into_val(e), sub_invokes: &[] };
        t.chest.mock_auths(&[MockAuth { address: who, invoke: &invoke }]).try_confirm(&one).is_ok()
    };
    assert!(!try_as(&t.organiser));
    assert!(try_as(&witness));
    e.mock_all_auths();
    assert_eq!(t.chest.books().homes, 1);
    assert_eq!(refusal(t.chest.try_confirm(&one)), Some(Error::AlreadyEnrolled));
    assert_eq!(refusal(t.chest.try_confirm(&vec![e, id(e, 9)])), Some(Error::NotEnrolled));

    // The disaster of alert 1 had begun before the witness confirmed.
    assert_eq!(t.pay(&id(e, 1), &[1]), Some(Error::EnrolledTooLate));
    t.wait(60);
    assert_eq!(t.pay(&t.alert(2, |_| ()), &[1, 2]), Some(Error::NotConfirmed));
    assert_eq!(t.pay(&id(e, 2), &[1]), None);
    assert_eq!(refusal(t.chest.try_enrol(&id(e, 3), &HERE, &witness)), Some(Error::AccountTaken));
    t.balanced();
}

#[test]
fn a_chest_without_a_witness_has_nobody_to_confirm_and_nobody_is_their_own() {
    let t = town(|_| ());
    t.home(1);
    assert_eq!(refusal(t.chest.try_confirm(&vec![&t.e, id(&t.e, 1)])), Some(Error::BadRules));
    let rules = Rules { witness: Some(t.organiser.clone()), ..t.chest.rules() };
    let made = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| t.e.register(Chest, (rules,))));
    assert!(made.is_err());
}

#[test]
fn an_empty_chest_or_a_failing_token_pays_nobody_and_forgets_nothing() {
    let t = town(|_| ());
    t.give(15 * ONE);
    let (a, b) = (t.home(1), t.home(2));
    t.wait(60);
    let list = vec![&t.e, id(&t.e, 1), id(&t.e, 2)];
    let alert = t.alert(1, |_| ());
    // Money for one home only: the whole call fails and the first home keeps its claim.
    assert!(t.chest.try_pay(&alert, &0, &list).is_err());
    assert_eq!((t.token.balance(&a), t.token.balance(&b)), (0, 0));
    assert_eq!(t.chest.books().payments, 0);
    assert_eq!(t.pay(&alert, &[1]), None);
    t.balanced();

    let t = town(|r| r.token = r.token.env().register_at(&Address::generate(r.token.env()), StuckToken, ()));
    t.chest.donate(&Address::generate(&t.e), &(100 * ONE));
    t.home(1);
    t.wait(60);
    StuckTokenClient::new(&t.e, &t.token.address).stick(&t.chest.address);
    let alert = t.alert(1, |_| ());
    assert!(t.chest.try_pay(&alert, &0, &vec![&t.e, id(&t.e, 1)]).is_err());
    assert_eq!(t.chest.home(&id(&t.e, 1)).unwrap().paid, 0);
    assert_eq!(t.chest.books().paid, 0);
}

#[test]
fn the_last_donor_empties_the_chest() {
    let t = town(|r| r.amount = 1);
    let donors = [t.give(1), t.give(1), t.give(1)];
    t.home(1);
    t.wait(60);
    assert_eq!(t.pay(&t.alert(1, |_| ()), &[1]), None);
    assert_eq!(refusal(t.chest.try_take_back(&donors[0])), Some(Error::StillOpen));
    t.wait(30 * 86400);
    assert_eq!(refusal(t.chest.try_donate(&donors[0], &1)), Some(Error::Closed));
    assert_eq!(t.pay(&t.alert(2, |_| ()), &[1]), Some(Error::Closed));
    // 2 units for 3 equal donors.
    assert_eq!(donors.each_ref().map(|d| t.chest.take_back(d)), [0, 1, 1]);
    assert_eq!(refusal(t.chest.try_take_back(&donors[1])), Some(Error::NothingToTake));
    assert_eq!((t.token.balance(&t.chest.address), t.chest.books().waiting), (0, 0));
    t.balanced();
}

#[test]
fn a_gift_without_a_name_is_shared_by_the_donors() {
    let t = town(|_| ());
    let (a, b) = (t.give(30), t.give(10));
    StellarAssetClient::new(&t.e, &t.token.address).mint(&t.chest.address, &40);
    t.wait(30 * 86400);
    assert_eq!((t.chest.take_back(&a), t.chest.take_back(&b)), (60, 20));
}

#[test]
fn amounts_near_the_limit_of_a_token_do_not_overflow() {
    let t = town(|_| ());
    let huge = i64::MAX as i128 / 2;
    let (a, b) = (t.give(huge), t.give(huge));
    t.wait(30 * 86400);
    assert_eq!((t.chest.take_back(&a), t.chest.take_back(&b)), (huge, huge));
}

#[test]
fn records_outlive_a_season() {
    let t = town(|_| ());
    let donor = t.give(100 * ONE);
    t.home(1);
    t.wait(60);
    t.pay(&t.alert(1, |_| ()), &[1]);
    t.e.as_contract(&t.chest.address, || {
        for key in [Key::Donor(donor), Key::Home(id(&t.e, 1)), Key::Claim(id(&t.e, 1), id(&t.e, 1))] {
            assert!(t.e.storage().persistent().get_ttl(&key) >= 120 * DAY - 1);
        }
    });
}

#[test]
fn the_daily_limit_lasts_a_calendar_day() {
    let t = town(|_| ());
    t.give(1000 * ONE);
    (1..=6).for_each(|n| drop(t.home(n)));
    t.wait(60);
    let alert = t.alert(1, |a| a.expires += 86400);
    assert_eq!(t.pay(&alert, &[1, 2, 3, 4, 5]), None);
    let day = Key::Day(t.e.ledger().timestamp() / 86400);
    let kept = t.e.as_contract(&t.chest.address, || t.e.storage().temporary().get_ttl(&day));
    assert!(kept >= 2 * DAY - 1);
    t.e.ledger().set_timestamp((NOW / 86400 + 1) * 86400 - 1);
    assert_eq!(t.pay(&alert, &[6]), Some(Error::DailyLimit));
    t.wait(1);
    assert_eq!(t.pay(&alert, &[6]), None);
}

#[test]
fn the_wait_between_payments_ends_on_the_second_and_never_delays_the_first() {
    let brief = |t: &Town, n| t.alert(n, |a| a.expires = a.sent + 1);
    let t = town(|_| ());
    t.give(100 * ONE);
    t.home(1);
    t.wait(60);
    assert_eq!(t.pay(&brief(&t, 1), &[1]), None);
    t.wait(3599);
    assert_eq!(t.pay(&brief(&t, 2), &[1]), Some(Error::TooSoon));
    t.wait(1);
    assert_eq!(t.pay(&brief(&t, 3), &[1]), None);

    let t = town(|r| r.cooldown = u64::MAX);
    t.give(100 * ONE);
    t.home(1);
    t.wait(60);
    assert_eq!(t.pay(&brief(&t, 1), &[1]), None);
    t.wait(20 * 86400);
    assert_eq!(t.pay(&brief(&t, 2), &[1]), Some(Error::TooSoon));
}

/// Long before a record runs out, the next use of it buys four months more.
#[test]
fn a_second_gift_renews_the_record_of_the_first() {
    let t = town(|_| ());
    let donor = t.give(ONE);
    StellarAssetClient::new(&t.e, &t.token.address).mint(&donor, &ONE);
    t.e.ledger().with_mut(|l| l.sequence_number += 91 * DAY);
    t.chest.donate(&donor, &ONE);
    let kept = t.e.as_contract(&t.chest.address, || t.e.storage().persistent().get_ttl(&Key::Donor(donor)));
    assert!(kept >= 120 * DAY - 1);
}

#[test]
fn reading_the_rules_keeps_a_chest_alive() {
    let t = town(|_| ());
    t.chest.rules();
    t.e.ledger().with_mut(|l| l.sequence_number += 91 * DAY);
    t.chest.rules();
    let kept = t.e.as_contract(&t.chest.address, || t.e.storage().instance().get_ttl());
    assert!(kept >= 120 * DAY - 1);
}

/// A donor whose share rounds down to nothing still leaves the books, even if the token is stuck.
#[test]
fn a_share_of_nothing_moves_no_money() {
    let t = town(|r| r.token = r.token.env().register_at(&Address::generate(r.token.env()), StuckToken, ()));
    let donor = Address::generate(&t.e);
    t.chest.donate(&donor, &ONE);
    StuckTokenClient::new(&t.e, &t.token.address).stick(&t.chest.address);
    t.wait(31 * 86400);
    assert_eq!(t.chest.take_back(&donor), 0);
    assert_eq!(t.chest.books().waiting, 0);
}

/// Many random seasons. The books must balance after every step.
#[test]
fn books_balance_whatever_happens() {
    let mut x = 88172645463325252u64;
    let mut roll = |n: u64| {
        x ^= x << 13;
        x ^= x >> 7;
        x ^= x << 17;
        x % n
    };
    for _ in 0..12 {
        let amount = 1 + roll(9_999) as i128;
        let cooldown = roll(3 * 86400);
        let t = town(|r| (r.amount, r.daily_limit, r.cooldown, r.payments_per_home) = (amount, amount * 4, cooldown, 2));
        (1..=6).for_each(|n| drop(t.home(n)));
        t.wait(60);
        let mut donors = std::vec![t.give(1 + roll(50_000) as i128)];
        for n in 0..25 {
            match roll(3) {
                0 => donors.push(t.give(1 + roll(50_000) as i128)),
                1 => t.wait(roll(86400)),
                _ => {
                    let alert = t.alert(roll(4) as u32, |a| a.began = NOW + 1);
                    let _ = t.chest.try_pay(&alert, &0, &vec![&t.e, id(&t.e, 1 + (n + roll(6) as u32) % 6)]);
                }
            }
            t.balanced();
        }
        let b = t.chest.books();
        assert_eq!(b.paid, b.payments as i128 * amount);
        t.wait(31 * 86400);
        for d in &donors {
            let fair = t.chest.donation(d) * (b.donated - b.paid) / b.donated;
            let got = t.chest.take_back(d);
            assert!((got - fair).abs() <= donors.len() as i128, "{got} is far from {fair}");
            t.balanced();
        }
        assert_eq!(t.token.balance(&t.chest.address), 0);
    }
}

/// Not a promise of the contract: it checks when a home was enrolled, not when money came.
/// The time of every gift is public, so anyone can see which came first.
#[test]
fn money_given_after_the_alert_pays_a_home_enrolled_before_it() {
    let t = town(|_| ());
    let payee = t.home(1);
    t.wait(60);
    let alert = t.alert(1, |_| ());
    t.wait(3600);
    t.give(100 * ONE);
    assert_eq!(t.pay(&alert, &[1]), None);
    assert_eq!(t.token.balance(&payee), 10 * ONE);
    t.balanced();
}

#[test]
fn a_home_named_twice_in_one_call_pays_nobody() {
    let t = town(|_| ());
    t.give(100 * ONE);
    let payees = [t.home(1), t.home(2)];
    t.wait(60);
    let alert = t.alert(1, |_| ());
    assert_eq!(t.pay(&alert, &[1, 2, 1]), Some(Error::PaidForThis));
    assert!(payees.iter().all(|p| t.token.balance(p) == 0));
    assert_eq!((t.chest.books().payments, t.chest.home(&id(&t.e, 1)).unwrap().paid), (0, 0));
    assert_eq!(t.pay(&alert, &[1, 2]), None);
    t.balanced();
}

#[test]
fn the_last_second_pays_and_the_closing_second_refunds() {
    let t = town(|r| r.closes = NOW + 1000);
    let donor = t.give(100 * ONE);
    (1..=2).for_each(|n| drop(t.home(n)));
    t.wait(999);
    let alert = t.alert(1, |_| ());
    assert_eq!(t.pay(&alert, &[1]), None);
    assert_eq!(refusal(t.chest.try_take_back(&donor)), Some(Error::StillOpen));
    t.wait(1);
    assert_eq!(t.pay(&alert, &[2]), Some(Error::Closed));
    assert_eq!(t.chest.take_back(&donor), 90 * ONE);
    assert_eq!(refusal(t.chest.try_take_back(&donor)), Some(Error::NothingToTake));
    t.balanced();
}

/// A chest with less money than homes pays in the order of the calls. That is a fact, not fairness.
#[test]
fn a_short_chest_pays_whoever_is_asked_for_first() {
    let t = town(|_| ());
    t.give(25 * ONE);
    let payees = [t.home(1), t.home(2), t.home(3)];
    t.wait(60);
    let alert = t.alert(1, |_| ());
    assert_eq!((t.pay(&alert, &[3]), t.pay(&alert, &[1])), (None, None));
    assert!(t.chest.try_pay(&alert, &0, &vec![&t.e, id(&t.e, 2)]).is_err());
    assert_eq!(payees.map(|p| t.token.balance(&p)), [10 * ONE, 0, 10 * ONE]);
    t.balanced();
}
