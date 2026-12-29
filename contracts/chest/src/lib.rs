#![no_std]
//! Donations that leave only when an official alert covers an enrolled home.
//! Whatever no alert has used goes back to the donors after the season.
use soroban_sdk::{
    contract, contractclient, contracterror, contractevent, contractimpl, contracttype, panic_with_error, token::TokenClient, Address,
    Bytes, BytesN, Env, String, Vec, I256,
};
pub use stormchest_shared::{at_home, covers, hazard, Alert, Place};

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
    pub name: String,
    /// Enrols homes and says which account each is paid to. Has no way to withdraw.
    pub organiser: Address,
    /// A second person who must confirm each home before it can be paid. Without one, donors
    /// trust the organiser alone not to enrol homes that do not exist.
    pub witness: Option<Address>,
    pub token: Address,
    pub alerts: Address,
    /// Issuers that must all have signed, as a bit mask.
    pub signers: u32,
    /// Alert senders that count. Empty means any sender of those issuers.
    pub senders: Vec<Bytes>,
    /// Hazards this chest pays for, as a bit mask of `hazard`. An alert must be about these only.
    pub hazards: u32,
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
    /// Homes may only be stored on a grid this coarse, in 1e-5 degrees. 1000 is about a
    /// kilometre, so the public ledger never holds a front door.
    pub grid: u32,
    /// A practice chest also pays homes enrolled after the disaster began, and takes homes
    /// without a country.
    pub practice: bool,
}

#[contracttype]
#[derive(Clone)]
pub struct Home {
    pub place: Place,
    pub payee: Address,
    /// When the home was enrolled or, in a chest with a witness, confirmed.
    pub since: u64,
    pub confirmed: bool,
    pub paid: u32,
    pub last: u64,
    /// When the last warning this home was paid for runs out, and its hazards. Until then no
    /// other warning about the same hazard pays, even if it does not name the first.
    pub covered: u64,
    pub covered_for: u32,
}

#[contracttype]
pub enum Key {
    Rules,
    Books,
    Home(BytesN<32>),
    /// Set once an account belongs to a home, so that no account is paid for two.
    Payee(Address),
    /// Set once a home was paid for a disaster.
    Claim(BytesN<32>, BytesN<32>),
    Donor(Address),
    Day(u64),
}

/// Everything that went in and out. At any time, with no gifts sent to the contract
/// directly: donated = paid + returned + what the contract holds.
#[contracttype]
#[derive(Clone, Default, Debug, PartialEq)]
pub struct Books {
    pub donated: i128,
    pub paid: i128,
    pub returned: i128,
    /// Donations whose donors have not taken their share back yet.
    pub waiting: i128,
    /// Homes that can be paid. Those waiting for the witness are not counted.
    pub homes: u32,
    pub payments: u32,
}

/// Numbered from 101, because a refusal by the alerts contract passes through `pay`
/// with its own number, 1 to 10.
#[contracterror]
#[derive(Copy, Clone, Debug, PartialEq)]
pub enum Error {
    BadRules = 101,
    Closed = 102,
    StillOpen = 103,
    BadAmount = 104,
    AlreadyEnrolled = 105,
    NotEnrolled = 106,
    NotSignedByAll = 107,
    OtherSender = 108,
    TooMild = 109,
    Outside = 110,
    EnrolledTooLate = 111,
    PaidEnough = 112,
    TooSoon = 113,
    DailyLimit = 114,
    NothingToTake = 115,
    OtherHazard = 116,
    UnknownHazard = 117,
    PaidForThis = 118,
    TooPrecise = 119,
    NotConfirmed = 120,
    AccountTaken = 121,
    OtherCountry = 122,
    StillCovered = 123,
    NoCountry = 124,
}

#[contractevent]
pub struct Donated {
    #[topic]
    pub donor: Address,
    pub amount: i128,
}

/// The organiser's public receipt for one home.
#[contractevent]
pub struct Enrolled {
    #[topic]
    pub home: BytesN<32>,
    pub since: u64,
}

