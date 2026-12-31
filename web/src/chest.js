import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';
import { USDC, XLM, account, balance, buyUsdc, server, trustUsdc } from '../../lib/chain.js';
import { COUNTRIES, countryName } from '../../lib/countries.js';
import { explain } from '../../lib/explain.js';
import { enrolledBy, payAll } from '../../lib/homes.js';
import { FOR_FISHERS, FOR_HOMES, HAZARDS, names } from '../../lib/hazards.js';
import { ONE, reachOf, units } from '../../lib/money.js';
import { CERTAINTY, REASONS, SEVERITY, URGENCY, books, confirm, donate, donation, enrol, inside, openChest, pay, precision, readHomes, rules, takeBack } from '../../lib/stormchest.js';
import { deployment, inForce, readChain, standing } from './chain-data.js';
import { drafts, findTown, keepPage, nearTown, offerTowns, unknownTown } from './drafts.js';
import { claim } from '../../lib/plain.js';
import { isOurs } from '../../lib/proof.js';
import { arrivals } from './motion.js';
import { stage } from './stage.js';
import { connect, warm } from './wallet.js';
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
const sentence = (r) => `Pays ${units(r.amount)} ${tokenName(r.token)} to each enrolled home for ${names(r.hazards).join(', ').toLowerCase()}, when an alert is at least ${SEVERITY[r.min_severity].toLowerCase()}, “${URGENCY[r.min_urgency].toLowerCase()}” and “${CERTAINTY[r.min_certainty].toLowerCase()}”. ${Number(r.payments_per_home) === 1 ? 'One payment per home for the entire season, even if another warning arrives.' : `One payment per linked alert chain, and none for the same danger while a paid warning still runs. At most ${r.payments_per_home} payments per home${Number(r.cooldown) ? `, at least ${days(Number(r.cooldown))} apart` : ''}.`} Daily limit: ${units(r.daily_limit)} ${tokenName(r.token)}.`;

