// npm run relay        carries official alerts to Stellar every minute and asks the chests to pay
// npm run relay:once   does it once
// It holds no special right: anyone can run another one with any funded account.
import fs from 'node:fs';
import * as S from '@stellar/stellar-sdk';
import { account, server } from '../lib/chain.js';
import { read } from '../lib/cap.js';
import { links, trusted } from '../lib/feeds.js';
import { names } from '../lib/hazards.js';
import { REASONS, heardOf, pay, readAlerts, record } from '../lib/stormchest.js';
import { unfinished } from './again.js';
import { fetcher } from './fetch.js';
import { moved, payments } from './pay.js';
import { MAX_REFERENCES, after, covered, pause, plan, stateOf } from './plan.js';

const root = new URL('..', import.meta.url);
const json = (path) => JSON.parse(fs.readFileSync(new URL(path, root)));
const [d, issuers, sources] = [json('deployment.json'), json('issuers.json'), json('relayer/feeds.json')];
const once = process.argv.includes('--once');
const ROUND = 60000;
const FORGET = 14 * 86400000;
const GIVE_UP = 3; // files of one feed in a row that did not answer
const AT_ONCE = 400; // new files of one feed in one round

fs.mkdirSync(new URL('runs/', root), { recursive: true });
/** Written whole and then renamed, so a crash never leaves half a file. */
function save(path, value) {
  const to = new URL(path, root);
  fs.writeFileSync(new URL(`${to.href}.new`), JSON.stringify(value, null, 1));
  fs.renameSync(new URL(`${to.href}.new`), to);
}
const fresh = { contract: d.alerts, seen: {}, tries: {}, paid: {}, refused: {}, jobs: {}, watch: {}, ended: {} };
const statePath = 'runs/state.json';
const old = fs.existsSync(new URL(statePath, root)) ? json(statePath) : null;
const state = old?.contract === d.alerts ? { ...fresh, ...old } : fresh;
state.paid = moved(state.paid, d.chests);
const again = unfinished(state.tries);
const feeds = Object.fromEntries([sources.canada, ...sources.world].map((f) => [f, { failures: 0, next: 0 }]));
const status = { at: null, state: 'Starting', rpc: { ok: true }, feeds, until: 0, lastRecorded: null, lastPaid: null, lastDelay: null, retries: 0 };

const log = (line) => {
  const full = { at: new Date().toISOString(), ...line };
  fs.appendFileSync(new URL('runs/log.jsonl', root), `${JSON.stringify(full)}\n`);
  console.log(full.at.slice(11, 19), line.what, line.event ?? line.town ?? line.feed ?? '', line.why ?? line.hash ?? '');
};
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

const net = fetcher();
async function each(list, width, action) {
  const queue = [...list];
  await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await action(queue.shift()); }));
}

/** Reads every feed on its own. One that fails is left alone for longer each time and holds up nobody. */
async function fetchNew() {
  const found = [];
  // A publisher whose files do not answer is left alone until the next round, so that it does not hold up the others.
  const silent = {};
  const take = async (feed, url) => {
    if (silent[feed] >= GIVE_UP) { net.forget(feed); return; }
    try {
      found.push({ feed, url, alert: read(await net.get(url), issuers), noticed: Date.now() });
      silent[feed] = 0;
    } catch (e) {
      // Broken connections are tried again; files that cannot be used are counted once.
      if (e.passing) { silent[feed] = (silent[feed] ?? 0) + 1; again.later(url, feed); return; }
      again.done(url);
      state.seen[url] = Date.now();
      log({ what: 'not usable', url, why: e.message, status: e.status });
    }
  };
  await each(again.due(), 4, ([url, feed]) => take(feed, url));
  await each(Object.keys(feeds), 8, async (feed) => {
    const f = feeds[feed];
    if (Date.now() < f.next) return;
    let body;
    try {
      body = await net.get(feed, { feed: true });
      if (f.failures) log({ what: 'feed back', feed });
      Object.assign(f, { failures: 0, next: 0, lastOk: new Date().toISOString(), why: undefined });
    } catch (e) {
      f.failures++;
      Object.assign(f, { next: Date.now() + Math.max(pause(f.failures) * (0.75 + Math.random() / 4), e.retryAfter ?? 0) * 1000, why: e.message });
      if (f.failures === 1) log({ what: 'feed unreachable', feed, why: e.message, status: e.status });
      return;
    }
    if (!body) return;
    // The Canadian feed names some files several times.
    const urls = [...new Set(links(body.toString(), feed === sources.canada))].filter((u) => !state.seen[u] && !again.has(u) && !found.some((f) => f.url === u));
    const strange = urls.filter((u) => !trusted(u, feed));
    if (strange.length) { log({ what: 'foreign links', feed, why: `${strange.length} not from this publisher, left alone` }); for (const u of strange) state.seen[u] = Date.now(); }
    const own = urls.filter((u) => trusted(u, feed));
    if (own.length > AT_ONCE) net.forget(feed);
    await each(own.slice(0, AT_ONCE), 4, (url) => take(feed, url));
  });
  return found.sort((a, b) => a.alert.sent - b.alert.sent);
}

