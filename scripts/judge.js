// npm run judge          the core, always the same and offline, then the live check on testnet with a time limit
// npm run judge:replay   the core only: replay and synthetic scenarios, 10 to 40 seconds, no internet
// npm run judge:live     the live check only
// npm run judge:usdc     the live check with Circle's test USDC instead of XLM
//
// The live part ends in one of four states, and the core never hides it:
//   LIVE_PASSED       everything was shown on testnet
//   LIVE_SKIPPED      no suitable alert is in force today, or --replay was asked for
//   LIVE_UNAVAILABLE  testnet or the publishers did not answer, or not in time
//   FAILED            something answered, and answered wrongly
//
// Exit codes: 0 nothing failed (LIVE_PASSED or LIVE_SKIPPED), 1 FAILED, 3 LIVE_UNAVAILABLE.
import { issuers, fixture, json, wasm } from '../lib/files.js';
import { STORIES, replay } from '../lib/replay.js';
import { SCENARIOS, simulate } from '../lib/simulate.js';
import { deployed, live, reachable, standing } from './live.js';
import { report } from './report.js';
import { EXIT, liveState, unreachable } from './state.js';

const has = (flag) => process.argv.includes(flag);
const LIMIT = Number(process.argv.find((a) => a.startsWith('--limit='))?.slice(8) ?? 300);
const r = report();
const finish = (state, why) => { r.write(state, why); process.exit(EXIT[r.failed ? 'FAILED' : state]); };

const d = json('deployment.json');
r.begin('setup');
r.check(Number(process.versions.node.split('.')[0]) >= 22, 'Node 22 or newer', process.version);

if (!has('--live')) {
  try {
    r.begin('replay');
    for (const story of STORIES) {
      const steps = await replay(story, wasm, issuers, fixture);
      const bad = steps.filter((s) => !s.ok);
      r.check(steps.length && !bad.length, `${story.title} (${steps.length} steps)`, (bad.length ? bad : steps).map((s) => `${s.title}: ${s.got}`).join('\n      '), story.alerts.map((a) => json('fixtures/replay.json')[a].url));
    }
    r.begin('simulation');
    for (const s of SCENARIOS) {
      const steps = await simulate(wasm, s.set, s.refusal);
      r.check(steps.every((x) => x.ok), s.title, (steps.find((x) => !x.ok) ?? steps.at(-1)).got);
    }
  } catch (e) { r.check(false, 'The core ran to its end', String(e.stack ?? e).slice(0, 800)); }
}
if (has('--replay')) finish('LIVE_SKIPPED', 'Only the core was asked for.');

r.begin('live');
// The limit is on the live part alone, so a slow network cannot take the core's results with it.
setTimeout(() => finish('LIVE_UNAVAILABLE', `The live part did not finish within ${LIMIT} seconds.`), LIMIT * 1000).unref();
try {
  r.check(await reachable(), 'The server speaks for Stellar testnet');
  await standing(r, d);
  await deployed(r, d);
  const outcome = await live(r, d, has('--usdc'));
  finish(liveState(outcome), outcome.why);
} catch (e) {
  if (unreachable(e)) finish('LIVE_UNAVAILABLE', `A connection broke: ${e.message.slice(0, 200)}`);
  r.check(false, 'The live part ran without an error', String(e.stack ?? e).slice(0, 800));
  finish('FAILED');
}
