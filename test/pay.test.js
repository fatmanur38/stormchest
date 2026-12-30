// The relayer's payments, on the deployed contract code in the offline ledger, with a connection that breaks where we say.
import assert from 'node:assert/strict';
import test from 'node:test';
import { FOR_FISHERS } from '../lib/hazards.js';
import { fixture, issuers, wasm } from '../lib/files.js';
import { openWorld } from '../lib/world.js';
import { moved, payments } from '../relayer/pay.js';

const SENT = Date.parse('2026-12-25T23:31:57Z') / 1000;
const BELIZE = [17.5, -88.19, 84];

/** `cut` names where the connection breaks: 'before' the request, or 'after' it, once Stellar has done the work. */
async function town(rules = {}, count = 1) {
  const w = await openWorld(wasm, issuers, SENT - 86400);
  const chest = await w.chest({ hazards: FOR_FISHERS, ...rules });
  const homes = [];
  const other = await w.chest({ hazards: FOR_FISHERS });
  for (let i = 0; i < count; i++) { homes.push(await chest.home(BELIZE)); await other.home(BELIZE); }
  w.at(SENT + 60);
  const id = await w.record(fixture('belize-small-craft'));
  const { incidents } = await w.active(id);
  const t = { w, chest, other, homes, id, lines: [], disk: '{}', cut: null, sent: 0, landed: new Map() };
  const ledgerTime = () => w.ledger.now;
  /** A new relayer process: it knows only what is on disk. */
  t.start = () => {
    const state = JSON.parse(t.disk);
    const save = () => { t.disk = JSON.stringify(state); };
    const desk = payments({
      state, save, now: () => ledgerTime() * 1000, random: () => 1,
      log: (l) => t.lines.push(l),
      async look(hash) {
        if (t.cut === 'before') throw new Error('fetch failed');
        return { ...(t.landed.get(hash) ?? { status: 'NOT_FOUND' }), now: ledgerTime() };
      },
      async send(job, note) {
        if (t.cut === 'before') throw new Error('fetch failed');
        const hash = `tx${++t.sent}`;
        const target = job.contract === other.id ? other : chest;
        const home = homes.find((h) => h.id.toString('hex') === job.home);
        const r = await target.pay(id, home);
        await note({ hash, until: ledgerTime() + 90 });
        t.landed.set(hash, { status: 'SUCCESS', at: r.at });
        if (t.cut === 'after') throw Object.assign(new Error('no answer after sending'), { kind: 'unknown', hash });
        return { hash, at: r.at, fee: 0.1 };
      },
    });
    t.add = (c = chest) => { desk.add({ id: c.id, key: 'fishers' }, homes.map((h) => ({ id: h.id.toString('hex'), town: 'Belize City' })), { alert: id.toString('hex'), info: 0, incidents: incidents.map((b) => Buffer.from(b).toString('hex')) }); save(); };
    t.desk = desk;
    return desk;
  };
  t.count = (what) => t.lines.filter((l) => l.what === what).length;
  t.wait = (s) => w.at(ledgerTime() + s);
  t.start();
  return t;
}

test('a connection lost before the payment: after a restart there is one payment and one receipt', async () => {
  const t = await town();
  t.add();
  t.cut = 'before';
  await t.desk.work();
  assert.equal(await t.homes[0].holds(), 0);
  assert.deepEqual([t.count('paid'), t.count('payment refused'), t.count('payment waiting')], [0, 0, 1]);
  assert.equal(t.lines[0].kind, 'unreachable');
  t.start();
  assert.equal(t.desk.waiting.length, 1, 'the job survived on disk');
  t.cut = null;
  t.wait(120);
  await t.desk.work();
  await t.desk.work();
  assert.equal(await t.homes[0].holds(), 10);
  assert.deepEqual([t.count('paid'), t.sent, t.desk.waiting.length], [1, 1, 0]);
});

test('the payment landed but the answer was lost: the receipt is found and nothing is sent again', async () => {
  const t = await town();
  t.add();
  t.cut = 'after';
  await t.desk.work();
  assert.equal(t.count('paid'), 0);
  assert.equal(t.lines[0].kind, 'unknown');
  t.start();
  t.cut = null;
  t.wait(120);
  await t.desk.work();
  t.add();
  await t.desk.work();
  assert.equal(await t.homes[0].holds(), 10);
  assert.deepEqual([t.count('paid'), t.sent, (await t.chest.books()).payments], [1, 1, 1]);
  assert.equal(t.lines.find((l) => l.what === 'paid').hash, 'tx1');
});

test('a signed payment that is not on the ledger is waited for, and asked for again only once it can no longer land', async () => {
  const t = await town();
  t.add();
  t.cut = 'after';
  await t.desk.work();
  t.landed.clear(); // Stellar does not know it, although here the chest already paid.
  t.cut = null;
  t.wait(40);
  await t.desk.work();
  assert.deepEqual([t.sent, t.lines.at(-1).kind], [1, 'pending']);
  t.wait(120);
  await t.desk.work();
  assert.equal(t.lines.at(-1).what, 'already paid', 'the chest itself stops a second payment');
  assert.equal((await t.chest.books()).payments, 1);
});

