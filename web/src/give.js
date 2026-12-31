// The page an organiser sends to the people they ask. No model and no map, so that it opens fast on a phone.
import * as S from '@stellar/stellar-sdk';
import { encode } from 'uqr';
import { USDC, XLM, balance, server } from '../../lib/chain.js';
import { plain } from '../../lib/plain.js';
import { isOurs } from '../../lib/proof.js';
import { books, rules } from '../../lib/stormchest.js';
import deployment from '../../deployment.json';
import { $, make, say } from './ui.js';

const ours = Object.values(deployment.chests);
const id = new URLSearchParams(location.search).get('id') ?? deployment.chests['homes-world'].id;
const url = new URL(`?id=${id}`, location.href).href;

/** The address as squares, drawn as one path so that it prints sharply. */
function squares(text) {
  const { data, size } = encode(text, { ecc: 'M', border: 2 });
  const path = data.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ''))).join('');
  $('qr').innerHTML = `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="QR code with the address of this page" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path d="${path}"/></svg>`;
}

async function start() {
  if (!S.StrKey.isValidContract(id)) { $('name').textContent = 'That is not a chest.'; $('promise').textContent = 'The address in the link is not a contract address.'; return; }
  let r; let b; let holds;
  try {
    if (!await isOurs(server, id, deployment.code.chest.sha256)) {
      $('name').textContent = 'This is not our code.';
      $('promise').textContent = 'The contract at this address is not a Stormchest chest. It may look like one and still take all the money of a wallet. Do not send it anything.';
      return;
    }
    r = await rules(id);
    [b, holds] = await Promise.all([books(id), balance(id, r.token)]);
  } catch (e) {
    console.error(e);
    $('name').textContent = 'The chest did not answer.';
    $('promise').replaceChildren('Nothing is known about it right now. ', make('a', { href: location.href, textContent: 'Try again' }));
    return;
  }
  const t = plain(r, b, holds, { unit: r.token === XLM ? 'XLM' : r.token === USDC ? 'USDC' : 'tokens', now: Date.now() / 1000, ours: ours.some((c) => c.id === id) });
  document.title = `${r.name}: Stormchest`;
  $('name').textContent = r.name;
  $('promise').textContent = t.promise;
  $('turns').append(...t.turns.map(([when, what]) => make('li', {}, make('h3', { textContent: when }), make('p', { textContent: what }))));
  $('now').textContent = t.now;
  // The name is written on the ledger for good, and Mozambique joined after it.
  if (id === deployment.chests['homes-world'].id) t.care.push('Its name on Stellar says 27 countries. It now has homes in 28, and a name cannot be changed.');
  $('care').append(...t.care.map((text) => make('li', { textContent: text })));
  $('answers').append(...t.asked.map(([q, a]) => make('div', {}, make('dt', { textContent: q }), make('dd', { textContent: a }))));
  $('cost').hidden = t.closed;
  $('books').href = `../chest/?id=${id}`;
  $('donate').href = `../chest/?id=${id}#wallet`;
  $('donate').hidden = t.closed;
  squares(url);
  $('link').textContent = url;
  for (const part of ['go', 'pass', 'trust', 'asked']) $(part).hidden = false;
  $('print').onclick = () => print();
  $('share').onclick = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: r.name, text: t.promise, url }); return; }
      await navigator.clipboard.writeText(url);
      say($('said'), 'done', 'The address is copied. Paste it into a message.');
    } catch (e) { if (e.name !== 'AbortError') say($('said'), '', 'Copy the address above and paste it into a message.'); }
  };
}
start();
