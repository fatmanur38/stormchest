import source from '../../fixtures/replay.json';
import { STORIES, replay } from '../../lib/replay.js';
import { CHESTS, DANGERS, SCENARIOS, foresee, simulate } from '../../lib/simulate.js';
import { REASONS } from '../../lib/stormchest.js';
import { issuers, loadFiles, loadFixture } from './offline.js';
import { arrivals } from './motion.js';
import { stage } from './stage.js';
import { $, icon, link, make, proof } from './ui.js';

const table = stage($('top'));
/** Lets the model act out what the contract just answered: money for the home, a lid that stays shut, or the rest back to the donor. */
const STORMY = { fill: 1, dark: 1, rain: 1 };
let scene = {};
async function perform(name, s) {
  const before = scene;
  const kind = /^Refused/.test(s.got) ? 'refused' : 'done';
  if (kind === 'refused') scene = { ...scene, lid: 0, ...(scene.letter && { tuck: 1 }) };
  else if (/^Paid|^Now due/.test(s.got)) scene = { ...scene, tuck: scene.letter, lid: 1, pay: 1, lit: 1 };
  else if (/returned$/.test(s.got)) scene = { fill: 1, lid: 1, take: 1, back: 1, ...(scene.pay && { pay: 1, lit: 1 }) };
  else if (/^The chest pays for/.test(s.got)) scene = { fill: 1, lid: 1 };
  else scene = { ...scene, ...STORMY, letter: 1, seal: 1 };
  table.show(name, scene);
  // A long answer is in the list already; next to the model its title is enough.
  table.say(kind, s.got.length > 80 ? s.title : s.got);
  // Slow enough to read along and to let the coins land. The contract itself answers in milliseconds.
  const long = /^Paid|returned$|^Now due/.test(s.got) || (scene.letter && !before.letter);
  await pause(STILL ? 0 : long ? 2600 : 1000);
}

const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** One finished step: what should happen, and what the contract answered. */
const line = (s) => make('li', { className: s.ok ? 'yes' : 'no' }, icon(s.ok ? 'done' : 'failed'), make('div', {},
  make('b', { textContent: s.title }),
  make('dl', {}, make('dt', { textContent: 'Should' }), make('dd', { textContent: s.expected }), make('dt', { textContent: 'Did' }), make('dd', { textContent: s.got }))));

const cards = new Map(STORIES.map((story) => {
  const steps = make('ol', { className: 'ledger' });
  const state = make('span', { className: 'state', textContent: 'Not run yet' });
  const run = make('button', { textContent: 'Replay this one', type: 'button' });
  const body = make('details', {}, make('summary', {}, make('span', {}, make('b', { textContent: story.title }), make('small', { textContent: story.why })), state), make('div', { className: 'inside' },
    make('ul', { className: 'sources' }, ...story.alerts.map((name) => make('li', {}, 'Real alert: ', link(source[name].url, source[name].title), ` from ${source[name].from}`)),
      ...story.history.map((h) => make('li', {}, `${h.text}. `, proof(h.tx, 'That payment')))), steps, run));
  const li = make('li', { id: story.id }, body);
  run.onclick = () => guarded(() => play(story));
  return [story.id, { li, body, steps, state, run }];
}));
$('stories').append(...[...cards.values()].map((c) => c.li));

async function play(story) {
  const c = cards.get(story.id);
  c.steps.replaceChildren();
  c.state.textContent = 'Running';
  c.li.dataset.state = 'doing';
  c.body.open = true;
  scene = { ...STORMY, letter: 1 };
  table.show('replay', scene);
  const steps = await replay(story, await loadFiles(), issuers, loadFixture, async (s) => {
    c.steps.append(line(s));
    await perform('replay', s);
  });
  const good = steps.filter((s) => s.ok).length;
  c.li.dataset.state = good === steps.length ? 'done' : 'failed';
  c.state.textContent = `${good} of ${steps.length} as expected`;
  return [good, steps.length];
}

let running = false;
/** One replay at a time, and a plain sentence when a file does not load. */
async function guarded(action) {
  if (running) return;
  running = true;
  for (const b of document.querySelectorAll('.stories button, #start, #again, #knobs button')) b.disabled = true;
  try { await action(); } catch (e) {
    console.error(e);
    $('progress').textContent = 'A file did not load. Check your connection and start again.';
    for (const c of cards.values()) if (c.li.dataset.state === 'doing') { delete c.li.dataset.state; c.state.textContent = 'Not finished'; }
  }
  running = false;
  for (const b of document.querySelectorAll('.stories button, #start, #again, #knobs button')) b.disabled = false;
}

