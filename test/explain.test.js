// The page's explanation must agree with the contract. Each case runs on the real contract code, offline.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { explain } from '../lib/explain.js';
import { fixture, issuers, wasm } from '../lib/files.js';
import { ALL, FOR_FISHERS, FOR_HOMES } from '../lib/hazards.js';
import { openWorld } from '../lib/world.js';

const at = (iso) => Date.parse(iso) / 1000;
const ring = (bytes) => Array.from({ length: bytes.length / 8 }, (_, i) => [Buffer.from(bytes).readInt32BE(i * 8) / 1e5, Buffer.from(bytes).readInt32BE(i * 8 + 4) / 1e5]);

const CASES = [
  ['paid', 'libya-rain', [32.89, 13.19, 434], {}, -7, 0, 0],
  ['late', 'libya-rain', [32.89, 13.19, 434], {}, -1, 0, 111],
  ['practice', 'libya-rain', [32.89, 13.19, 434], { practice: true }, -1, 0, 0],
  ['outside', 'libya-rain', [51.1, 17, 434], {}, -7, 0, 110],
  ['another country', 'iran-marine', [26.23, 50.59, 48], { hazards: ALL }, -7, 0, 122],
  ['marine by its title', 'iran-marine', [27.18, 56.28, 364], {}, -7, 0, 116],
  ['no country, practice', 'libya-rain', [32.89, 13.19], { practice: true }, -7, 0, 0],
  ['expired', 'libya-rain', [32.89, 13.19, 434], {}, -7, 2, 6],
  ['other hazard', 'belize-small-craft', [17.5, -88.19, 84], { hazards: FOR_HOMES }, -7, 0, 116],
  ['fishers', 'belize-small-craft', [17.5, -88.19, 84], { hazards: FOR_FISHERS }, -7, 0, 0],
  ['no code', 'jordan-fog', [31.95, 35.93, 400], {}, -7, 0, 117],
  ['too mild', 'canada-flood', [53.27, -132, 124], { signers: 2, urgency: 4 }, -7, 0, 109],
];
const SENT = { 'iran-marine': at('2026-12-28T07:38:24Z'), 'libya-rain': at('2026-12-26T08:12:50Z'), 'belize-small-craft': at('2026-12-25T23:31:57Z'), 'jordan-fog': at('2026-12-26T10:54:07Z'), 'canada-flood': at('2026-12-26T00:31:53Z') };

for (const [name, alert, place, rules, enrolled, later, code] of CASES) {
  test(`explains like the contract: ${name}`, async () => {
    const sent = SENT[alert];
    const w = await openWorld(wasm, issuers, sent - 8 * 86400);
    const chest = await w.chest(rules);
    w.at(sent + enrolled * 86400);
    const home = await chest.home(place);
    w.at(sent + 60);
    const id = await w.record(fixture(alert));
    const a = await w.active(id);
    w.at(sent + 60 + later * 86400);
    const answer = await chest.pay(id, home).then(() => 0, (e) => e.code);
    assert.equal(answer, code);
    const seen = { ...a, expires: Number(a.expires), began: Number(a.began), rings: a.areas.map(ring), replaced: false };
    assert.equal(explain(await w.does.rules(chest.id), { place, since: sent + enrolled * 86400, paid: 0, last: 0 }, seen, w.ledger.now).code, code);
  });
}

test('explains like the contract: a paid warning still runs', async () => {
  const [one, two] = [at('2026-12-27T22:37:36Z'), at('2026-12-27T22:43:40Z')];
  const place = [-2.19, -79.89, 218];
  const w = await openWorld(wasm, issuers, one - 86400);
  const chest = await w.chest();
  const home = await chest.home(place);
  w.at(two + 60);
  const [first, second] = [await w.record(fixture('ecuador-rain-1')), await w.record(fixture('ecuador-rain-2'))];
  await chest.pay(first, home);
  assert.equal(await chest.pay(second, home).then(() => 0, (e) => e.code), 123);
  const [paid, a] = [await w.active(first), await w.active(second)];
  const seen = { ...a, expires: Number(a.expires), began: Number(a.began), rings: a.areas.map(ring), replaced: false };
  const state = { place, since: one - 86400, paid: 1, last: two + 60, covered: Number(paid.expires), coveredFor: paid.hazards };
  assert.equal(explain(await w.does.rules(chest.id), state, seen, w.ledger.now).code, 123);
});
