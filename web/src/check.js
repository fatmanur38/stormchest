// Asks Stellar's public servers, from the visitor's own browser, about everything we claim. The same checks as
// `npm run verify:evidence`.
import deployment from '../../deployment.json';
import first from '../../deployments/v1.json';
import second from '../../deployments/v2.json';
import third from '../../deployments/v3.json';
import evidence from '../../docs/evidence.json';
import { server } from '../../lib/chain.js';
import { checkCode, checkPayments } from '../../lib/proof.js';
import { $, attempt, contractLink, icon, make, proof, say } from './ui.js';

const LOOK = { confirmed: 'done', wrong: 'refused', 'could not be checked': 'unsure' };
const row = (state, title, text, link) => make('li', { className: state === 'confirmed' ? 'yes' : state === 'wrong' ? 'no' : '' }, icon(LOOK[state]), make('div', {}, make('b', { textContent: title }), make('small', {}, text, ' ', link)));
const contracts = [['The alerts contract', 'alerts', deployment.alerts], ...Object.values(deployment.chests).map((c) => [`Chest: ${c.name}`, 'chest', c.id])];
const claimed = [...evidence.payments].reverse();

$('check').onclick = () => attempt($('check'), $('said'), 'Asking Stellar, about 20 seconds', async () => {
  $('codes').replaceChildren();
  $('payments').replaceChildren();
  const total = contracts.length + claimed.length;
  const tally = { confirmed: 0, wrong: 0, 'could not be checked': 0 };
  let done = 0;
  const count = (state) => { tally[state] += 1; done += 1; $('bar').value = done / total; };
  $('bar').value = 0;
  $('bar').hidden = false;
  for (const [title, name, id] of contracts) {
    const got = await checkCode(server, id, name, deployment.code[name].sha256).catch((e) => { console.error(e); return { state: 'could not be checked', problems: ['Stellar did not answer'] }; });
    count(got.state);
    $('codes').append(row(got.state, title, got.functions ? `${got.problems.length ? `${got.problems.join('. ')}. ` : 'The same code, byte for byte. '}What anyone can call: ${got.functions.filter((f) => f !== '__constructor').join(', ')}.` : `${got.problems[0]}.`, contractLink(id, 'The contract')));
  }
  for await (const { payment: p, state, problems, amount, at } of checkPayments(claimed, { 1: first, 2: second, 3: third, 4: deployment })) {
    count(state);
    say($('said'), 'doing', `${done} of ${total} checked`);
    $('payments').append(row(state, p.town, state === 'confirmed' ? `${amount} ${p.token} arrived on ${at.slice(0, 16).replace('T', ' at ')} UTC, version ${p.version}.` : `${problems.join('. ')}.`, proof(p.hash)));
  }
  const open = tally['could not be checked'];
  say($('said'), tally.wrong ? 'refused' : open ? 'unsure' : 'done', `${tally.confirmed} of ${total} confirmed by Stellar${tally.wrong ? `, ${tally.wrong} are not what we say` : ''}${open ? `, ${open} could not be checked now` : ''}.`);
});
