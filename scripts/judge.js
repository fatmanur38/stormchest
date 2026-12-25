// npm run judge : proves the claims on testnet, from this machine, in about two minutes.
// Uses only fresh throwaway accounts and the public feeds. It does not trust our site or relayer.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { XLM, account, balance, server, v, view } from '../lib/chain.js';
import { ALERT_ERRORS, CHEST_ERRORS, SEVERITY, URGENCY, CERTAINTY, donate, enrol, inside, openChest, pay, record, signed, takeBack } from '../lib/stormchest.js';
import { read } from '../lib/cap.js';
import { blocks, links } from '../lib/feeds.js';

const json = (p) => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url)));
const [d, issuers, feeds] = [json('deployment.json'), json('issuers.json'), json('relayer/feeds.json')];
const tx = (h) => `https://stellar.expert/explorer/testnet/tx/${h}`;
let failed = 0;
const check = (ok, name, detail = '') => { failed += !ok; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail && `\n      ${detail}`}`); };
async function refused(name, code, reasons, contract, fn, args) {
  const got = await view(contract, fn, args).then(() => 0, (e) => { if (!e.code) throw e; return e.code; });
  check(got === code, name, got ? `the contract says: ${reasons[got]}` : 'the contract accepted it');
}

const onChain = await view(d.alerts, 'issuers');
check(onChain.length === issuers.length && onChain.every((i, n) => Buffer.from(i.modulus).toString('hex') === issuers[n].modulus), 'the deployed contract holds exactly the keys in issuers.json');
const wasm = Buffer.from(await server.getContractWasmByContractId(d.alerts));
check(crypto.createHash('sha256').update(wasm).digest('hex') === d.alertsWasm, 'the deployed code is the one named in deployment.json');

// Find a severe alert in force now, straight from the publishers.
const accountsReady = Promise.all([1, 2, 3, 4].map(account));
const get = async (u) => Buffer.from(await (await fetch(u, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'stormchest-judge' } })).arrayBuffer());
const strong = (b) => SEVERITY.indexOf(b.severity) >= 3 && URGENCY.indexOf(b.urgency) >= 3 && CERTAINTY.indexOf(b.certainty) >= 3;
async function search(list, canada, most) {
  const found = await Promise.all(list.map(async (feed) => {
    const urls = await get(feed).then((x) => links(x.toString(), canada).slice(0, most), () => []);
    const read1 = async (url) => {
      try {
        const alert = read(await get(url), issuers);
        const block = blocks(alert, 3).find((b) => strong(b) && b.expires > Date.now() + 300000 && !inside([51.1, 17], b.rings));
        return alert.status === 'Actual' && alert.scope === 'Public' && alert.kind !== 'Cancel' && alert.document.length < 120000 && block ? { url, alert, block } : null;
      } catch { return null; }
    };
    return Promise.all(urls.map(read1));
  }));
  return found.flat().filter(Boolean).sort((a, b) => b.alert.sent - a.alert.sent);
}
// The newest one may already have been withdrawn, which the contract would rightly refuse.
const candidates = [...await search(feeds.world, false, 5), ...await search([feeds.canada], true, 60)];
if (!candidates.length) {
  console.log('No severe alert is in force at any publisher right now, so the payment part cannot run. Please try again later.');
  process.exit(failed ? 1 : 2);
}
const [donor, stranger, near, far] = await accountsReady;
let chosen;
for (const c of candidates.slice(0, 6)) {
  const r = await record(stranger, d.alerts, c.alert.document, c.alert.signatures, c.block.n);
  if (await view(d.alerts, 'active', [v.bytes(Buffer.from(c.alert.id, 'hex')), v.u32(c.block.n)]).then(() => true, () => false)) { chosen = { ...c, r }; break; }
}
if (!chosen) { console.log('Every severe alert found has been withdrawn. Please try again later.'); process.exit(2); }
const { alert, block, url, r } = chosen;
check(true, 'a genuine alert is accepted from an account nobody knows', `“${block.event}” from ${alert.sender}, sent ${alert.sent.toISOString()}\n      ${url}\n      ${tx(r.hash)}`);

const changed = Buffer.from(alert.document);
changed[changed.length >> 1] ^= 1;
await refused('the same alert with one changed bit is refused', 1, ALERT_ERRORS, d.alerts, 'record', [v.bytes(changed), signed(alert.signatures), v.u32(block.n)]);

const ring = block.rings[0];
const span = (i, f) => { const l = ring.map((p) => p[i]); return Math.min(...l) + (Math.max(...l) - Math.min(...l)) * f; };
let place;
for (let i = 1; i < 40 && !place; i++) for (let j = 1; j < 40 && !place; j++) if (inside([span(0, i / 40), span(1, j / 40)], [ring])) place = [span(0, i / 40), span(1, j / 40)];
const closes = Math.floor(Date.now() / 1000) + 75;
const signers = alert.signatures.some((s) => s.issuer === 1) ? 2 : 1;
const chest = (await openChest(donor, d.chestWasm, { token: XLM, alerts: d.alerts, signers, amount: 1e8, dailyLimit: 1e9, closes, practice: true })).value;
const [home, away] = [Buffer.alloc(32, 1), Buffer.alloc(32, 2)];
await enrol(donor, chest, home, place, near.publicKey());
await donate(donor, chest, 1e9);
await enrol(donor, chest, away, [51.1, 17], far.publicKey());
const id = Buffer.from(alert.id, 'hex');
const before = await balance(near.publicKey());
const paid = await pay(stranger, chest, id, block.n, [home]);
check((await balance(near.publicKey())) - before === 100000000n, 'the home under the alert receives exactly 10 test XLM', tx(paid.hash));
const ask = (h) => [v.bytes(id), v.u32(block.n), v.list([v.bytes(h)])];
await refused('the same home is not paid twice', 12, CHEST_ERRORS, chest, 'pay', ask(home));
await refused('a home outside the area is not paid', 10, CHEST_ERRORS, chest, 'pay', ask(away));
await refused('the donor cannot take money back early', 3, CHEST_ERRORS, chest, 'take_back', [v.address(donor.publicKey())]);
console.log(`      waiting for the chest to close at ${new Date(closes * 1000).toISOString().slice(11, 19)} UTC`);
await new Promise((ok) => setTimeout(ok, Math.max(0, closes * 1000 + 7000 - Date.now())));
const back = await takeBack(donor, chest);
check(back.value === 900000000n && (await balance(chest)) === 0n, 'after closing, the donor takes back the other 90 and the chest is empty', tx(back.hash));
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
