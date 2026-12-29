#![no_std]
//! Types and geometry used by both contracts.
use soroban_sdk::{contracttype, Bytes, BytesN, Vec};

pub mod cap;
pub mod hazard;
mod hazard_codes;

#[cfg(test)]
extern crate std;

#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub struct Alert {
    /// Bit n is set when issuer n signed.
    pub signers: u32,
    /// SHA-256 of `sender,identifier,sent`, the form other alerts refer to.
    pub reference: BytesN<32>,
    pub sender: Bytes,
    pub event: Bytes,
    /// ISO 3166 number of the country that sent it, from the identifier. 0 when it names none.
    pub country: u32,
    /// Bit mask of `hazard`. 0 when the publisher named no hazard we know.
    pub hazards: u32,
    /// The disaster this alert belongs to: the reference of its first message. An
    /// update keeps it. More than one when an update joins separate disasters.
    pub incidents: Vec<BytesN<32>>,
    /// When the earliest message about this disaster was sent.
    pub began: u64,
    pub sent: u64,
    pub expires: u64,
    /// 0 unknown, 1 minor, 2 moderate, 3 severe, 4 extreme.
    pub severity: u32,
    /// 0 unknown, 1 past, 2 future, 3 expected, 4 immediate.
    pub urgency: u32,
    /// 0 unknown, 1 unlikely, 2 possible, 3 likely, 4 observed.
    pub certainty: u32,
    pub areas: Vec<Bytes>,
}

#[contracttype]
#[derive(Clone)]
pub struct Place {
    pub lat: i32,
    pub lon: i32,
    /// ISO 3166 number. 0 means that no country was given, and only the area counts.
    pub country: u32,
}

/// Whether the alert was sent by the place's own country. The area of an alert can reach across
/// a border, where another agency warns.
pub fn at_home(alert: &Alert, place: &Place) -> bool {
    place.country == 0 || place.country == alert.country
}

/// Whether a place lies in any area of the alert.
pub fn covers(alert: &Alert, place: &Place) -> bool {
    alert.areas.iter().any(|a| cap::inside(&a.to_alloc_vec(), place.lat, place.lon))
}
