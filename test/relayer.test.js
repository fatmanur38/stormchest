import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { unfinished } from '../relayer/again.js';
import { MAX_BLOCKS, MAX_BYTES, after, covered, pause, plan, stateOf } from '../relayer/plan.js';
import { links } from '../lib/feeds.js';
import { FOR_FISHERS, FOR_HOMES, mask } from '../lib/hazards.js';

const NOW = Date.UTC(2026, 11, 26, 12);
const ring = [[0, 0], [0, 2], [2, 2], [2, 0], [0, 0]];
const block = (more) => ({ language: 'en', severity: 'Severe', expires: new Date(NOW + 3600000), rings: [ring], ...more });
const alert = (more) => ({ status: 'Actual', scope: 'Public', kind: 'Alert', references: [], document: Buffer.alloc(100), infos: [block()], ...more });

test('drills, private messages, mild, expired and oversized alerts stay out, each with its reason', () => {
  const skip = (more, known = false) => plan(alert(more), known, NOW);
  assert.equal(skip({ status: 'Exercise' }).skip, 'left out');
  assert.equal(skip({ scope: 'Private' }).skip, 'left out');
  assert.equal(skip({ infos: [block({ severity: 'Minor' })] }).skip, 'left out');
  assert.equal(skip({ infos: [block({ expires: new Date(NOW - 1) })] }).skip, 'left out');
  assert.equal(skip({ infos: [block({ rings: [] })] }).skip, 'left out');
  assert.deepEqual(skip({ document: Buffer.alloc(MAX_BYTES + 1) }), { skip: 'too large', why: `${MAX_BYTES + 1} bytes` });
  assert.equal(skip({}).blocks.length, 1);
});

test('every block of a message is carried; past twenty the most severe are, and the rest are counted', () => {
  const many = (n, last) => alert({ infos: [...Array(n - 1).fill(block({ severity: 'Moderate' })), block(last)] });
  assert.equal(plan(many(6, {}), false, NOW).blocks.length, 6);
  const { blocks, dropped } = plan(many(MAX_BLOCKS + 5, { severity: 'Extreme' }), false, NOW);
  assert.deepEqual([blocks.length, dropped, blocks.at(-1).severity], [MAX_BLOCKS, 5, 'Extreme']);
});

test('only a call that Stellar cannot run is given up, and never one that retires a known alert', () => {
  const rejected = { kind: 'rejected' };
  assert.deepEqual([after({ code: 6 }, 0, false), after(rejected, 4, false), after(rejected, 5, false), after(rejected, 50, true)], ['refused', 'will try again', 'given up', 'will try again']);
  for (const kind of ['away', 'poor', 'busy', 'unknown', undefined]) assert.equal(after({ kind }, 50, false), 'will try again');
});

test('an unfinished message is asked for by its own address, later each time, also after a restart', () => {
  let clock = 0;
  const tries = {};
  const list = unfinished(tries, { now: () => clock, random: () => 1 });
  assert.deepEqual([list.later('u', 'feed'), list.has('u'), list.due()], [1, true, []]);
  clock = 60000;
  assert.deepEqual(list.due(), [['u', 'feed']]);
  assert.equal(list.later('u', 'feed', { withdrawal: true }), 2);
  clock = 179999;
  assert.deepEqual(list.due(), []);
  clock = 180000;
  const next = unfinished(JSON.parse(JSON.stringify(tries)), { now: () => clock });
  assert.deepEqual(next.due(), [['u', 'feed']]);
  next.done('u');
  next.soon('w', 'feed');
  assert.deepEqual([next.has('u'), next.due()], [false, [['w', 'feed']]]);
});

test('a mild update of a known alert is carried, because it retires the older one', () => {
  const mild = alert({ kind: 'Update', infos: [block({ severity: 'Minor' })] });
  assert.equal(plan(mild, true, NOW).blocks.length, 1);
  assert.equal(plan(mild, false, NOW).skip, 'left out');
});

