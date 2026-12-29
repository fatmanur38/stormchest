#![no_std]
//! Example of another product on the same alerts: a loan that gives its borrower
//! more time while an official severe alert covers the borrower's home.
use soroban_sdk::{
    contract, contractclient, contracterror, contractevent, contractimpl, contracttype, panic_with_error, Address, BytesN, Env,
};
use stormchest_shared::{at_home, covers, hazard, Alert, Place};

#[contractclient(name = "AlertsClient")]
pub trait AlertsInterface {
    fn active(e: Env, id: BytesN<32>, info: u32) -> Alert;
}

#[contract]
pub struct Grace;

#[contracttype]
#[derive(Clone)]
pub struct Loan {
    pub alerts: Address,
    /// Issuers that must have signed, as a bit mask.
    pub signers: u32,
    /// Hazards that count, as a bit mask of `hazard`.
    pub hazards: u32,
    pub home: Place,
    pub due: u64,
    /// Seconds added by an alert.
    pub grace: u64,
    pub extensions_left: u32,
}

#[contracttype]
pub enum Key {
    Loan,
    Used(BytesN<32>),
}

#[contracterror]
#[derive(Copy, Clone, Debug, PartialEq)]
pub enum Error {
    NotCovered = 201,
    AlreadyUsed = 202,
    NoneLeft = 203,
    TooLate = 204,
    OtherHazard = 205,
}

#[contractevent]
pub struct Extended {
    #[topic]
    pub alert: BytesN<32>,
    pub from: u64,
    pub to: u64,
}

#[contractimpl]
impl Grace {
    pub fn __constructor(e: Env, loan: Loan) {
        e.storage().instance().set(&Key::Loan, &loan);
    }

    /// Anyone may call this. The lender cannot stop it, and one disaster counts once,
    /// even when the publisher updates its alert.
    pub fn extend(e: Env, alert_id: BytesN<32>, info: u32) -> u64 {
        let fail = |err: Error| -> ! { panic_with_error!(&e, err) };
        let mut loan = Self::loan(e.clone());
        let alert = AlertsClient::new(&e, &loan.alerts).active(&alert_id, &info);
        if e.ledger().timestamp() > loan.due {
            fail(Error::TooLate)
        }
        if loan.extensions_left == 0 {
            fail(Error::NoneLeft)
        }
        if !hazard::allows(loan.hazards, alert.hazards) {
            fail(Error::OtherHazard)
        }
        if alert.signers & loan.signers != loan.signers || alert.severity < 3 || !at_home(&alert, &loan.home) || !covers(&alert, &loan.home)
        {
            fail(Error::NotCovered)
        }
        for i in alert.incidents.iter() {
            let used = Key::Used(i);
            if e.storage().instance().has(&used) {
                fail(Error::AlreadyUsed)
            }
            e.storage().instance().set(&used, &true);
        }
        let from = loan.due;
        loan.due += loan.grace;
        loan.extensions_left -= 1;
        e.storage().instance().set(&Key::Loan, &loan);
        Extended { alert: alert_id, from, to: loan.due }.publish(&e);
        loan.due
    }

    pub fn loan(e: Env) -> Loan {
        e.storage().instance().get(&Key::Loan).unwrap()
    }
}

#[cfg(test)]
mod test {
    extern crate std;
    use super::*;
    use soroban_sdk::{testutils::Ledger, Bytes, Vec};
    use stormchest_alerts::{Alerts, AlertsClient as Registry, Issuer, Signature};

    #[test]
    fn a_real_alert_moves_the_due_date_once() {
        const SENT: u64 = 1797538094;
        let e = Env::new_with_config(soroban_sdk::testutils::EnvTestConfig { capture_snapshot_at_drop: false });
        e.cost_estimate().budget().reset_unlimited();
        e.ledger().set_timestamp(SENT + 60);
        let bytes = |b: &[u8]| Bytes::from_slice(&e, b);
        let issuer = Issuer {
            name: bytes(b"alert-hub.org"),
            modulus: BytesN::from_array(&e, include_bytes!("../../../fixtures/issuer-0.key")),
            before: bytes(include_bytes!("../../../fixtures/issuer-0.before")),
            after: bytes(include_bytes!("../../../fixtures/issuer-0.after")),
            prefix: bytes(b"cap:"),
        };
        let alerts = e.register(Alerts, (Vec::from_array(&e, [issuer]),));
        let sig: &[u8] = include_bytes!("../../../fixtures/paraguay-storm/signatures.bin");
        let value = BytesN::from_array(&e, sig[1..257].try_into().unwrap());
        let id = Registry::new(&e, &alerts).record(
            &bytes(include_bytes!("../../../fixtures/paraguay-storm/document.xml")),
            &Vec::from_array(&e, [Signature { issuer: 0, value }]),
            &0,
        );
        let due = SENT + 86400;
        let loan = |lat, lon| Loan {
            alerts: alerts.clone(),
            signers: 1,
            hazards: hazard::STORM,
            home: Place { lat, lon, country: 600 },
            due,
            grace: 604800,
            extensions_left: 2,
        };
        let near = GraceClient::new(&e, &e.register(Grace, (loan(-2561520, -5467872),)));
        assert_eq!(near.extend(&id, &0), due + 604800);
        assert!(near.try_extend(&id, &0).is_err());
        assert_eq!(near.loan().due, due + 604800);
        let far = GraceClient::new(&e, &e.register(Grace, (loan(5110000, 1700000),)));
        assert!(far.try_extend(&id, &0).is_err());
        assert_eq!(far.loan().due, due);
        let floods_only = Loan { hazards: hazard::FLOOD, ..loan(-2561520, -5467872) };
        let other = GraceClient::new(&e, &e.register(Grace, (floods_only,)));
        assert_eq!(other.try_extend(&id, &0), Err(Ok(Error::OtherHazard.into())));
    }
}
