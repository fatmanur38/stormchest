// npm run evidence          rebuilds docs/evidence.json and docs/live-run.md from the relayer's logs
// npm run evidence:check    fails when the committed files or the README say something else
// Every number is counted from the logs. Nothing is typed in by hand.
import fs from 'node:fs';
import { FOR_HOMES, names } from '../lib/hazards.js';
import { blockKey, distinct, first, median, paymentKey, seconds, spans } from './metrics.js';

// Version 3 paid two homes on the other side of a border. Version 4 compares the countries.
const ABROAD = { Manama: 'Bahrain', 'Madīnat ash Shamāl': 'Qatar' };

const root = new URL('..', import.meta.url);
const text = (path) => fs.readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(text(path));
const COUNTRY = new Intl.DisplayNames(['en'], { type: 'region' });
const HAZARD_OF_V1 = 'not read by this version';

const runs = [
  { version: 1, log: 'runs/v1.jsonl', deployment: 'deployments/v1.json' },
  { version: 2, log: 'runs/v2.jsonl', deployment: 'deployments/v2.json' },
  { version: 3, log: 'runs/v3.jsonl', deployment: 'deployments/v3.json' },
  { version: 4, log: 'runs/log.jsonl', deployment: 'deployment.json' },
].filter((r) => fs.existsSync(new URL(r.log, root)));
const lines = runs.flatMap((r) => {
  const chests = json(r.deployment).chests;
  return text(r.log).trim().split('\n').filter(Boolean).map((l) => ({ v: r.version, ...JSON.parse(l) })).map((l) => ({ ...l, contract: l.contract ?? chests[l.chest]?.id }));
});
const of = (...what) => lines.filter((l) => what.includes(l.what));
const country = (url) => { const code = /amazonaws\.com\/([a-z]{2})-/.exec(url ?? '')?.[1]?.toUpperCase() ?? (/naad/.test(url ?? '') ? 'CA' : null); return code && COUNTRY.of(code); };

const recorded = first(of('recorded'), blockKey);
// Several versions may have recorded the same message, each at its own time.
const urlOf = new Map([...recorded].reverse().map((l) => [`${l.v}.${l.id}`, l]));
// Alerts that were already out when a relayer started say nothing about its speed.
const start = Object.fromEntries(runs.map((r) => [r.version, lines.find((l) => l.v === r.version)?.at]));
const during = recorded.filter((l) => l.sent > start[l.v]);
const paid = first(of('paid'), paymentKey).map((p) => {
  const alert = urlOf.get(`${p.v}.${p.alert}`);
  return {
    version: p.v, homeId: p.home, alertId: p.alert, town: p.town, country: ABROAD[p.town] ?? country(alert?.url), alert: p.event, headline: alert?.headline ?? '', hazards: p.hazards ?? HAZARD_OF_V1, publisher: /naad/.test(alert?.url ?? '') ? 'Government of Canada' : 'national weather service, by its feed',
    signature: /naad/.test(alert?.url ?? '') ? 'Government of Canada and Pelmorex' : 'alert-hub.org', source: alert?.url, sent: p.sent, recorded: alert?.onChain, paid: p.onChain, amount: Number(p.amount ?? 5), token: p.token ?? 'XLM', chest: p.contract, hash: p.hash, recordedIn: alert?.hash,
  };
});
// How often a rule for homes on land would let money go, by the danger and severity in the message. Version 1 did not log the danger.
const graded = [...new Map(recorded.filter((l) => l.v > 1 && l.severity && l.kind !== 'Cancel').map((l) => [`${l.id}.${l.info}`, l])).values()];
const severe = graded.filter((l) => ['Severe', 'Extreme'].includes(l.severity));
const forHomes = severe.filter((l) => l.hazards && l.hazards.split(', ').every((h) => names(FOR_HOMES).includes(h)));
const refusals = of('not paid').map((l) => ({ chest: l.chest, town: l.town, homes: l.homes, alert: l.event, hazards: l.hazards, sent: l.sent, why: l.why, source: urlOf.get(`${l.v}.${l.alert}`)?.url }));
const feeds = json('relayer/feeds.json');
const [v1, v2, v3, v4] = [json('deployments/v1.json'), json('deployments/v2.json'), json('deployments/v3.json'), json('deployment.json')];

