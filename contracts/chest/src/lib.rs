#![no_std]
//! Donations that leave only when an official alert covers an enrolled home.
//! Whatever no alert has used goes back to the donors after the season.
use soroban_sdk::{
    contract, contractclient, contracterror, contractevent, contractimpl, contracttype, panic_with_error,
    token::TokenClient, Address, Bytes, BytesN, Env, Vec,
};
pub use stormchest_shared::{covers, Alert, Place};

#[contractclient(name = "AlertsClient")]
pub trait AlertsInterface {
    fn active(e: Env, id: BytesN<32>, info: u32) -> Alert;
}

#[contract]
pub struct Chest;

/// Fixed when the chest is created. Nobody can change it later.
#[contracttype]
#[derive(Clone)]
pub struct Rules {
    /// Enrols homes. Cannot move money.
    pub organiser: Address,
    pub token: Address,
    pub alerts: Address,
    /// Issuers that must all have signed, as a bit mask.
    pub signers: u32,
    /// Alert senders that count. Empty means any sender of those issuers.
    pub senders: Vec<Bytes>,
    pub min_severity: u32,
    pub min_urgency: u32,
    pub min_certainty: u32,
    pub amount: i128,
    pub payments_per_home: u32,
    /// Seconds between two payments to one home.
    pub cooldown: u64,
    pub daily_limit: i128,
    /// Payments stop and donors can take back what is left.
    pub closes: u64,
    /// A practice chest also pays homes enrolled after the alert was sent.
    pub practice: bool,
}

#[contracttype]
#[derive(Clone)]
pub struct Home {
    pub place: Place,
    pub payee: Address,
    pub since: u64,
    pub paid: u32,
    pub last: u64,
}

#[contracttype]
pub enum Key {
    Rules,
    Total,
    Left,
    Home(BytesN<32>),
    Donor(Address),
    Day(u64),
}

#[contracterror]
#[derive(Copy, Clone, Debug, PartialEq)]
pub enum Error {
    BadRules = 1,
    Closed = 2,
    StillOpen = 3,
    BadAmount = 4,
    AlreadyEnrolled = 5,
    NotEnrolled = 6,
    NotSignedByAll = 7,
    OtherSender = 8,
    TooMild = 9,
    Outside = 10,
    EnrolledTooLate = 11,
    PaidEnough = 12,
    TooSoon = 13,
    DailyLimit = 14,
    NothingToTake = 15,
}

#[contractevent]
pub struct Donated {
    #[topic]
    pub donor: Address,
    pub amount: i128,
}

#[contractevent]
pub struct Paid {
    #[topic]
    pub home: BytesN<32>,
    #[topic]
    pub alert: BytesN<32>,
    pub amount: i128,
}

#[contractevent]
pub struct Returned {
    #[topic]
    pub donor: Address,
    pub amount: i128,
}

const DAY: u32 = 17280;

fn keep(e: &Env, key: &Key) {
    e.storage().persistent().extend_ttl(key, 30 * DAY, 120 * DAY);
}

#[contractimpl]
impl Chest {
    pub fn __constructor(e: Env, rules: Rules) {
        if rules.amount <= 0
            || rules.daily_limit < rules.amount
            || rules.payments_per_home == 0
            || rules.signers == 0
            || rules.closes <= e.ledger().timestamp()
        {
            panic_with_error!(&e, Error::BadRules)
        }
        e.storage().instance().set(&Key::Rules, &rules);
        e.storage().instance().set(&Key::Total, &0i128);
    }

    pub fn donate(e: Env, donor: Address, amount: i128) {
        donor.require_auth();
        let rules = Self::open(&e);
        if amount <= 0 {
            panic_with_error!(&e, Error::BadAmount)
        }
        let key = Key::Donor(donor.clone());
        let given: i128 = e.storage().persistent().get(&key).unwrap_or(0);
        e.storage().persistent().set(&key, &(given + amount));
        keep(&e, &key);
        let total: i128 = e.storage().instance().get(&Key::Total).unwrap();
        e.storage().instance().set(&Key::Total, &(total + amount));
        TokenClient::new(&e, &rules.token).transfer(&donor, &e.current_contract_address(), &amount);
        Donated { donor, amount }.publish(&e);
    }

