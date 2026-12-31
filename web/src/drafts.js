// The organiser's notes on one chest. They stay in this browser until the organiser sends them.
import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';
import { XLM, account, trustUsdc } from '../../lib/chain.js';
import { STATES, sendDraft } from '../../lib/drafts.js';
import { COUNTRIES, countryName } from '../../lib/countries.js';
import { coarse, enrol, readHomes, rules } from '../../lib/stormchest.js';
import towns from './towns.json';
import { $, attempt, hex, icon, make, proof, say, when } from './ui.js';

const plain = (text) => Object.assign(new Error(text), { plain: true });
const settled = (request) => new Promise((ok, no) => { request.onsuccess = () => ok(request.result); request.onerror = () => no(request.error); });
async function shelf(mode, act) {
  const asked = indexedDB.open('stormchest', 1);
  asked.onupgradeneeded = () => asked.result.createObjectStore('drafts', { keyPath: 'id' });
  const db = await settled(asked);
  try {
    const work = db.transaction('drafts', mode);
    const done = new Promise((ok, no) => { work.oncomplete = ok; work.onabort = () => no(work.error); });
    const got = await settled(act(work.objectStore('drafts')));
    await done;
    return got;
  } finally { db.close(); }
}
const save = (d) => shelf('readwrite', (s) => s.put(d));
const forget = (id) => shelf('readwrite', (s) => s.delete(id));
const all = async (chest) => (await shelf('readonly', (s) => s.getAll())).filter((d) => d.chest === chest).sort((a, b) => a.made - b.made);

export const findTown = (text) => {
  const wanted = text.trim().toLowerCase();
  return wanted ? towns.find((t) => t[0].toLowerCase() === wanted) ?? towns.find((t) => t[0].toLowerCase().startsWith(wanted)) : undefined;
};
export const unknownTown = (text) => (text.trim() ? `This page does not know “${text.trim()}”. Choose a town from the list that opens while you type, for example Tripoli.` : 'Type a town first, for example Tripoli.');
/** Offers the towns that begin with what is typed, so that nobody has to guess which names we know. */
export function offerTowns(input) {
  const list = make('datalist', { id: `${input.id}-towns` });
  input.setAttribute('list', list.id);
  input.addEventListener('input', () => {
    const typed = input.value.trim().toLowerCase();
    list.replaceChildren(...(typed.length < 2 ? [] : towns.filter((t) => t[0].toLowerCase().startsWith(typed)).slice(0, 8).map((t) => make('option', { value: t[0], label: countryName(COUNTRIES[t[1]]) }))));
  });
  return list;
}
/** The nearest town we know, for someone who must recognise a home by its rough place. */
export const nearTown = ([lat, lon]) => {
  const far = (t) => Math.hypot(t[2] - lat, (t[3] - lon) * Math.cos((lat * Math.PI) / 180)) * 111;
  const t = towns.reduce((a, b) => (far(b) < far(a) ? b : a));
  const km = Math.round(far(t));
  return km > 60 ? undefined : `${km < 3 ? 'in or near' : `about ${km} km from`} ${t[0]}`;
};
const LOOK = { draft: 'waiting', waiting: 'waiting', sent: 'doing', confirmed: 'done', refused: 'refused' };
const tell = (d) => ({
  draft: `Noted ${when(d.made)}. Not enrolled yet.`, waiting: 'Not enrolled yet. Send it again when there is a connection.', sent: 'It may still arrive. Ask again in two minutes; it cannot be enrolled twice.',
  confirmed: d.awaits ? 'It counts once the second person has confirmed it.' : d.since && `Counts from ${when(d.since)}, the ledger’s own time.`, refused: `The contract’s rules say no: ${d.why}.`,
})[d.state];

/** Shows the notes when there is a key to send them with, or notes from before. */
export async function drafts(chest, key, enrolled) {
  const [out, go] = [$('noted'), $('send')];
  // A chest's rules never change, so the grid read before a note is sent is the one it is stored on.
  let grid;
  const desk = {
    save, now: () => Date.now() / 1000, rules: async () => { const r = await rules(chest); grid = Number(r.grid); return r; }, home: async (d) => (await readHomes(chest, [d.id]))[0],
    payee: async (_, { token }) => { const home = await account(); if (token !== XLM) await trustUsdc(home); return home.publicKey(); },
    enrol: (d, note) => enrol(key, chest, Buffer.from(d.id, 'hex'), d.place, d.payee, note, grid),
  };
  const open = (d) => !['confirmed', 'refused'].includes(d.state);
  async function show() {
    const list = await all(chest);
    const n = list.filter(open).length;
    $('organiser').hidden = !key && !list.length;
    $('notes').replaceChildren(...list.map((d) => make('li', {}, icon(LOOK[d.state]), make('div', {}, make('b', { textContent: d.town }), make('small', {}, `${STATES[d.state]}. ${tell(d) ?? ''} `, d.state === 'confirmed' && d.hash ? proof(d.hash) : null)),
      // A note whose transaction may still land stays, so that its answer is not lost.
      d.state === 'sent' ? null : make('button', { type: 'button', className: 'plain', textContent: 'Remove', ariaLabel: `Remove the note on ${d.town}`, onclick: async () => { await forget(d.id); await show(); $('note').focus(); } }))));
    go.hidden = !n || !key;
    go.textContent = `Enrol ${n} ${n === 1 ? 'home' : 'homes'}`;
    $('locked').hidden = !!key;
  }
  const line = () => { $('line').textContent = navigator.onLine ? 'This device has a connection. Nothing is sent until you ask for it.' : 'This device is offline. You can still write homes down.'; };
  addEventListener('online', line);
  addEventListener('offline', line);
  line();
  $('note').after(offerTowns($('note')));
  $('jot').onsubmit = async (e) => {
    e.preventDefault();
    const t = findTown($('note').value);
    if (!t) { say(out, 'refused', unknownTown($('note').value)); return; }
    try {
      // The town's centre, already rounded: an exact position never reaches the browser's storage.
      await save({ id: hex(S.Keypair.random().rawPublicKey()), chest, town: t[0], place: [...coarse([t[2], t[3]]), COUNTRIES[t[1]]], made: Date.now() / 1000, state: 'draft' });
      $('note').value = '';
      say(out, '', `${t[0]} is written down in this browser. It is not enrolled yet.`);
      await show();
    } catch (x) { console.error(x); say(out, 'failed', 'This browser does not let the page keep notes.'); }
  };
  go.onclick = () => attempt(go, out, 'Reading the rules again, then enrolling', () => navigator.locks.request(`stormchest.${chest}`, { ifAvailable: true }, async (mine) => {
    if (!mine) throw plain('Another tab is sending these notes.');
    const tally = { confirmed: 0, refused: 0, sent: 0 };
    try {
      for (const d of (await all(chest)).filter(open)) { tally[(await sendDraft(d, desk)).state] += 1; await show(); }
    } finally { await show(); }
    say(out, tally.refused ? 'refused' : tally.sent ? 'unsure' : 'done', [tally.confirmed && `${tally.confirmed} enrolled`, tally.refused && `${tally.refused} refused`, tally.sent && `${tally.sent} still without an answer`].filter(Boolean).join(', ') + '.');
    if (tally.confirmed) await enrolled?.();
  }));
  await show().catch((e) => console.error(e));
}

/** Keeps this page's own files, so that it opens without a connection. Nothing from Stellar is kept. */
export const keepPage = () => { if (import.meta.env.PROD) navigator.serviceWorker?.register(new URL('../sw.js', location.href)).catch((e) => console.error(e)); };