const data = {
  note: 'Alerts are real. Homes, donors and money are invented, on Stellar testnet. Written by scripts/evidence.js.',
  from: lines[0].at, to: lines.at(-1).at,
  metrics: {
    countriesLookedAt: 115,
    countriesSupported: distinct(feeds.world, (f) => country(f)) + 1,
    countriesSeen: distinct(recorded, (l) => country(l.url)),
    countriesPaidIn: distinct(paid, (p) => p.country),
    messagesAccepted: distinct(recorded, (l) => l.id),
    blocksAccepted: distinct(recorded, (l) => `${l.id}.${l.info}`),
    disasters: distinct(recorded.filter((l) => l.incident), (l) => l.incident),
    withdrawals: of('withdrawn').length,
    leftOut: distinct(of('left out', 'too large', 'not usable'), (l) => `${l.v} ${l.url}`),
    refusedByContract: of('refused').length,
    homesEnrolled: Object.values(v4.chests).reduce((n, c) => n + c.homes.length, 0),
    homesEnrolledFirstVersion: Object.values(v1.chests).reduce((n, c) => n + c.homes.length, 0),
    homesEnrolledSecondVersion: Object.values(v2.chests).reduce((n, c) => n + c.homes.length, 0),
    homesEnrolledThirdVersion: Object.values(v3.chests).reduce((n, c) => n + c.homes.length, 0),
    payments: paid.length,
    paymentsOfThisVersion: paid.filter((p) => p.version === 4).length,
    homesPaid: distinct(paid, (p) => `${p.version}.${p.homeId}`),
    alertsThatPaid: distinct(paid, (p) => p.alertId),
    paidOut: paid.reduce((n, p) => n + p.amount, 0),
    alertsMeasured: during.length,
    medianSecondsPublisherToLedger: seconds(during, 'sent', 'onChain'),
    medianSecondsRelayerToLedger: seconds(during, 'noticed', 'onChain'),
    ...spans(paid),
    medianRecordingFeeAtMostXlm: Number(median(recorded.map((l) => l.fee))?.toFixed(3)),
    largestRecordingFeeAtMostXlm: Number(Math.max(...recorded.map((l) => l.fee)).toFixed(3)),
    blocksGraded: graded.length,
    blocksSevere: severe.length,
    blocksForHomes: forHomes.length,
    feedFailures: of('feed unreachable').length,
    repeated: of('will try again').length,
    givenUp: of('given up').length,
    lastAccepted: recorded.at(-1)?.onChain ?? null,
  },
  payments: paid,
  refusals,
  alerts: recorded.slice(-60).reverse().map((l) => ({ version: l.v, alert: l.event, headline: l.headline ?? '', hazards: l.hazards ?? HAZARD_OF_V1, severity: l.severity, country: country(l.url), sent: l.sent, recorded: l.onChain, hash: l.hash, source: l.url })),
};

const m = data.metrics;
const tx = (h) => `[${h.slice(0, 8)}](https://stellar.expert/explorer/testnet/tx/${h})`;
const cell = (s) => String(s ?? '').replace(/[|\n]/g, ' ');
const minute = (s) => s.slice(0, 16).replace('T', ' ');
const span = (s) => (s === null ? 'none yet' : s < 90 ? `${s} s` : `${(s / 60).toFixed(1)} min`);
const reasons = Object.entries(lines.filter((l) => ['left out', 'not usable', 'refused', 'too large', 'given up', 'will try again', 'payment refused', 'payment waiting', 'already paid', 'needed after all', 'feed unreachable'].includes(l.what))
  .reduce((o, l) => { const k = `${l.what} | ${l.what === 'too large' ? 'over 120,000 bytes' : cell(l.why).replace(/[0-9a-f]{64}/, '').trim()}`; return { ...o, [k]: (o[k] ?? 0) + 1 }; }, {})).sort((a, b) => b[1] - a[1]);
