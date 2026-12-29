// npm run attacks             attacks a fresh chest on testnet with real transactions, while thirty donors use it
// npm run attacks -- --save   also writes docs/attacks.json and docs/attacks.md
// npm run attacks -- --check  asks Stellar whether every transaction in docs/attacks.json ended as we say. Sends nothing.
//
// A wallet would never send these: the dry run already says no. So each one is signed and sent anyway, and the
// refusal is read from the failed transaction, as Stellar's own diagnostics report it. The alert is a real one in
// force today. The chests are practice chests, except one. Homes, donors and money are invented.
import crypto from 'node:crypto';
import fs from 'node:fs';
import * as S from '@stellar/stellar-sdk';
import { NETWORK, XLM, account, balance, send, server, v, view } from '../lib/chain.js';
import { REASONS, active, books, confirm, donate, enrol, openChest, pay, readAlerts, record, signed, takeBack } from '../lib/stormchest.js';
import { fixture, issuers, json } from '../lib/files.js';
import { countryName } from '../lib/countries.js';
import { ALL, names } from '../lib/hazards.js';
import { FAR, search, spot } from './live.js';
import { tx } from './report.js';

const at = (p) => new URL(`../${p}`, import.meta.url);
const say = (ok, text) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${text}`); if (!ok) process.exitCode = 1; };

if (process.argv.includes('--check')) {
  const { attacks, transactions } = json('docs/attacks.json');
  const claims = [...attacks.map((a) => [a.hash, false]), ...transactions.map((h) => [h, true])];
  const wrong = [];
  for (let i = 0; i < claims.length; i += 10) await Promise.all(claims.slice(i, i + 10).map(async ([hash, good]) => {
    const r = await fetch(`https://horizon-testnet.stellar.org/transactions/${hash}`, { signal: AbortSignal.timeout(20000) }).then((x) => x.json(), (e) => ({ title: e.message }));
    if (r.successful !== good) wrong.push(`${hash}: ${r.successful ?? r.title}`);
  }));
  say(!wrong.length, `${attacks.length} attacks failed on Stellar and ${transactions.length} honest transactions succeeded, as docs/attacks.json says${wrong.map((w) => `\n      ${w}`).join('')}`);
  process.exit();
}

const d = json('deployment.json');
const feeds = json('relayer/feeds.json');
const { ScVal, LedgerKey, ContractDataDurability } = S.xdr;
const DONORS = 30;
const HOMES = 5;
const AMOUNT = 50000000n;
const honest = [];
const AT_ONCE = 8; // Testnet's public server is shared, and turns callers away when too many dry runs wait.
let busy = 0;
const queue = [];
/** Runs one honest call when there is room, and again after a pause if the server turned it away before anything was sent. */
async function kept(call) {
  if (busy >= AT_ONCE) await new Promise((ok) => queue.push(ok)); else busy++;
  try {
    for (let tries = 1; ; tries++) {
      try { const r = await call(); honest.push(r.hash); return r; } catch (e) {
        if (e.kind !== 'away' || e.hash || tries === 5) throw e;
        await new Promise((ok) => setTimeout(ok, tries * 1500));
      }
    }
  } finally { const next = queue.shift(); if (next) next(); else busy--; }
}

