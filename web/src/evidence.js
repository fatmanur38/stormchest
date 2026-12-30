import evidence from '../../docs/evidence.json';
import first from '../../deployments/v1.json';
import second from '../../deployments/v2.json';
import third from '../../deployments/v3.json';
import verified from '../../docs/verified.json';
import { deployment, inForce, readChain, standing } from './chain-data.js';
import { arrivals } from './motion.js';
import { stage } from './stage.js';
import { $, ago, contractLink, fold, link, make, named, proof, when } from './ui.js';

stage($('top'));
const m = evidence.metrics;
const day = (iso) => when(Date.parse(iso) / 1000);
const row = (...cells) => make('tr', {}, ...cells.map((c) => make('td', {}, c)));
const none = (n, text) => make('tr', {}, make('td', { colSpan: n, textContent: text }));

$('span').textContent = `Counted from ${day(evidence.from)} to ${day(evidence.to)}, your time.`;
$('figures').append(...[
  [m.messagesAccepted, 'official messages accepted'], [m.countriesSeen, 'countries they came from'], [m.disasters, 'separate disasters'],
  [m.homesEnrolled, 'invented homes enrolled'], [m.payments, `automatic payments, for ${m.alertsThatPaid} alerts`], [m.withdrawals, 'withdrawn by the issuer'],
].map(([n, text]) => make('div', {}, make('dt', { textContent: text }), make('dd', { textContent: n.toLocaleString('en') }))));

