// npm run judge          everything: setup, replay, simulation, then the live check on testnet (about 2 minutes)
// npm run judge:replay   replay and simulation only, a few seconds, works without internet
// npm run judge:usdc     the live check with Circle's test USDC instead of XLM
//
// Exit codes: 0 every check that could run passed (the report says if no alert was in force),
//             1 a check failed or the program broke, 3 testnet or the publishers could not be reached.
import { issuers, fixture, json, wasm } from '../lib/files.js';
import { STORIES, replay } from '../lib/replay.js';
import { SCENARIOS, simulate } from '../lib/simulate.js';
import { deployed, live, reachable } from './live.js';
import { report } from './report.js';

const has = (flag) => process.argv.includes(flag);
const r = report();
const finish = (code) => { r.write(r.failed ? 1 : code); process.exit(r.failed ? 1 : code); };
setTimeout(() => { r.check(false, 'The run finished in time', 'stopped after 6 minutes'); finish(1); }, 360000).unref();

try {
  r.begin('setup');
  r.check(Number(process.versions.node.split('.')[0]) >= 22, 'Node 22 or newer', process.version);
  const d = json('deployment.json');

  if (!has('--live')) {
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
  }

  if (!has('--replay')) {
    r.begin('live');
    // Being offline is not a failure of the software, but it is said and has its own exit code.
    const there = await reachable().catch(() => null);
    if (there === null) { r.note('Stellar testnet did not answer, so the live part did not run.'); finish(3); }
    r.check(there, 'The server speaks for Stellar testnet');
    await deployed(r, d);
    const outcome = await live(r, d, has('--usdc'));
    if (outcome !== 'done') r.note(`${outcome} The live payment did not run. ${has('--live') ? 'Run npm run judge:replay to see it' : 'The replay above shows it'} on past alerts.`);
    if (outcome === 'No publisher answered.') finish(3);
  }
  finish(0);
} catch (e) {
  r.check(false, 'The run finished without an error', String(e.stack ?? e).slice(0, 800));
  finish(1);
}
