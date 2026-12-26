import assert from 'node:assert/strict';
import test from 'node:test';
import { fixture, issuers, wasm } from '../lib/files.js';
import { STORIES, replay } from '../lib/replay.js';

test('three replays in a row, without a network, give the same answers', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = () => assert.fail('a replay must not use the network');
  try {
    const runs = [];
    for (let i = 0; i < 3; i++) runs.push(await Promise.all(STORIES.map(async (s) => (await replay(s, wasm, issuers, fixture)).map(({ title, got, ok }) => ({ title, got, ok })))));
    assert.deepEqual(runs[1], runs[0]);
    assert.deepEqual(runs[2], runs[0]);
    assert.deepEqual(runs[0].flat().filter((s) => !s.ok), []);
  } finally { globalThis.fetch = real; }
});

test('the first story refuses for five different reasons', async () => {
  const steps = await replay(STORIES[0], wasm, issuers, fixture);
  assert.deepEqual(steps.map((s) => s.code).filter(Boolean), [116, 111, 110, 118, 103]);
});