const KEYS = [[1, 'the key of alert-hub.org, which signs for 28 countries'], [2, 'the signature of the Government of Canada'], [4, 'the signature of Pelmorex, Canada’s distributor']];
/** An amount someone typed, in units of the token, or 0n when it is not one. */
const typed = (text) => { const m = /^(\d{1,9})(?:\.(\d{1,7}))?$/.exec(text.trim()); return m ? BigInt(m[1]) * ONE + BigInt((m[2] ?? '').padEnd(7, '0')) : 0n; };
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
      opens: n('closes'), second: f.get('witness'), witness: f.get('witness') === 'address' ? f.get('witnessed').trim() : undefined, practice: f.get('practice') === '1', grid: n('grid'), senders: f.get('sender').trim() ? [f.get('sender').trim()] : [],
    };
  };
  const wrong = (r) => (!r.name ? 'Give the chest a name.' : new TextEncoder().encode(r.name).length > 64 ? 'The name is too long for the contract.' : !r.hazards ? 'Tick at least one danger.' : !r.amount ? 'The payment must be a whole number above zero.' : r.dailyLimit < r.amount ? 'The daily limit must allow at least one payment.' : r.second === 'address' && !S.StrKey.isValidEd25519PublicKey(r.witness) ? 'The second person’s address starts with G and has 56 characters.' : '');
  function show() {
    const r = read();
    const homes = Math.max(1, Math.floor(Number(form.elements.expect.value)) || 1);
    // The chest fills with what it may pay in a day; a chest with impossible rules stays shut.
    table.show('open', wrong(r) ? { fill: 0.4 } : { fill: Math.min(1, 0.25 + Math.log10(Number(r.dailyLimit / ONE)) / 3), lid: 1 });
    $('wrong').textContent = wrong(r);
    $('witness-line').hidden = r.second !== 'address';
    $('two').textContent = r.second ? 'A second person must confirm each home before it counts.' : 'Nobody checks the organiser, who could enrol homes that do not exist and collect.';
    $('create').disabled = !!wrong(r);
    $('summary').textContent = wrong(r) ? '' : `${sentence({ ...r, min_severity: r.severity, min_urgency: r.urgency, min_certainty: r.certainty, payments_per_home: r.payments, daily_limit: r.dailyLimit })} Homes ${r.practice ? 'may join late, because this is a practice chest' : 'must be enrolled before a disaster begins'}, and are stored ${precision(r.grid)}. To pay ${homes} homes once it needs at least ${units(r.amount * BigInt(homes))} ${tokenName(r.token)}, and it can pay ${r.dailyLimit / r.amount} of them a day. It closes in ${days(r.opens)}, and then donors take back the rest.`;
  }
  form.oninput = show;
  show();
  form.onsubmit = (e) => {
    e.preventDefault();
    const r = read();
    if (wrong(r)) return;
    attempt($('create'), $('created'), 'Making a test organiser and opening the chest, about 15 seconds', async () => {
      const [organiser, second] = await Promise.all([account(), r.second === 'test' ? account() : undefined]);
      const { value, hash } = await openChest(organiser, deployment.code.chest.sha256, { ...r, witness: second?.publicKey() ?? r.witness, closes: Math.floor(Date.now() / 1000) + r.opens });
      keep(value, organiser.secret());
      if (second) keep(`${value}.witness`, second.secret());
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
  const second = kept()[`${id}.witness`] && S.Keypair.fromSecret(kept()[`${id}.witness`]);
  let wallet;
  const label = new Map(known?.homes.map((h) => [h.id, h.town]));
  $('address').append('Contract ', contractLink(id));
  keepPage();
  let r;
  let read;
  // The notes do not wait for Stellar, because they are for places without a connection.
  await drafts(id, key, () => read?.());
  // Without an answer, or with the answer of a stranger, nothing is said about money, homes or alerts, and no button is offered.
  const bare = (title) => { $('name').textContent = title; for (const e of document.querySelectorAll('[data-scene="figures"], [data-scene="home"], [data-scene="donor"]')) e.hidden = true; };
  let ours;
  try { ours = await isOurs(server, id, deployment.code.chest.sha256); if (ours) r = await rules(id); } catch (e) {
    console.error(e);
    bare('The chest did not answer.');
    $('sentence').replaceChildren(navigator.onLine ? 'Either Stellar testnet is busy or this address is not a chest. ' : 'This device is offline, so its money, homes and alerts are not known right now. ', make('a', { href: location.href, textContent: 'Try again' }));
    return;
  }
  if (!ours) {
    bare('This is not our code.');
    $('sentence').textContent = 'The contract at this address is not a Stormchest chest. It may look like one and still take all the money of a wallet. Do not send it anything.';
    return;
  }
  const unit = tokenName(r.token);
  const closes = Number(r.closes);
  const closed = () => Date.now() / 1000 >= closes + 6;
  document.title = `${r.name}: Stormchest`;
  $('name').textContent = r.name;
  $('sentence').textContent = sentence(r);
  $('flyer').href = `../give/?id=${id}`;
  $('flyer').hidden = false;
  // Read from the chest itself, never from our own list of chests.
  $('trust').textContent = `${r.practice ? 'Practice chest: it also pays homes enrolled after the disaster began.' : 'Standard chest: a home must be enrolled before the disaster began.'} ${r.witness ? `A second person, ${short(r.witness)}, must confirm each home.` : 'Nobody but the organiser vouches for its homes.'} It needs ${signature(Number(r.signers))}${r.senders.length ? `, and only listens to ${r.senders.map((s) => new TextDecoder().decode(s)).join(', ')}` : ''}.${r.alerts === deployment.alerts ? '' : ' Careful: this chest asks another alerts contract than this page does, so the answers below may not be its answers.'}${unit === 'tokens' ? ' Careful: it holds a token this page does not know, so you cannot give to it here.' : ''}`;
  let homes = [];
  let alerts = [];
  let moves = [];
  let older;

  function card() {
    const h = homes.find((x) => x.id === $('home').value);
    if (!h) { $('card').replaceChildren(make('p', { textContent: 'No home is enrolled yet.' })); return; }
    const over = alerts.filter((a) => inForce(a) && inside(h.place, a.rings)).map((a) => ({ a, why: explain(r, h, a) })).sort((x, y) => (x.why.code > 0) - (y.why.code > 0));
    const got = moves.filter((e) => e.name === 'paid' && hex(e.topics[0]) === h.id);
    table.show('home', { fill: 1, pins: 1, ...(over.length && { dark: 1, rain: 1 }), ...(got.length && { lid: 1, pay: 1, lit: 1 }) });
    $('card').replaceChildren(
      make('h3', { textContent: label.get(h.id) ?? `Home ${h.id.slice(0, 8)}` }),
      make('dl', { className: 'facts' }, ...[['Received', `${units(BigInt(h.paid) * r.amount)} ${unit} in ${h.paid} ${h.paid === 1 ? 'payment' : 'payments'}`], ['Paid to', short(h.payee)], [h.confirmed ? 'Counts from' : 'Written down', h.confirmed ? when(h.since) : `${when(h.since)}, not confirmed by the second person yet`], ['Stored position', `${h.place.slice(0, 2).join(', ')}, ${precision(r.grid)}, ${countryName(h.place[2])}`]].flatMap(([k, t]) => [make('dt', { textContent: k }), make('dd', { textContent: t })])),
      ...got.map((e) => make('p', {}, `Paid ${units(e.data.amount)} ${unit} ${ago(e.at)}. `, proof(e.hash))),
      ...(over.length ? over.map(({ a, why }) => {
        const done = got.some((e) => a.incidents.length && hex(e.topics[1]) === a.id);
        const says = done ? 'Already paid for this alert chain' : why.code ? `Refused, because ${why.reason}` : 'The rules allow a payment. Anyone may ask for it';
        return make('details', { className: 'alert' }, make('summary', {}, make('b', {}, named(a.event)), make('small', { textContent: `${says}.` })), make('ul', { className: 'checks' }, ...why.checks.map((c) => make('li', { className: c.ok ? 'yes' : 'no' }, icon(c.ok ? 'done' : 'refused'), make('div', {}, make('b', { textContent: c.name }), make('small', { textContent: capital(c.text) }))))));
      }) : [make('p', { textContent: 'No alert in force covers this home right now, so there is nothing to pay for.' })]),
    );
  }
  $('home').onchange = card;

  async function refresh() {
    const [b, holds, chain] = await Promise.all([books(id), balance(id, r.token), readChain([id])]);
    alerts = chain.alerts;
    moves = chain.moves;
    // Our own chests come with a list. Any other is asked for once, because the events reach back only a week.
    if (!known) older ??= await enrolledBy(r.organiser, id).catch((e) => { console.error(e); return null; });
    const ids = [...new Set([...(older?.ids ?? []), ...(known?.homes.map((h) => h.id) ?? []), ...moves.filter((e) => e.name === 'enrolled').map((e) => hex(e.topics[0]))])];
    homes = await readHomes(id, ids);
    $('figures').replaceChildren(...[[units(b.donated), 'donated'], [units(b.paid), `paid in ${b.payments} ${b.payments === 1 ? 'payment' : 'payments'}`], [units(b.returned), 'returned to donors'], [units(holds), 'in the chest now'], [b.homes, 'homes enrolled'], [closed() ? 'Closed' : closes - Date.now() / 1000 < 172800 ? new Date(closes * 1000).toLocaleTimeString('en', { timeStyle: 'short' }) : new Date(closes * 1000).toLocaleDateString('en', { dateStyle: 'medium' }), closed() ? 'donors can take back the rest' : 'is when it closes']]
      .map(([n, text]) => make('div', {}, make('dt', { textContent: `${text}` }), make('dd', { textContent: String(n) }, ...(['donated', 'returned to donors', 'in the chest now'].includes(text) || String(text).startsWith('paid in') ? [make('small', { textContent: ` ${unit}` })] : [])))));
    const missing = Number(b.homes) - homes.filter((h) => h.confirmed).length;
    const waiting = homes.filter((h) => !h.confirmed).length;
    $('reach').textContent = `${reach(r, holds, Number(b.homes), !closed())}${missing > 0 ? ` This page could not find ${missing} of its homes, so it cannot ask for them. The chest itself knows them all.` : ''}${waiting ? ` ${waiting} enrolled ${waiting === 1 ? 'home waits' : 'homes wait'} for the second person and ${waiting === 1 ? 'does' : 'do'} not count yet.` : ''}`;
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
    $('save').hidden = !money.length;
    $('save').onclick = () => {
      // Quotes around every cell, and none that a spreadsheet would run as a formula.
      const cell = (x) => `"${String(x ?? '').replace(/"/g, '""').replace(/^[=+@-]/, "'$&")}"`;
      const rows = [...money].reverse().map((e) => [new Date(e.at * 1000).toISOString(), WHAT[e.name], e.name === 'paid' ? hex(e.topics[0]) : e.topics[0], units(e.data.amount).replaceAll(',', ''), unit, e.name === 'paid' ? hex(e.topics[1]) : '', e.hash]);
      const file = [['Time (UTC)', 'What', 'Home number or donor account', 'Amount', 'Token', 'Disaster', 'Transaction on Stellar testnet'], ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
      const a = make('a', { href: URL.createObjectURL(new Blob([`\ufeff${file}\r\n`], { type: 'text/csv' })), download: `stormchest-${id.slice(0, 6)}.csv` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    };
    act();
    purse();
  }

  read = refresh;
  const after = async (text, hash) => { say($('said'), 'done', text, hash); table.say('done', text); await refresh(); };
  const button = (text, waiting, action, main) => { const b = make('button', { textContent: text, className: main ? 'main' : '' }); b.onclick = () => attempt(b, $('said'), waiting, () => action().catch((e) => { if (e.code) throw failure(`Refused, because ${REASONS[e.code]}.`); throw e; })).then(renew); return b; };
  // The buttons are left alone while one of them works, so they are drawn again when it is done.
  const renew = () => {
    const text = $('acts').contains(document.activeElement) && document.activeElement.textContent;
    act();
    if (text) [...$('acts').querySelectorAll('button')].find((b) => b.textContent === text)?.focus();
  };
  const town = make('input', { id: 'town', autocomplete: 'off', placeholder: 'Tripoli' });
  const offered = offerTowns(town);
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
    }, !mine || homes.length > 0));
    if (open && mine) {
      const add = button('Enrol a home there', 'Making a test account for the home and enrolling it', async () => {
        const t = findTown(town.value);
        if (!t) throw failure(unknownTown(town.value));
        const payee = await account();
        if (unit === 'USDC') await trustUsdc(payee);
        const { hash } = await enrol(key, id, Buffer.from(S.Keypair.random().rawPublicKey()), [t[2], t[3], COUNTRIES[t[1]]], payee.publicKey(), undefined, Number(r.grid));
        town.value = ''; // The next town starts on an empty line.
        await after(`A home in ${t[0]} is enrolled, ${precision(r.grid)}.${r.witness ? ' It counts once the second person has confirmed it.' : ''}`, hash);
      }, !homes.length);
      // An organiser adds homes first, and collects afterwards.
      list.unshift(make('div', { className: 'inline' }, make('label', { htmlFor: 'town', textContent: 'Add a home in this town' }), make('div', {}, town, add), offered));
    }
    if (open && second) { const b = confirming(second, $('said'), after); if (b) list.push(b); }
    if (open) list.push(button('Pay every home the rules allow', 'Asking the contract', async () => {
      const now = alerts.filter(inForce);
      const due = async (a) => { homes = await readHomes(id, homes.map((h) => h.id)); return homes.filter((h) => !explain(r, h, a).code).map((h) => h.id); };
      if (!now.some((a) => homes.some((h) => !explain(r, h, a).code))) throw failure('Nothing to pay: no alert in force passes this chest’s rules over one of its homes.');
      const asker = await account();
      const { paid, hashes, refused, lost } = await payAll(now, due, (a, to) => pay(asker, id, Buffer.from(a.id, 'hex'), a.info, to.map((h) => Buffer.from(h, 'hex')), { alerts: r.alerts }), (n) => say($('said'), 'doing', `${n} paid so far. Asking for the next ones`));
      if (lost && !paid.length) throw lost;
      const why = [...new Set(refused.map((x) => REASONS[x.code]))].join('; ');
      if (!paid.length) throw failure(`Refused, because ${why}.`);
      const homesOf = (n) => `${n} ${n === 1 ? 'home' : 'homes'}`;
      await after(`Paid ${homesOf(new Set(paid).size)}${hashes.length > 1 ? ` in ${hashes.length} transactions, here is the last` : ''}. A new account asked for it, because anyone may.${refused.length ? ` ${homesOf(refused.length)} got nothing: ${why}.` : ''}${lost ? ' Then Stellar stopped answering. Press again for the others; nobody can be paid twice for this.' : ''}`, hashes.at(-1));
    }));
    const donor = key ?? (kept()[`${id}.donor`] && S.Keypair.fromSecret(kept()[`${id}.donor`]));
    if (donor) list.push(button('Take my donation back', 'Asking the contract', async () => { const { value, hash } = await takeBack(donor, id); await after(`${units(value)} ${unit} went back to the donor.`, hash); }));
    $('acts').replaceChildren(...list);
  }

  /** For whoever holds the second person's key: a test account of this tab, or a connected wallet. Nothing is ticked for them. */
  const lists = new Map();
  function confirming(who, out, done) {
    const waiting = homes.filter((h) => !h.confirmed);
    if (!waiting.length || who.publicKey() !== r.witness) return null;
    // The books are read again every minute. The same homes keep the same list, so that no tick is lost.
    const same = `${out.id} ${waiting.map((h) => h.id)}`;
    if (lists.has(same)) return lists.get(same);
    const b = make('button', { type: 'button', disabled: true });
    const ticked = () => [...box.querySelectorAll('input:checked')].map((i) => i.value);
    const count = () => {
      const n = ticked().length;
      b.disabled = !n || n > 30;
      b.textContent = !n ? 'Tick the homes you know' : n > 30 ? 'At most 30 at a time' : `Confirm the ${n === 1 ? 'home' : `${n} homes`} I ticked`;
    };
    const box = make('fieldset', { className: 'vouch', onchange: count }, make('legend', { textContent: `${waiting.length} ${waiting.length === 1 ? 'home waits' : 'homes wait'} for you, the second person` }),
      make('p', { className: 'note', textContent: 'Tick only homes you know to be real. Check the account with the family itself.' }),
      make('div', { className: 'names' }, ...waiting.map((h) => make('label', {}, make('input', { type: 'checkbox', value: h.id }), make('span', {}, `Home ${h.id.slice(0, 8)}, ${nearTown(h.place) ?? h.place.slice(0, 2).join(', ')}`, make('small', { textContent: `Paid to ${short(h.payee)}` }))))), b);
    count();
    b.onclick = () => attempt(b, out, 'Confirming on Stellar', async () => {
      const ids = ticked();
      const { hash } = await confirm(who, id, ids.map((h) => Buffer.from(h, 'hex'))).catch(refused);
      await done(`Confirmed ${ids.length === 1 ? 'one home' : `${ids.length} homes`}. ${ids.length === 1 ? 'It counts' : 'They count'} from now on, for disasters that begin later.`, hash);
    }).then(() => { renew(); return purse(); }).catch((e) => console.error(e));
    lists.clear();
    lists.set(same, box);
    return box;
  }

  const refused = (e) => { throw e.kind === 'changed' ? failure('The wallet returned another transaction than the one it was given, so nothing was sent.') : e.code ? failure(`Refused, because ${REASONS[e.code]}.`) : e.kind === 'poor' ? failure('Your account does not hold enough XLM for this.') : e; };
  const tell = (text) => say($('gave'), 'doing', text);
  /** Waits for a click before a wallet opens its window, unless one has just been made and there is no `why`. `signal` takes the button away. */
  const ready = (text, why, signal) => new Promise((ok) => {
    if (!why && navigator.userActivation?.isActive) { ok(); return; }
    say($('gave'), 'wait', why ?? `Ready. Tap “${text}” to go on.`);
    const b = make('button', { type: 'button', className: 'main', textContent: text });
    b.onclick = () => { b.remove(); tell('Waiting for the wallet'); ok(); };
    signal?.addEventListener('abort', () => b.remove());
    $('gave').after(b);
    b.focus();
  });
  async function purse() {
    const open = !closed();
    // What every donor has a claim to now. A chest that already paid gives late donors less than they gave.
    const [b, holds] = [await books(id), await balance(id, r.token)];
    const rate = claim(holds, b.waiting);
    $('share').textContent = !open ? 'This chest is closed. It takes no more donations.' : `Donors share what is left when it closes on ${when(closes)}. ${rate < 100 ? `It has already paid homes, so today about ${rate}% of a gift would come back, also of a small new one.` : 'It has paid nobody yet, so today that would be all of it.'}`;
    $('give').hidden = !wallet || !open || unit === 'tokens';
    $('give').querySelector('label').textContent = `Donate, in ${unit === 'tokens' ? 'this chest’s token' : `test ${unit}`}`;
    if (!wallet) return;
    const me = wallet.publicKey();
    const [has, given] = await Promise.all([balance(me, r.token).catch((e) => { if (e.kind) throw e; return null; }), donation(id, me)]);
    $('mine').textContent = `${wallet.name}, ${short(me)}. It holds ${has === null ? `no test ${unit}` : `${units(has)} ${unit}`}${given ? ` and has ${units(given)} ${unit} in this chest` : ''}.`;
    const gave = async (text, hash) => { say($('gave'), 'done', text, hash); await refresh(); };
    const own = [open && confirming(wallet, $('gave'), gave)];
    if (has === null || (r.token === XLM && has < 20n * ONE)) {
      const fill = make('button', { type: 'button', textContent: 'Get free test XLM' });
      fill.onclick = () => attempt(fill, $('gave'), 'Asking Stellar’s test faucet. This can take a few seconds', async () => {
        const got = await fetch(`https://friendbot.stellar.org/?addr=${me}`);
        if (!got.ok) throw failure('The faucet gives each account test XLM once, and this one has had it.');
        await gave('Your account now holds 10,000 test XLM.');
      });
      own.push(fill);
    }
    if (given) {
      const back = make('button', { type: 'button', textContent: 'Take my donation back' });
      back.onclick = () => attempt(back, $('gave'), 'Asking the contract', async () => { const { value, hash } = await takeBack(wallet, id).catch(refused); await gave(`${units(value)} ${unit} went back to your wallet.`, hash); });
      own.push(back);
    }
    if (!document.querySelector('#own [aria-busy="true"]')) $('own').replaceChildren(...own.filter(Boolean));
  }
  $('wallets').onclick = (e) => {
    const b = e.target.closest('[data-wallet]');
    if (b) attempt(b, $('gave'), b.dataset.wallet === 'albedo' ? 'Waiting for Albedo, which opens in a window or tab of its own' : 'Waiting for the wallet', async () => {
      wallet = await connect(b.dataset.wallet, ready, tell);
      $('which-wallet').hidden = true;
      $('wallets').hidden = true;
      $('who').value = wallet.publicKey();
      await purse();
      say($('gave'), '', '');
    });
  };
  $('give').onsubmit = (e) => {
    e.preventDefault();
    attempt(e.target.querySelector('button'), $('gave'), 'Preparing the donation, then your wallet asks you', async () => {
      const amount = typed($('sum').value);
      if (!amount) throw failure('Type an amount above zero, with at most seven decimals.');
      const has = await balance(wallet.publicKey(), r.token).catch((x) => { if (x.kind) throw x; return null; });
      if (has === null || has < amount) throw failure(`Your wallet does not hold that much ${unit === 'tokens' ? 'of this token' : `test ${unit}`}.`);
      const { hash } = await donate(wallet, id, amount).catch(refused);
      say($('gave'), 'done', `Donated ${units(amount)} ${unit} from your wallet. The chest can only pay enrolled homes or give it back to you.`, hash);
      await refresh();
    });
  };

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

  warm();
  // The page is empty until the chest has answered, so a link to a part of it is followed then.
  let linked = document.getElementById(location.hash.slice(1));
  const load = async () => {
    try { await refresh(); linked?.scrollIntoView(); linked = null; if ($('said').dataset.kind === 'wait') $('said').replaceChildren(); setTimeout(load, 60000); } catch (e) {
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
