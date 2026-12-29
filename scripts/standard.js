// Offline. Verify the build before replaying the signed alert on fresh ledgers.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { fixture, issuers, json, wasm } from '../lib/files.js';
import { replay, STORIES } from '../lib/replay.js';
import { openWorld } from '../lib/world.js';

const deployment = json('deployment.json');
assert.equal(deployment.version, 4);
const hashes = {};
for (const name of ['alerts', 'chest', 'grace']) {
  hashes[name] = createHash('sha256').update(wasm[name]).digest('hex');
  assert.equal(hashes[name], deployment.code[name].sha256);
}

// Optional read-only RPC check. Keep real balances and offline results separate.
async function standing() {
  const { server, view } = await import('../lib/chain.js');
  assert.equal(deployment.network, 'testnet');
  const check = async (name, id) => {
    const code = await server.getContractWasmByContractId(id);
    assert.ok(Buffer.from(code).equals(wasm[name]), `Unexpected code at ${id}`);
  };
  await check('alerts', deployment.alerts);
  const chests = [];
  for (const { id } of Object.values(deployment.chests)) {
    await check('chest', id);
    const rules = await view(id, 'rules');
    assert.equal(rules.practice, false);
    assert.equal(rules.alerts, deployment.alerts);
    assert.ok(rules.witness && rules.witness !== rules.organiser);
    chests.push({ id, practice: rules.practice, payments: (await view(id, 'books')).payments });
  }
  return { checkedAt: new Date().toISOString(), alerts: deployment.alerts, chests };
}

const steps = await replay(STORIES.find(s => s.id === 'one'), wasm, issuers, fixture);
assert.deepEqual(steps.filter(s => !s.ok), []);
assert.deepEqual(steps.map(s => s.code).filter(Boolean), [116, 111, 110, 118, 103]);

const sent = Date.parse('2026-12-26T08:12:50Z') / 1000;
const signed = fixture('libya-rain');
const ms = t => Math.round((performance.now() - t) * 100) / 100;

async function run(budget) {
  const w = await openWorld(wasm, issuers, sent - 7 * 86400);
  const chest = await w.chest({ gifts: [budget], witnessed: true, dailyLimit: 500 * 1e7 });
  const rules = await chest.rules();
  assert.equal(rules.practice, false);
  assert.ok(rules.witness && rules.witness !== rules.organiser);
  const homes = [];
  for (let i = 0; i < 50; i++) {
    const home = await chest.home([32.89, 13.19, 434]);
    await chest.confirm(home);
    homes.push(home);
  }
  assert.equal(new Set(homes.map(h => h.payee)).size, 50);
  assert.equal(await chest.holds(), budget);
  w.at(sent + 60);
  const start = performance.now();
  const id = await w.record(signed);
  const recordMs = ms(start);
  const begin = performance.now();
  const attempts = [];
  for (const [i, home] of homes.entries()) {
    const t = performance.now();
    let code = 0;
    try { await chest.pay(id, home); }
    catch (error) {
      if (error.code !== 310) throw error;
      code = error.code;
    }
    attempts.push({ home: i + 1, code, elapsedMs: ms(begin), callMs: ms(t) });
  }
  const totalMs = ms(begin);
  for (const [i, home] of homes.entries()) {
    assert.equal(attempts[i].code, i < budget / 10 ? 0 : 310);
    assert.equal(await home.holds(), i < budget / 10 ? 10 : 0);
  }
  const books = await chest.books();
  assert.equal(books.payments, budget / 10);
  assert.equal(Number(books.paid), budget * 1e7);
  assert.equal(await chest.holds(), 0);
  return { budget, recordMs, firstMs: attempts[0].elapsedMs, lastPaidMs: attempts[books.payments - 1].elapsedMs,
    totalMs, paid: books.payments, unfunded: 50 - books.payments, attempts };
}

const runs = [];
for (let round = 1; round <= 3; round++) {
  for (const budget of [500, 300]) runs.push({ round, ...await run(budget) });
}
const testnetRead = process.argv.includes('--check-testnet') ? await standing() : undefined;
console.log(JSON.stringify({ testnetRead, mode: 'Offline replay of version 4, simulated ledger time, no live payments', node: process.version,
  platform: process.platform, arch: process.arch, hashes, steps, runs }, null, 2));
