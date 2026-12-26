import '@fontsource-variable/mona-sans/wdth.css';
import { Buffer } from 'buffer';
import deployment from '../../deployment.json';
import feeds from '../../relayer/feeds.json';
import issuers from '../../issuers.json';
import { account } from '../../lib/chain.js';
import { read } from '../../lib/cap.js';
import { blocks, links } from '../../lib/feeds.js';
import { ALERT_ERRORS, CHEST_ERRORS, SEVERITY, events, inside, readAlerts, record } from '../../lib/stormchest.js';
import towns from './towns.json';
import { createMap } from './map.js';
import { story } from './story.js';
import { hero } from './hero.js';
import { FAR, forge, payAgain, payOutside, run, takeEarly, takeLate } from './trial.js';

const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const proof = (hash) => make('a', { href: `https://stellar.expert/explorer/testnet/tx/${hash}`, target: '_blank', rel: 'noopener', textContent: 'Proof', title: 'Open the transaction on stellar.expert' });
const hex = (b) => Buffer.from(b).toString('hex');
const ago = (t) => { const m = Math.max(0, Math.round((Date.now() / 1000 - t) / 60)); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

let alerts = [];
let home = null;
let session = null;
let busy = false;

$('nav').addEventListener('click', () => { try { $('nav').hidePopover(); } catch { /* already closed */ } });

const map = createMap($('map'), Object.values(deployment.chests).flatMap((c) => c.homes), (p) => { if (!busy && !session) choose(p); });
if (!map) $('map').append(make('p', { className: 'container', textContent: 'This browser cannot draw the map. The button still finds a home for you.' }));

const pays = (a) => a.severity >= 3 && a.urgency >= 3 && a.certainty >= 3;
const inForce = (a) => !a.replaced && a.expires > Date.now() / 1000 + 90;
const covering = (p) => alerts.filter((a) => inForce(a) && inside(p, a.rings)).sort((a, b) => pays(b) - pays(a) || b.severity - a.severity);

// Who signed is what the contract checked. The sender's name in the text is only what they typed.
const signedBy = (a) => (a.signers & 2 ? 'signed by the Government of Canada' : a.signers & 4 ? 'signed by Pelmorex, Canada’s alert distributor' : 'signed with alert-hub.org’s key');
const COUNTRY = new Intl.DisplayNames(['en'], { type: 'region' });
const TOWNS = towns.map(([name, country, lat, lon]) => ({ name: `${name}, ${COUNTRY.of(country)}`, country, place: [lat, lon] }));
/** Judges and donors may not read Arabic or Persian, so the tables add a plain English word. The original stays beside it. */
const WORDS = [[/أمطار|مطرية|باران/, 'rain'], [/رياح|باد/, 'wind'], [/أمواج|امواج/, 'high waves'], [/عواصف رعدية|رعد/, 'thunderstorm'], [/ثلوج|برف/, 'snow'], [/ضباب|پدیده مه/, 'fog'], [/صقيع|انجماد/, 'frost'], [/غبار/, 'dust'], [/باردة|کاهش محسوس دما/, 'cold']];
const named = (event) => {
  if (!/[\u0600-\u06ff]/.test(event)) return capital(event);
  const english = WORDS.filter(([word]) => word.test(event)).map(([, name]) => name).join(', ');
  return make('span', {}, capital(english || 'Alert'), make('small', { lang: 'ar', dir: 'rtl', className: 'original', textContent: event.length > 28 ? `${event.slice(0, 28)}…` : event }));
};
const readable = (a) => !/[^\u0000-\u024f]/.test(a.event);

function choose(p, zoom, town) {
  const alert = covering(p)[0];
  home = { place: p, alert };
  map?.home(p, zoom && alert?.rings);
  $('chosen').textContent = !alert ? 'No alert covers this home, so it should not be paid. Run it and see.'
    : pays(alert) ? `${town ? `This home in ${town}` : 'This home'} is under “${alert.event}”, ${alert.severity === 4 ? 'an extreme' : 'a severe'} alert ${signedBy(alert)}, in force until ${new Date(alert.expires * 1000).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })}.`
      : `This home is under “${alert.event}”, but that alert is milder than the chest’s rule. Run it and see.`;
  $('run').disabled = false;
  $('run').className = 'main';
  $('find').className = '';
  $('find').textContent = 'Find another';
}

let shown = [];
$('find').onclick = () => {
  // A known town first, so the home is on land. Each town once before any repeats.
  const under = TOWNS.filter((t) => { const a = covering(t.place)[0]; return a && pays(a) && readable(a) && !inside(FAR, a.rings); });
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
  const any = alerts.filter((a) => inForce(a) && pays(a) && !inside(FAR, a.rings));
  const good = any.some(readable) ? any.filter(readable) : any;
  for (let tries = 0; tries < 400 && good.length; tries++) {
    const a = good[Math.floor(Math.random() * good.length)];
    const ring = a.rings[Math.floor(Math.random() * a.rings.length)];
    const range = (i) => { const l = ring.map((p) => p[i]); const lo = Math.min(...l); return lo + Math.random() * (Math.max(...l) - lo); };
    const p = [range(0), range(1)];
    if (inside(p, [ring]) && pays(covering(p)[0])) { choose(p, true); return; }
  }
  $('chosen').textContent = 'No severe alert is in force on Stellar right now. You can bring one in yourself further down this page.';
};

const STEPS = { accounts: 'Make test accounts', open: 'Open a chest that nobody can change', home: 'Enrol the home', donate: 'Donate 100 XLM', pay: 'Show the contract the official alert' };
const ICON = {
  waiting: '<circle cx="9" cy="9" r="7"/>', doing: '<path d="M9 2a7 7 0 1 1-7 7"/>', done: '<path d="m3 9.5 4 4 8-9"/>', refused: '<path d="m4 4 10 10M14 4 4 14"/>', failed: '<path d="M9 3v8M9 14.5v.5"/>',
};
function tell(step, state, text, hash) {
  const li = $(`step-${step}`);
  li.dataset.state = state;
  li.querySelector('svg').innerHTML = ICON[state];
  const small = li.querySelector('small');
  small.replaceChildren();
  if (typeof text === 'number') text = `Refused, because ${CHEST_ERRORS[text] ?? ALERT_ERRORS[text]}.`;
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
    const li = make('li', { id: `step-${id}`, innerHTML: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg>' }, make('div', {}, make('b', { textContent: name }), make('small')));
    li.dataset.state = 'waiting';
    li.querySelector('svg').innerHTML = ICON.waiting;
    return li;
  }));
  // With no alert over the home, show the contract one from elsewhere and let it refuse.
  const alert = home.alert ?? alerts.find((a) => inForce(a) && pays(a) && !inside(FAR, a.rings));
  session = await run(deployment, alert, home.place, tell);
  busy = false;
  if (session?.paid) map?.paid('+10 XLM');
  $('after').hidden = false;
  for (const li of document.querySelectorAll('.tries li')) {
    const needsAlert = !li.querySelector('#take');
    li.hidden = !session || (needsAlert && !session.alert) || (li.querySelector('[data-try="again"]') && !session.paid);
  }
  if (session?.alert) $('line').value = session.alert.event;
  tick();
};