    pub fn enrol(e: Env, home: BytesN<32>, place: Place, payee: Address) {
        let rules = Self::open(&e);
        rules.organiser.require_auth();
        let key = Key::Home(home);
        if e.storage().persistent().has(&key) {
            panic_with_error!(&e, Error::AlreadyEnrolled)
        }
        let since = e.ledger().timestamp();
        e.storage().persistent().set(&key, &Home { place, payee, since, paid: 0, last: 0 });
        keep(&e, &key);
    }

    /// Anyone can call this. All the listed homes are paid, or none.
    pub fn pay(e: Env, alert_id: BytesN<32>, info: u32, homes: Vec<BytesN<32>>) {
        let fail = |err: Error| -> ! { panic_with_error!(&e, err) };
        let rules = Self::open(&e);
        let alert = AlertsClient::new(&e, &rules.alerts).active(&alert_id, &info);
        if alert.signers & rules.signers != rules.signers {
            fail(Error::NotSignedByAll)
        }
        if !rules.senders.is_empty() && !rules.senders.contains(&alert.sender) {
            fail(Error::OtherSender)
        }
        if alert.severity < rules.min_severity || alert.urgency < rules.min_urgency || alert.certainty < rules.min_certainty {
            fail(Error::TooMild)
        }
        let now = e.ledger().timestamp();
        let day = Key::Day(now / 86400);
        let mut spent: i128 = e.storage().temporary().get(&day).unwrap_or(0);
        let token = TokenClient::new(&e, &rules.token);
        for id in homes.iter() {
            let key = Key::Home(id.clone());
            let mut home: Home = e.storage().persistent().get(&key).unwrap_or_else(|| fail(Error::NotEnrolled));
            if !rules.practice && home.since >= alert.sent {
                fail(Error::EnrolledTooLate)
            }
            if home.paid >= rules.payments_per_home {
                fail(Error::PaidEnough)
            }
            if home.paid > 0 && now < home.last + rules.cooldown {
                fail(Error::TooSoon)
            }
            if !covers(&alert, &home.place) {
                fail(Error::Outside)
            }
            spent += rules.amount;
            if spent > rules.daily_limit {
                fail(Error::DailyLimit)
            }
            home.paid += 1;
            home.last = now;
            e.storage().persistent().set(&key, &home);
            keep(&e, &key);
            token.transfer(&e.current_contract_address(), &home.payee, &rules.amount);
            Paid { home: id, alert: alert_id.clone(), amount: rules.amount }.publish(&e);
        }
        e.storage().temporary().set(&day, &spent);
        e.storage().temporary().extend_ttl(&day, 2 * DAY, 2 * DAY);
    }

    /// After closing, a donor's share of what is left. Can only go to the donor.
    pub fn take_back(e: Env, donor: Address) -> i128 {
        let rules = Self::rules(e.clone());
        if e.ledger().timestamp() < rules.closes {
            panic_with_error!(&e, Error::StillOpen)
        }
        let key = Key::Donor(donor.clone());
        let given: i128 = e.storage().persistent().get(&key).unwrap_or_else(|| panic_with_error!(&e, Error::NothingToTake));
        let token = TokenClient::new(&e, &rules.token);
        let this = e.current_contract_address();
        let left: i128 = e.storage().instance().get(&Key::Left).unwrap_or_else(|| {
            let left = token.balance(&this);
            e.storage().instance().set(&Key::Left, &left);
            left
        });
        let total: i128 = e.storage().instance().get(&Key::Total).unwrap();
        let amount = given * left / total;
        e.storage().persistent().remove(&key);
        if amount > 0 {
            token.transfer(&this, &donor, &amount);
        }
        Returned { donor, amount }.publish(&e);
        amount
    }

    pub fn rules(e: Env) -> Rules {
        e.storage().instance().extend_ttl(30 * DAY, 120 * DAY);
        e.storage().instance().get(&Key::Rules).unwrap()
    }

    pub fn home(e: Env, home: BytesN<32>) -> Option<Home> {
        e.storage().persistent().get(&Key::Home(home))
    }

    pub fn total(e: Env) -> i128 {
        e.storage().instance().get(&Key::Total).unwrap()
    }
}

impl Chest {
    fn open(e: &Env) -> Rules {
        let rules = Self::rules(e.clone());
        if e.ledger().timestamp() >= rules.closes {
            panic_with_error!(e, Error::Closed)
        }
        rules
    }
}

#[cfg(test)]
mod test;
