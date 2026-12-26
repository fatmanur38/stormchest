import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ONE, reachOf, units } from '../lib/money.js';

test('amounts are written exactly, however large or small', () => {
  assert.deepEqual([0n, 1n, 12345678n, 100n * ONE, 36n * ONE + 5000000n, -ONE / 2n].map(units), ['0', '0.0000001', '1.2345678', '100', '36.5', '-0.5']);
  // Beyond 2^53 an ordinary number would lose the last digits.
  assert.equal(units(9007199254740993n), '900,719,925.4740993');
});

test('a chest says how many homes it can pay and what is missing', () => {
  const rules = { amount: 10n * ONE, daily_limit: 25n * ONE };
  assert.deepEqual(reachOf(rules, 95n * ONE, 12), { now: 9n, day: 2n, without: 3n, missing: 25n * ONE });
  assert.deepEqual(reachOf(rules, 120n * ONE, 12), { now: 12n, day: 2n, without: 0n, missing: 0n });
});