function say(out, kind, text, hash) {
  out.dataset.kind = kind;
  out.replaceChildren(text, ...(hash ? [' ', proof(hash)] : []));
}
async function attempt(button, out, action) {
  if (button.ariaBusy === 'true') return;
  button.ariaBusy = 'true';
  say(out, '', 'Asking the contract');
  try { await action(); } catch (e) { say(out, 'refused', `This did not reach the contract: ${e.message.slice(0, 120)}`); }
  button.ariaBusy = 'false';
}
const verdict = (out, code, reasons) => (code ? say(out, 'refused', `Refused, because ${reasons[code] ?? `of rule ${code}`}.`) : say(out, 'done', 'Accepted: nothing was changed, so it is still the genuine alert.'));

document.querySelector('.tries').addEventListener('click', (e) => {
  const button = e.target.closest('[data-try]');
  if (!button) return;
  const out = button.parentElement.querySelector('output');
  attempt(button, out, async () => {
    if (button.dataset.try === 'again') verdict(out, await payAgain(session), CHEST_ERRORS);
    if (button.dataset.try === 'outside') verdict(out, await payOutside(session), CHEST_ERRORS);
    if (button.dataset.try !== 'take') return;
    if (Date.now() / 1000 < session.closes + 6) {
      const code = await takeEarly(session);
      if (code) { verdict(out, code, CHEST_ERRORS); return; }
    }
    const { value, hash } = await takeLate(session);
    session.taken = true;
    say(out, 'done', `${Number(value) / 1e7} XLM went back to the donor.`, hash);
  });
});
$('forge').onsubmit = (e) => {
  e.preventDefault();
  const out = e.target.parentElement.querySelector('output');
  attempt(e.submitter ?? e.target.querySelector('button'), out, async () => verdict(out, await forge(deployment, session.alert, $('line').value), ALERT_ERRORS));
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
  map?.clear();
  $('after').hidden = true;
  $('steps').hidden = true;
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
const swatch = (severity) => { const s = make('span', { className: 'severity' }, make('i', { className: ['', 'minor', 'moderate', 'severe', 'extreme'][severity] ?? '' }), SEVERITY[severity] ?? ''); return s; };
async function refresh() {
  const chests = Object.values(deployment.chests);
  const homes = new Map(chests.flatMap((c) => c.homes.map((h) => [h.id, h.town])));
  const all = await events([deployment.alerts, ...chests.map((c) => c.id)], deployment.startLedger);
  const recorded = all.filter((e) => e.name === 'recorded' && e.data.severity > 0);
  const unique = [...new Map(recorded.map((e) => [`${hex(e.topics[0])}.${e.data.info}`, { id: hex(e.topics[0]), info: e.data.info, hash: e.hash, at: e.at }])).values()];
  alerts = await readAlerts(deployment.alerts, unique);
  const live = alerts.filter(inForce);
  map?.show(live);
  const byId = new Map(alerts.map((a) => [a.id, a]));
  const paid = all.filter((e) => e.name === 'paid').reverse();

  $('count').textContent = live.length ? `${live.length} alerts in force now` : 'No alert in force right now';
  $('n-alerts').textContent = unique.length;
  $('n-gone').textContent = alerts.filter((a) => a.replaced).length;
  $('n-paid').textContent = paid.length;
  $('n-word').textContent = paid.length === 1 ? 'payment' : 'payments';
  $('paid').replaceChildren(...(paid.length ? paid.slice(0, 8).map((p) => row(homes.get(hex(p.topics[0])) ?? 'A home', named(byId.get(hex(p.topics[1]))?.event ?? 'Expired alert'), `${Number(p.data.amount) / 1e7} XLM, ${ago(p.at)}`, proof(p.hash)))
    : [make('tr', {}, make('td', { colSpan: 4, textContent: 'No enrolled home has been under a severe alert since enrolment.' }))]));
  $('latest').replaceChildren(...(alerts.length ? [...alerts].sort((a, b) => b.at - a.at).slice(0, 8).map((a) => row(named(a.event), swatch(a.severity), ago(a.at), proof(a.hash)))
    : [make('tr', {}, make('td', { colSpan: 4, textContent: 'No alert in the last seven days. Submit one below.' }))]));
  $('find').disabled = false;
}

$('carry').onclick = async () => {
  const [button, out] = [$('carry'), $('carried')];
  if (button.ariaBusy === 'true') return;
  button.ariaBusy = 'true';
  try {
    say(out, '', 'Looking for an alert in force at the publishers');
    const known = new Set(alerts.map((a) => a.id));
    const found = (await Promise.all(feeds.world.map(async (feed) => {
      try {
        const urls = links(await (await fetch(feed)).text()).slice(0, 4);
        return (await Promise.all(urls.map(async (url) => {
          try {
            const alert = read(Buffer.from(await (await fetch(url)).arrayBuffer()), issuers);
            const block = blocks(alert)[0];
            return alert.status === 'Actual' && alert.scope === 'Public' && alert.kind !== 'Cancel' && block ? { alert, block } : null;
          } catch { return null; }
        }))).filter(Boolean);
      } catch { return []; }
    }))).flat().sort((a, b) => known.has(a.alert.id) - known.has(b.alert.id) || b.alert.sent - a.alert.sent);
    if (!found.length) { say(out, 'refused', 'No publisher that a browser may read has an alert in force right now.'); return; }
    const { alert, block } = found[0];
    say(out, '', `Submitting “${block.event}”`);
    const r = await record(await account(), deployment.alerts, alert.document, alert.signatures, block.n);
    say(out, 'done', `The contract accepted “${block.event}”, sent ${ago(alert.sent / 1000)}.${known.has(alert.id) ? ' It was already known, so the record was renewed.' : ''}`, r.hash);
    await refresh();
  } catch (e) {
    say(out, 'refused', e.code ? `The contract refused it, because ${ALERT_ERRORS[e.code]}.` : 'The network did not answer. Please try again.');
  } finally { button.ariaBusy = 'false'; }
};

$('ids').append('Alerts contract: ', make('a', { href: `https://stellar.expert/explorer/testnet/contract/${deployment.alerts}`, target: '_blank', rel: 'noopener', textContent: deployment.alerts }));

story(document.querySelector('.story'));
hero(document.getElementById('hero'), document.getElementById('storm'));

async function load() {
  try { await refresh(); setTimeout(load, 60000); } catch (e) {
    console.error(e);
    $('count').textContent = 'Stellar did not answer. Trying again';
    setTimeout(load, 8000);
  }
}
load();
