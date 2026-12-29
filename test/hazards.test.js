import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';
import { ALL, FOR_FISHERS, FOR_HOMES, HAZARDS, allows, hazardsOf, mask, names } from '../lib/hazards.js';
import { read } from '../lib/cap.js';
import { STORIES, replay } from '../lib/replay.js';
import { fixture, issuers, json, wasm } from '../lib/files.js';
import { openWorld } from '../lib/world.js';

test('the contract’s table is written from hazards.json', () => {
  execFileSync(process.execPath, ['scripts/hazards.js', '--check'], { cwd: new URL('..', import.meta.url) });
});

test('every code belongs to one hazard, and unknown or general ones to none', () => {
  const data = json('hazards.json');
  for (const scheme of Object.keys(data.sources)) {
    const codes = data.hazards.flatMap((h) => h[scheme]);
    assert.equal(new Set(codes).size, codes.length);
  }
  data.hazards.forEach((h, i) => {
    for (const c of h['OET:v1.2']) assert.equal(hazardsOf([['OET:v1.2', `OET-${c}`]]), 1 << i);
    for (const c of h['profile:CAP-CP:Event:0.4']) assert.equal(hazardsOf([['profile:CAP-CP:Event:0.4', c]]), 1 << i);
  });
  assert.equal(hazardsOf([['OET:v1.2', 'OET-216']]), 0);
  assert.equal(hazardsOf([['OET:v1.2', 'OET-081'], ['OET:v1.2', 'OET-216']]), 0);
  assert.equal(hazardsOf([['SAME', 'FFW']]), 0);
  assert.equal(hazardsOf([], 'small craft warning'), 0);
  for (const title of ['SMALL CRAFT warning', 'هشدار هواشناسی دریایی', 'AVISO MARÍTIMO', 'Avis maritime', 'تحذيرات بحرية']) assert.equal(hazardsOf([['OET:v1.2', 'OET-081']], title), mask('flood', 'marine'), title);
  assert.equal(hazardsOf([['OET:v1.2', 'OET-081']], 'أمطار على البحرين'), mask('flood'));
});

test('a chest accepts an alert only when every named hazard is on its list', () => {
  assert.ok(allows(FOR_HOMES, mask('flood')));
  assert.ok(!allows(FOR_HOMES, mask('wind', 'marine')));
  assert.ok(allows(FOR_FISHERS, mask('wind', 'marine')));
  assert.ok(!allows(ALL, 0));
  assert.equal(names(ALL).length, HAZARDS.length);
  assert.throws(() => mask('flod'));
});

test('JavaScript and the contract read the same hazard in every real alert here', async () => {
  const published = fs.readdirSync(new URL('published/', import.meta.url));
  assert.ok(published.length > 3);
  for (const file of published) {
    const alert = read(fs.readFileSync(new URL(`published/${file}`, import.meta.url)), issuers);
    const world = await openWorld(wasm, issuers, alert.sent.getTime() / 1000 + 60);
    for (const [n, info] of alert.infos.entries()) {
      // An update may keep a block for an area where the danger is already over.
      if (info.expires - alert.sent < 120000) continue;
      const id = await world.record(alert, n);
      assert.equal((await world.active(id, n)).hazards, info.hazards, `${file}, block ${n}`);
    }
  }
});

for (const story of STORIES) {
  test(`replay: ${story.title}`, async () => {
    const steps = await replay(story, wasm, issuers, fixture);
    assert.ok(steps.length > 1);
    for (const s of steps) assert.ok(s.ok, `${s.title}: ${s.got}`);
  });
}

test('every fixture in the replay names its source', () => {
  const sources = json('fixtures/replay.json');
  for (const name of STORIES.flatMap((s) => s.alerts)) assert.match(sources[name].url, /^https?:\/\//);
});
