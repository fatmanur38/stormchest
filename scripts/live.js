// The live part of `npm run judge`: fresh throwaway accounts, the publishers' own feeds and Stellar testnet.
// It does not use our site or our relayer.
import crypto from 'node:crypto';
import { NETWORK, USDC, XLM, account, balance, buyUsdc, server, trustUsdc, v, view } from '../lib/chain.js';
import { CERTAINTY, REASONS, SEVERITY, URGENCY, active, donate, enrol, inside, openChest, pay, record, signed, takeBack } from '../lib/stormchest.js';
import { read } from '../lib/cap.js';
import { blocks, links } from '../lib/feeds.js';
import { ALL, names } from '../lib/hazards.js';
import { bytes, issuers, json } from '../lib/files.js';
import { tx } from './report.js';

const FAR = [51.1, 17];
const get = async (u) => {
  const r = await fetch(u, { signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'stormchest-judge' } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
};
const strong = (b) => SEVERITY.indexOf(b.severity) >= 3 && URGENCY.indexOf(b.urgency) >= 2 && CERTAINTY.indexOf(b.certainty) >= 3 && b.hazards;

/** Is testnet there, and is it testnet? Throws when it does not answer. */
export async function reachable() {
  const { passphrase } = await server.getNetwork();
  return passphrase === NETWORK;
}

async function search(list, canada, most) {
  let answered = 0;
  const found = await Promise.all(list.map(async (feed) => {
    const urls = await get(feed).then((x) => { answered++; return links(x.toString(), canada).slice(0, most); }, () => []);
    return Promise.all(urls.map(async (url) => {
      try {
        const alert = read(await get(url), issuers);
        const block = blocks(alert, 3).find((b) => strong(b) && b.expires > Date.now() + 300000 && !inside(FAR, b.rings));
        return alert.status === 'Actual' && alert.scope === 'Public' && alert.kind !== 'Cancel' && alert.document.length < 120000 && block ? { url, alert, block } : null;
      } catch { return null; }
    }));
  }));
  return { answered, found: found.flat().filter(Boolean).sort((a, b) => b.alert.sent - a.alert.sent) };
}

/** What is deployed, against what is in this repository. */
export async function deployed(r, d) {
  const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
  const chain = await view(d.alerts, 'issuers');
  r.check(chain.length === issuers.length && chain.every((i, n) => Buffer.from(i.modulus).toString('hex') === issuers[n].modulus), 'The deployed alerts contract holds exactly the keys in issuers.json');
  const ids = { alerts: [d.alerts], chest: Object.values(d.chests).map((c) => c.id) };
  for (const [name, contracts] of Object.entries(ids)) {
    const hashes = await Promise.all(contracts.map(async (id) => sha(Buffer.from(await server.getContractWasmByContractId(id)))));
    r.check(hashes.every((h) => h === sha(bytes(`wasm/${name}.wasm`))), `The ${name} code on testnet is wasm/${name}.wasm, the same bytes the replay runs`, `sha256 ${hashes[0]}`);
  }
  // Every payment we claim must exist on the network.
  const claims = json('docs/evidence.json').payments;
  const missing = (await Promise.all(claims.map(async (p) => ((await get(`https://horizon-testnet.stellar.org/transactions/${p.hash}`).then((b) => JSON.parse(b).successful, () => false)) ? null : p.hash)))).filter(Boolean);
  r.check(!missing.length, `All ${claims.length} automatic payments in docs/evidence.json are successful transactions on testnet`, missing.join(', '));
}

/** Resolves to 'done', or to why the live payment could not be shown. */
export async function live(r, d, usdc) {
  const feeds = json('relayer/feeds.json');
  const [world, canada] = await Promise.all([search(feeds.world, false, 5), search([feeds.canada], true, 40)]);
  if (!world.answered && !canada.answered) return 'No publisher answered.';
  const candidates = [...world.found, ...canada.found];
  if (!candidates.length) return `No severe alert with a known hazard is in force at any of the ${world.answered + canada.answered} feeds that answered.`;

  const [donor, stranger, near, far, plain] = await Promise.all([1, 2, 3, 4, 5].map(account));
  let chosen;
  for (const c of candidates.slice(0, 6)) {
    const recorded = await record(stranger, d.alerts, c.alert.document, c.alert.signatures, c.block.n);
    // The newest one may already have been withdrawn, which the contract rightly refuses.
    const stored = await active(d.alerts, Buffer.from(c.alert.id, 'hex'), c.block.n).catch((e) => { if (e.code) return null; throw e; });
    if (stored) { chosen = { ...c, recorded, stored }; break; }
  }
  if (!chosen) return 'Every severe alert found has been withdrawn by its publisher.';
  const { alert, block, url, recorded, stored } = chosen;
  const refused = async (name, code, contract, fn, args) => {
    const got = await view(contract, fn, args).then(() => 0, (e) => { if (!e.code) throw e; return e.code; });
    r.check(got === code, name, got ? `the contract says: ${REASONS[got]}` : 'the contract accepted it');
  };
  r.check(true, 'A genuine alert is accepted from an account nobody knows', `“${block.event}” from ${alert.sender}, sent ${alert.sent.toISOString()}, recorded ${new Date(recorded.at * 1000).toISOString()}`, [url, tx(recorded.hash)]);
  r.check(stored.hazards === block.hazards, 'The contract read the hazard from the signed code', names(stored.hazards).join(', '));
  const changed = Buffer.from(alert.document);
  changed[changed.length >> 1] ^= 1;
  await refused('The same alert with one changed bit is refused', 1, d.alerts, 'record', [v.bytes(changed), signed(alert.signatures), v.u32(block.n)]);

  // A home on the public grid, inside the alert.
  const [token, unit] = usdc ? [USDC, 'test USDC'] : [XLM, 'test XLM'];
  const ring = block.rings[0];
  const span = (i, f) => { const l = ring.map((p) => p[i]); return Math.round((Math.min(...l) + (Math.max(...l) - Math.min(...l)) * f) * 100) / 100; };
  let place;
  for (let i = 1; i < 60 && !place; i++) for (let j = 1; j < 60 && !place; j++) if (inside([span(0, i / 60), span(1, j / 60)], [ring])) place = [span(0, i / 60), span(1, j / 60)];
  if (!place) return 'The alert in force covers an area smaller than the public grid of homes.';
  if (usdc) {
    const bought = await buyUsdc(donor, 100);
    await Promise.all([trustUsdc(near), trustUsdc(far)]);
    r.check((await balance(donor.publicKey(), USDC)) === 1000000000n, 'The donor swaps test XLM for 100 of Circle’s test USDC', USDC, [tx(bought.hash)]);
  }
  const closes = Math.floor(Date.now() / 1000) + (usdc ? 110 : 90);
  const signers = alert.signatures.some((s) => s.issuer === 1) ? 2 : 1;
  const rules = { name: 'Judge’s chest', token, alerts: d.alerts, signers, urgency: 2, amount: 1e8, dailyLimit: 1e9, closes, practice: true };
  const chest = (await openChest(donor, d.code.chest.sha256, { ...rules, hazards: stored.hazards })).value;
  const [home, away, poor] = [1, 2, 3].map((n) => Buffer.alloc(32, n));
  await enrol(donor, chest, home, place, near.publicKey());
  await donate(donor, chest, 1e9);
  await enrol(donor, chest, away, FAR, far.publicKey());
  const id = Buffer.from(alert.id, 'hex');
  const ask = (h) => [v.bytes(id), v.u32(block.n), v.list([v.bytes(h)])];
  if (usdc) {
    await enrol(donor, chest, poor, place, plain.publicKey());
    const got = await view(chest, 'pay', ask(poor)).then(() => 'paid', () => 'refused');
    r.check(got === 'refused', 'A home whose account cannot hold USDC yet is not paid, and nothing is lost');
  }
  const before = await balance(near.publicKey(), token);
  const paid = await pay(stranger, chest, id, block.n, [home]);
  r.check((await balance(near.publicKey(), token)) - before === 100000000n, `The home under the alert receives exactly 10 ${unit}`, `asked for by a stranger, chest ${chest}`, [tx(paid.hash)]);
  await refused('The same home is not paid twice for one disaster', 118, chest, 'pay', ask(home));
  await refused('A home outside the area is not paid', 110, chest, 'pay', ask(away));
  await refused('The donor cannot take money back early', 103, chest, 'take_back', [v.address(donor.publicKey())]);
  const other = (await openChest(stranger, d.code.chest.sha256, { ...rules, hazards: ALL & ~stored.hazards })).value;
  await enrol(stranger, other, home, place, near.publicKey());
  await refused('A chest for other dangers refuses this alert', 116, other, 'pay', ask(home));
  const wait = closes * 1000 + 7000 - Date.now();
  if (wait > 0) { console.log(`      waiting ${Math.ceil(wait / 1000)} s for the chest to close`); await new Promise((ok) => setTimeout(ok, wait)); }
  const back = await takeBack(donor, chest);
  r.check(back.value === 900000000n && (await balance(chest, token)) === 0n, `After closing, the donor takes back the other 90 ${unit} and the chest is empty`, '', [tx(back.hash)]);
  return 'done';
}
