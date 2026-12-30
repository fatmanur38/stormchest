// The two contracts as plain functions, for Node and the browser.
import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';
import * as testnet from './chain.js';

const { server, v, view } = testnet;

const { ScVal } = S.xdr;
export const SEVERITY = ['Unknown', 'Minor', 'Moderate', 'Severe', 'Extreme'];
export const URGENCY = ['Unknown', 'Past', 'Future', 'Expected', 'Immediate'];
export const CERTAINTY = ['Unknown', 'Unlikely', 'Possible', 'Likely', 'Observed'];

// The chest counts from 101, the alerts contract from 1, so one number has one meaning.
const CHEST_ERRORS = {
  102: 'the chest is closed', 103: 'the chest is still open', 104: 'the amount must be more than zero', 105: 'this home is already enrolled', 106: 'this home is not enrolled',
  107: 'a required signature is missing', 108: 'the alert comes from another sender', 109: 'the alert is milder than the chest’s rule', 110: 'the home is outside the alert area',
  111: 'the home was enrolled after the disaster began', 112: 'this home has had all its payments', 113: 'this home was paid too recently', 114: 'the daily limit is reached',
  115: 'nothing is left to take', 116: 'the alert is about a danger this chest does not pay for', 117: 'the alert names no danger the contract knows',
  118: 'this home was already paid for this alert chain', 119: 'the position is too exact for this chest', 120: 'the second person has not confirmed this home',
  121: 'this account already belongs to a home, or to the people who run the chest',
  122: 'the alert was sent by another country than the home’s', 123: 'a warning this home was already paid for is still running', 124: 'a home needs its country, except in a practice chest',
};
const ALERT_ERRORS = {
  1: 'the signature does not match the text', 2: 'the key is not on the list', 3: 'the file is not readable', 4: 'the message is a test or an exercise',
  5: 'the message is not public', 6: 'the alert has expired', 7: 'the alert is dated in the future', 8: 'the alert has no area', 9: 'the alert was never recorded', 10: 'the issuer withdrew or updated the alert',
};
const GRACE_ERRORS = { 201: 'the alert does not cover this home', 202: 'this disaster was already counted', 203: 'no extensions are left', 204: 'the loan was already due', 205: 'the alert is about a danger this loan does not count' };
// The network's token contract has its own small numbers, two of which the alerts contract also uses.
// Here they are 300 and up. See `explained`.
const TOKEN_ERRORS = { 306: 'the home’s account does not exist yet', 310: 'the chest does not hold enough money', 311: 'the token’s issuer has frozen this account', 313: 'the home’s account cannot hold this token yet' };
/** Why a contract refused, in words, by its error number. */
export const REASONS = { ...ALERT_ERRORS, ...CHEST_ERRORS, ...GRACE_ERRORS, ...TOKEN_ERRORS };
/**
 * Refusals of `pay` that can turn into a payment later, while the alert is still in force.
 * 123 could too, but is left out on purpose: see docs/limitations.md.
 */
export const NOT_YET = [113, 114, 306, 310, 311, 313];

/**
 * Tells a refusal by the token apart from one by the alerts contract. Both can answer 6 or 10,
 * so if the alert is in force after all, the number was the token's.
 */
export async function explained(e, isActive) {
  if (e.code > 10 && e.code < 100) e.code += 300;
  else if ((e.code === 6 || e.code === 10) && (await isActive().then(() => true, (x) => { if (x.code) return false; throw x; }))) e.code += 300;
  return e;
}

/** Homes are stored on a grid of 0.01 degrees, about a kilometre, so the public ledger never holds a front door. */
export const GRID = 1000;
const cell = (degrees, grid = GRID) => Math.round((degrees * 1e5) / grid) * grid;
export const coarse = ([lat, lon], grid) => [cell(lat, grid) / 1e5, cell(lon, grid) / 1e5];
/** A chest may ask for a coarser grid, where a square kilometre would still point at one family. */
export const precision = (grid) => (Number(grid) === GRID ? 'to the nearest kilometre' : `to a grid of about ${Math.round(Number(grid) / 1000)} kilometres`);
/** `where` is [lat, lon, country]. Without a country only a practice chest takes the home. */
export const place = ([lat, lon, country = 0], grid) => v.struct({ lat: v.i32(cell(lat, grid)), lon: v.i32(cell(lon, grid)), country: v.u32(country) });
export const signed = (list) => v.list(list.map((s) => v.struct({ issuer: v.u32(s.issuer), value: v.bytes(s.value) })));

