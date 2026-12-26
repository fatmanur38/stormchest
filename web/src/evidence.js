import evidence from '../../docs/evidence.json';
import first from '../../deployments/v1.json';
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
  [m.homesEnrolled, 'invented homes enrolled'], [m.payments, 'automatic payments'], [m.withdrawals, 'withdrawn by the issuer'],
].map(([n, text]) => make('div', {}, make('dt', { textContent: text }), make('dd', { textContent: n.toLocaleString('en') }))));

const old = evidence.payments.filter((p) => p.version === 1).length;
$('paynote').textContent = `${old ? `The first ${old} came from our first version, which did not read the danger. The current contracts would refuse all of them. ` : ''}${evidence.payments.length === old ? 'The current version has not paid yet: its homes were enrolled on 26 December, and it only pays for a disaster that begins after that.' : ''}`;
$('payments').append(...(evidence.payments.length ? evidence.payments.map((p) => row(`${p.town}, ${p.country}`, link(p.source, p.headline || p.alert), day(p.sent), `${p.amount} ${p.token}`, `Version ${p.version}`, proof(p.hash))) : [none(6, 'None yet.')]));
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

$('contracts').append(...[['Alerts', deployment.alerts], ...standing.map((c) => [c.name, c.id]), ['First version, alerts', first.alerts], ...Object.values(first.chests).map((c) => ['First version, chest', c.id])]
  .flatMap(([name, id]) => [make('dt', { textContent: name }), make('dd', {}, contractLink(id))]));

arrivals();

/** The relayer has no server of its own to ask, so its work is read from Stellar. */
readChain().then(({ accepted, alerts, moves }) => {
  const last = Math.max(0, ...alerts.map((a) => a.at));
  const paid = moves.filter((e) => e.name === 'paid');
  $('nowline').textContent = `Right now: ${accepted} alert blocks on record, ${alerts.filter(inForce).length} in force, ${paid.length} payments by the current contracts. ${last ? `The last alert was carried in ${ago(last)}.` : ''}${last && Date.now() / 1000 - last > 7200 ? ' No relayer seems to be running, so anyone may carry the next one.' : ''}`;
}, (e) => { console.error(e); $('nowline').textContent = 'Stellar did not answer, so this page shows the last count only.'; });