// ---- sending what a dry run refuses
const entry = (contract, name, values, durability) => LedgerKey.contractData(new S.xdr.LedgerKeyContractData({
  contract: S.Address.fromString(contract).toScAddress(), key: v.list([ScVal.scvSymbol(name), ...values]), durability,
}));
const call = (contract, fn, args, auth) => S.Operation.invokeContractFunction({ contract, function: fn, args, auth });
async function dry(key, op) {
  const t = new S.TransactionBuilder(await server.getAccount(key.publicKey()), { fee: '10000', networkPassphrase: NETWORK }).addOperation(op).setTimeout(600).build();
  const sim = await server.simulateTransaction(t);
  if (sim.error) throw new Error(sim.error);
  return sim;
}
/** Signs and sends without asking whether it will work. `like` is the dry run of a call that does, `more` what else it may touch. */
async function force(key, op, like, more = []) {
  const data = new S.SorobanDataBuilder(like.transactionData.build());
  const known = new Set([...data.getReadOnly(), ...data.getReadWrite()].map((k) => k.toXDR('base64')));
  const extra = more.filter((k) => !known.has(k.toXDR('base64')) && known.add(k.toXDR('base64')));
  data.setReadWrite([...data.getReadWrite(), ...extra]);
  const r = data.build().resources;
  data.setResources(Math.min(Math.ceil(Number(r.instructions) * 1.3), 390000000), Number(r.diskReadBytes) + 4000, Number(r.writeBytes) + 6000);
  const fee = Math.ceil(Number(like.minResourceFee) * 1.5) + 400000;
  data.setResourceFee(String(fee));
  const t = new S.TransactionBuilder(await server.getAccount(key.publicKey()), { fee: String(fee + 10000), networkPassphrase: NETWORK }).addOperation(op).setSorobanData(data.build()).setTimeout(120).build();
  t.sign(key);
  const hash = Buffer.from(t.hash()).toString('hex');
  const sent = await server.sendTransaction(t);
  if (sent.status !== 'PENDING') throw new Error(`not accepted: ${sent.status} ${JSON.stringify(sent.errorResult ?? '')}`);
  for (let i = 0; i < 60; i++) {
    const got = await server.getTransaction(hash).catch(() => ({ status: 'NOT_FOUND' }));
    // The contract's number, from the failed transaction itself.
    if (got.status !== 'NOT_FOUND') return { hash, status: got.status, code: Number(/"error":\{"contract":(\d+)\}/.exec(JSON.stringify(got.diagnosticEventsXdr ?? []))?.[1] ?? 0), at: Number(got.createdAt) };
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  throw new Error(`no result yet ${hash}`);
}

// ---- a real alert in force
const [world, canada] = await Promise.all([search(feeds.world, false, 5), search([feeds.canada], true, 40)]);
const banker = await account();
let chosen;
for (const c of [...world.found, ...canada.found].slice(0, 8)) {
  const where = spot(c.block.rings[0]);
  if (!where || c.block.expires < Date.now() + 900000) continue;
  const recorded = await record(banker, d.alerts, c.alert.document, c.alert.signatures, c.block.n);
  const stored = await active(d.alerts, Buffer.from(c.alert.id, 'hex'), c.block.n).catch((e) => { if (e.code) return null; throw e; });
  if (stored?.country) { chosen = { ...c, where, recorded, stored }; break; }
}
if (!chosen) { console.log('No severe alert that suits is in force today. Try again later.'); process.exit(3); }
const { alert, block, stored, where, url } = chosen;
honest.push(chosen.recorded.hash);
const home = [...where, stored.country];
const id = Buffer.from(alert.id, 'hex');
console.log(`“${block.event}” from ${countryName(stored.country)}, sent ${alert.sent.toISOString()}\n${url}\n`);

// ---- the people: one gift from the faucet pays for all of them
const [organiser, witness, ...rest] = Array.from({ length: 2 + DONORS + 17 }, () => S.Keypair.random());
const donors = rest.splice(0, DONORS);
const payees = Array.from({ length: HOMES + 4 }, () => S.Keypair.random().publicKey());
const create = (to, startingBalance) => S.Operation.createAccount({ destination: to, startingBalance });
await send(banker, [create(organiser.publicKey(), '400'), create(witness.publicKey(), '100'), ...donors.map((k) => create(k.publicKey(), '60')), ...rest.map((k) => create(k.publicKey(), '40')), ...payees.map((p) => create(p, '2'))], true);

const closes = Math.floor(Date.now() / 1000) + 150;
const signers = alert.signatures.some((s) => s.issuer === 1) ? 2 : 1;
const rules = { token: XLM, alerts: d.alerts, signers, urgency: 2, amount: AMOUNT, dailyLimit: 1e10, closes, hazards: stored.hazards };
const [chest, other, standard] = (await Promise.all([
  kept(() => openChest(organiser, d.code.chest.sha256, { ...rules, name: 'Attacked practice chest', witness: witness.publicKey(), practice: true })),
  kept(() => openChest(rest[0], d.code.chest.sha256, { ...rules, name: 'Practice chest, other dangers', hazards: ALL & ~stored.hazards, practice: true })),
  kept(() => openChest(rest[1], d.code.chest.sha256, { ...rules, name: 'Standard chest' })),
])).map((r) => r.value);
const n = (i) => Buffer.alloc(32, i);
const [LATE, AWAY, ABROAD, UNCONFIRMED, TWICE] = [50, 51, 52, 53, 54].map(n);
const good = Array.from({ length: HOMES }, (_, i) => n(i + 1));
// While the account is still free, a second home for it would be fine. Sent later, it is not.
const secondHome = [v.bytes(TWICE), v.struct({ lat: v.i32(Math.round(home[0] * 100) * 1000), lon: v.i32(Math.round(home[1] * 100) * 1000), country: v.u32(home[2]) }), v.address(payees[0])];
const wasFree = await dry(organiser, call(chest, 'enrol', secondHome));
const gave = donors.map((_, i) => BigInt(10000000 + i * 3700001));
const [, gifts] = await Promise.all([
  (async () => {
    for (const [i, h] of good.entries()) await kept(() => enrol(organiser, chest, h, home, payees[i]));
    await kept(() => enrol(organiser, chest, AWAY, [...FAR, stored.country], payees[HOMES]));
    await kept(() => enrol(organiser, chest, ABROAD, [...where, stored.country === 124 ? 840 : 124], payees[HOMES + 1]));
    await kept(() => enrol(organiser, chest, UNCONFIRMED, home, payees[HOMES + 2]));
    await kept(() => confirm(witness, chest, [...good, AWAY, ABROAD]));
  })(),
  Promise.all(donors.map((k, i) => kept(() => donate(k, chest, gave[i])))),
  kept(() => enrol(rest[0], other, n(1), home, payees[HOMES + 3])),
  kept(() => enrol(rest[1], standard, LATE, home, payees[HOMES + 3])),
]);
const total = gave.reduce((a, b) => a + b);
say((await balance(chest)) === total, `${DONORS} donors gave ${Number(total) / 1e7} test XLM, and the chest holds exactly that`);

// ---- the attacks
const ask = (h, c = chest, alertId = id, info = block.n) => call(c, 'pay', [v.bytes(alertId), v.u32(info), v.list([v.bytes(h)])]);
const [works, records] = await Promise.all([dry(rest[2], ask(good[0])), dry(rest[2], call(d.alerts, 'record', [v.bytes(alert.document), signed(alert.signatures), v.u32(block.n)]))]);
const { persistent, temporary } = ContractDataDurability;
const instance = (c) => LedgerKey.contractData(new S.xdr.LedgerKeyContractData({ contract: S.Address.fromString(c).toScAddress(), key: ScVal.scvLedgerKeyContractInstance(), durability: persistent }));
const touches = (h, c = chest) => [instance(c), entry(c, 'Home', [v.bytes(h)], persistent), entry(c, 'Day', [v.u64(Math.floor(Date.now() / 86400000))], temporary), ...stored.incidents.map((i) => entry(c, 'Claim', [v.bytes(h), v.bytes(i)], persistent))];
const paid = await kept(() => pay(rest[2], chest, id, block.n, good));
const books1 = await books(chest);
say(books1.payments === HOMES, `A stranger asked, and the ${HOMES} homes under the alert were paid ${Number(AMOUNT) / 1e7} test XLM each  ${tx(paid.hash)}`);

const changed = Buffer.from(alert.document);
changed[changed.length >> 1] ^= 1;
const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const issuer = issuers[alert.signatures[0].issuer];
const forged = crypto.sign('sha256', Buffer.concat([Buffer.from(issuer.before), Buffer.from(crypto.createHash('sha256').update(alert.document).digest('base64')), Buffer.from(issuer.after)]), privateKey);
const submit = (document, signatures) => call(d.alerts, 'record', [v.bytes(document), signed(signatures), v.u32(0)]);
const [drill, old] = ['test-message', 'paraguay-storm'].map(fixture);
// Something its own publisher took back while it would still be in force.
const seen = [...new Map(fs.readFileSync(at('runs/log.jsonl'), 'utf8').split('\n').filter((l) => l.includes('"recorded"')).map(JSON.parse).map((x) => [`${x.id}/${x.info}`, { id: x.id, info: x.info }])).values()];
const withdrawn = (await readAlerts(d.alerts, seen)).find((a) => a.replaced && a.expires * 1000 > Date.now() + 300000);

const TRY = [
  ['Change one bit of a genuine alert', 1, submit(changed, alert.signatures), records],
  ['Sign a genuine text with a key of our own', 1, submit(alert.document, [{ issuer: alert.signatures[0].issuer, value: forged }]), records],
  ['Name a publisher the contract does not know', 2, submit(alert.document, [{ issuer: 9, value: alert.signatures[0].value }]), records],
  ['Send a genuine test message', 4, submit(drill.document, drill.signatures), records],
  ['Send an alert that has run out', 6, submit(old.document, old.signatures), records],
  ...(withdrawn ? [['Ask on an alert its publisher has withdrawn', 10, ask(good[1], chest, Buffer.from(withdrawn.id, 'hex'), withdrawn.info), works,
    [entry(d.alerts, 'Alert', [v.bytes(Buffer.from(withdrawn.id, 'hex')), v.u32(withdrawn.info)], temporary), entry(d.alerts, 'Replaced', [v.bytes(Buffer.from(withdrawn.reference, 'hex'))], temporary)]]] : []),
  ['Ask twice for the same home', 118, ask(good[0]), works],
  ['Ask for a home outside the area', 110, ask(AWAY), works, touches(AWAY)],
  ['Ask for a home across the border', 122, ask(ABROAD), works, touches(ABROAD)],
  ['Ask for a home the second person never confirmed', 120, ask(UNCONFIRMED), works, touches(UNCONFIRMED)],
  ['Ask a standard chest for a home that joined after the alert', 111, ask(LATE, standard), works, touches(LATE, standard)],
  ['Use the alert on a chest for other dangers', 116, ask(n(1), other), works, touches(n(1), other)],
  ['Enrol a second home for an account that has one', 121, call(chest, 'enrol', secondHome, wasFree.result.auth), wasFree, [], organiser],
  ['Take a donation back before the chest closes', 103, call(chest, 'take_back', [v.address(donors[0].publicKey())]), works, [entry(chest, 'Donor', [v.address(donors[0].publicKey())], persistent)], donors[0]],
];
const before = await balance(chest);
const attacks = await Promise.all(TRY.map(async ([attack, code, op, like, more, who], i) => {
  const got = await force(who ?? rest[3 + i], op, like, more);
  say(got.status === 'FAILED' && got.code === code, `${attack}: refused with ${got.code}, ${REASONS[got.code] ?? got.status}\n      ${tx(got.hash)}`);
  return { attack, expected: code, code: got.code, says: REASONS[got.code], hash: got.hash, at: new Date(got.at * 1000).toISOString() };
}));
say((await balance(chest)) === before, 'After all of them the chest holds what it held before');

// ---- everybody takes the rest home
const wait = closes * 1000 + 7000 - Date.now();
if (wait > 0) { console.log(`      waiting ${Math.ceil(wait / 1000)} s for the chest to close`); await new Promise((ok) => setTimeout(ok, wait)); }
const back = await Promise.all(donors.map((k) => kept(() => takeBack(k, chest))));
const returned = back.reduce((a, b) => a + b.value, 0n);
const end = await books(chest);
const spent = AMOUNT * BigInt(HOMES);
const unfair = back.filter((b, i) => { const x = b.value - (gave[i] * (total - spent)) / total; return x > BigInt(DONORS) || x < -BigInt(DONORS); });
say(returned === total - spent && end.returned === returned && (await balance(chest)) === 0n, `All ${DONORS} donors took back their share, ${Number(returned) / 1e7} together. ${Number(total) / 1e7} given = ${Number(spent) / 1e7} paid + ${Number(returned) / 1e7} returned, and the chest is empty`);
say(!unfair.length, `No share is off by more than ${DONORS} of the smallest units, a rounding of ${DONORS / 1e7} XLM`);

if (process.argv.includes('--save') && !process.exitCode) {
  const data = {
    note: 'Written by npm run attacks -- --save. Real transactions on Stellar testnet. Homes, donors and money are invented.', finished: new Date().toISOString(), version: d.version, alerts: d.alerts,
    alert: { url, event: block.event, country: countryName(stored.country), sent: alert.sent.toISOString(), hazards: names(stored.hazards), recorded: chosen.recorded.hash }, chests: { attacked: chest, other, standard }, attacks,
    payment: { homes: HOMES, each: String(AMOUNT), hash: paid.hash },
    donors: donors.map((k, i) => ({ account: k.publicKey(), gave: String(gave[i]), gift: gifts[i].hash, back: String(back[i].value), returned: back[i].hash })),
    totals: { given: String(total), paid: String(spent), returned: String(returned), left: '0' }, transactions: honest,
  };
  const link = (hash) => `[${hash.slice(0, 8)}](${tx(hash)})`;
  const contract = (c) => `[${c.slice(0, 4)}…${c.slice(-4)}](https://stellar.expert/explorer/testnet/contract/${c})`;
  fs.writeFileSync(at('docs/attacks.json'), `${JSON.stringify(data, null, 1)}\n`);
  fs.writeFileSync(at('docs/attacks.md'), `# Attacks on testnet

${data.finished.slice(0, 10)}, contracts version ${d.version}. Written by \`npm run attacks -- --save\`.

A wallet asks for a dry run first, so a refused call normally never reaches the ledger. Here we signed and sent every one anyway. Each link is a transaction that Stellar shows as failed, and the number is the contract's own, read from that transaction.

The alert is real and was in force: “${block.event}” from ${data.alert.country}, sent ${data.alert.sent}, [original file](${url}), recorded by ${link(data.alert.recorded)}. We made the attacks, the homes, the donors and the money ourselves.

| We tried to | The contract refused with | Failed transaction |
|---|---|---|
${attacks.map((a) => `| ${a.attack} | ${a.code}, ${a.says} | ${link(a.hash)} |`).join('\n')}

After all of them the chest held exactly what it held before.

## Thirty donors at once

The same chest, ${contract(chest)}, was used by ${DONORS} donors in the meantime.

| | Test XLM |
|---|---|
| ${DONORS} gifts of different sizes | ${Number(total) / 1e7} |
| ${HOMES} homes paid in one call, asked for by a stranger, ${link(paid.hash)} | ${Number(spent) / 1e7} |
| Taken back after closing by all ${DONORS}, each in proportion | ${Number(returned) / 1e7} |
| Left in the chest | 0 |

Each gift and each refund, with its transaction, is in [attacks.json](attacks.json).

## What this does not show

- It is our own attack on our own contract, not an audit. The [tests](testing.md) try many more.
- ${withdrawn ? '' : 'No withdrawn alert was still in force that hour, so that attack is missing here. '}A renewal that names no earlier message needs two overlapping alerts, so refusal 123 is shown in the [replay](replay-all.md) and the tests, not here.
- What is not stopped is in [SECURITY.md](../SECURITY.md): two people who invent homes together, a stolen publisher key, a warning renewed after the first has run out.

## Check it

\`\`\`sh
npm run attacks -- --check   # asks Stellar whether each of these transactions failed or succeeded as we say
npm run attacks              # does it all again with today's alerts, about 3 minutes
\`\`\`
`);
  console.log('Saved to docs/attacks.json and docs/attacks.md');
}
