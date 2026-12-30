// npm run replay:all            the messages our programs put on Stellar until 29 December 2026, in order, on the code of version 3 and
//                               of version 4, with the homes of the standing chests. Offline, on simulated ledgers.
// npm run replay:all -- --save  also writes docs/replay-all.json and docs/replay-all.md
// npm run replay:all -- --check fails when those files say something else
//
// The homes, the money and the enrolment date (1 November) are invented. The messages, their signatures and the
// moment each one reached Stellar are real. The program asks as the relayer does, and asks again when a refusal can pass.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import * as S from '@stellar/stellar-sdk';
import { read } from '../lib/cap.js';
import { v } from '../lib/chain.js';
import { COUNTRIES, countryName } from '../lib/countries.js';
import { bytes, issuers, json, wasm } from '../lib/files.js';
import { FOR_FISHERS, FOR_HOMES, names } from '../lib/hazards.js';
import { CERTAINTY, REASONS, SEVERITY, URGENCY, inside, place } from '../lib/stormchest.js';
import { openWorld } from '../lib/world.js';

const DAY = 86400;
const START = Date.UTC(2026, 10, 1) / 1000;
const ONE = 10000000;
// The rules of the standing chests, as in scripts/deploy.js.
const CHESTS = { 'homes-canada': [2, FOR_HOMES], 'homes-world': [1, FOR_HOMES], fishers: [1, FOR_FISHERS] };
const RULES = { urgency: 2, amount: 5 * ONE, payments: 10, cooldown: DAY, dailyLimit: 2000 * ONE, closes: Date.UTC(2027, 2, 31) / 1000 };

/** Whether the contract read the block as an ordinary XML parser does. Positions may differ by a metre, from rounding. */
function sameAs(alert, n, stored) {
  const info = alert.infos[n];
  const rings = stored.areas.map((b) => { const r = Buffer.from(b); return Array.from({ length: r.length / 8 }, (_, i) => [r.readInt32BE(i * 8), r.readInt32BE(i * 8 + 4)]); });
  return stored.severity === Math.max(0, SEVERITY.indexOf(info.severity)) && stored.urgency === Math.max(0, URGENCY.indexOf(info.urgency)) && stored.certainty === Math.max(0, CERTAINTY.indexOf(info.certainty))
    && Number(stored.expires) * 1000 === info.expires.getTime() && Number(stored.sent) * 1000 === alert.sent.getTime() && stored.hazards === info.hazards
    && rings.length === info.rings.length && rings.every((r, i) => r.length === info.rings[i].length && r.every((p, j) => p.every((x, k) => Math.abs(x - info.rings[i][j][k] * 1e5) <= 1)));
}

/** Plays all messages for one version. Resolves to its payments and its refusals. */
async function play(version) {
  const files = version === 3 ? { ...wasm, ...Object.fromEntries(['alerts', 'chest', 'grace'].map((n) => [n, bytes(`wasm/v3/${n}.wasm`)])) } : wasm;
  const w = await openWorld(files, issuers, START);
  const chests = [];
  for (const [key, homes] of Object.entries(json('relayer/homes.json'))) {
    const [signers, hazards] = CHESTS[key];
    const { id } = await w.chest({ ...RULES, name: key, signers, hazards, gifts: [9000, 9000] });
    const list = [];
    for (const [i, [town, lat, lon, letters]] of homes.entries()) {
      const home = Buffer.alloc(32);
      home.writeUInt32BE(i + 1);
      const where = version === 3 ? v.struct({ lat: v.i32(Math.round(lat * 100) * 1000), lon: v.i32(Math.round(lon * 100) * 1000) }) : place([lat, lon, COUNTRIES[letters]]);
      await w.ledger.call(w.owner, id, 'enrol', [v.bytes(home), where, v.address(w.ledger.account(BigInt(ONE)).publicKey())]);
      list.push({ id: home, town, lat, lon, country: COUNTRIES[letters], last: 0 });
    }
    chests.push({ key, id, signers, homes: list });
  }
  const messages = zlib.gunzipSync(bytes('fixtures/recorded.jsonl.gz')).toString().split('\n').map(JSON.parse);
  const blocks = messages.flatMap((m) => { const alert = read(Buffer.from(m.xml), issuers); return Object.entries(m.blocks).map(([n, at]) => ({ alert, url: m.url, n: Number(n), at })); }).sort((a, b) => a.at - b.at || a.n - b.n);
  const [paid, refused, waiting] = [[], {}, []];
  let accepted = 0;
  let compared = 0;
  const differ = [];
  const ask = async (job) => {
    const { chest, home, id, block } = job;
    const code = await w.does.pay(w.owner, chest.id, id, block.n, [home.id], { alerts: w.alerts }).then(() => 0, (e) => { if (!e.code) throw e; return e.code; });
    if (code === 113) { waiting.push({ ...job, next: home.last + DAY }); return; }
    if (code) { refused[code] = (refused[code] ?? 0) + 1; return; }
    home.last = w.ledger.now;
    const info = block.alert.infos[block.n];
    paid.push({ chest: chest.key, town: home.town, home: home.country, at: w.ledger.now, url: block.url, block: block.n, event: info.event, headline: info.headline, hazards: names(info.hazards).join(', '), severity: info.severity, expires: Number(job.stored.expires), from: Number(/2\.49\.0\.1\.(\d+)/.exec(block.alert.reference)?.[1] ?? 0) });
  };
  // What the relayer still owes an answer, up to a moment.
  const until = async (t) => {
    for (;;) {
      waiting.sort((a, b) => a.next - b.next);
      if (!waiting.length || waiting[0].next > t) return;
      const job = waiting.shift();
      w.at(Math.max(w.ledger.now, job.next));
      await ask(job);
    }
  };
  for (const block of blocks) {
    await until(block.at);
    w.at(block.at);
    let id;
    let stored;
    try {
      id = await w.record(block.alert, block.n);
      accepted++;
      stored = await w.active(id, block.n);
    } catch (e) { if (!e.code) throw e; continue; }
    compared++;
    if (version === 4 && (!sameAs(block.alert, block.n, stored) || stored.country !== Number(/,urn:oid:2\.49\.0\.1\.(\d+)/.exec(block.alert.reference)?.[1] ?? 0))) differ.push(`${block.url} block ${block.n}`);
    if (stored.severity < 3) continue;
    const rings = block.alert.infos[block.n].rings;
    for (const chest of chests) {
      if ((stored.signers & chest.signers) !== chest.signers) continue;
      for (const home of chest.homes) if (inside([home.lat, home.lon], rings)) await ask({ chest, home, id, block, stored });
    }
  }
  await until(blocks.at(-1).at + 14 * DAY);
  return { version, messages: messages.length, blocks: blocks.length, accepted, compared, differ, paid, refused, first: blocks[0].at, last: blocks.at(-1).at };
}

