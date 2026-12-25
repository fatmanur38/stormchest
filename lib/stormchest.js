// The two contracts as plain functions, for Node and the browser.
import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';
import { call, create, server, v, view } from './chain.js';

const { ScVal } = S.xdr;
export const SEVERITY = ['Unknown', 'Minor', 'Moderate', 'Severe', 'Extreme'];
export const URGENCY = ['Unknown', 'Past', 'Future', 'Expected', 'Immediate'];
export const CERTAINTY = ['Unknown', 'Unlikely', 'Possible', 'Likely', 'Observed'];

export const CHEST_ERRORS = {
  2: 'the chest is closed', 3: 'the chest is still open', 6: 'this home is not enrolled', 7: 'a required signature is missing',
  9: 'the alert is milder than the chest’s rule', 10: 'the home is outside the alert area', 11: 'the home was enrolled after the alert was sent',
  12: 'this home has already been paid', 13: 'this home was paid too recently', 14: 'the daily limit is reached', 15: 'nothing left to take',
};
export const ALERT_ERRORS = {
  1: 'the signature does not match the text', 2: 'the key is not on the list', 3: 'the file is not readable', 4: 'the message is a test or an exercise',
  5: 'the message is not public', 6: 'the alert has expired', 7: 'the alert is dated in the future', 8: 'the alert has no area', 9: 'the alert was never recorded', 10: 'the issuer withdrew or updated the alert',
};

export const place = ([lat, lon]) => v.struct({ lat: v.i32(Math.round(lat * 1e5)), lon: v.i32(Math.round(lon * 1e5)) });
export const signed = (list) => v.list(list.map((s) => v.struct({ issuer: v.u32(s.issuer), value: v.bytes(s.value) })));

export const record = (key, alerts, document, signatures, info = 0) =>
  call(key, alerts, 'record', [v.bytes(document), signed(signatures), v.u32(info)]);
export const donate = (key, chest, amount) => call(key, chest, 'donate', [v.address(key.publicKey()), v.i128(amount)]);
export const enrol = (key, chest, home, where, payee) => call(key, chest, 'enrol', [v.bytes(home), place(where), v.address(payee)]);
export const pay = (key, chest, alert, info, homes) => call(key, chest, 'pay', [v.bytes(alert), v.u32(info), v.list(homes.map(v.bytes))]);
export const takeBack = (key, chest) => call(key, chest, 'take_back', [v.address(key.publicKey())]);

export function openChest(key, wasmHash, r) {
  return create(key, wasmHash, [v.struct({
    organiser: v.address(key.publicKey()), token: v.address(r.token), alerts: v.address(r.alerts), signers: v.u32(r.signers), senders: v.list([]),
    min_severity: v.u32(r.severity ?? 3), min_urgency: v.u32(r.urgency ?? 3), min_certainty: v.u32(r.certainty ?? 3), amount: v.i128(r.amount),
    payments_per_home: v.u32(r.payments ?? 1), cooldown: v.u64(r.cooldown ?? 86400), daily_limit: v.i128(r.dailyLimit), closes: v.u64(r.closes), practice: v.bool(r.practice ?? false),
  })]);
}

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
    sent: Number(found[i].sent), expires: Number(found[i].expires), severity: found[i].severity, urgency: found[i].urgency, certainty: found[i].certainty, rings: found[i].areas.map(ring),
  })).filter(Boolean);
  const gone = await entries(alerts.map((a) => entryKey(contract, enumKey('Replaced', v.bytes(Buffer.from(a.reference, 'hex'))), temporary)));
  return alerts.map((a, i) => ({ ...a, replaced: ((gone[i] ?? 0) & a.signers) !== 0 }));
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