function reset() {
  for (const c of cards.values()) { c.steps.replaceChildren(); c.body.open = false; c.state.textContent = 'Not run yet'; delete c.li.dataset.state; }
  table.show('replay');
  table.say();
  $('bar').hidden = true;
  $('bar').value = 0;
  $('again').hidden = true;
  $('proofs').hidden = true;
  $('start').textContent = 'Start the replay';
  $('progress').textContent = 'Needs no wallet, no network and no luck with the weather.';
}
$('again').onclick = () => { reset(); $('start').focus(); };
$('start').onclick = () => guarded(async () => {
  reset();
  $('bar').hidden = false;
  $('progress').textContent = 'Loading the contract code, 4 MB';
  await loadFiles();
  let [good, all] = [0, 0];
  for (const [i, story] of STORIES.entries()) {
    $('progress').textContent = `${i + 1} of ${STORIES.length}: ${story.title}`;
    if (i) cards.get(STORIES[i - 1].id).body.open = false;
    cards.get(story.id).body.open = true;
    cards.get(story.id).li.scrollIntoView({ block: 'start', behavior: STILL ? 'auto' : 'smooth' });
    const [g, n] = await play(story);
    good += g;
    all += n;
    $('bar').value = i + 1;
    await pause(STILL ? 0 : 900);
  }
  $('progress').textContent = good === all ? `Done. All ${all} answers were as expected.` : `${good} of ${all} answers were as expected.`;
  $('start').textContent = 'Replay again';
  $('again').hidden = false;
  $('proofs').hidden = false;
  scrollTo({ top: 0, behavior: STILL ? 'auto' : 'smooth' });
});

$('case').append(make('option', { value: '', textContent: 'My own, set below' }), ...SCENARIOS.map((s) => make('option', { value: s.id, textContent: s.title })));
$('chest').append(...Object.entries(CHESTS).map(([k, c]) => make('option', { value: k, textContent: c.label.toLowerCase() })));
$('code').append(...DANGERS.map((d) => make('option', { value: d.code, textContent: d.label.toLowerCase() })));
$('case').value = 'flood';
/** Two homes at the same spot can belong to different countries. */
const PLACES = { out: { place: [2, 2, 999] }, abroad: { place: [0.1, 0.1, 998] } };
const knobs = ['chest', 'code', 'severity', 'place'];
const setKnobs = (set) => { $('chest').value = set.chest ?? 'homes'; $('code').value = set.code ?? 'OET-081'; $('severity').value = set.severity ?? 'Severe'; $('place').value = !set.place ? 'in' : set.place[2] === 999 ? 'out' : 'abroad'; };
/** A ready-made case may do more than the four settings show, such as wait or cancel. */
function chosen() {
  const ready = SCENARIOS.find((s) => s.id === $('case').value);
  if (ready) return { set: ready.set, refusal: ready.refusal };
  const set = { chest: $('chest').value, code: $('code').value, severity: $('severity').value, ...PLACES[$('place').value] };
  return { set, refusal: foresee(set) };
}
function announce() {
  const { refusal } = chosen();
  const ready = SCENARIOS.find((s) => s.id === $('case').value);
  $('expected').textContent = refusal ? `The rules say: refused, because ${REASONS[refusal]}.` : ready?.set.refund ? 'The rules say: allowed.' : 'The rules say: the home is paid 10 test XLM.';
  $('simulated').replaceChildren();
}
$('case').onchange = () => { const s = SCENARIOS.find((x) => x.id === $('case').value); if (s) setKnobs(s.set); announce(); };
for (const k of knobs) $(k).onchange = () => { $('case').value = ''; announce(); };
$('knobs').onsubmit = (e) => {
  e.preventDefault();
  guarded(async () => {
    const { set, refusal } = chosen();
    $('simulated').replaceChildren(make('li', {}, icon('doing'), make('div', { textContent: 'Making a key and signing the alert' })));
    scene = { fill: 1 };
    const files = await loadFiles();
    $('simulated').replaceChildren();
    await simulate(files, set, refusal, async (s) => { $('simulated').append(line(s)); await perform('made', s); });
  });
};
announce();
arrivals();

/** A link to one story opens it and plays it. */
const linked = () => { const story = STORIES.find((s) => `#${s.id}` === location.hash); if (story) guarded(() => play(story)); };
addEventListener('hashchange', linked);
linked();
