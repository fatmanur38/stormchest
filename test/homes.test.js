// Finding the homes of a chest somebody else opened, and paying all of them at once.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as S from '@stellar/stellar-sdk';
import { v } from '../lib/chain.js';
import { fixture, issuers, wasm } from '../lib/files.js';
import { GROUP, enrolledBy, payAll } from '../lib/homes.js';
import { openWorld } from '../lib/world.js';

const ORGANISER = S.Keypair.fromRawEd25519Seed(Buffer.alloc(32, 1)).publicKey();
const [CHEST, OTHER] = [1, 2].map((n) => S.StrKey.encodeContract(Buffer.alloc(32, n)));
const hex = (n) => Buffer.alloc(32, n).toString('hex');
const sent = (n, { to = CHEST, what = 'enrol', ok = true } = {}) => ({ type: 'invoke_host_function', transaction_successful: ok, paging_token: `p${n}`,
  parameters: [v.address(to), S.xdr.ScVal.scvSymbol(what), v.bytes(Buffer.alloc(32, n)), v.u32(0), v.address(ORGANISER)].map((x) => ({ value: x.toXDR('base64') })) });
const history = (...pages) => { const asked = []; return { asked, get: async (url) => { asked.push(url); return { ok: true, json: async () => ({ _embedded: { records: pages[asked.length - 1] } }) }; } }; };

test('homes enrolled long ago are found in the organiser’s own history, and only those of this chest', async () => {
  const h = history([...Array.from({ length: 199 }, () => ({ type: 'payment', paging_token: 'x' })), sent(3)], [sent(4), sent(5, { to: OTHER }), sent(6, { ok: false }), sent(7, { what: 'donate' }), sent(3)]);
  assert.deepEqual(await enrolledBy(ORGANISER, CHEST, h), { ids: [hex(3), hex(4)], all: true });
  assert.match(h.asked[1], /cursor=p3$/);
});

test('a history that is too long, or missing, is not called complete', async () => {
  assert.deepEqual(await enrolledBy(ORGANISER, CHEST, { ...history(Array.from({ length: 200 }, () => sent(3))), pages: 1 }), { ids: [hex(3)], all: false });
  assert.deepEqual(await enrolledBy(CHEST, CHEST, { get: () => assert.fail('a contract has no such history') }), { ids: [], all: false });
  await assert.rejects(enrolledBy(ORGANISER, CHEST, { get: async () => ({ ok: false, status: 503 }) }), /503/);
});

const RAIN = Date.parse('2026-12-26T08:12:50Z') / 1000;
const [TRIPOLI, FAR] = [[32.89, 13.19, 434], [24, 13, 434]];
/** A chest on the deployed code, a week before the rain, with a home at each place. */
async function town(places, rules) {
  const w = await openWorld(wasm, issuers, RAIN - 7 * 86400);
  const chest = await w.chest({ gifts: [1000], dailyLimit: 1000 * 1e7, ...rules });
  const homes = [];
  for (const p of places) homes.push(await chest.home(p));
  w.at(RAIN + 60);
  const alert = await w.record(fixture('libya-rain'));
  const calls = [];
  const pay = async (a, ids) => { calls.push(ids.length); const r = await w.does.pay(w.owner, chest.id, a, 0, ids.map((i) => Buffer.from(i, 'hex')), { alerts: w.alerts }); return { hash: `tx${calls.length}`, ...r }; };
  const ids = homes.map((h) => h.id.toString('hex'));
  return { chest, homes, alert, calls, pay, ids, due: async () => ids };
}

test('one press pays every home, in groups the ledger can carry', async () => {
  const t = await town(Array.from({ length: GROUP + 5 }, () => TRIPOLI));
  const r = await payAll([t.alert], t.due, t.pay);
  assert.deepEqual([r.paid.length, r.hashes.length, r.refused, r.lost], [GROUP + 5, 2, [], undefined]);
  for (const h of t.homes) assert.equal(await h.holds(), 10);
  assert.equal(Number((await t.chest.books()).payments), GROUP + 5);
});

test('one home the contract refuses does not cost the others their payment', async () => {
  const t = await town([TRIPOLI, TRIPOLI, FAR, TRIPOLI, TRIPOLI]);
  const r = await payAll([t.alert], t.due, t.pay);
  assert.deepEqual([r.paid.length, r.refused], [4, [{ id: t.ids[2], code: 110 }]]);
  assert.equal(await t.homes[2].holds(), 0);
  // Asked again, nobody gets a second payment.
  const again = await payAll([t.alert], t.due, t.pay);
  assert.deepEqual([again.paid, new Set(again.refused.map((x) => x.code))], [[], new Set([118, 110])]);
});

test('a chest that runs short pays as far as it goes and then stops asking', async () => {
  for (const [rules, code] of [[{ gifts: [35] }, 310], [{ dailyLimit: 30 * 1e7 }, 114]]) {
    const t = await town(Array.from({ length: 12 }, () => TRIPOLI), rules);
    const r = await payAll([t.alert], t.due, t.pay);
    assert.deepEqual([r.paid.length, r.refused.length, new Set(r.refused.map((x) => x.code))], [3, 9, new Set([code])]);
  }
});

test('a lost connection keeps what was paid and is not a refusal', async () => {
  const t = await town(Array.from({ length: GROUP + 1 }, () => TRIPOLI));
  const r = await payAll([t.alert], t.due, async (a, ids) => { if (ids.length === 1) throw new Error('fetch failed'); return t.pay(a, ids); });
  assert.deepEqual([r.paid.length, r.refused, r.lost.message], [GROUP, [], 'fetch failed']);
});