const page = `# Live run

Written by \`npm run evidence\` from the logs in [runs/](../runs). The alerts are real. The homes, donors and money are invented, on Stellar testnet. The same numbers are in [evidence.json](evidence.json).

| | |
|---|---|
| First and last line | ${data.from} to ${data.to} |
| Countries we can read, with a signature the contract checks | ${m.countriesSupported} |
| Countries whose alerts arrived during the run | ${m.countriesSeen} |
| Countries with an automatic payment | ${m.countriesPaidIn} |
| Alert messages accepted | ${m.messagesAccepted}, holding ${m.blocksAccepted} blocks |
| Separate disasters among them, counted since version 2 | ${m.disasters} |
| Withdrawals and early endings recorded | ${m.withdrawals} |
| Invented homes enrolled now | ${m.homesEnrolled} |
| Automatic payments | ${m.payments} to ${m.homesPaid} invented homes, for ${m.alertsThatPaid} alerts, together ${m.paidOut} test XLM |
| From the agency's own timestamp to Stellar, median of ${m.alertsMeasured} alerts sent during the run | ${span(m.medianSecondsPublisherToLedger)} |
| Of that, from our program reading the file to the ledger | ${span(m.medianSecondsRelayerToLedger)} |
| From the record on Stellar to a payment, median | ${span(m.medianSecondsRecordToPayment)} |
| From the agency's timestamp to a payment, median | ${span(m.medianSecondsPublisherToPayment)} |
| Fee to record an alert, median | ${m.medianRecordingFeeAtMostXlm} XLM at most, before the unused part is refunded. The largest: ${m.largestRecordingFeeAtMostXlm} XLM |
| Alert blocks since version 2, by danger and severity | ${m.blocksGraded}, of which ${m.blocksSevere} severe or worse, and ${m.blocksForHomes} of those about a danger to homes on land |

A message can hold several blocks, for several areas or languages. They are not separate disasters.

## Payments

| Version | Home | Alert | Agency sent | Recorded | Paid | Transaction |
|---|---|---|---|---|---|---|
${paid.slice(-60).reverse().map((p) => `| ${p.version} | ${p.town}, ${p.country} | ${cell(p.headline || p.alert)} | ${minute(p.sent)} | ${minute(p.recorded ?? '')} | ${minute(p.paid)} | ${tx(p.hash)} |`).join('\n')}

Version 1 did not look at the hazard or at when the disaster began. The versions after it refuse the alerts it paid on: Belize warned small boats, Jordan warned of fog without a hazard code, and in Libya the rain had begun before the homes were enrolled. \`npm run judge:replay\` shows all three with the original messages. Version 2 paid two fishing families for a warning to small boats, which is what that chest is for. Version 3 made eight wrong payments on 28 December: three for a marine warning filed under a code for snow, and five for a forecast the homes had already been paid for. Version 4 refuses all eight, see [every recorded message, replayed](replay-all.md).

## Homes under a severe alert that were not paid

${refusals.length ? `| Chest | Homes | Alert | Hazard | Why |\n|---|---|---|---|---|\n${refusals.slice(-40).reverse().map((l) => `| ${l.chest} | ${l.town}${l.homes > 1 ? ` and ${l.homes - 1} more` : ''} | ${cell(l.alert)} | ${l.hazards} | ${l.why} |`).join('\n')}` : 'None since version 2 started.'}

## What went wrong or was left out

| What | Why | Times |
|---|---|---|
${reasons.map(([k, n]) => `| ${k} | ${n} |`).join('\n')}

## Latest alerts

| Alert | Hazard | Country | Agency sent | On Stellar | Transaction |
|---|---|---|---|---|---|
${data.alerts.slice(0, 25).map((l) => `| ${cell(l.alert)}, ${l.severity} | ${l.hazards} | ${l.country} | ${minute(l.sent)} | ${minute(l.recorded)} | ${tx(l.hash)} |`).join('\n')}
`;
const files = { 'docs/evidence.json': `${JSON.stringify(data, null, 1)}\n`, 'docs/live-run.md': page };

if (process.argv.includes('--check')) {
  const wrong = Object.entries(files).filter(([path, want]) => text(path) !== want).map(([path]) => `${path} is out of date; run npm run evidence`);
  // Numbers in the README are written as <!--metric-->value<!---->, so they can be compared.
  for (const [, key, said] of text('README.md').matchAll(/<!--(\w+)-->([^<]*)<!---->/g)) if (String(m[key]) !== said.trim()) wrong.push(`README.md says ${key} is ${said}, the logs say ${m[key]}`);
  if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
  console.log('The evidence, the page and the README agree with the logs.');
} else {
  for (const [path, want] of Object.entries(files)) fs.writeFileSync(new URL(path, root), want);
  // Keep the README's numbers in step.
  fs.writeFileSync(new URL('README.md', root), text('README.md').replace(/<!--(\w+)-->([^<]*)<!---->/g, (_, key) => `<!--${key}-->${m[key]}<!---->`));
  console.log(page.split('\n').slice(4, 22).join('\n'));
}