test('an update that is over, or names no area, is carried only to end a known alert', () => {
  for (const more of [{ expires: new Date(NOW - 1) }, { rings: [] }]) {
    const update = alert({ kind: 'Update', infos: [block(more)] });
    assert.deepEqual(plan(update, true, NOW).blocks.map((b) => [b.n, b.ends]), [[0, true]]);
    assert.equal(plan(update, false, NOW).skip, 'left out');
  }
});

test('a withdrawal is carried only when it withdraws something on Stellar', () => {
  assert.equal(plan(alert({ kind: 'Cancel' }), true, NOW).blocks[0].event, 'withdrawal');
  assert.match(plan(alert({ kind: 'Cancel' }), false, NOW).why, /nothing recorded/);
});

test('one language is chosen, English first', () => {
  const infos = [block({ language: 'fr' }), block({ language: 'en' }), block({ language: 'fr' })];
  assert.deepEqual(plan(alert({ infos }), false, NOW).blocks.map((b) => b.n), [1]);
});

test('homes are asked for by hazard, area, time of enrolment and earlier payments', () => {
  const home = (id, lat, since) => ({ id, town: id, lat, lon: 1, country: 999, since });
  const chest = { id: 'C', hazards: FOR_HOMES, homes: [home('in', 1, 100), home('out', 5, 100), home('late', 1, 300), home('had', 1, 100)] };
  const stored = { rings: [ring], severity: 3, urgency: 2, certainty: 3, country: 999, hazards: mask('flood'), began: 200, incidents: ['x'] };
  const ids = (r) => r.ask.map((h) => h.id);
  assert.deepEqual(ids(covered(chest, stored, { 'C had x': 1, 'D in x': 1 })), ['in']);
  assert.equal(covered(chest, { ...stored, hazards: mask('marine') }, {}).refusal, 116);
  assert.equal(covered(chest, { ...stored, hazards: 0 }, {}).refusal, 117);
  assert.equal(covered(chest, { ...stored, country: 998 }, {}).refusal, 122);
  assert.equal(covered(chest, { ...stored, certainty: 2 }, {}).refusal, 109);
  assert.equal(covered(chest, { ...stored, began: 50 }, {}).refusal, 111);
  assert.equal(covered({ ...chest, hazards: FOR_FISHERS }, stored, {}).refusal, 116);
  assert.deepEqual(covered(chest, { ...stored, severity: 2 }, {}).ask, []);
});

test('a failing feed is left alone for longer each time, but never for more than half an hour', () => {
  assert.deepEqual([0, 1, 2, 3, 20].map(pause), [0, 60, 120, 240, 1800]);
});

test('the state names what is wrong', () => {
  const s = (more) => stateOf({ feeds: { a: { failures: 0 }, b: { failures: 0 } }, rpc: { ok: true }, until: NOW + 1000, at: new Date(NOW).toISOString(), ...more }, NOW);
  assert.equal(s({}), 'Healthy');
  assert.equal(s({ until: 0 }), 'Waiting for eligible alerts');
  assert.equal(s({ feeds: { a: { failures: 1 }, b: { failures: 0 } } }), 'Degraded');
  assert.equal(s({ feeds: { a: { failures: 1 }, b: { failures: 3 } } }), 'Feeds unavailable');
  assert.equal(s({ rpc: { ok: false } }), 'RPC unavailable');
  assert.equal(s({ at: new Date(NOW - 3600000).toISOString() }), 'Stopped');
});

test('feed links are read from both kinds of feed', () => {
  assert.deepEqual(links('<item><link>https://a.example/1.xml?x=1&amp;y=2</link></item><item><link><![CDATA[https://a.example/2.xml]]></link></item>', false), ['https://a.example/1.xml?x=1&y=2', 'https://a.example/2.xml']);
  assert.deepEqual(links('<link href="http://capcp1.example/a.xml"/><link href="https://other.example/b"/>', true), ['http://capcp1.example/a.xml']);
});

test('no secret is written in the code', () => {
  for (const f of ['relayer/run.js', 'relayer/health.js', 'scripts/deploy.js', 'web/src/trial.js']) assert.doesNotMatch(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), /S[A-Z2-7]{55}/);
});
