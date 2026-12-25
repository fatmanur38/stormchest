// node relayer/run.js [--once]
// Carries official alerts from the public feeds to the contract and asks the chests to pay.
// It holds no special right: anyone can run another one with any funded account.
import fs from 'node:fs';
import * as S from '@stellar/stellar-sdk';
import { account } from '../lib/chain.js';
import { ALERT_ERRORS, CERTAINTY, CHEST_ERRORS, SEVERITY, URGENCY, inside, pay, readAlerts, record } from '../lib/stormchest.js';
import { read } from '../lib/cap.js';
import { MODERATE, blocks, links } from '../lib/feeds.js';

const root = new URL('..', import.meta.url);
const json = (path) => JSON.parse(fs.readFileSync(new URL(path, root)));
const issuers = json('issuers.json');
const feeds = json('relayer/feeds.json');
const once = process.argv.includes('--once');
const MAX_BYTES = 120000; // A Stellar transaction holds at most 132 KB.
const SEVERE = 3;

const keyFile = new URL('.keys/relayer', root);
const secret = process.env.STORMCHEST_RELAYER ?? (fs.existsSync(keyFile) ? fs.readFileSync(keyFile, 'utf8').trim() : '');
const key = secret ? S.Keypair.fromSecret(secret) : await account();

fs.mkdirSync(new URL('runs/', root), { recursive: true });
const stateFile = new URL('runs/state.json', root);
const state = fs.existsSync(stateFile) ? json('runs/state.json') : { seen: {}, recorded: {}, paid: {} };
const save = () => fs.writeFileSync(stateFile, JSON.stringify(state));
const log = (line) => {
  const full = { at: new Date().toISOString(), ...line };
  fs.appendFileSync(new URL('runs/log.jsonl', root), `${JSON.stringify(full)}\n`);
  console.log(full.at.slice(11, 19), line.what, line.event ?? line.town ?? '', line.why ?? line.hash ?? '');
};

const tries = {};
const tags = new Map();
async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'stormchest-relayer', ...(tags.has(url) && { 'if-none-match': tags.get(url) }) } });
  if (r.status === 304) return null;
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const body = Buffer.from(await r.arrayBuffer());
  if (/rss/.test(url) && r.headers.get('etag')) tags.set(url, r.headers.get('etag'));
  return body;
}
async function each(list, width, action) {
  const queue = [...list];
  await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await action(queue.shift()); }));
}

async function fetchNew() {
  const found = [];
  await each([[feeds.canada, true], ...feeds.world.map((f) => [f, false])], 8, async ([feed, canada]) => {
    let body;
    try { body = await get(feed); } catch (e) { log({ what: 'feed unreachable', feed, why: e.message }); return; }
    if (!body) return;
    // The Canadian feed names some files several times.
    const urls = [...new Set(links(body.toString(), canada))].filter((u) => !state.seen[u]);
    await each(urls, 4, async (url) => {
      try {
        const xml = await get(url);
        if (!xml) return;
        const alert = read(xml, issuers);
        found.push({ feed, url, alert, noticed: Date.now() });
      } catch (e) {
        // Broken connections are tried again; files that cannot be used are counted once.
        if (/HTTP 5|fetch|abort|timeout|terminated/i.test(e.message)) { tags.delete(feed); return; }
        state.seen[url] = Date.now();
        log({ what: 'not usable', url, why: e.message });
      }
    });
  });
  return found.sort((a, b) => a.alert.sent - b.alert.sent);
}

