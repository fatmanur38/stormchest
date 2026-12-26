import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';
import { USDC, XLM, account, balance, buyUsdc, trustUsdc } from '../../lib/chain.js';
import { explain } from '../../lib/explain.js';
import { FOR_FISHERS, FOR_HOMES, HAZARDS, names } from '../../lib/hazards.js';
import { ONE, reachOf, units } from '../../lib/money.js';
import { CERTAINTY, REASONS, SEVERITY, URGENCY, books, donate, donation, enrol, inside, openChest, pay, readHomes, rules, takeBack } from '../../lib/stormchest.js';
import { deployment, inForce, readChain, standing } from './chain-data.js';
import { drafts, findTown, keepPage } from './drafts.js';
import { arrivals } from './motion.js';
import { stage } from './stage.js';
import { $, ago, attempt, capital, contractLink, hex, icon, make, named, noAnswer, proof, say, when } from './ui.js';

let table;
const short = (a) => `${a.slice(0, 5)}…${a.slice(-4)}`;
const tokenName = (t) => (t === XLM ? 'XLM' : t === USDC ? 'USDC' : 'tokens');
const failure = (text) => Object.assign(new Error(text), { plain: true });

// Test keys made on this page, kept for this tab only, so that a reload does not lose the chest.
const store = `stormchest.${deployment.network}`;
const kept = () => { try { return JSON.parse(sessionStorage.getItem(store)) ?? {}; } catch { return {}; } };
const keep = (id, secret) => { try { sessionStorage.setItem(store, JSON.stringify({ ...kept(), [id]: secret })); } catch { /* private mode: the chest works until the tab reloads */ } };

const days = (s) => (s < 3600 ? `${Math.round(s / 60)} minutes` : s < 172800 ? `${Math.round(s / 3600)} hours` : `${Math.round(s / 86400)} days`);
const sentence = (r) => `Pays ${units(r.amount)} ${tokenName(r.token)} to each enrolled home for ${names(r.hazards).join(', ').toLowerCase()}, when an alert is at least ${SEVERITY[r.min_severity].toLowerCase()}, “${URGENCY[r.min_urgency].toLowerCase()}” and “${CERTAINTY[r.min_certainty].toLowerCase()}”. One payment per disaster, at most ${r.payments_per_home} per home${Number(r.cooldown) ? ` and ${days(Number(r.cooldown))} apart` : ''}, and no more than ${units(r.daily_limit)} ${tokenName(r.token)} a day.`;

const KEYS = [[1, 'the key of alert-hub.org, which signs for 27 countries'], [2, 'the signature of the Government of Canada'], [4, 'the signature of Pelmorex, Canada’s distributor']];
const signature = (mask) => KEYS.filter(([bit]) => mask & bit).map(([, name]) => name).join(' and ');
/** How far the money goes. A chest pays in the order it is asked, so a short one leaves homes without. */
function reach(r, holds, homes, open) {
  const { now, day, without, missing } = reachOf(r, holds, homes);
  if (!open) return 'It is closed, so it pays no more homes.';
  if (!homes) return `The money is enough for ${now} payments, at most ${day} a day.`;
  return without ? `The money is enough for ${now} of the ${homes} homes. If one disaster covered them all, ${without} would get nothing. It takes ${units(missing)} ${tokenName(r.token)} more to pay every home once. Homes are paid in the order they are asked for.`
    : `The money is enough for every home${day < BigInt(homes) ? `, but only ${day} a day. The others can be paid on the next day, while the alert is in force` : ''}.`;
}