/// The witness's public receipt for one home.
#[contractevent]
pub struct Confirmed {
    #[topic]
    pub home: BytesN<32>,
    pub since: u64,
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
            || !hazard::allows(hazard::ALL, rules.hazards)
            || rules.grid == 0
            || rules.grid > 100_000
            || rules.name.len() > 64
            || rules.closes <= e.ledger().timestamp()
            || rules.witness.as_ref() == Some(&rules.organiser)
        {
            panic_with_error!(&e, Error::BadRules)
        }
        e.storage().instance().set(&Key::Rules, &rules);
        e.storage().instance().set(&Key::Books, &Books::default());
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
        Self::book(&e, |b| {
            b.donated += amount;
            b.waiting += amount;
        });
        TokenClient::new(&e, &rules.token).transfer(&donor, e.current_contract_address(), &amount);
        Donated { donor, amount }.publish(&e);
    }

    /// `home` is a random number, never a name. Everything here is public.
    pub fn enrol(e: Env, home: BytesN<32>, place: Place, payee: Address) {
        let rules = Self::open(&e);
        rules.organiser.require_auth();
        if place.lat % rules.grid as i32 != 0 || place.lon % rules.grid as i32 != 0 {
            panic_with_error!(&e, Error::TooPrecise)
        }
        if place.country == 0 && !rules.practice {
            panic_with_error!(&e, Error::NoCountry)
        }
        let key = Key::Home(home.clone());
        if e.storage().persistent().has(&key) {
            panic_with_error!(&e, Error::AlreadyEnrolled)
        }
        let taken = Key::Payee(payee.clone());
        if e.storage().persistent().has(&taken) || payee == rules.organiser || rules.witness.as_ref() == Some(&payee) {
            panic_with_error!(&e, Error::AccountTaken)
        }
        e.storage().persistent().set(&taken, &());
        keep(&e, &taken);
        let since = e.ledger().timestamp();
        let confirmed = rules.witness.is_none();
        e.storage().persistent().set(&key, &Home { place, payee, since, confirmed, paid: 0, last: 0, covered: 0, covered_for: 0 });
        keep(&e, &key);
        if confirmed {
            Self::book(&e, |b| b.homes += 1);
        }
        Enrolled { home, since }.publish(&e);
    }

    /// The witness vouches for homes the organiser enrolled. They count from now on, so a
    /// disaster that has already begun is not paid for.
    pub fn confirm(e: Env, homes: Vec<BytesN<32>>) {
        let rules = Self::open(&e);
        rules.witness.unwrap_or_else(|| panic_with_error!(&e, Error::BadRules)).require_auth();
        let since = e.ledger().timestamp();
        for id in homes.iter() {
            let key = Key::Home(id.clone());
            let mut home: Home = e.storage().persistent().get(&key).unwrap_or_else(|| panic_with_error!(&e, Error::NotEnrolled));
            if home.confirmed {
                panic_with_error!(&e, Error::AlreadyEnrolled)
            }
            home.confirmed = true;
            home.since = since;
            e.storage().persistent().set(&key, &home);
            keep(&e, &key);
            Confirmed { home: id, since }.publish(&e);
        }
        Self::book(&e, |b| b.homes += homes.len());
    }

    /// Anyone can call this. All the listed homes are paid, or none.
    ///
    /// A home is paid once per disaster, however many updates the publisher sends, and once
    /// per hazard while the warning it was paid for runs.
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
        if alert.hazards == 0 {
            fail(Error::UnknownHazard)
        }
        if !hazard::allows(rules.hazards, alert.hazards) {
            fail(Error::OtherHazard)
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
            if !home.confirmed {
                fail(Error::NotConfirmed)
            }
            if !rules.practice && home.since >= alert.began {
                fail(Error::EnrolledTooLate)
            }
            for i in alert.incidents.iter() {
                let claim = Key::Claim(id.clone(), i);
                if e.storage().persistent().has(&claim) {
                    fail(Error::PaidForThis)
                }
                e.storage().persistent().set(&claim, &now);
                keep(&e, &claim);
            }
            if now < home.covered && home.covered_for & alert.hazards != 0 {
                fail(Error::StillCovered)
            }
            if home.paid >= rules.payments_per_home {
                fail(Error::PaidEnough)
            }
            if home.paid > 0 && now < home.last.saturating_add(rules.cooldown) {
                fail(Error::TooSoon)
            }
            if !covers(&alert, &home.place) {
                fail(Error::Outside)
            }
            if !at_home(&alert, &home.place) {
                fail(Error::OtherCountry)
            }
            spent += rules.amount;
            if spent > rules.daily_limit {
                fail(Error::DailyLimit)
            }
            home.paid += 1;
            home.last = now;
            // A payment for another hazard in the meantime adds to what is covered.
            home.covered_for = if now < home.covered { home.covered_for | alert.hazards } else { alert.hazards };
            home.covered = home.covered.max(alert.expires);
            e.storage().persistent().set(&key, &home);
            keep(&e, &key);
            token.transfer(&e.current_contract_address(), &home.payee, &rules.amount);
            Paid { home: id, alert: alert_id.clone(), amount: rules.amount }.publish(&e);
        }
        Self::book(&e, |b| {
            b.payments += homes.len();
            b.paid += rules.amount * homes.len() as i128;
        });
        e.storage().temporary().set(&day, &spent);
        e.storage().temporary().extend_ttl(&day, 2 * DAY, 2 * DAY);
    }

    /// After closing, a donor's share of what is left. Can only go to the donor.
    ///
    /// The share is rounded down and the rest stays for the donors after, so the last
    /// one empties the chest. Only money sent to the contract without `donate`, after the
    /// last donor left, has no owner and stays.
    pub fn take_back(e: Env, donor: Address) -> i128 {
        let rules = Self::rules(e.clone());
        if e.ledger().timestamp() < rules.closes {
            panic_with_error!(&e, Error::StillOpen)
        }
        let key = Key::Donor(donor.clone());
        let given: i128 = e.storage().persistent().get(&key).unwrap_or_else(|| panic_with_error!(&e, Error::NothingToTake));
        let token = TokenClient::new(&e, &rules.token);
        let this = e.current_contract_address();
        let wide = |n: i128| I256::from_i128(&e, n);
        let waiting = Self::books(e.clone()).waiting;
        let amount = wide(given).mul(&wide(token.balance(&this))).div(&wide(waiting)).to_i128().unwrap();
        e.storage().persistent().remove(&key);
        Self::book(&e, |b| {
            b.waiting -= given;
            b.returned += amount;
        });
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

    /// What a donor gave and has not taken back.
    pub fn donation(e: Env, donor: Address) -> i128 {
        e.storage().persistent().get(&Key::Donor(donor)).unwrap_or(0)
    }

    pub fn books(e: Env) -> Books {
        e.storage().instance().get(&Key::Books).unwrap()
    }
}

impl Chest {
    fn book(e: &Env, change: impl FnOnce(&mut Books)) {
        let mut books = Self::books(e.clone());
        change(&mut books);
        e.storage().instance().set(&Key::Books, &books);
    }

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
#[cfg(test)]
mod test_money;