/** The contracts' functions on one ledger: testnet by default, or the offline one from ledger.js. */
export const contracts = ({ call, create, view }) => ({
  createAlerts: (key, wasmHash, issuers) => create(key, wasmHash, [v.list(issuers.map((i) => v.struct({
    name: v.bytes(i.name), modulus: v.bytes(Buffer.from(i.modulus, 'hex')), before: v.bytes(i.before), after: v.bytes(i.after), prefix: v.bytes(i.prefix),
  })))]),
  record: (key, alerts, document, signatures, info = 0) => call(key, alerts, 'record', [v.bytes(document), signed(signatures), v.u32(info)]),
  active: (alerts, id, info = 0) => view(alerts, 'active', [v.bytes(id), v.u32(info)]),
  donate: (key, chest, amount) => call(key, chest, 'donate', [v.address(key.publicKey()), v.i128(amount)]),
  enrol: (key, chest, home, where, payee, note, grid) => call(key, chest, 'enrol', [v.bytes(home), place(where, grid), v.address(payee)], note),
  /** The second person's word for homes the organiser enrolled. */
  confirm: (key, chest, homes) => call(key, chest, 'confirm', [v.list(homes.map(v.bytes))]),
  /** `alerts` is the contract the chest asks. With it, a refusal by the token gets its own number. */
  pay: async (key, chest, alert, info, homes, { alerts, note } = {}) => {
    try { return await call(key, chest, 'pay', [v.bytes(alert), v.u32(info), v.list(homes.map(v.bytes))], note); } catch (e) {
      throw alerts ? await explained(e, () => view(alerts, 'active', [v.bytes(alert), v.u32(info)])) : e;
    }
  },
  takeBack: (key, chest) => call(key, chest, 'take_back', [v.address(key.publicKey())]),
  books: (chest) => view(chest, 'books'),
  rules: (chest) => view(chest, 'rules'),
  openChest: (key, wasmHash, r) => create(key, wasmHash, [v.struct({
    name: v.text(r.name), organiser: v.address(key.publicKey()), witness: r.witness ? v.address(r.witness) : ScVal.scvVoid(), token: v.address(r.token), alerts: v.address(r.alerts), signers: v.u32(r.signers), senders: v.list((r.senders ?? []).map(v.bytes)),
    hazards: v.u32(r.hazards), min_severity: v.u32(r.severity ?? 3), min_urgency: v.u32(r.urgency ?? 3), min_certainty: v.u32(r.certainty ?? 3), amount: v.i128(r.amount),
    payments_per_home: v.u32(r.payments ?? 1), cooldown: v.u64(r.cooldown ?? 86400), daily_limit: v.i128(r.dailyLimit), closes: v.u64(r.closes),
    grid: v.u32(r.grid ?? GRID), practice: v.bool(r.practice ?? false),
  })]),
});
export const { createAlerts, record, active, donate, enrol, confirm, pay, takeBack, books, rules, openChest } = contracts(testnet);

export function inside([lat, lon], rings) {
  return rings.some((ring) => {
    let hit = false;
    for (let i = 1; i < ring.length; i++) {
      const [[a, b], [c, d]] = [ring[i - 1], ring[i]];
      if (a > lat !== c > lat && lon < ((lat - a) * (d - b)) / (c - a) + b) hit = !hit;
    }
    return hit;
  });
}

const enumKey = (name, ...values) => v.list([ScVal.scvSymbol(name), ...values]);
const entryKey = (contract, key, durability) => S.xdr.LedgerKey.contractData(new S.xdr.LedgerKeyContractData({
  contract: S.Address.fromString(contract).toScAddress(), key, durability,
}));
/** Public servers fail now and then, so a read gets three chances. */
async function again(read) {
  for (let i = 0; ; i++) {
    try { return await read(); } catch (e) { if (i === 2) throw e; }
    await new Promise((ok) => setTimeout(ok, 700 * (i + 1)));
  }
}
async function entries(keys) {
  const found = new Map();
  const parts = [];
  // The server rejects a request that names the same key twice.
  const unique = [...new Map(keys.map((k) => [k.toXDR('base64'), k])).values()];
  for (let i = 0; i < unique.length; i += 100) parts.push(unique.slice(i, i + 100));
  await Promise.all(parts.map(async (part) => {
    for (const e of (await again(() => server.getLedgerEntries(...part))).entries) found.set(e.key.toXDR('base64'), S.scValToNative(e.val.contractData.val));
  }));
  return keys.map((k) => found.get(k.toXDR('base64')));
}