function listPage() {
  $('standing').append(...standing.map((c) => make('li', {}, make('a', { href: `?id=${c.id}` }, make('b', { textContent: c.name }), make('span', { textContent: `${c.homes.length} homes. ${names(c.hazards).join(', ')}.` })))));
  $('look').onsubmit = (e) => {
    e.preventDefault();
    const id = $('which').value.trim();
    if (S.StrKey.isValidContract(id)) location.search = `?id=${id}`;
    else say(e.target.querySelector('output'), 'refused', 'That is not a contract address. It starts with C and has 56 characters.');
  };

  const form = $('open');
  $('hazards').append(...HAZARDS.map((h) => make('label', {}, make('input', { type: 'checkbox', name: 'hazard', value: h.bit }), ` ${h.label}`)));
  const preset = (bits) => form.querySelectorAll('[name=hazard]').forEach((b) => { b.checked = (bits & b.value) !== 0; });
  preset(FOR_HOMES);
  form.querySelector('.presets').onclick = (e) => { const p = e.target.dataset.preset; if (p) { preset(p === 'homes' ? FOR_HOMES : FOR_FISHERS); show(); } };
  const read = () => {
    const f = new FormData(form);
    const n = (k) => Number(f.get(k));
    // The form asks for whole tokens. Anything else counts as nothing and is stopped below.
    const whole = (k) => (/^\d{1,9}$/.test(f.get(k)) ? BigInt(f.get(k)) * ONE : 0n);
    return {
      name: f.get('name').trim(), signers: n('signers'), hazards: f.getAll('hazard').reduce((m, b) => m | b, 0), token: f.get('token') === 'USDC' ? USDC : XLM, alerts: deployment.alerts,
      severity: n('severity'), urgency: n('urgency'), certainty: n('certainty'), amount: whole('amount'), dailyLimit: whole('daily'), payments: n('payments'), cooldown: n('cooldown') * 86400,
      opens: n('closes'), practice: f.get('practice') === '1', senders: f.get('sender').trim() ? [f.get('sender').trim()] : [],
    };
  };
  const wrong = (r) => (!r.name ? 'Give the chest a name.' : new TextEncoder().encode(r.name).length > 64 ? 'The name is too long for the contract.' : !r.hazards ? 'Tick at least one danger.' : !r.amount ? 'The payment must be a whole number above zero.' : r.dailyLimit < r.amount ? 'The daily limit must allow at least one payment.' : '');
  function show() {
    const r = read();
    const homes = Math.max(1, Math.floor(Number(form.elements.expect.value)) || 1);
    // The chest fills with what it may pay in a day; a chest with impossible rules stays shut.
    table.show('open', wrong(r) ? { fill: 0.4 } : { fill: Math.min(1, 0.25 + Math.log10(Number(r.dailyLimit / ONE)) / 3), lid: 1 });
    $('wrong').textContent = wrong(r);
    $('create').disabled = !!wrong(r);
    $('summary').textContent = wrong(r) ? '' : `${sentence({ ...r, min_severity: r.severity, min_urgency: r.urgency, min_certainty: r.certainty, payments_per_home: r.payments, daily_limit: r.dailyLimit })} Homes ${r.practice ? 'may join late, because this is a practice chest' : 'must be enrolled before a disaster begins'}, and are stored to the nearest kilometre. To pay ${homes} homes once it needs at least ${units(r.amount * BigInt(homes))} ${tokenName(r.token)}, and it can pay ${r.dailyLimit / r.amount} of them a day. It closes in ${days(r.opens)}, and then donors take back the rest.`;
  }
  form.oninput = show;
  show();
  form.onsubmit = (e) => {
    e.preventDefault();
    const r = read();
    if (wrong(r)) return;
    attempt($('create'), $('created'), 'Making a test organiser and opening the chest, about 15 seconds', async () => {
      const organiser = await account();
      const { value, hash } = await openChest(organiser, deployment.code.chest.sha256, { ...r, closes: Math.floor(Date.now() / 1000) + r.opens });
      keep(value, organiser.secret());
      table.show('open', { fill: 0 });
      say($('created'), 'done', 'Open. Taking you to its books.', hash);
      location.href = `?id=${value}`;
    });
  };
}