/** Why a payment was wrong by facts in the messages, or null. */
function mistakes(paid) {
  const running = new Map();
  return paid.map((p) => {
    const key = `${p.chest} ${p.town} ${p.hazards}`;
    const again = p.at < (running.get(key) ?? 0);
    running.set(key, Math.max(running.get(key) ?? 0, p.expires));
    return { ...p, abroad: p.from !== p.home, again };
  });
}

/** What we think of a payment after reading the message. Nothing here changes a count of the contracts. */
const OPINIONS = {
  'ir-irimo-fa/2026-12-28-07-38-24': ['wrong', 'A marine warning, filed under a code we read as snow. Two of the homes are in Bahrain and Qatar'],
  'ec-inamhi-es/2026-12-27-22-40-03': ['wrong', 'The same forecast in another message without a link, paid while the first still ran'],
  'ec-inamhi-es/2026-12-27-22-43-40': ['wrong', 'The same forecast in another message without a link, paid while the first still ran'],
  'sb-met-en/2026-12-28-08-07-48': ['debatable', 'A second warning two days after the first, which had run out. It may be the same rain'],
};
const HOVEYZEH = ['debatable', 'The message says heavy snow, and heavy rain in the warm regions. Hoveyzeh is warm, so the danger was real but the code names the other one'];
const opinion = (p) => (p.town === 'Hoveyzeh' ? HOVEYZEH : Object.entries(OPINIONS).find(([k]) => p.url.includes(k))?.[1] ?? ['right', '']);

