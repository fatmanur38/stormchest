// The rules of a chest as a table, on the deployed contract code, with alerts signed by an invented agency.
import assert from 'node:assert/strict';
import test from 'node:test';
import { FOR_FISHERS, FOR_HOMES, mask } from '../lib/hazards.js';
import { wasm } from '../lib/files.js';
import { simulatedAgency } from '../lib/simulate.js';
import { coarse, inside, precision } from '../lib/stormchest.js';
import { openWorld } from '../lib/world.js';
import { payments } from '../relayer/pay.js';

const START = Date.UTC(2030, 0, 1) / 1000;
const SENDER = 'agency@example.org';
/** 999 belongs to no country. */
const NUMBER = 'urn:oid:2.49.0.1.999.';
const time = (t) => `${new Date(t * 1000).toISOString().slice(0, 19)}+00:00`;
const SQUARE = '0,0 0,2 2,2 2,0 0,0';
const agency = await simulatedAgency();
const block = ({ code = 'OET-081', area = SQUARE, hours = 12, event = 'Test', severity = 'Severe' } = {}, sent) => `<info><event>${event}</event><urgency>Immediate</urgency><severity>${severity}</severity><certainty>Observed</certainty>${code ? `<eventCode><valueName>OET:v1.2</valueName><value>${code}</value></eventCode>` : ''}<expires>${time(sent + hours * 3600)}</expires><area><areaDesc>x</areaDesc><polygon>${area}</polygon></area></info>`;
const message = (name, sent, { kind = 'Alert', status = 'Actual', references = [], blocks = [{}] } = {}) => agency.sign(Buffer.from(`<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2"><identifier>${NUMBER}${name}</identifier><sender>${SENDER}</sender><sent>${time(sent)}</sent><status>${status}</status><msgType>${kind}</msgType><scope>Public</scope><references>${references.map(([n, t]) => `${SENDER},${NUMBER}${n},${time(t)}`).join(' ')}</references>${blocks.map((b) => block(b, sent)).join('')}</alert>`));
const open = () => openWorld(wasm, [agency.issuer], START);
/** 0 when paid, or the number of the refusal. */
const answer = (action) => action.then(() => 0, (e) => { if (!e.code) throw e; return e.code; });

const TABLE = [
  ['homes on land', FOR_HOMES, { blocks: [{ code: 'OET-100' }] }, 116, 'a small craft warning'],
  ['a fishing cooperative', FOR_FISHERS, { blocks: [{ code: 'OET-100' }] }, 0, 'a sea warning'],
  ['floods', mask('flood'), { blocks: [{ code: 'OET-081' }] }, 0, 'a flood warning'],
  ['floods', mask('flood'), { blocks: [{ code: '' }] }, 117, 'a warning without a code, although its title says flood', 'Flood'],
  ['floods', mask('flood'), { blocks: [{ code: 'OET-218' }] }, 116, 'a wind warning'],
];
for (const [name, hazards, set, code, alert, event] of TABLE) {
  test(`a chest for ${name} ${code ? 'refuses' : 'pays on'} ${alert}`, async () => {
    const w = await open();
    const chest = await w.chest({ hazards });
    const home = await chest.home([1, 1, 999]);
    w.at(START + 3600);
    if (event) set.blocks[0].event = event;
    const id = await w.record(await message('a', START + 3500, set));
    assert.equal(await answer(chest.pay(id, home)), code);
    assert.deepEqual([await home.holds(), await chest.holds()], code ? [0, 100] : [10, 90]);
  });
}

test('any chest refuses a drill, a withdrawn alert, an alert that has run out and an unknown publisher', async () => {
  const w = await open();
  const chest = await w.chest();
  const home = await chest.home([1, 1, 999]);
  const sent = START + 3500;
  w.at(START + 3600);
  assert.equal(await answer(w.record(await message('drill', sent, { status: 'Exercise' }))), 4);
  const other = await simulatedAgency();
  const { document } = await message('b', sent);
  assert.equal(await answer(w.record(await other.sign(document))), 1);
  const id = await w.record(await message('b', sent));
  await w.record(await message('c', sent + 10, { kind: 'Cancel', references: [['b', sent]] }));
  assert.equal(await answer(chest.pay(id, home)), 10);
  const short = await w.record(await message('d', sent, { blocks: [{ hours: 1 }] }));
  w.at(sent + 3600);
  assert.equal(await answer(chest.pay(short, home)), 6);
  assert.equal(await chest.holds(), 100);
});

