import assert from 'node:assert/strict';
import test from 'node:test';
import { COUNTRIES } from '../lib/countries.js';
import { fixture, issuers, wasm } from '../lib/files.js';
import { openWorld } from '../lib/world.js';

// A real storm warning for Gaza province, sent on 20 March 2026 with alert-hub.org's key.
// The home and the money are invented.
test('the compiled contracts read a Mozambican warning and pay only the warned home', async () => {
  const sent = Date.parse('2026-03-20T14:11:34+02:00') / 1000;
  const w = await openWorld(wasm, issuers, sent - 7 * 86400);
  const chest = await w.chest({ witnessed: true });
  const [warned, away, abroad] = [await chest.home([-25.05, 33.64, COUNTRIES.MZ]), await chest.home([-12.97, 40.52, COUNTRIES.MZ]), await chest.home([-25.05, 33.64, COUNTRIES.SZ])];
  for (const h of [warned, away, abroad]) await chest.confirm(h);
  w.at(sent + 60);
  const id = await w.record(await fixture('mozambique-storm'));
  await chest.pay(id, warned);
  assert.equal(await warned.holds(), 10);
  await assert.rejects(chest.pay(id, away), { code: 110 });
  await assert.rejects(chest.pay(id, abroad), (e) => e.code > 0);
  assert.equal(await away.holds() + await abroad.holds(), 0);
});
