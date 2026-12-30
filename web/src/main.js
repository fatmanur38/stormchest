import { Buffer } from 'buffer';
import feeds from '../../relayer/feeds.json';
import issuers from '../../issuers.json';
import { account } from '../../lib/chain.js';
import { read } from '../../lib/cap.js';
import { explain } from '../../lib/explain.js';
import { blocks, links } from '../../lib/feeds.js';
import { COUNTRIES } from '../../lib/countries.js';
import { FOR_HOMES, allows, names } from '../../lib/hazards.js';
import { units } from '../../lib/money.js';
import { REASONS, SEVERITY, coarse, inside, record } from '../../lib/stormchest.js';
import { deployment, inForce, readChain, signedBy, standing } from './chain-data.js';
import towns from './towns.json';
import { lazyMap } from './lazy-map.js';
import { arrivals, clock, count } from './motion.js';
import { stage } from './stage.js';
import { FAR, chestFor, forge, payAgain, payAlone, payLate, payOther, payOutside, run, takeEarly, takeLate } from './trial.js';
import { $, ago, attempt, capital, contractLink, hex, icon, link, make, named, noAnswer, proof, say, when } from './ui.js';

let alerts = [];
let home = null;
let session = null;
let busy = false;

const map = lazyMap($('map'), (p) => { if (!busy && !session) choose(p); }, () => $('map').append(make('p', { className: 'nomap', textContent: 'This browser cannot draw the map. Find a home with the button, or type a town.' })));

/** The rules of the chest this page would open for `alert`, in the contract's words. */
const rulesFor = (alert) => ({ signers: alert.signers & 2 ? 2 : alert.signers, hazards: chestFor(alert).hazards, min_severity: 3, min_urgency: 2, min_certainty: 3, payments_per_home: 5, cooldown: 0, practice: true });
const judge = (alert, place) => explain(rulesFor(alert), { place: [...coarse(place), place[2]], since: 0 }, alert);
const pays = (alert, place) => judge(alert, place).code === 0;
const strong = (alert) => { const { checks } = judge(alert, [0, 0]); return checks.every((c) => c.ok || c.code === 110); };
const covering = (p) => alerts.filter((a) => inForce(a) && inside(coarse(p), a.rings)).sort((a, b) => pays(b, p) - pays(a, p) || b.severity - a.severity);

const COUNTRY = new Intl.DisplayNames(['en'], { type: 'region' });
$('countries').textContent = Object.keys(COUNTRIES).filter((c) => c !== 'CA').map((c) => COUNTRY.of(c)).sort().join(', ');
const TOWNS = towns.map(([name, country, lat, lon]) => ({ name: `${name}, ${COUNTRY.of(country)}`, country, place: [lat, lon, COUNTRIES[country]] }));
// eslint-disable-next-line no-control-regex -- the range starts at the first character on purpose
const readable = (a) => !/[^\u0000-\u024f]/.test(a.event);
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

function choose(p, zoom, town) {
  const alert = covering(p)[0];
  home = { place: p, alert };
  map.home(p, zoom && (alert?.rings ?? true));
  const who = town ? `The home in ${town}` : 'This home';
  $('chosen').replaceChildren(!alert ? `No alert covers ${town ?? 'this home'}, so it should not be paid. Run it and see.`
    : pays(alert, p) ? `${who} is under an official alert that pays.` : `${who} is under an alert that should not pay. Run it and see.`);
  $('why').hidden = !alert;
  if (alert) {
    const { checks } = judge(alert, p);
    $('facts').replaceChildren(...[['Alert', named(alert.event)], ['Severity', SEVERITY[alert.severity]], ['Signed with', signedBy(alert)], ['Sent', when(alert.sent)], ['Ends', when(alert.expires)]]
      .flatMap(([k, val]) => [make('dt', { textContent: k }), make('dd', {}, val)]), make('dt', { textContent: 'Proof' }), make('dd', {}, proof(alert.hash, 'Accepted on Stellar')));
    $('checks').replaceChildren(...checks.filter((c) => ![111, 112, 113].includes(c.code)).map((c) => make('li', { className: c.ok ? 'yes' : 'no' }, icon(c.ok ? 'done' : 'refused'), make('div', {}, make('b', { textContent: c.name }), make('small', { textContent: capital(c.text) })))));
  }
  $('run').disabled = false;
  $('run').className = 'main';
  $('find').className = '';
  $('find').textContent = 'Find another';
}

