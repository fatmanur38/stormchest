import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sendDraft } from '../lib/drafts.js';

const lost = (kind) => Object.assign(new Error('no answer'), { kind });
/** A chest that takes each number once, a clock and a connection that can break. */
function world() {
  const w = { clock: 1000, homes: new Map(), sent: 0, saved: [], payees: 0, closes: 5000 };
  w.desk = {
    save: async (d) => { w.saved.push(d.state); }, now: () => w.clock,
    home: async (d) => { if (w.offline) throw lost('away'); return w.homes.get(d.id); },
    rules: async () => ({ closes: w.closes }), payee: async () => `G${++w.payees}`,
    enrol: async (d, note) => {
      if (w.homes.has(d.id)) throw Object.assign(new Error('taken'), { code: 105 });
      if (w.refuse) throw Object.assign(new Error('no'), { code: w.refuse });
      await note({ hash: 'h', until: w.clock + 90 });
      w.sent++;
      if (w.lands !== false) w.homes.set(d.id, { since: w.clock });
      if (w.breaks) throw lost(w.breaks);
    },
  };
  return w;
}
const note = () => ({ id: 'a', state: 'draft', made: 10 });

test('a note is enrolled once and counts from the ledger’s time, not from when it was written', async () => {
  const [w, d] = [world(), note()];
  await sendDraft(d, w.desk);
  await sendDraft(d, w.desk);
  assert.deepEqual([d.state, d.since, w.sent, w.homes.size], ['confirmed', 1000, 1, 1]);
  assert.deepEqual(w.saved, ['waiting', 'waiting', 'sent', 'confirmed']);
});

test('without a connection it waits and nothing is sent', async () => {
  const [w, d] = [world(), note()];
  w.offline = true;
  await assert.rejects(sendDraft(d, w.desk));
  assert.deepEqual([d.state, w.sent], ['waiting', 0]);
});

test('an answer lost after the ledger took it becomes one enrolment', async () => {
  const [w, d] = [world(), note()];
  w.breaks = 'unknown';
  await assert.rejects(sendDraft(d, w.desk));
  assert.equal(d.state, 'sent');
  await sendDraft(d, w.desk);
  assert.deepEqual([d.state, w.sent, w.payees], ['confirmed', 1, 1]);
});

test('a transaction that may still land is not sent again until its time is over', async () => {
  const [w, d] = [world(), note()];
  Object.assign(w, { breaks: 'unknown', lands: false });
  await assert.rejects(sendDraft(d, w.desk));
  await sendDraft(d, w.desk);
  assert.deepEqual([d.state, w.sent], ['sent', 1]);
  Object.assign(w, { breaks: undefined, lands: true, clock: 1200 });
  await sendDraft(d, w.desk);
  assert.deepEqual([d.state, w.sent, w.payees], ['confirmed', 2, 1]);
});

test('one that failed on the ledger goes back to waiting', async () => {
  const [w, d] = [world(), note()];
  Object.assign(w, { breaks: 'failed', lands: false });
  await assert.rejects(sendDraft(d, w.desk));
  assert.deepEqual([d.state, d.hash], ['waiting', undefined]);
});

test('a chest that closed meanwhile, or a refusal, is final and says why', async () => {
  const [w, d, e] = [world(), note(), { ...note(), id: 'b' }];
  w.refuse = 119;
  await sendDraft(d, w.desk);
  assert.deepEqual([d.state, d.why], ['refused', 'the position is too exact for this chest']);
  w.clock = 6000;
  await sendDraft(e, w.desk);
  assert.deepEqual([e.state, e.why, w.sent], ['refused', 'the chest is closed', 0]);
});