function report(runs) {
  const [three, four] = runs;
  if (four.differ.length) throw new Error(`the contract read these blocks differently: ${four.differ.join(', ')}`);
  const count = (r, g) => r.paid.filter((p) => opinion(p)[0] === g).length;
  const groups = new Map();
  for (const r of runs) for (const p of r.paid) {
    const [grade, why] = opinion(p);
    const key = `${p.url} ${p.block} ${p.chest} ${grade}`;
    const g = groups.get(key) ?? { url: p.url, block: p.block, chest: p.chest, from: countryName(p.from), title: p.headline || p.event, hazards: p.hazards, grade, why, at: p.at, 3: [], 4: [] };
    g[r.version].push(p.town);
    groups.set(key, g);
  }
  const data = {
    note: 'Real signed messages on simulated ledgers. Homes and money are invented. Written by npm run replay:all -- --save.',
    messages: three.messages, blocks: three.blocks, readAlike: four.compared, from: new Date(three.first * 1000).toISOString(), to: new Date(three.last * 1000).toISOString(),
    versions: runs.map((r) => ({ version: r.version, payments: r.paid.length, right: count(r, 'right'), debatable: count(r, 'debatable'), wrong: count(r, 'wrong'), anotherCountry: r.paid.filter((p) => p.abroad).length, whilePaidWarningRan: r.paid.filter((p) => p.again).length, refused: r.refused })),
    alerts: [...groups.values()].sort((a, b) => a.at - b.at),
  };
  const [a, b] = data.versions;
  const cell = (t) => String(t).replace(/[|\n]/g, ' ').trim();
  const reasons = [...new Set([...Object.keys(a.refused), ...Object.keys(b.refused)])].sort((x, y) => x - y);
  const page = `# Recorded messages, replayed

Written by \`npm run replay:all -- --save\`. It takes about a minute, needs no network, and runs in CI on every push.

Our programs put **${data.messages} real messages** on Stellar between ${data.from.slice(0, 10)} and ${data.to.slice(0, 10)}. Here all of them are played again in the same order and at the same moments, on the compiled code of version 3 and of version 4, against the ${Object.values(json('relayer/homes.json')).flat().length} invented homes of the standing chests. The homes are enrolled on 1 November, so that no message is too early. The signatures are checked again. The last of them reached Stellar on ${new Date(three.last * 1000).toISOString().slice(0, 16).replace('T', ' at ')} UTC. Those that came later are not here, among them the three warnings version 4 has paid on so far, which [we read by hand](evidence.md#the-fourth-version).

| | Version 3 | Version 4 |
|---|---|---|
| Payments | ${a.payments} | ${b.payments} |
| Right | ${a.right} | ${b.right} |
| Debatable | ${a.debatable} | ${b.debatable} |
| **Wrong** | **${a.wrong}** | **${b.wrong}** |
| For another country's warning | ${a.anotherCountry} | ${b.anotherCountry} |
| While a warning the home was already paid for still ran | ${a.whilePaidWarningRan} | ${b.whilePaidWarningRan} |

The last two rows are counted from the messages. Right, debatable and wrong are our own opinion after reading each title. No meteorologist has checked it. The ${a.wrong} wrong payments are the ones version 3 really made on testnet on 28 December. We wrote the new rules after seeing them, so this table shows that the rules fix those cases without losing a right payment. It does not show how often the rules will err on messages nobody has seen yet.

## Does the contract read what the message says?

The contract reads the signed XML with a small parser of its own. In this run the program also reads every message with an ordinary XML parser and compares danger, severity, urgency, certainty, both times, the country and every corner of every area. All ${data.readAlike} blocks that were in force when they arrived were read alike.

## Payments by message

| Message | From | Danger as read by version 4 | Chest | Version 3 | Version 4 | Our opinion |
|---|---|---|---|---|---|---|
${data.alerts.map((g) => `| [${cell(g.title)}](${g.url}) | ${g.from} | ${g.hazards} | ${g.chest} | ${g[3].length} | ${g[4].length} | ${g.grade}${g.why ? `. ${g.why}` : ''} |`).join('\n')}

## Refusals of a home under a severe warning

| Reason | Version 3 | Version 4 |
|---|---|---|
${reasons.map((c) => `| ${REASONS[c]} | ${a.refused[c] ?? 0} | ${b.refused[c] ?? 0} |`).join('\n')}

The messages are in [fixtures/recorded.jsonl.gz](../fixtures/recorded.jsonl.gz), one per line, with the address each came from and when it reached Stellar. The runner is [scripts/replay-all.js](../scripts/replay-all.js).
`;
  return { 'docs/replay-all.json': `${JSON.stringify(data, null, 1)}\n`, 'docs/replay-all.md': page };
}

if (!isMainThread) parentPort.postMessage(await play(workerData));
else {
  const runs = await Promise.all([3, 4].map((n) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: n }); w.once('message', ok); w.once('error', no); })));
  for (const r of runs) r.paid = mistakes(r.paid);
  for (const r of runs) console.log(`Version ${r.version}: ${r.messages} messages, ${r.paid.length} payments, ${r.paid.filter((p) => opinion(p)[0] === 'wrong').length} wrong, ${r.paid.filter((p) => p.abroad).length} for another country's warning, ${r.paid.filter((p) => p.again).length} while a paid warning still ran.`);
  const files = report(runs);
  const root = new URL('..', import.meta.url);
  if (process.argv.includes('--save')) for (const [path, text] of Object.entries(files)) fs.writeFileSync(new URL(path, root), text);
  if (process.argv.includes('--check')) {
    const wrong = Object.entries(files).filter(([path, text]) => fs.readFileSync(new URL(path, root), 'utf8') !== text).map(([path]) => path);
    if (wrong.length) { console.error(`${wrong.join(' and ')} say something else; run npm run replay:all -- --save`); process.exit(1); }
    console.log('docs/replay-all.md and docs/replay-all.json agree.');
  }
}