let shown = [];
$('find').onclick = () => {
  // A known town first, so the home is on land. Each town once before any repeats.
  const all = TOWNS.filter((t) => { const a = covering(t.place)[0]; return a && pays(a, t.place) && readable(a) && !inside(FAR, a.rings); });
  // A warning for boats is the last choice, because it needs a chest for fishing families.
  const land = all.filter((t) => allows(FOR_HOMES, covering(t.place)[0].hazards));
  const under = land.length ? land : all;
  if (under.length) {
    let left = under.filter((t) => !shown.includes(t.name));
    if (!left.length) { left = under; shown = []; }
    // Country first, so that one large alert does not take every turn.
    const countries = [...new Set(left.map((t) => t.country))];
    const country = countries[Math.floor(Math.random() * countries.length)];
    left = left.filter((t) => t.country === country);
    const t = left[Math.floor(Math.random() * left.length)];
    shown.push(t.name);
    choose(t.place, true, t.name);
    return;
  }
  const good = alerts.filter((a) => inForce(a) && strong(a) && !inside(FAR, a.rings));
  for (let tries = 0; tries < 400 && good.length; tries++) {
    const a = good[Math.floor(Math.random() * good.length)];
    const ring = a.rings[Math.floor(Math.random() * a.rings.length)];
    const range = (i) => { const l = ring.map((p) => p[i]); const lo = Math.min(...l); return lo + Math.random() * (Math.max(...l) - lo); };
    const p = coarse([range(0), range(1)]);
    if (inside(p, [ring])) { choose(p, true); return; }
  }
  $('chosen').replaceChildren('No alert in force on Stellar would pay right now. ', make('a', { href: './judge/', textContent: 'Replay a past one' }), ', or bring one in yourself further down this page.');
};
$('named').onsubmit = (e) => {
  e.preventDefault();
  const wanted = plain($('town').value);
  if (!wanted) return;
  const t = TOWNS.find((x) => plain(x.name) === wanted) ?? TOWNS.find((x) => plain(x.name).startsWith(wanted));
  if (t) choose(t.place, true, t.name);
  else $('chosen').textContent = `“${$('town').value}” is not among the ${TOWNS.length.toLocaleString('en')} towns this page knows. Try a larger one nearby.`;
};

let foretold;
const STEPS = { accounts: 'Make test accounts', open: 'Open a chest that nobody can change', home: 'Enrol the home', donate: 'Donate 100 XLM', pay: 'Show the contract the official alert' };
function tell(step, state, text, hash) {
  // A refusal that the rules foretold is the contract doing its work.
  if (state === 'refused' && text === foretold) state = 'held';
  const li = $(`step-${step}`);
  li.dataset.state = state;
  li.querySelector('.dot').replaceWith(icon(state));
  const small = li.querySelector('small');
  small.replaceChildren();
  if (typeof text === 'number') text = `Refused, because ${REASONS[text]}.`;
  if (text) small.append(text, ' ');
  if (hash) small.append(proof(hash));
  if (state === 'doing') li.scrollIntoView({ block: 'nearest' });
}

$('run').onclick = async () => {
  if (busy || !home) return;
  busy = true;
  $('choose').hidden = true;
  $('steps').hidden = false;
  $('steps').replaceChildren(...Object.entries(STEPS).map(([id, name]) => {
    const li = make('li', { id: `step-${id}` }, icon('waiting'), make('div', {}, make('b', { textContent: name }), make('small')));
    li.dataset.state = 'waiting';
    return li;
  }));
  // With no alert over the home, show the contract one from elsewhere and let it refuse.
  const alert = home.alert ?? alerts.find((a) => inForce(a) && strong(a) && !inside(FAR, a.rings) && !inside(coarse(home.place), a.rings));
  foretold = alert && judge(alert, home.place).code;
  session = await run(deployment, alert, home.place, tell);
  busy = false;
  if (session?.paid) map.paid('+10 XLM');
  $('after').hidden = false;
  for (const li of document.querySelectorAll('.tries li')) {
    const needsAlert = !li.querySelector('#take');
    li.hidden = !session || (needsAlert && !session.alert) || (li.querySelector('[data-try="again"]') && !session.paid);
  }
  $('book').hidden = !session;
  $('give').href = `./chest/?id=${deployment.chests['homes-world'].id}#wallet`;
  if (session) $('book').href = `./chest/?id=${session.chest}`;
  if (session?.alert) { $('line').value = session.alert.event; $('seal').removeAttribute('data-broken'); }
  tick();
};