async function chestPage(id) {
  if (!S.StrKey.isValidContract(id)) { $('name').textContent = 'That is not a chest.'; $('sentence').textContent = 'The address in the link is not a contract address.'; return; }
  const known = standing.find((c) => c.id === id);
  const key = kept()[id] && S.Keypair.fromSecret(kept()[id]);
  const label = new Map(known?.homes.map((h) => [h.id, h.town]));
  $('address').append('Contract ', contractLink(id));
  keepPage();
  let r;
  let read;
  // The notes do not wait for Stellar, because they are for places without a connection.
  await drafts(id, key, () => read?.());
  try { r = await rules(id); } catch (e) {
    console.error(e);
    $('name').textContent = 'The chest did not answer.';
    // Nothing was read, so nothing is said about money, homes or alerts.
    for (const e of document.querySelectorAll('[data-scene="figures"], [data-scene="home"], [data-scene="donor"]')) e.hidden = true;
    $('sentence').replaceChildren(navigator.onLine ? 'Either Stellar testnet is busy or this address is not a chest. ' : 'This device is offline, so its money, homes and alerts are not known right now. ', make('a', { href: location.href, textContent: 'Try again' }));
    return;
  }
  const unit = tokenName(r.token);
  const closes = Number(r.closes);
  const closed = () => Date.now() / 1000 >= closes + 6;
  document.title = `${r.name}: Stormchest`;
  $('name').textContent = r.name;
  $('sentence').textContent = sentence(r);
  // Read from the chest itself, never from our own list of chests.
  $('trust').textContent = `${r.practice ? 'Practice chest: it also pays homes enrolled after the disaster began.' : 'Standard chest: a home must be enrolled before the disaster began.'} It needs ${signature(Number(r.signers))}${r.senders.length ? `, and only listens to ${r.senders.map((s) => new TextDecoder().decode(s)).join(', ')}` : ''}.${r.alerts === deployment.alerts ? '' : ' Careful: this chest asks another alerts contract than this page does, so the answers below may not be its answers.'}`;
  let homes = [];
  let alerts = [];
  let moves = [];

  function card() {
    const h = homes.find((x) => x.id === $('home').value);
    if (!h) { $('card').replaceChildren(make('p', { textContent: 'No home is enrolled yet.' })); return; }
    const over = alerts.filter((a) => inForce(a) && inside(h.place, a.rings)).map((a) => ({ a, why: explain(r, h, a) })).sort((x, y) => (x.why.code > 0) - (y.why.code > 0));
    const got = moves.filter((e) => e.name === 'paid' && hex(e.topics[0]) === h.id);
    table.show('home', { fill: 1, pins: 1, ...(over.length && { dark: 1, rain: 1 }), ...(got.length && { lid: 1, pay: 1, lit: 1 }) });
    $('card').replaceChildren(
      make('h3', { textContent: label.get(h.id) ?? `Home ${h.id.slice(0, 8)}` }),
      make('dl', { className: 'facts' }, ...[['Received', `${units(BigInt(h.paid) * r.amount)} ${unit} in ${h.paid} ${h.paid === 1 ? 'payment' : 'payments'}`], ['Paid to', short(h.payee)], ['Enrolled', when(h.since)], ['Stored position', `${h.place.join(', ')}, to the nearest kilometre`]].flatMap(([k, t]) => [make('dt', { textContent: k }), make('dd', { textContent: t })])),
      ...got.map((e) => make('p', {}, `Paid ${units(e.data.amount)} ${unit} ${ago(e.at)}. `, proof(e.hash))),
      ...(over.length ? over.map(({ a, why }) => {
        const done = got.some((e) => a.incidents.length && hex(e.topics[1]) === a.id);
        const says = done ? 'Already paid for this disaster' : why.code ? `Refused, because ${why.reason}` : 'The rules allow a payment. Anyone may ask for it';
        return make('details', { className: 'alert' }, make('summary', {}, make('b', {}, named(a.event)), make('small', { textContent: `${says}.` })), make('ul', { className: 'checks' }, ...why.checks.map((c) => make('li', { className: c.ok ? 'yes' : 'no' }, icon(c.ok ? 'done' : 'refused'), make('div', {}, make('b', { textContent: c.name }), make('small', { textContent: capital(c.text) }))))));
      }) : [make('p', { textContent: 'No alert in force covers this home right now, so there is nothing to pay for.' })]),
    );
  }
  $('home').onchange = card;

  async function refresh() {
    const [b, holds, chain] = await Promise.all([books(id), balance(id, r.token), readChain([id])]);
    alerts = chain.alerts;
    moves = chain.moves;
    const ids = [...new Set([...(known?.homes.map((h) => h.id) ?? []), ...moves.filter((e) => e.name === 'enrolled').map((e) => hex(e.topics[0]))])];
    homes = await readHomes(id, ids);
    $('figures').replaceChildren(...[[units(b.donated), 'donated'], [units(b.paid), `paid in ${b.payments} ${b.payments === 1 ? 'payment' : 'payments'}`], [units(b.returned), 'returned to donors'], [units(holds), 'in the chest now'], [b.homes, 'homes enrolled'], [closed() ? 'Closed' : closes - Date.now() / 1000 < 172800 ? new Date(closes * 1000).toLocaleTimeString('en', { timeStyle: 'short' }) : new Date(closes * 1000).toLocaleDateString('en', { dateStyle: 'medium' }), closed() ? 'donors can take back the rest' : 'is when it closes']]
      .map(([n, text]) => make('div', {}, make('dt', { textContent: `${text}` }), make('dd', { textContent: String(n) }, ...(['donated', 'returned to donors', 'in the chest now'].includes(text) || String(text).startsWith('paid in') ? [make('small', { textContent: ` ${unit}` })] : [])))));
    $('reach').textContent = reach(r, holds, Number(b.homes), !closed());
    // The model shows this chest: how full it is, whether it has paid, whether donors may empty it.
    const given = Number(b.donated);
    const state = { fill: given ? Math.max(0.15, Number(holds) / given) : 0, ...(b.payments && { lid: 1, pay: 1, lit: 1 }), ...(closed() && { lid: 1, take: 1, back: 1 }) };
    table.show('books', state);
    table.show('figures', { ...state, lid: 1 });
    const was = $('home').value;
    $('home').replaceChildren(...homes.map((h) => make('option', { value: h.id, textContent: `${label.get(h.id) ?? `Home ${h.id.slice(0, 8)}`}${h.paid ? ', paid' : ''}` })));
    if (was) $('home').value = was;
    else { const under = homes.find((h) => alerts.some((a) => inForce(a) && inside(h.place, a.rings))); if (under) $('home').value = under.id; }
    card();
    const WHAT = { donated: 'Donation', paid: 'Payment to a home', returned: 'Returned to a donor' };
    const money = moves.filter((e) => WHAT[e.name]).reverse();
    $('moves').replaceChildren(...(money.length ? money.slice(0, 50).map((e) => make('tr', {}, ...[WHAT[e.name], e.name === 'paid' ? label.get(hex(e.topics[0])) ?? `Home ${hex(e.topics[0]).slice(0, 8)}` : short(e.topics[0]), `${units(e.data.amount)} ${unit}`, ago(e.at), proof(e.hash)].map((c) => make('td', {}, c)))) : [make('tr', {}, make('td', { colSpan: 5, textContent: 'No money has moved in the last week.' }))]));
    act();
  }

  read = refresh;
  const after = async (text, hash) => { say($('said'), 'done', text, hash); table.say('done', text); await refresh(); };
  const button = (text, waiting, action, main) => { const b = make('button', { textContent: text, className: main ? 'main' : '' }); b.onclick = () => attempt(b, $('said'), waiting, () => action().catch((e) => { if (e.code) throw failure(`Refused, because ${REASONS[e.code]}.`); throw e; })); return b; };
  function act() {
    if (document.querySelector('#acts [aria-busy="true"]')) return;
    const open = !closed();
    const mine = key && r.organiser === key.publicKey();
    const list = [];
    if (open && (mine || r.token === XLM)) list.push(button(mine ? `Donate 100 ${unit}` : `Donate 10 test ${unit}`, unit === 'USDC' ? 'Buying test USDC on Stellar’s exchange, then donating' : 'Making the donation', async () => {
      const donor = key ?? await account();
      if (unit === 'USDC') await buyUsdc(donor, 100);
      const { hash } = await donate(donor, id, (mine ? 100n : 10n) * ONE);
      if (!key) keep(`${id}.donor`, donor.secret());
      await after(`Donated. The chest can only pay enrolled homes or give it back to ${short(donor.publicKey())}.`, hash);
    }, open && !homes.length));
    if (open && mine) {
      const town = make('input', { id: 'town', autocomplete: 'off', placeholder: 'Tripoli' });
      const add = button('Enrol a home there', 'Making a test account for the home and enrolling it', async () => {
        const t = findTown(town.value);
        if (!t) throw failure('Type a town this page knows, for example Tripoli.');
        const payee = await account();
        if (unit === 'USDC') await trustUsdc(payee);
        const { hash } = await enrol(key, id, Buffer.from(S.Keypair.random().rawPublicKey()), [t[2], t[3]], payee.publicKey());
        await after(`A home in ${t[0]} is enrolled, to the nearest kilometre.`, hash);
      });
      list.push(make('div', { className: 'inline' }, make('label', { htmlFor: 'town', textContent: 'Town' }), make('div', {}, town, add)));
    }
    if (open) list.push(button('Pay every home the rules allow', 'Asking the contract', async () => {
      const due = alerts.filter(inForce).map((a) => ({ a, to: homes.filter((h) => !explain(r, h, a).code) })).filter((x) => x.to.length);
      if (!due.length) throw failure('Nothing to pay: no alert in force passes this chest’s rules over one of its homes.');
      const asker = await account();
      let why;
      for (const { a, to } of due) {
        for (const h of to) {
          try { const { hash } = await pay(asker, id, Buffer.from(a.id, 'hex'), a.info, [Buffer.from(h.id, 'hex')], { alerts: r.alerts }); await after('Paid. A new account asked for it, because anyone may.', hash); return; } catch (e) { if (!e.code) throw e; why = e; }
        }
      }
      throw why;
    }));
    const donor = key ?? (kept()[`${id}.donor`] && S.Keypair.fromSecret(kept()[`${id}.donor`]));
    if (donor) list.push(button('Take my donation back', 'Asking the contract', async () => { const { value, hash } = await takeBack(donor, id); await after(`${units(value)} ${unit} went back to the donor.`, hash); }));
    $('acts').replaceChildren(...list);
  }

  $('donor').onsubmit = (e) => {
    e.preventDefault();
    const [who, out] = [$('who').value.trim(), e.target.querySelector('output')];
    if (!S.StrKey.isValidEd25519PublicKey(who)) { say(out, 'refused', 'That is not a Stellar address. It starts with G and has 56 characters. Never type a secret key here.'); return; }
    attempt(e.target.querySelector('button'), out, 'Asking the contract', async () => {
      const [given, b, holds] = await Promise.all([donation(id, who), books(id), balance(id, r.token)]);
      const share = b.waiting ? (given * holds) / b.waiting : 0n;
      say(out, 'done', given ? `You gave ${units(given)} ${unit}. Your share of what is left is ${units(share)} ${unit}. You can take it back ${closed() ? 'now' : `after ${when(closes)}`}.` : 'This address has nothing waiting in the chest.');
    });
  };
  const donorKey = key ?? (kept()[`${id}.donor`] && S.Keypair.fromSecret(kept()[`${id}.donor`]));
  if (donorKey) $('who').value = donorKey.publicKey();

  const load = async () => {
    try { await refresh(); if ($('said').dataset.kind === 'wait') $('said').replaceChildren(); setTimeout(load, 60000); } catch (e) {
      console.error(e);
      say($('said'), 'wait', `${noAnswer().replace(/ Please.*/, '')} Trying again.`);
      setTimeout(load, 8000);
    }
  };
  load();
}

const id = new URLSearchParams(location.search).get('id');
if (id) { $('list').hidden = true; $('one').hidden = false; } else $('one').hidden = true;
table = stage($('top'));
if (id) chestPage(id.trim()); else listPage();
arrivals();
