// node scripts/live-trial.js <converted-alert-directory>
// Pays a test home from a real alert that is in force now. Test XLM only.
import fs from 'node:fs';
import { XLM, account, balance, call, deploy, v } from './chain.js';

const dir = process.argv[2];
const document = fs.readFileSync(`${dir}/document.xml`);
const signatures = JSON.parse(fs.readFileSync(`${dir}/signatures.json`));
const prefix = document.includes('<cap:alert') ? 'cap:' : '';
const xml = document.toString();
const ring = new RegExp(`<${prefix}polygon>([^<]+)`).exec(xml)[1].trim().split(/\s+/).map((p) => p.split(',').map(Number));

function inside([lat, lon]) {
  let hit = false;
  for (let i = 1; i < ring.length; i++) {
    const [[a, b], [c, d]] = [ring[i - 1], ring[i]];
    if (a > lat !== c > lat && lon < ((lat - a) * (d - b)) / (c - a) + b) hit = !hit;
  }
  return hit;
}
const [lats, lons] = [ring.map((p) => p[0]), ring.map((p) => p[1])];
const span = (list, i) => Math.min(...list) + ((Math.max(...list) - Math.min(...list)) * i) / 20;
let place;
for (let i = 1; i < 20 && !place; i++) for (let j = 1; j < 20 && !place; j++) if (inside([span(lats, i), span(lons, j)])) place = [span(lats, i), span(lons, j)];

const spot = ([lat, lon]) => v.struct({ lat: v.i32(Math.round(lat * 1e5)), lon: v.i32(Math.round(lon * 1e5)) });
const signed = (list) => v.list(list.map((s, i) => v.struct({ issuer: v.u32(i), value: v.bytes(Buffer.from(s.signature, 'hex')) })));
const checks = [];
const check = (name, ok, detail = '') => { checks.push(ok); console.log(ok ? 'PASS' : 'FAIL', name, detail); };
const refused = async (name, code, action) => {
  try { check(name, false, `accepted ${(await action()).hash}`); } catch (e) { check(name, e.code === code, `code ${e.code}`); }
};

const [organiser, donor, stranger, near, far] = await Promise.all([1, 2, 3, 4, 5].map(account));
const alerts = await deploy(organiser, 'stormchest_alerts', [v.list(signatures.map((s, i) => v.struct({
  name: v.bytes(`issuer ${i}`), modulus: v.bytes(Buffer.from(s.modulus, 'hex')), before: v.bytes(s.before), after: v.bytes(s.after), prefix: v.bytes(prefix),
})))]);
const chest = await deploy(organiser, 'stormchest_chest', [v.struct({
  organiser: v.address(organiser.publicKey()), token: v.address(XLM), alerts: v.address(alerts),
  signers: v.u32(2 ** signatures.length - 1), senders: v.list([]), min_severity: v.u32(3), min_urgency: v.u32(3), min_certainty: v.u32(3),
  amount: v.i128(500000000), payments_per_home: v.u32(1), cooldown: v.u64(86400), daily_limit: v.i128(5000000000),
  closes: v.u64(Math.floor(Date.now() / 1000) + 30 * 86400), practice: v.bool(true),
})]);
console.log('alerts', alerts, 'chest', chest);
console.log('donate', (await call(donor, chest, 'donate', [v.address(donor.publicKey()), v.i128(2000000000)])).hash);
const [home, away] = [Buffer.alloc(32, 1), Buffer.alloc(32, 2)];
await call(organiser, chest, 'enrol', [v.bytes(home), spot(place), v.address(near.publicKey())]);
await call(organiser, chest, 'enrol', [v.bytes(away), spot([51.1, 17.0]), v.address(far.publicKey())]);

const changed = Buffer.from(document);
changed[changed.length >> 1] ^= 1;
await refused('one changed bit', 1, () => call(stranger, alerts, 'record', [v.bytes(changed), signed(signatures), v.u32(0)]));
const start = Date.now();
const recorded = await call(stranger, alerts, 'record', [v.bytes(document), signed(signatures), v.u32(0)]);
check('genuine alert recorded by a stranger', true, `${recorded.hash} fee ${recorded.fee} XLM, ${document.length} bytes, ${signatures.length} signature(s)`);
const before = await balance(near.publicKey());
const paid = await call(stranger, chest, 'pay', [v.bytes(recorded.value), v.u32(0), v.list([v.bytes(home)])]);
const got = (await balance(near.publicKey())) - before;
check('home inside is paid 50 test XLM', got === 500000000n, `${paid.hash} fee ${paid.fee} XLM, ${(Date.now() - start) / 1000}s after submitting the alert`);
await refused('home outside', 10, () => call(stranger, chest, 'pay', [v.bytes(recorded.value), v.u32(0), v.list([v.bytes(away)])]));
await refused('same home again', 12, () => call(stranger, chest, 'pay', [v.bytes(recorded.value), v.u32(0), v.list([v.bytes(home)])]));
await refused('donor takes money back early', 3, () => call(donor, chest, 'take_back', [v.address(donor.publicKey())]));
console.log(checks.every(Boolean) ? 'ALL PASS' : 'SOME FAILED');
process.exit(checks.every(Boolean) ? 0 : 1);