const DEPLOYED = { 1: first, 2: second, 3: third, 4: deployment };
const by = (n) => evidence.payments.filter((p) => p.version === n).length;
$('paynote').textContent = `${by(1)} came from our first version, which did not read the danger. They were mistakes, and the current contracts would refuse all of them. ${by(2)} came from the second, to fishing families for a warning to small boats. ${by(3)} came from the third. Three of those were mistakes: a marine warning, filed under a code we read as snow, paid homes on land. Five more were second payments for one forecast in Ecuador. The fourth version, running since 29 December, refuses all eight. ${by(4) ? `It has made ${by(4)} so far.` : 'It has not paid yet, because it only pays for a disaster that begins after its homes were confirmed.'}`;
/** One payment from the first gift to the closing of its chest. Every step says whether it is real, invented or test money. */
const facts = new Map(verified.payments.map((v) => [v.hash, v]));
function follow(p) {
  const v = facts.get(p.hash);
  const [key, chest] = Object.entries(DEPLOYED[p.version].chests).find(([, c]) => c.id === p.chest);
  const at = (t) => (t ? `${new Date(t).toISOString().slice(0, 16).replace('T', ' ')} UTC` : 'Time not checked');
  const step = (time, title, text, real, ...links) => make('li', {}, make('time', { textContent: at(time) }), make('div', {}, make('b', { textContent: title }), make('span', { className: 'real', textContent: real }), make('p', {}, text, ...links.flatMap((l) => [' ', l]))));
  const steps = [
    [v?.funded, 'Donors filled the chest', `Before this alert, in ${chest.name ?? key}.`, 'Test money', proof(chest.donations[0], 'First gift')],
    [v?.enrolled, 'The home was enrolled', `${p.town}. Stored to the nearest kilometre.`, 'Invented', contractLink(p.chest, 'The chest and its rules')],
    [p.sent, `${p.headline || p.alert}`, `Sent by the ${p.publisher}. Danger: ${p.hazards.toLowerCase()}.`, 'Real alert', link(p.source, 'The original file')],
    [p.recorded, 'The contract checked the signature', `Signed with the key of ${p.signature}.`, 'Real signature', proof(p.recordedIn, 'The record')],
    [p.paid, `The chest paid ${p.amount} ${p.token}`, v ? `${v.payee.slice(0, 6)}… received exactly ${v.amount} ${p.token}. Stellar’s fee was ${v.feeCharged} XLM, paid by whoever asked.` : 'Not checked again since.', 'Test money', proof(p.hash, 'The payment')],
    [chest.closes * 1000, 'The chest closes', 'From then on, donors can take back what is left.', 'Test money'],
  ].sort((a, b) => Date.parse(a[0] ?? 0) - Date.parse(b[0] ?? 0) || 0);
  $('trail').replaceChildren(make('h3', { textContent: `${p.town}, step by step` }), make('ol', { className: 'trail' }, ...steps.map((s) => step(...s))),
    make('p', { className: 'note', textContent: `${p.version === 1 ? 'Our first version made this payment. The current contracts would refuse it. ' : ''}${v ? `Checked against Stellar’s own history on ${day(verified.checked)}.` : ''} ` }, make('a', { href: '../check/', textContent: 'Check all of them yourself' }), '.'));
  $('trail').hidden = false;
  $('trail').focus({ preventScroll: true });
  $('trail').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
const following = (p) => { const b = make('button', { type: 'button', className: 'follow', textContent: 'Follow it', ariaLabel: `Follow it, the payment to ${p.town}` }); b.onclick = () => follow(p); return b; };

$('payments').append(...(evidence.payments.length ? [...evidence.payments].reverse().map((p) => row(p.town.includes(p.country) ? p.town : `${p.town}, ${p.country}`, link(p.source, p.headline || p.alert), day(p.sent), `${p.amount} ${p.token}`, `Version ${p.version}`, make('span', { className: 'pair' }, proof(p.hash), following(p)))) : [none(6, 'None yet.')]));
$('refusals').append(...(evidence.refusals.length ? evidence.refusals.map((r) => row(standing.find((c) => c.key === r.chest)?.name ?? r.chest, link(r.source, r.alert), r.hazards, make('span', { textContent: r.homes }, make('span', { className: 'narrow', textContent: r.homes === 1 ? ' home' : ' homes' })), r.why)) : [none(5, 'None yet.')]));
fold($('payments'), 8);
fold($('refusals'), 8);

const dangers = [...new Set(evidence.alerts.flatMap((a) => (a.hazards || '').split(', ')).filter(Boolean))].sort();
$('danger').append(...dangers.map((d) => make('option', { textContent: d })));
function list() {
  const q = $('q').value.toLowerCase().trim();
  const got = evidence.alerts.filter((a) => (!$('danger').value || (a.hazards || '').split(', ').includes($('danger').value)) && (!q || `${a.alert} ${a.headline} ${a.country} ${a.severity} ${a.hash}`.toLowerCase().includes(q)));
  $('found').textContent = `${got.length} of the latest ${evidence.alerts.length} alerts`;
  $('alerts').replaceChildren(...(got.length ? got.map((a) => row(a.source ? link(a.source, a.headline || a.alert) : named(a.alert), a.hazards || 'No code given', a.severity, a.country, day(a.sent), proof(a.hash))) : [none(6, 'No alert matches.')]));
  fold($('alerts'), 10);
}
$('filters').onsubmit = (e) => e.preventDefault();
$('q').oninput = list;
$('danger').onchange = list;
list();

$('contracts').append(...[['Alerts', deployment.alerts], ...standing.map((c) => [c.name, c.id]), ['Third version, alerts', third.alerts], ...Object.values(third.chests).map((c) => [`Third version, ${c.name}`, c.id]), ['Second version, alerts', second.alerts], ...Object.values(second.chests).map((c) => [`Second version, ${c.name}`, c.id]), ['First version, alerts', first.alerts], ...Object.values(first.chests).map((c) => ['First version, chest', c.id])]
  .flatMap(([name, id]) => [make('dt', { textContent: name }), make('dd', {}, contractLink(id))]));

arrivals();

/** The relayer has no server of its own to ask, so its work is read from Stellar. */
readChain().then(({ accepted, alerts, moves }) => {
  const last = Math.max(0, ...alerts.map((a) => a.at));
  const paid = moves.filter((e) => e.name === 'paid');
  $('nowline').textContent = `Right now: ${accepted} alert blocks on record, ${alerts.filter(inForce).length} in force, ${paid.length} payments by the current contracts. ${last ? `The last alert was carried in ${ago(last)}.` : ''}${last && Date.now() / 1000 - last > 7200 ? ' No relayer seems to be running, so anyone may carry the next one.' : ''}`;
}, (e) => { console.error(e); $('nowline').textContent = 'Stellar did not answer, so this page shows the last count only.'; });
