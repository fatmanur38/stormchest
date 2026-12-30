import assert from 'node:assert/strict';
import test from 'node:test';
import { mask } from '../lib/hazards.js';
import { ONE } from '../lib/money.js';
import { claim, plain } from '../lib/plain.js';

const closes = Date.UTC(2027, 2, 31, 12) / 1000;
const rules = { amount: 5n * ONE, hazards: mask('flood', 'rain', 'wind'), min_severity: 3, closes, witness: 'G', practice: false };
const at = { unit: 'XLM', now: closes - 86400 };

test('a donor reads who is paid, for what, and when a gift comes back', () => {
  const t = plain(rules, { homes: 2, payments: 0, waiting: 100n * ONE }, 100n * ONE, at);
  assert.equal(t.turns[0][1], 'Each home it covers gets 5 test XLM, without anybody’s approval, as long as the money lasts. It has to be an official warning for flood, heavy rain or strong wind, rated severe or worse.');
  assert.match(t.turns[1][1], /^From March 31, 2027 you take back your share of what is left/);
  assert.equal(t.now, '2 homes are on the list, and 100 test XLM are waiting. It has not paid anybody yet.');
});

test('a chest that has paid says how much of a new gift would come back', () => {
  assert.match(plain(rules, { homes: 1, payments: 2, waiting: 100n * ONE }, 90n * ONE, at).now, /^1 home is on the list.*2 payments so far, so today about 90% of a small new gift would come back\.$/);
  assert.deepEqual([claim(0n, 0n), claim(100n, 100n), claim(2n, 3n)], [100, 100, 66.6]);
});

test('a closed chest asks for nothing, and every risk is named', () => {
  const t = plain({ ...rules, witness: undefined, practice: true }, { homes: 0, payments: 0, waiting: 0n }, 0n, { ...at, now: closes, ours: true });
  assert.ok(t.closed && !t.turns.length && t.promise.startsWith('This chest is closed'));
  assert.equal(t.care.length, 5);
  assert.match(t.asked.map(([, a]) => a).join(' '), /makers of Stormchest.*alert-hub\.org signs it.*Angola, Bahrain.*Not yet\. We have tried the way to cash/);
  assert.match(plain({ ...rules, organiser: 'GABC', signers: 2 }, { homes: 0, payments: 0, waiting: 0n }, 0n, at).asked.join(' '), /only as the account GABC\..*Government of Canada/);
  assert.match(t.care.join(' '), /Never send real money.*homes are invented.*not on damage.*nobody checks the homes.*practice chest/);
});
