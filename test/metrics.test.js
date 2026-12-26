import assert from 'node:assert/strict';
import test from 'node:test';
import { blockKey, distinct, first, median, paymentKey, seconds, spans } from '../scripts/metrics.js';

test('the median of an even list lies between the two middle values', () => {
  assert.deepEqual([median([]), median([5]), median([9, 1, 5]), median([1, 10, 2, 4])], [null, 5, 5, 3]);
});

test('a block sent twice counts once, and its first line is kept', () => {
  const lines = [{ v: 2, id: 'a', info: 0, n: 1 }, { v: 2, id: 'a', info: 1, n: 2 }, { v: 2, id: 'a', info: 0, n: 3 }, { v: 1, id: 'a', info: 0, n: 4 }];
  assert.deepEqual(first(lines, blockKey).map((l) => l.n), [1, 2, 4]);
  assert.equal(distinct(lines, (l) => l.id), 1);
});

test('a payment noted twice counts once; two homes in one transaction count twice', () => {
  assert.equal(first([{ hash: 'x', home: 'a' }, { hash: 'x', home: 'a' }, { hash: 'x', home: 'b' }], paymentKey).length, 2);
});

test('the spans are measured apart, and a payment without a known record time is left out of that one', () => {
  const p = [{ sent: '2026-12-26T10:00:00Z', recorded: '2026-12-26T10:01:00Z', paid: '2026-12-26T10:01:10Z' }, { sent: '2026-12-26T10:00:00Z', paid: '2026-12-26T10:00:50Z' }];
  assert.deepEqual(spans(p), { medianSecondsPublisherToPayment: 60, medianSecondsRecordToPayment: 10 });
  assert.equal(seconds([], 'a', 'b'), null);
});
