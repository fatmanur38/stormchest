import assert from 'node:assert/strict';
import test from 'node:test';
import { DANGERS, SCENARIOS, foresee, simulate, simulatedAgency } from '../lib/simulate.js';
import { bytes, issuers, wasm } from '../lib/files.js';
import { openLedger } from '../lib/ledger.js';
import { openWorld } from '../lib/world.js';

for (const s of SCENARIOS) {
  test(`simulation: ${s.title}`, async () => {
    for (const step of await simulate(wasm, s.set, s.refusal)) assert.ok(step.ok, `${step.title}: ${step.got}`);
  });
}

test('free choices end the way the rules say', async () => {
  for (const { code } of DANGERS) for (const chest of ['homes', 'fishers']) {
    const set = { code, chest };
    const steps = await simulate(wasm, set, foresee(set));
    assert.ok(steps.every((s) => s.ok), `${code} for ${chest}: ${steps.at(-1).got}`);
  }
});

test('contracts that hold the real keys refuse a simulated alert', async () => {
  const agency = await simulatedAgency();
  const world = await openWorld(wasm, issuers, Date.UTC(2030, 0, 1) / 1000);
  const signed = await agency.sign(Buffer.from('<alert><status>Actual</status></alert>'));
  await assert.rejects(world.record(signed), { code: 1 });
});

test('the offline ledger repeats itself and refuses to act for somebody else', async () => {
  const run = async () => {
    const ledger = await openLedger(bytes('wasm/ledger.wasm'), 1800000000);
    const [a, b] = [ledger.account(), ledger.account()];
    return { ledger, a, b, code: ledger.upload(a, bytes('wasm/chest.wasm')) };
  };
  const [one, two] = [await run(), await run()];
  assert.equal(one.a.publicKey(), two.a.publicKey());
  assert.equal(one.code, two.code);
  const world = await openWorld(wasm, issuers, 1800000000);
  const chest = await world.chest();
  const { v } = await import('../lib/chain.js');
  // A stranger tries to enrol a home in somebody else's chest.
  await assert.rejects(world.ledger.call(world.ledger.account(), chest.id, 'enrol', [v.bytes(Buffer.alloc(32, 9)), v.struct({ lat: v.i32(0), lon: v.i32(0), country: v.u32(999) }), v.address(chest.donor.publicKey())]), /authorisation/);
});