/** Green only when the contract itself gave the reason that this attempt should meet. */
const verdict = (out, code, wanted) => (code === wanted ? say(out, code ? 'held' : 'done', code ? `Refused, as it should be: ${REASONS[code]}.` : 'Accepted: nothing was changed, so it is still the genuine alert.')
  : say(out, 'refused', code ? `Refused, but for another reason than expected: ${REASONS[code] ?? `rule ${code}`}.` : 'The contract would accept this. That should not happen.'));
const CHEATS = { again: [payAgain, 118], outside: [payOutside, 110], other: [payOther, 116], late: [payLate, 111], alone: [payAlone, 120] };
document.querySelector('.tries').addEventListener('click', (e) => {
  const button = e.target.closest('[data-try]');
  if (!button) return;
  const out = button.parentElement.querySelector('output');
  attempt(button, out, 'Asking the contract', async () => {
    if (CHEATS[button.dataset.try]) { const [cheat, wanted] = CHEATS[button.dataset.try]; verdict(out, await cheat(session), wanted); return; }
    if (Date.now() / 1000 < session.closes + 6) {
      const code = await takeEarly(session);
      if (code) { verdict(out, code, 103); return; }
    }
    const { value, hash } = await takeLate(session);
    session.taken = true;
    say(out, 'done', `${units(value)} XLM went back to the donor.`, hash);
  });
});
$('forge').onsubmit = (e) => {
  e.preventDefault();
  const out = e.target.parentElement.querySelector('output');
  attempt(e.submitter ?? e.target.querySelector('button'), out, 'Asking the contract', async () => { const words = $('line').value; verdict(out, await forge(deployment, session.alert, words), words === session.alert.event ? 0 : 1); });
};
let timer;
function tick() {
  clearTimeout(timer);
  if (!session || session.taken) return;
  const left = Math.ceil(session.closes + 6 - Date.now() / 1000);
  $('take').textContent = left > 0 ? `Take the donation back early (${left} s left)` : 'Take the donation back, now that it is closed';
  if (left > 0) timer = setTimeout(tick, 1000);
}
$('reset').onclick = () => {
  if (busy) return;
  session = null;
  home = null;
  clearTimeout(timer);
  map.clear();
  $('after').hidden = true;
  $('steps').hidden = true;
  $('why').hidden = true;
  $('choose').hidden = false;
  $('run').disabled = true;
  $('run').className = '';
  $('find').className = 'main';
  $('find').textContent = 'Find a home';
  $('chosen').textContent = 'Click the map to put a home somewhere, or let us find one under a severe alert.';
  document.querySelectorAll('.tries output').forEach((o) => o.replaceChildren());
  $('find').focus();
};

const row = (...cells) => make('tr', {}, ...cells.map((c) => make('td', {}, c)));
const empty = (columns, text) => [make('tr', {}, make('td', { colSpan: columns, textContent: text }))];
const dangers = (a) => names(a.hazards).join(', ') || 'No code given';
let ended = false;
function draw() {
  map.show(alerts.filter((a) => inForce(a) || ended).map((a) => ({ ...a, state: inForce(a) ? 'force' : a.replaced ? 'withdrawn' : 'expired' })));
}
$('ended').onchange = (e) => { ended = e.target.checked; draw(); };

async function refresh() {
  const chain = await readChain();
  alerts = chain.alerts;
  const live = alerts.filter(inForce);
  draw();
  const byId = new Map(alerts.map((a) => [a.id, a]));
  const paid = chain.moves.filter((e) => e.name === 'paid').reverse();
  const towns = new Map(standing.flatMap((c) => c.homes.map((h) => [h.id, h.town])));
  map.homes(standing.flatMap((c) => c.homes.map((h) => {
    const got = paid.some((p) => hex(p.topics[0]) === h.id);
    const over = live.some((a) => inside([h.lat, h.lon], a.rings));
    return { ...h, state: got ? 'paid' : over ? 'under' : 'quiet' };
  })));

  $('count').textContent = live.length ? `${live.length} alerts in force now` : 'No alert in force right now';
  count($('n-alerts'), chain.accepted);
  count($('n-gone'), alerts.filter((a) => a.replaced).length);
  count($('n-paid'), paid.length);
  $('n-word').textContent = paid.length === 1 ? 'payment' : 'payments';
  $('paid').replaceChildren(...(paid.length ? paid.slice(0, 8).map((p) => row(towns.get(hex(p.topics[0])) ?? 'A home', named(byId.get(hex(p.topics[1]))?.event ?? 'Expired alert'), `${units(p.data.amount)} XLM, ${ago(p.at)}`, proof(p.hash)))
    : empty(4, 'None yet. The homes were enrolled on 26 December, so only a disaster that begins after that can pay them.')));
  $('latest').replaceChildren(...(alerts.length ? [...alerts].sort((a, b) => b.at - a.at).slice(0, 8).map((a) => row(named(a.event), make('span', {}, dangers(a), make('small', { className: 'original', textContent: SEVERITY[a.severity] })), ago(a.at), proof(a.hash)))
    : empty(4, 'No alert in the last seven days. Submit one below.')));
  $('find').disabled = false;
}

