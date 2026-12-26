import assert from 'node:assert/strict';
import test from 'node:test';
import { refusal } from '../lib/chain.js';
import { EXIT, liveState, unreachable } from '../scripts/state.js';

test('calm weather, silent publishers and a finished check are three different ends', () => {
  assert.equal(liveState({ done: true, answered: 5 }), 'LIVE_PASSED');
  assert.equal(liveState({ done: false, answered: 5 }), 'LIVE_SKIPPED');
  assert.equal(liveState({ done: false, answered: 0 }), 'LIVE_UNAVAILABLE');
  assert.deepEqual(EXIT, { LIVE_PASSED: 0, LIVE_SKIPPED: 0, FAILED: 1, LIVE_UNAVAILABLE: 3 });
});

test('a broken connection is not a failure, and a refusal or a bug is never excused as one', () => {
  for (const e of [new TypeError('fetch failed'), new Error('HTTP 503'), Object.assign(new Error('x'), { kind: 'away' })]) assert.equal(unreachable(e), true);
  for (const e of [refusal('Error(Contract, #110)'), new TypeError('x is not a function'), Object.assign(new Error('failed on ledger'), { kind: 'failed' }), new Error('HTTP 404')]) assert.equal(unreachable(e), false);
});