// Areas are stored as pairs of big-endian 32-bit numbers, 1e-5 degrees.
function ring(bytes) {
  const b = Buffer.from(bytes);
  return Array.from({ length: b.length / 8 }, (_, i) => [b.readInt32BE(i * 8) / 1e5, b.readInt32BE(i * 8 + 4) / 1e5]);
}
const plain = (b) => Buffer.from(b).toString('utf8').replace(/&(lt|gt|quot|amp|#xD);/g, (_, n) => ({ lt: '<', gt: '>', quot: '"', amp: '&', '#xD': '' })[n]);

/** Reads recorded alerts straight from the contract's storage. */
export async function readAlerts(contract, list) {
  const temporary = S.xdr.ContractDataDurability.temporary;
  const found = await entries(list.map((a) => entryKey(contract, enumKey('Alert', v.bytes(Buffer.from(a.id, 'hex')), v.u32(a.info)), temporary)));
  const alerts = list.map((a, i) => found[i] && ({
    ...a, signers: found[i].signers, reference: Buffer.from(found[i].reference).toString('hex'), sender: plain(found[i].sender), event: plain(found[i].event),
    country: found[i].country, hazards: found[i].hazards, incidents: found[i].incidents.map((b) => Buffer.from(b).toString('hex')), began: Number(found[i].began), sent: Number(found[i].sent), expires: Number(found[i].expires), severity: found[i].severity, urgency: found[i].urgency, certainty: found[i].certainty, rings: found[i].areas.map(ring),
  })).filter(Boolean);
  const gone = await entries(alerts.map((a) => entryKey(contract, enumKey('Replaced', v.bytes(Buffer.from(a.reference, 'hex'))), temporary)));
  return alerts.map((a, i) => ({ ...a, replaced: ((gone[i] ?? 0) & a.signers) !== 0 }));
}

/** Homes of one chest, straight from its storage. A home that is not enrolled is left out. */
export async function readHomes(chest, ids) {
  const found = await entries(ids.map((id) => entryKey(chest, enumKey('Home', v.bytes(Buffer.from(id, 'hex'))), S.xdr.ContractDataDurability.persistent)));
  return ids.map((id, i) => found[i] && ({ id, place: [found[i].place.lat / 1e5, found[i].place.lon / 1e5, found[i].place.country], payee: found[i].payee, since: Number(found[i].since), confirmed: found[i].confirmed ?? true, paid: found[i].paid, last: Number(found[i].last), covered: Number(found[i].covered), coveredFor: found[i].covered_for })).filter(Boolean);
}
export const donation = (chest, donor) => view(chest, 'donation', [v.address(donor)]);

/** Which of these references, written as "sender,identifier,sent", the contract has heard of. */
export async function heardOf(contract, references) {
  const keys = references.map((r) => entryKey(contract, enumKey('Story', v.bytes(S.hash(Buffer.from(r)))), S.xdr.ContractDataDurability.temporary));
  const found = keys.length ? await entries(keys) : [];
  return references.filter((_, i) => found[i]);
}

/** All events of the given contracts that the RPC server still keeps, oldest first. */
export async function events(contracts, fromLedger = 0) {
  const { oldestLedger, latestLedger } = await again(() => server.getHealth());
  const out = [];
  const windows = [];
  const step = 9000;
  for (let l = Math.max(oldestLedger + 20, fromLedger); l <= latestLedger; l += step) windows.push(l);
  await Promise.all(windows.map(async (startLedger, w) => {
    const filters = [{ type: 'contract', contractIds: contracts }];
    const endLedger = Math.min(startLedger + step, latestLedger + 1);
    const got = [];
    let page = await again(() => server.getEvents({ startLedger, endLedger, filters, limit: 1000 }));
    got.push(...page.events);
    while (page.events.length === 1000) {
      page = await server.getEvents({ cursor: page.cursor, filters, limit: 1000 });
      got.push(...page.events.filter((e) => e.ledger < endLedger));
    }
    out[w] = got;
  }));
  return out.flat().map((e) => ({
    name: S.scValToNative(e.topic[0]), topics: e.topic.slice(1).map(S.scValToNative), data: S.scValToNative(e.value),
    contract: e.contractId.toString(), hash: e.txHash, ledger: e.ledger, at: Date.parse(e.ledgerClosedAt) / 1000,
  }));
}

/** The document and signatures someone submitted, taken from the transaction itself. */
export async function submitted(hash) {
  const got = await server.getTransaction(hash);
  if (got.status !== 'SUCCESS') throw new Error('the network no longer keeps this transaction');
  const op = S.TransactionBuilder.fromXDR(got.envelopeXdr, S.Networks.TESTNET).operations[0];
  const [document, signatures, info] = op.func.invokeContract.args.map(S.scValToNative);
  return { document: Buffer.from(document), signatures: signatures.map((s) => ({ issuer: s.issuer, value: Buffer.from(s.value) })), info };
}
export { view };