async function carry({ feed, url, alert, noticed }) {
  const known = alert.references.some((r) => state.recorded[r]);
  const base = { url, event: alert.infos[0]?.event, sent: alert.sent.toISOString(), bytes: alert.document.length };
  const done = () => { state.seen[url] = Date.now(); save(); };
  if (alert.status !== 'Actual' || alert.scope !== 'Public') { log({ what: 'left out', ...base, why: `${alert.status}, ${alert.scope}` }); return done(); }
  // Updates of something already on chain always go in, even mild ones: they retire the older alert.
  let chosen = blocks(alert, known ? 0 : MODERATE);
  if (alert.kind === 'Cancel') chosen = known ? [{ n: 0, rings: [], event: 'withdrawal' }] : [];
  else if (known && !chosen.length) { log({ what: 'left out', ...base, why: 'update without a block in force' }); return done(); }
  if (!chosen.length) { log({ what: 'left out', ...base, why: alert.kind === 'Cancel' ? 'withdraws nothing recorded' : 'mild, over, or without an area' }); return done(); }
  if (alert.document.length > MAX_BYTES) { log({ what: 'too large', ...base, why: `${alert.document.length} bytes` }); return done(); }
  // Someone else, or an earlier run, may have carried it already.
  const there = alert.kind === 'Cancel' ? [] : await readAlerts(json('deployment.json').alerts, chosen.map((b) => ({ id: alert.id, info: b.n }))).catch(() => []);
  for (const b of chosen) {
    if (there.some((a) => a.info === b.n)) {
      state.recorded[alert.reference] = alert.id;
      if (!there.some((a) => a.info === b.n && a.replaced)) await payHomes(alert, b);
      continue;
    }
    try {
      const r = await record(key, json('deployment.json').alerts, alert.document, alert.signatures, b.n);
      state.recorded[alert.reference] = alert.id;
      log({ what: alert.kind === 'Cancel' ? 'withdrawn' : 'recorded', ...base, event: b.event, id: alert.id, info: b.n, severity: b.severity, headline: b.headline, area: b.areas?.slice(0, 3).join('; ').slice(0, 160),
        hash: r.hash, fee: r.fee, noticed: new Date(noticed).toISOString(), onChain: new Date(r.at * 1000).toISOString() });
      if (alert.kind !== 'Cancel') await payHomes(alert, b);
    } catch (e) {
      if (!e.code) {
        tries[url] = (tries[url] ?? 0) + 1;
        log({ what: tries[url] < 5 ? 'will try again' : 'given up', ...base, why: e.message.slice(0, 200) });
        if (tries[url] < 5) { tags.delete(feed); return; }
        break;
      }
      log({ what: 'refused', ...base, why: ALERT_ERRORS[e.code] });
    }
  }
  done();
}

async function payHomes(alert, b) {
  if (SEVERITY.indexOf(b.severity) < SEVERE || URGENCY.indexOf(b.urgency) < 3 || CERTAINTY.indexOf(b.certainty) < 3) return;
  const { chests } = json('deployment.json');
  for (const [name, chest] of Object.entries(chests)) {
    for (const h of chest.homes) {
      if (!inside([h.lat, h.lon], b.rings) || !h.since || h.since * 1000 >= alert.sent) continue;
      if (Date.now() - (state.paid[h.id] ?? 0) < 3 * 86400000) continue;
      try {
        const r = await pay(key, chest.id, Buffer.from(alert.id, 'hex'), b.n, [Buffer.from(h.id, 'hex')]);
        state.paid[h.id] = r.at * 1000;
        log({ what: 'paid', town: h.town, chest: name, home: h.id, alert: alert.id, event: b.event, sent: alert.sent.toISOString(), hash: r.hash, fee: r.fee, onChain: new Date(r.at * 1000).toISOString() });
      } catch (e) {
        log({ what: 'payment refused', town: h.town, chest: name, alert: alert.id, why: CHEST_ERRORS[e.code] ?? e.message.slice(0, 200) });
      }
    }
  }
}

do {
  const started = Date.now();
  try {
    for (const f of await fetchNew()) await carry(f);
    for (const [u, t] of Object.entries(state.seen)) if (Date.now() - t > 14 * 86400000) delete state.seen[u];
    save();
  } catch (e) { log({ what: 'round failed', why: e.message.slice(0, 200) }); }
  if (!once) await new Promise((r) => setTimeout(r, Math.max(5000, 60000 - (Date.now() - started))));
} while (!once);
