// npm run demo:grace     a second contract on the same alerts: a loan that gives a borrower more time
// Runs contracts/grace on the offline ledger, with real alerts from Madagascar and an invented loan.
// The loan is an example. It is not on testnet and it is not a product.
import { issuers, fixture, wasm } from '../lib/files.js';
import { STORIES, replay } from '../lib/replay.js';

const story = STORIES.find((s) => s.id === 'loan');
console.log(`${story.title}\n${story.why}\n\nHistorical Replay, offline ledger\n`);
const steps = await replay(story, wasm, issuers, fixture);
for (const s of steps) console.log(`${s.ok ? 'PASS' : 'FAIL'}  ${s.title}\n      should: ${s.expected}\n      did:    ${s.got}`);
process.exit(steps.every((s) => s.ok) ? 0 : 1);