test('a home enrolled in the second the alert was sent, or later, is refused', async () => {
  const w = await open();
  const chest = await w.chest();
  const homes = [];
  for (const t of [99, 100, 101]) { w.at(START + t); homes.push(await chest.home([1, 1, 999])); }
  w.at(START + 200);
  const id = await w.record(await message('a', START + 100));
  assert.deepEqual([await answer(chest.pay(id, homes[0])), await answer(chest.pay(id, homes[1])), await answer(chest.pay(id, homes[2]))], [0, 111, 111]);
});

test('two blocks of one message are one disaster, and conditions of different blocks are never joined', async () => {
  const w = await open();
  const chest = await w.chest();
  const [home, next] = [await chest.home([1, 1, 999]), await chest.home([5, 5, 999])];
  w.at(START + 3600);
  // The first block is severe elsewhere, the second is mild here.
  const signed = await message('a', START + 3500, { blocks: [{}, { event: 'Prueba' }, { area: '4,4 4,6 6,6 6,4 4,4', severity: 'Minor' }] });
  const ids = [];
  for (const info of [0, 1, 2]) ids.push(await w.record(signed, info));
  assert.equal(await answer(chest.pay(ids[0], home, 0)), 0);
  assert.equal(await answer(chest.pay(ids[1], home, 1)), 118);
  assert.equal(await answer(chest.pay(ids[0], next, 0)), 110);
  assert.equal(await answer(chest.pay(ids[2], next, 2)), 109);
});

test('an update retires the newest forty messages it names; a cancellation that names none retires none', async () => {
  const w = await open();
  const sent = START + 3500;
  w.at(START + 3600);
  const [old, recent] = [await w.record(await message('m0', sent)), await w.record(await message('m44', sent))];
  await w.record(await message('empty', sent + 1, { kind: 'Cancel' }));
  assert.equal(await answer(w.active(recent)), 0);
  await w.record(await message('u', sent + 1, { kind: 'Update', references: Array.from({ length: 45 }, (_, i) => [`m${i}`, sent]) }));
  assert.equal(await answer(w.active(recent)), 10);
  assert.equal(await answer(w.active(old)), 0, 'documented in docs/contract-reference.md');
});

test('the site and the contract agree about points on corners, on edges and just beside them', async () => {
  const w = await open();
  const ring = [[0, 0], [0, 2], [1, 1], [2, 2], [2, 0], [0, 0]];
  const chest = await w.chest({ hazards: FOR_HOMES });
  const points = [];
  for (const lat of [-0.01, 0, 0.01, 0.5, 0.99, 1, 1.01, 1.5, 2, 2.01]) for (const lon of [-0.01, 0, 0.01, 0.49, 0.5, 0.51, 1, 1.5, 2]) points.push([lat, lon]);
  const homes = [];
  for (const p of points) homes.push(await chest.home([...p, 999]));
  w.at(START + 3600);
  const id = await w.record(await message('a', START + 3500, { blocks: [{ area: ring.map((p) => p.join(',')).join(' ') }] }));
  const { v } = await import('../lib/chain.js');
  const differ = [];
  for (const [i, p] of points.entries()) {
    const said = await answer(w.ledger.view(chest.id, 'pay', [v.bytes(id), v.u32(0), v.list([v.bytes(homes[i].id)])]));
    if ((said === 0) !== inside(p, [ring])) differ.push(p.join(','));
  }
  assert.deepEqual(differ, []);
});

test('a chest for villages stores homes on its own coarser grid, and refuses a finer position', async () => {
  const w = await open();
  const chest = await w.chest({ grid: 5000 });
  assert.equal(await answer(w.does.enrol(w.owner, chest.id, Buffer.alloc(32, 7), [1.03, 1.03, 999], w.ledger.account().publicKey())), 119);
  const home = await chest.home([1.03, 1.03, 999]);
  w.at(START + 86400);
  assert.equal(await answer(chest.pay(await w.record(await message('village', START + 86000)), home)), 0);
  assert.deepEqual(coarse([1.03, 1.03], 5000), [1.05, 1.05]);
  assert.deepEqual([precision(1000), precision(5000n)], ['to the nearest kilometre', 'to a grid of about 5 kilometres']);
});

