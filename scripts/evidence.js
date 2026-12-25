// npm run evidence : summarises runs/log.jsonl into docs/live-run.md. Every number is recomputed from the log.
import fs from 'node:fs';

const root = new URL('..', import.meta.url);
const log = fs.readFileSync(new URL('runs/log.jsonl', root), 'utf8').trim().split('\n').map(JSON.parse);
const of = (what) => log.filter((l) => l.what === what);
const median = (list) => (list.length ? [...list].sort((a, b) => a - b)[list.length >> 1] : null);
const minutes = (ms) => (ms === null ? 'none yet' : `${(ms / 60000).toFixed(1)} min`);
const tx = (h) => `[${h.slice(0, 8)}](https://stellar.expert/explorer/testnet/tx/${h})`;
const cell = (s) => String(s ?? '').replace(/[|\n]/g, ' ');

const [start, end] = [log[0].at, log.at(-1).at];
// One alert block counts once, even when it was sent to the contract again.
const recorded = [...new Map(of('recorded').reverse().map((l) => [`${l.id}.${l.info}`, l])).values()].reverse();
const paid = of('paid');
// Alerts that were already out when the relayer started say nothing about its speed.
const fresh = recorded.filter((l) => l.sent > start);
const wait = fresh.map((l) => Date.parse(l.onChain) - Date.parse(l.sent));
const own = fresh.map((l) => Date.parse(l.onChain) - Date.parse(l.noticed));
const count = (list, key) => Object.entries(list.reduce((o, l) => ({ ...o, [l[key]]: (o[l[key]] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
const group = (l) => (l.url.includes('naad') ? 'Canada' : /amazonaws\.com\/([a-z]{2})-/.exec(l.url)?.[1] ?? 'other');
const by = count(recorded.map((l) => ({ g: group(l) })), 'g');

const out = `# Live run

Written by \`npm run evidence\` from [runs/log.jsonl](../runs/log.jsonl). The alerts are real; the homes, donors and money are invented.

| | |
|---|---|
| First and last line | ${start} to ${end} |
| Alert blocks accepted by the contract | ${recorded.length} |
| Withdrawals recorded | ${of('withdrawn').length} |
| Homes paid by the standing chests | ${paid.length} |
| Median time from the agency's own timestamp to Stellar, ${fresh.length} alerts sent during the run | ${minutes(median(wait))} |
| Of that, from our program reading the file to the ledger | ${own.length ? `${Math.round(median(own) / 1000)} s` : 'none yet'} |
| Median cost of recording an alert | ${median(recorded.map((l) => l.fee))?.toFixed(3)} XLM at most, before the unused part is refunded |

Sources: ${by.map(([g, n]) => `${g} ${n}`).join(', ')}.

## What went wrong or was left out

| What | Why | Times |
|---|---|---|
${['left out', 'not usable', 'refused', 'too large', 'given up', 'will try again', 'payment refused', 'feed unreachable'].flatMap((w) => count(of(w).map((l) => ({ why: w === 'too large' ? 'over 120,000 bytes' : cell(l.why).replace(/[0-9a-f]{64}/, '').trim() })), 'why').map(([why, n]) => `| ${w} | ${why} | ${n} |`)).join('\n')}

## Payments

${paid.length ? `| Home | Alert | Agency sent | Paid | Transaction |\n|---|---|---|---|---|\n${paid.slice(-40).map((p) => `| ${p.town} | ${cell(p.event)} | ${p.sent.slice(0, 16)} | ${p.onChain.slice(0, 16)} | ${tx(p.hash)} |`).join('\n')}` : 'No enrolled home has been under a severe alert since it was enrolled.'}

## Latest alerts

| Alert | Agency sent | On Stellar | Transaction |
|---|---|---|---|
${recorded.slice(-25).map((l) => `| ${cell(l.event)}, ${l.severity} | ${l.sent.slice(0, 16)} | ${l.onChain.slice(0, 16)} | ${tx(l.hash)} |`).join('\n')}
`;
fs.mkdirSync(new URL('docs/', root), { recursive: true });
fs.writeFileSync(new URL('docs/live-run.md', root), out);
console.log(out.split('\n').slice(4, 22).join('\n'));
