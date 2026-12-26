import assert from 'node:assert/strict';
import test from 'node:test';
import { over } from '../examples/is-my-town-covered.js';

test('the example counts only alerts that are severe, in force, not withdrawn and over the place', () => {
  const good = { id: 'a', replaced: false, expires: 200, severity: 3, rings: [[[0, 0], [0, 2], [2, 2], [2, 0], [0, 0]]] };
  const found = over([good, { ...good, replaced: true }, { ...good, expires: 100 }, { ...good, severity: 2 }], [1, 1], 100);
  assert.deepEqual(found, [good]);
  assert.deepEqual(over([good], [5, 5], 100), []);
});