test('a renewal without a link pays nothing while the paid warning runs, and is a new disaster after it', async () => {
  const w = await open();
  const sent = START + 100;
  const cases = [];
  for (const payments of [1, 2]) {
    const chest = await w.chest({ payments, witnessed: true });
    const home = await chest.home([1, 1, 999]);
    await chest.confirm(home);
    cases.push({ chest, home, payments });
  }
  w.at(sent + 1);
  const first = await w.record(await message('original', sent));
  for (const { chest, home } of cases) await chest.pay(first, home);
  w.at(sent + 60);
  const linked = await w.record(await message('linked', sent + 60, { kind: 'Update', references: [['original', sent]] }));
  for (const { chest, home } of cases) assert.equal(await answer(chest.pay(linked, home)), 118);
  // The first warning runs for twelve hours. This one starts an hour before its end.
  w.at(sent + 11 * 3600);
  const renewal = await w.record(await message('independent', sent + 11 * 3600));
  for (const { chest, home } of cases) assert.equal(await answer(chest.pay(renewal, home)), 123);
  // Another danger in the meantime is another payment.
  const wind = await w.record(await message('wind', sent + 11 * 3600, { blocks: [{ code: 'OET-218' }] }));
  assert.equal(await answer(cases[1].chest.pay(wind, cases[1].home)), 0);
  w.at(sent + 2 * 86400);
  const later = await w.record(await message('later', sent + 2 * 86400));
  for (const { chest, home, payments } of cases) {
    assert.equal(await answer(chest.pay(later, home)), 112);
    assert.equal(await home.holds(), 10 * payments);
    assert.equal(await chest.holds(), 100 - 10 * payments);
  }
});

test('a flood in the second block is paid by the relayer, although the wind in the first is refused', async () => {
  const w = await open();
  const chest = await w.chest();
  const home = await chest.home([1, 1, 999]);
  w.at(START + 101);
  await chest.pay(await w.record(await message('wind', START + 100, { blocks: [{ code: 'OET-218' }] })), home);
  w.at(START + 201);
  const both = await message('both', START + 200, { blocks: [{ code: 'OET-218' }, { code: 'OET-081' }] });
  const [id] = [await w.record(both, 0), await w.record(both, 1)];
  const lines = [];
  const desk = payments({ state: {}, save() {}, log: (l) => lines.push([l.what, l.info, l.code]), look: null, send: async (job) => { const r = await chest.pay(id, home, job.info); return { hash: 'h', at: r.at ?? 1 }; } });
  for (const info of [0, 1]) desk.add({ id: chest.id, key: 'c' }, [{ id: home.id.toString('hex'), town: 'T' }], { alert: id.toString('hex'), info, incidents: ['d'] });
  await desk.work();
  assert.deepEqual(lines, [['payment refused', 0, 123], ['paid', 1, undefined]]);
  assert.equal(await home.holds(), 20);
});

test('after the paid warning has run out, a renewal without a link is paid as a new disaster', async () => {
  const w = await open();
  const chest = await w.chest();
  const home = await chest.home([1, 1, 999]);
  w.at(START + 200);
  await chest.pay(await w.record(await message('one', START + 100)), home);
  w.at(START + 100 + 12 * 3600);
  assert.equal(await answer(chest.pay(await w.record(await message('two', START + 90 + 12 * 3600)), home)), 0, 'documented in docs/limitations.md');
});

test('an alert pays only homes of the country that sent it, and a standard chest wants to know the country', async () => {
  const w = await open();
  const [chest, practice] = [await w.chest(), await w.chest({ practice: true })];
  const [own, abroad, unsaid] = [await chest.home([1, 1, 999]), await chest.home([1, 1, 998]), await practice.home([1, 1])];
  assert.equal(await answer(chest.home([1, 1])), 124);
  w.at(START + 3600);
  const id = await w.record(await message('a', START + 3500));
  assert.deepEqual([await answer(chest.pay(id, own)), await answer(chest.pay(id, abroad)), await answer(practice.pay(id, unsaid))], [0, 122, 0]);
});