/** Tries a transaction up to three times. A refusal by the contract is an answer and is not repeated. */
async function insist(action) {
  for (let i = 1; ; i++) {
    try { const r = await action(); status.rpc = { ok: true }; return r; } catch (e) {
      // With a number the contract refused. `rejected` is an answer too: the same call will not run a second later.
      if (e.code || e.kind === 'rejected') { status.rpc = { ok: true }; throw e; }
      status.rpc = { ok: false, why: e.message.slice(0, 200) };
      if (i === 3) throw e;
      status.retries++;
      await wait(2000 * 2 ** i);
    }
  }
}

async function carry({ feed, url, alert, noticed }) {
  const base = { url, event: alert.infos[0]?.event, sent: alert.sent.toISOString(), bytes: alert.document.length };
  const known = alert.references.length > 0 && (await heardOf(d.alerts, alert.references)).length > 0;
  const { skip, why, blocks, dropped } = plan(alert, known);
  const done = () => { state.seen[url] = Date.now(); again.done(url); save(statePath, state); };
  if (skip) {
    log({ what: skip, ...base, why });
    // Somebody else may still record what this message retires. Then it has to go in after all.
    if (alert.references.length && !known && skip === 'left out') state.watch[url] = { feed, at: Date.now(), references: alert.references.slice(-MAX_REFERENCES) };
    return done();
  }
  if (alert.references.length > MAX_REFERENCES) log({ what: 'long history', ...base, why: `${alert.references.length} references, the contract follows the newest ${MAX_REFERENCES}` });
  if (dropped) log({ what: 'blocks left out', ...base, why: `${dropped} milder blocks of ${dropped + blocks.length}` });
  let open = false; // One block that cannot be recorded does not hold up the others.
  let n = 0;
  // Someone else, or an earlier run, may have carried it already.
  const ends = alert.kind === 'Cancel' || blocks[0].ends;
  // The same ending under another address needs no second transaction.
  if (ends && state.ended[alert.id]) return done();
  const there = ends ? [] : await readAlerts(d.alerts, blocks.map((b) => ({ id: alert.id, info: b.n })));
  for (const b of blocks) {
    const stands = () => (ends ? [] : readAlerts(d.alerts, [{ id: alert.id, info: b.n }]));
    let stored = there.find((a) => a.info === b.n);
    if (b.expires) status.until = Math.max(status.until, b.expires.getTime());
    try {
      if (!there.some((a) => a.info === b.n)) {
        const r = await insist(async () => record(await signer(), d.alerts, alert.document, alert.signatures, b.n));
        [stored] = await stands();
        status.lastRecorded = new Date(r.at * 1000).toISOString();
        status.lastDelay = Math.round(r.at - alert.sent.getTime() / 1000);
        log({ what: ends ? 'withdrawn' : 'recorded', ...base, event: b.event, id: alert.id, info: b.n, kind: alert.kind, incident: stored?.incidents[0], hazards: names(b.hazards ?? 0).join(', '), severity: b.severity, headline: b.headline,
          area: b.areas?.slice(0, 3).join('; ').slice(0, 160), hash: r.hash, fee: r.fee, noticed: new Date(noticed).toISOString(), onChain: new Date(r.at * 1000).toISOString() });
      }
      if (stored && !stored.replaced) askFor(alert, b, stored);
    } catch (e) {
      if (!e.code) n ||= again.later(url, feed, { withdrawal: ends });
      const what = after(e, n, known);
      log({ what, ...base, info: b.n, publisher: alert.sender, id: alert.id, ...(e.code ? { code: e.code, why: REASONS[e.code] } : { tries: n, why: e.message.slice(0, 200) }) });
      open ||= what === 'will try again';
    }
  }
  if (open) save(statePath, state); else { if (ends) state.ended[alert.id] = Date.now(); done(); }
}