$('carry').onclick = async () => {
  const [button, out] = [$('carry'), $('carried')];
  if (button.ariaBusy === 'true') return;
  button.ariaBusy = 'true';
  let answered = 0;
  try {
    say(out, '', 'Looking for an alert in force at the publishers');
    const known = new Set(alerts.map((a) => a.id));
    const found = (await Promise.all(feeds.world.map(async (feed) => {
      try {
        const urls = links(await (await fetch(feed)).text()).slice(0, 4);
        answered++;
        return (await Promise.all(urls.map(async (url) => {
          try {
            const alert = read(Buffer.from(await (await fetch(url)).arrayBuffer()), issuers);
            const block = blocks(alert)[0];
            return alert.status === 'Actual' && alert.scope === 'Public' && alert.kind !== 'Cancel' && block ? { alert, block } : null;
          } catch { return null; }
        }))).filter(Boolean);
      } catch { return []; }
    }))).flat().sort((a, b) => known.has(a.alert.id) - known.has(b.alert.id) || b.alert.sent - a.alert.sent);
    if (!found.length) { say(out, 'unsure', answered ? `No suitable alert: ${answered} publishers answered and none of them has one in force.` : 'No publisher answered, so whether an alert is in force is not known.'); return; }
    const { alert, block } = found[0];
    say(out, '', `Submitting “${block.event}”`);
    const r = await record(await account(), deployment.alerts, alert.document, alert.signatures, block.n);
    say(out, 'done', `The contract accepted “${block.event}”, sent ${ago(alert.sent / 1000)}.${known.has(alert.id) ? ' It was already known, so the record was renewed.' : ''}`, r.hash);
    await refresh();
  } catch (e) {
    say(out, e.code ? 'refused' : 'unsure', e.code ? `The contract refused it, because ${REASONS[e.code]}.` : noAnswer());
  } finally { button.ariaBusy = 'false'; }
};

$('ids').append('Alerts contract: ', contractLink(deployment.alerts));

const table = stage($('top'), $('storm'));
arrivals();
// The model plays the 129 seconds along with the clock: the warning, its signature, the money.
const WARNED = { fill: 1, dark: 1, rain: 1, letter: 1 };
clock($('clock'), (n) => table.show('first', [WARNED, { ...WARNED, seal: 1 }][n]));

// Each limit has its own picture on the table.
const LIMITS = [
  [{ fill: 1, dark: 1, rain: 1, lid: 1, pay: 1, lit: 1 }, { az: -6, el: 13, wide: 6.4, tall: 3.4, at: [0, 0.9, 0.1] }],
  [{ fill: 1, dark: 1, rain: 1, letter: 1 }, { az: 8, el: 7, wide: 4.6, tall: 2.7, at: [0.1, 1.2, 0.5] }],
  [{ fill: 1, pins: 1 }, { az: 24, el: 20, wide: 4.6, tall: 2.6, at: [-0.7, 0.5, -0.05] }],
  [{ fill: 1, letter: 1, seal: 1 }, { az: -12, el: 5, wide: 3, tall: 1.8, at: [0.25, 1.17, 1] }],
  [{ fill: 1 }, { az: -26, el: 14, wide: 4, tall: 2.3, at: [1.15, 0.5, 0.45] }],
];
const folds = [...$('folds').children];
$('folds').addEventListener('toggle', () => {
  const [state, shot] = LIMITS[Math.max(0, folds.findIndex((d) => d.open))];
  table.show('limits', state, { wide: { ...shot, x: 0.25, y: 0.05 }, tall: { ...shot, wide: shot.wide * 0.6, tall: shot.tall * 1.55, x: 0, y: 0.21 } });
}, true);

// Change one letter of a signed alert and its seal breaks.
$('line').addEventListener('input', () => { $('seal').toggleAttribute('data-broken', !!session?.alert && $('line').value !== session.alert.event); });

async function load() {
  try { await refresh(); setTimeout(load, 60000); } catch (e) {
    console.error(e);
    $('count').replaceChildren('Stellar did not answer. Trying again. ', link('./judge/', 'The replay works without it'));
    setTimeout(load, 8000);
  }
}
load();
