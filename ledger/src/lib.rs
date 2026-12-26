//! A small private ledger around Stellar's own contract host.
//!
//! It runs the same contract bytes that are deployed on testnet, at any point in
//! time, without a network. That makes an expired alert repeatable without
//! weakening a single check in the deployed contracts.
//!
//! What differs from the network: there is one user, no consensus, no fee, and a
//! call is authorised by naming its source account instead of by a signature.
use soroban_env_host::{
    budget::Budget,
    e2e_invoke::{invoke_host_function_in_recording_mode, RecordingInvocationAuthMode},
    storage::{EntryWithLiveUntil, SnapshotSource},
    xdr::{
        AccountId, HostFunction, LedgerEntry, LedgerEntryData, LedgerKey, LedgerKeyAccount, LedgerKeyContractCode, LedgerKeyContractData, LedgerKeyTrustLine,
        Limits, ReadXdr, ScErrorType, SorobanCredentials, WriteXdr,
    },
    HostError, LedgerInfo,
};
use std::{cell::RefCell, collections::BTreeMap, fmt::Write, rc::Rc};

const PROTOCOL: u32 = 28;
/// SHA-256 of "Stormchest offline ledger", so nothing here can be mistaken for testnet.
const NETWORK: [u8; 32] = *b"stormchest offline ledger, local";
/// Testnet's limits for one transaction, and below its lifetimes of stored entries.
const MAX_CPU: u64 = 400_000_000;
const MAX_MEMORY: u64 = 40 * 1024 * 1024;
const SECONDS_PER_LEDGER: u64 = 5;

type Entries = BTreeMap<Vec<u8>, (LedgerEntry, Option<u32>)>;

#[derive(Default, Clone)]
pub struct Ledger(Rc<RefCell<Entries>>);

impl SnapshotSource for Ledger {
    fn get(&self, key: &Rc<LedgerKey>) -> Result<Option<EntryWithLiveUntil>, HostError> {
        let bytes = key.to_xdr(Limits::none()).expect("a key can be written");
        Ok(self.0.borrow().get(&bytes).map(|(entry, until)| (Rc::new(entry.clone()), *until)))
    }
}

pub struct Outcome {
    /// The returned value as XDR, or why the call failed.
    pub result: Result<Vec<u8>, Failure>,
    pub events: Vec<Vec<u8>>,
    pub cpu: u64,
    pub read_bytes: u32,
    pub write_bytes: u32,
}

#[derive(Debug, PartialEq)]
pub struct Failure {
    /// The contract's own error number, when a contract refused.
    pub code: Option<u32>,
    pub text: String,
}

fn key_of(entry: &LedgerEntry) -> Option<LedgerKey> {
    Some(match &entry.data {
        LedgerEntryData::Account(a) => LedgerKey::Account(LedgerKeyAccount { account_id: a.account_id.clone() }),
        LedgerEntryData::Trustline(t) => LedgerKey::Trustline(LedgerKeyTrustLine { account_id: t.account_id.clone(), asset: t.asset.clone() }),
        LedgerEntryData::ContractData(d) => LedgerKey::ContractData(LedgerKeyContractData { contract: d.contract.clone(), key: d.key.clone(), durability: d.durability }),
        LedgerEntryData::ContractCode(c) => LedgerKey::ContractCode(LedgerKeyContractCode { hash: c.hash.clone() }),
        _ => return None,
    })
}

impl Ledger {
    /// Puts an account, trustline or other entry in place without a transaction.
    pub fn put(&self, entry: LedgerEntry) -> bool {
        let Some(key) = key_of(&entry) else { return false };
        self.0.borrow_mut().insert(key.to_xdr(Limits::none()).unwrap(), (entry, None));
        true
    }

    pub fn entry(&self, key: &[u8]) -> Option<Vec<u8>> {
        self.0.borrow().get(key).map(|(e, _)| e.to_xdr(Limits::none()).unwrap())
    }