/** Notes the homes this alert may pay. The payments themselves are made by `desk`, which survives a restart. */
function askFor(alert, b, stored) {
  for (const [name, chest] of Object.entries(d.chests)) {
    if ((stored.signers & chest.signers) !== chest.signers) continue;
    const { ask, refusal, under } = covered(chest, stored, state.paid);
    const about = { alert: alert.id, info: b.n, event: b.event, hazards: names(stored.hazards).join(', '), sent: alert.sent.toISOString() };
    if (refusal && !state.refused[`${name} ${stored.incidents[0]}`]) {
      state.refused[`${name} ${stored.incidents[0]}`] = Date.now();
      log({ what: 'not paid', chest: name, ...about, homes: under.length, town: under[0].town, code: refusal, why: REASONS[refusal] });
    }
    desk.add({ ...chest, key: name }, ask, { ...about, incidents: stored.incidents });
  }
}

/** Messages left out because Stellar did not know what they retire. If it does now, they are read again. */
async function watched() {
  const old = Date.now() - 30 * 86400000;
  for (const [url, w] of Object.entries(state.watch)) if (w.at < old) delete state.watch[url];
  const all = Object.entries(state.watch);
  if (!all.length) return;
  const heard = new Set(await heardOf(d.alerts, [...new Set(all.flatMap(([, w]) => w.references))]));
  for (const [url, w] of all) if (w.references.some((r) => heard.has(r))) {
    delete state.watch[url];
    delete state.seen[url];
    again.soon(url, w.feed);
    log({ what: 'needed after all', url, why: 'what it retires is now on Stellar' });
  }
}

const keyFile = new URL('.keys/relayer', root);
const secret = process.env.STORMCHEST_RELAYER ?? (fs.existsSync(keyFile) ? fs.readFileSync(keyFile, 'utf8').trim() : '');
let key = secret ? S.Keypair.fromSecret(secret) : undefined;
/** Without a key of its own the relayer makes a test account, but only once there is something to send. */
const signer = async () => (key ??= await account());
const desk = payments({
  state, save: () => save(statePath, state), log,
  send: async (job, note) => {
    const r = await pay(await signer(), job.contract, Buffer.from(job.alert, 'hex'), job.info, [Buffer.from(job.home, 'hex')], { alerts: d.alerts, note });
    status.lastPaid = new Date(r.at * 1000).toISOString();
    return r;
  },
  look: async (hash) => { const r = await server.getTransaction(hash); return { status: r.status, at: Number(r.createdAt), now: Number(r.latestLedgerCloseTime) }; },
});
let troubled = false;
do {
  const started = Date.now();
  troubled = false;
  try {
    await server.getLatestLedger().then(() => { status.rpc = { ok: true }; }, (e) => { status.rpc = { ok: false, why: e.message.slice(0, 200) }; });
    // Without Stellar there is nothing to do with new files, and they will still be in the feeds later.
    if (status.rpc.ok) {
      await watched();
      await desk.work();
    }
    if (status.rpc.ok) for (const f of await fetchNew()) {
      try { await carry(f); } catch (e) { troubled = true; again.later(f.url, f.feed); log({ what: 'will try again', url: f.url, why: e.message.slice(0, 200) }); }
    }
    if (status.rpc.ok) await desk.work();
    for (const list of [state.seen, state.ended, state.paid, state.refused]) for (const [k, t] of Object.entries(list)) if (Date.now() - t > FORGET * (list === state.seen || list === state.ended ? 1 : 5)) delete list[k];
    for (const [url, t] of Object.entries(state.tries)) if (Date.now() - (t.at ?? 0) > FORGET) again.done(url);
    save(statePath, state);
  } catch (e) { troubled = true; log({ what: 'round failed', why: e.message.slice(0, 200) }); }
  status.waiting = desk.waiting.map(({ chest, town, kind, tries, sent }) => ({ chest, town, kind: kind ?? 'new', tries, sent }));
  status.withdrawalsWaiting = Object.values(state.tries).filter((t) => t.withdrawal).length;
  status.at = new Date().toISOString();
  status.state = stateOf(status);
  save('runs/status.json', status);
  if (!once) await wait(Math.max(5000, ROUND - (Date.now() - started)));
} while (!once);
console.log(status.state);
process.exit(troubled || !status.rpc.ok || desk.waiting.some((j) => ['unreachable', 'unknown', 'pending'].includes(j.kind)) ? 1 : 0);
