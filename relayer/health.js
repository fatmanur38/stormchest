// npm run relay:health : says how the relayer is doing, from runs/status.json and a look at Stellar. Changes nothing.
// Exit codes: 0 working, 1 needs attention.
import fs from 'node:fs';
import { server } from '../lib/chain.js';
import { stateOf } from './plan.js';

const file = new URL('../runs/status.json', import.meta.url);
if (!fs.existsSync(file)) { console.log('No relayer has run here yet. Start one with npm run relay.'); process.exit(1); }
const s = JSON.parse(fs.readFileSync(file));
s.rpc = await server.getLatestLedger().then(() => ({ ok: true }), (e) => ({ ok: false, why: e.message }));
const state = stateOf(s);
const down = Object.entries(s.feeds).filter(([, f]) => f.failures);
console.log(`${state}
Last round       ${s.at}
Stellar          ${s.rpc.ok ? 'answers' : s.rpc.why}
Feeds            ${Object.keys(s.feeds).length - down.length} of ${Object.keys(s.feeds).length} answer
Last alert       ${s.lastRecorded ?? 'none in this run'}
Last payment     ${s.lastPaid ?? 'none in this run'}
Its delay        ${s.lastDelay == null ? 'not known yet' : `${s.lastDelay} s from the publisher's own time to Stellar`}
Payments waiting ${s.waiting?.length ?? 0}${(s.waiting ?? []).map((j) => `\n  ${j.town}, ${j.chest}: ${j.kind}, tried ${j.tries} times`).join('')}
Withdrawals due  ${s.withdrawalsWaiting ?? 0}
Repeated calls   ${s.retries}${down.map(([f, x]) => `\n  ${f}: ${x.why}, ${x.failures} times in a row`).join('')}`);
process.exit(['Healthy', 'Waiting for eligible alerts', 'Degraded'].includes(state) ? 0 : 1);