    /// Runs one call at `now`. With `keep` false nothing is stored, like a simulation.
    pub fn invoke(&self, now: u64, seed: [u8; 32], source: &AccountId, call: &HostFunction, keep: bool) -> Outcome {
        let info = LedgerInfo {
            protocol_version: PROTOCOL,
            sequence_number: (now / SECONDS_PER_LEDGER) as u32,
            timestamp: now,
            network_id: NETWORK,
            base_reserve: 5_000_000,
            min_temp_entry_ttl: 720,
            min_persistent_entry_ttl: 120_960,
            max_entry_ttl: 3_110_400,
        };
        let budget = Budget::default();
        budget.reset_limits(MAX_CPU, MAX_MEMORY).expect("limits can be set");
        let failed = |code, text| Outcome { result: Err(Failure { code, text }), events: vec![], cpu: budget.get_cpu_insns_consumed().unwrap_or(0), read_bytes: 0, write_bytes: 0 };
        let ran = invoke_host_function_in_recording_mode(
            &budget, false, call, source, RecordingInvocationAuthMode::recording(false, false), info, Rc::new(self.clone()), seed, &mut vec![],
        );
        let ran = match ran {
            Ok(r) => r,
            Err(e) => return failed(None, format!("{:?}", e.error)),
        };
        let value = match ran.invoke_result {
            Ok(v) => v.to_xdr(Limits::none()).unwrap(),
            Err(e) => {
                let code = e.error.is_type(ScErrorType::Contract).then(|| e.error.get_code());
                return failed(code, format!("{:?}", e.error));
            }
        };
        // On the network somebody else's consent needs that person's signature. Here only the source consents.
        if ran.auth.iter().any(|a| a.credentials != SorobanCredentials::SourceAccount) {
            return failed(None, "missing authorisation".into());
        }
        if keep {
            let mut all = self.0.borrow_mut();
            for change in &ran.ledger_changes {
                let until = change.ttl_change.as_ref().map(|t| t.new_live_until_ledger);
                if let Some(new) = &change.encoded_new_value {
                    all.insert(change.encoded_key.clone(), (LedgerEntry::from_xdr(new, Limits::none()).unwrap(), until));
                } else if !change.read_only {
                    all.remove(&change.encoded_key);
                } else if let Some(entry) = all.get_mut(&change.encoded_key) {
                    entry.1 = until.or(entry.1);
                }
            }
        }
        Outcome {
            result: Ok(value),
            events: ran.contract_events.iter().map(|e| e.to_xdr(Limits::none()).unwrap()).collect(),
            cpu: budget.get_cpu_insns_consumed().unwrap_or(0),
            read_bytes: ran.resources.disk_read_bytes,
            write_bytes: ran.resources.write_bytes,
        }
    }
}

fn hex(bytes: &[u8]) -> String {
    bytes.iter().fold(String::new(), |mut s, b| {
        let _ = write!(s, "{b:02x}");
        s
    })
}

// The door for JavaScript: plain memory in, a JSON text out.
thread_local! {
    static HERE: RefCell<Ledger> = RefCell::default();
    static REPLY: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
}

fn reply(bytes: Vec<u8>) -> u64 {
    REPLY.with_borrow_mut(|r| {
        *r = bytes;
        (r.as_ptr() as u64) << 32 | r.len() as u64
    })
}

#[no_mangle]
pub extern "C" fn room(len: usize) -> *mut u8 {
    Box::into_raw(vec![0u8; len].into_boxed_slice()) as *mut u8
}

/// # Safety
/// `at` and `len` must come from `room`, and are used once.
unsafe fn take(at: *mut u8, len: usize) -> Vec<u8> {
    Vec::from_raw_parts(at, len, len)
}

#[no_mangle]
pub extern "C" fn reset() {
    HERE.with_borrow_mut(|l| *l = Ledger::default());
}

/// # Safety
/// See `take`. The bytes are a `LedgerEntry` in XDR.
#[no_mangle]
pub unsafe extern "C" fn put(at: *mut u8, len: usize) -> u32 {
    LedgerEntry::from_xdr(take(at, len), Limits::none()).is_ok_and(|e| HERE.with_borrow(|l| l.put(e))) as u32
}

/// # Safety
/// See `take`. The bytes are a `LedgerKey` in XDR. Replies with the entry, or nothing.
#[no_mangle]
pub unsafe extern "C" fn entry(at: *mut u8, len: usize) -> u64 {
    let key = take(at, len);
    reply(HERE.with_borrow(|l| l.entry(&key)).unwrap_or_default())
}

/// # Safety
/// See `take`. The bytes are a 32-byte seed, then an `AccountId` and a `HostFunction` in XDR.
#[no_mangle]
pub unsafe extern "C" fn invoke(at: *mut u8, len: usize, now: u64, keep: u32) -> u64 {
    let input = take(at, len);
    const ACCOUNT: usize = 36;
    let parsed = (|| {
        let seed: [u8; 32] = input.get(..32)?.try_into().ok()?;
        let source = AccountId::from_xdr(input.get(32..32 + ACCOUNT)?, Limits::none()).ok()?;
        let call = HostFunction::from_xdr(input.get(32 + ACCOUNT..)?, Limits::none()).ok()?;
        Some((seed, source, call))
    })();
    let Some((seed, source, call)) = parsed else { return reply(br#"{"error":"unreadable call"}"#.to_vec()) };
    let out = HERE.with_borrow(|l| l.invoke(now, seed, &source, &call, keep != 0));
    let events: Vec<String> = out.events.iter().map(|e| format!("\"{}\"", hex(e))).collect();
    let cost = format!("\"cpu\":{},\"readBytes\":{},\"writeBytes\":{}", out.cpu, out.read_bytes, out.write_bytes);
    reply(
        match out.result {
            Ok(v) => format!("{{\"value\":\"{}\",\"events\":[{}],{cost}}}", hex(&v), events.join(",")),
            Err(f) => format!("{{\"error\":\"{}\",\"code\":{},{cost}}}", f.text.replace(['"', '\\', '\n'], " "), f.code.map_or("null".into(), |c| c.to_string())),
        }
        .into_bytes(),
    )
}