test('one home in two chests is paid by both', async () => {
  const t = await town();
  t.add();
  await t.desk.work();
  t.add(t.other);
  assert.equal(t.desk.waiting.length, 1, 'the second chest has its own job');
  await t.desk.work();
  assert.equal(t.count('paid'), 2);
  assert.deepEqual([(await t.chest.books()).payments, (await t.other.books()).payments], [1, 1]);
});

test('a refusal is final and carries its number; a daily limit and an empty chest are not final', async () => {
  const limited = await town({ dailyLimit: 1e8 }, 2);
  limited.add();
  await limited.desk.work();
  assert.deepEqual([limited.count('paid'), limited.lines.at(-1).kind], [1, 'not yet']);
  limited.w.at(Date.parse('2026-12-26T00:10:00Z') / 1000);
  await limited.desk.work();
  assert.equal(limited.count('paid'), 2, 'the next day has its own limit');

  const empty = await town({ amount: 2e9, dailyLimit: 4e9 });
  empty.add();
  await empty.desk.work();
  assert.deepEqual([empty.lines[0].what, empty.lines[0].kind, empty.lines[0].why], ['payment waiting', 'chest empty', 'the chest does not hold enough money']);

  const wrong = await town({ hazards: 1 << 0 });
  wrong.add();
  await wrong.desk.work();
  assert.deepEqual([wrong.lines[0].what, wrong.lines[0].code, wrong.desk.waiting.length], ['payment refused', 116, 0]);
});

test('an update that arrives while a payment waits takes its place', async () => {
  const t = await town();
  const state = { jobs: {}, paid: {} };
  const asked = [];
  let down = true;
  let clock = 0;
  const desk = payments({ state, save() {}, log() {}, now: () => clock, look: null, send: async (job) => { asked.push(job.alert); if (down) throw new Error('fetch failed'); return { hash: 'h', at: 1 }; } });
  const home = [{ id: t.homes[0].id.toString('hex'), town: 'Belize City' }];
  desk.add({ id: 'C', key: 'c' }, home, { alert: 'first', info: 0, incidents: ['d'] });
  await desk.work();
  desk.add({ id: 'C', key: 'c' }, home, { alert: 'second', info: 0, incidents: ['d', 'e'] });
  down = false;
  clock += 60000;
  await desk.work();
  assert.deepEqual([asked, desk.waiting.length, Object.keys(state.paid).length], [['first', 'second'], 0, 2]);
});

test('when one block of a message is refused, the next one is asked for, and the home is paid once', async () => {
  const asked = [];
  const lines = [];
  const state = {};
  const desk = payments({ state, save() {}, log: (l) => lines.push(l), look: null, send: async (job) => { asked.push([job.alert, job.info]); if (job.info < 2) throw Object.assign(new Error(), { code: 123 }); return { hash: 'h', at: 1 }; } });
  const home = [{ id: 'H', town: 'T' }];
  for (const info of [0, 1, 1, 2, 3]) desk.add({ id: 'C', key: 'c' }, home, { alert: 'm', info, incidents: ['d'] });
  await desk.work();
  await desk.work();
  assert.deepEqual(asked, [['m', 0], ['m', 1], ['m', 2]]);
  assert.deepEqual([lines.map((l) => l.what), desk.waiting.length], [['payment refused', 'payment refused', 'paid'], 0]);
});

test('an update with several blocks takes the place of the old message and all its blocks', async () => {
  const asked = [];
  let clock = 0;
  let down = true;
  const desk = payments({ state: {}, save() {}, log() {}, now: () => clock, look: null, send: async (job) => { asked.push([job.alert, job.info]); if (down) throw new Error('fetch failed'); throw Object.assign(new Error(), { code: 116 }); } });
  const home = [{ id: 'H', town: 'T' }];
  for (const [alert, info] of [['old', 0], ['old', 1], ['new', 0], ['new', 2]]) {
    if (alert === 'new' && info === 0) await desk.work();
    desk.add({ id: 'C', key: 'c' }, home, { alert, info, incidents: ['d'] });
  }
  down = false;
  clock += 60000;
  await desk.work();
  assert.deepEqual([asked, desk.waiting.length], [[['old', 0], ['new', 0], ['new', 2]], 0]);
});

test('paid homes noted by an earlier version keep their chest', () => {
  assert.deepEqual(moved({ 'h1 d': 5, 'C2 h2 d': 6 }, { a: { id: 'C1', homes: [{ id: 'h1' }] } }), { 'C1 h1 d': 5, 'C2 h2 d': 6 });
});
