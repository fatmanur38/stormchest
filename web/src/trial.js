// One visitor's own chest on testnet. The keys live only in this tab.
import { Keypair } from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';
import { COUNTRIES } from '../../lib/countries.js';
import { FOR_FISHERS, FOR_HOMES, allows, mask } from '../../lib/hazards.js';
import { ONE, units } from '../../lib/money.js';
import { XLM, account, balance, v, view } from '../../lib/chain.js';
import { coarse, confirm, donate, enrol, openChest, pay, signed, submitted, takeBack } from '../../lib/stormchest.js';
import { noAnswer } from './ui.js';

export const FAR = [51.1, 17.0];
const [NEAR_ID, FAR_ID] = [Buffer.alloc(32, 1), Buffer.alloc(32, 2)];
const OPEN_FOR = 120;
/** The visitor's chest covers homes on land, or fishing families when the alert is about the sea. */
export const chestFor = (alert) => (alert && !allows(FOR_HOMES, alert.hazards) && allows(FOR_FISHERS, alert.hazards)
  ? { name: 'Fishing families', hazards: FOR_FISHERS } : { name: 'Homes on land', hazards: FOR_HOMES });

/** `tell(step, state, text, hash)` reports progress. Resolves to what the later buttons need. */
export async function run(deployment, alert, place, tell) {
  let step = 'accounts';
  try {
    tell(step, 'doing');
    const [donor, stranger, near, far] = await Promise.all([1, 2, 3, 4].map(account));
    tell(step, 'done');

    step = 'open';
    tell(step, 'doing');
    const closes = Math.floor(Date.now() / 1000) + OPEN_FOR;
    // The issuer's own key must have signed: the government of Canada, or alert-hub elsewhere.
    const signers = alert ? (alert.signers & 2 ? 2 : alert.signers) : 1;
    const opened = await openChest(donor, deployment.code.chest.sha256, { ...chestFor(alert), token: XLM, alerts: deployment.alerts, signers, urgency: 2, payments: 5, cooldown: 0, amount: 10n * ONE, dailyLimit: 100n * ONE, closes, practice: true });
    const chest = opened.value;
    tell(step, 'done', `${chestFor(alert).name}. A practice chest: this home joins after the alert, which a standard chest refuses`, opened.hash);

    step = 'home';
    tell(step, 'doing');
    const enrolled = await enrol(donor, chest, NEAR_ID, place, near.publicKey());
    tell(step, 'done', `Stored as ${coarse(place).join(', ')}, to the nearest kilometre`, enrolled.hash);

    step = 'donate';
    tell(step, 'doing');
    const given = await donate(donor, chest, 100n * ONE);
    tell(step, 'done', 'From a test account made for you', given.hash);

    step = 'pay';
    tell(step, 'doing');
    const session = { chest, closes, donor, alert, paid: false };
    // A chest for a danger this alert is not about, to show that it stays shut. An account sends one transaction at a time, so another one opens it.
    const others = allows(mask('volcano', 'tsunami'), alert?.hazards ?? 1) ? mask('drought') : mask('volcano', 'tsunami');
    session.other = openChest(far, deployment.code.chest.sha256, { name: 'Other dangers', hazards: others, token: XLM, alerts: deployment.alerts, signers, urgency: 2, amount: 10n * ONE, dailyLimit: 100n * ONE, closes: closes + 3600, practice: true }).then((r) => r.value, () => null);
    // The second home is only needed for the refusal below, so it does not hold up the payment.
    session.outside = enrol(donor, chest, FAR_ID, FAR, far.publicKey()).then(() => true, () => false);
    // A standard chest with a second person, as the standing ones are. Its two homes join now, after the alert began,
    // and only the first is confirmed. Nothing is ever paid from it, so nobody needs the homes' keys.
    session.strict = (async () => {
      const [organiser, witness] = await Promise.all([account(), account()]);
      const { value } = await openChest(organiser, deployment.code.chest.sha256, { ...chestFor(alert), witness: witness.publicKey(), token: XLM, alerts: deployment.alerts, signers, urgency: 2, amount: 10n * ONE, dailyLimit: 100n * ONE, closes: closes + 3600 });
      for (const id of [NEAR_ID, FAR_ID]) await enrol(organiser, value, id, [place[0], place[1], alert?.country || place[2] || COUNTRIES.CA], Keypair.random().publicKey());
      await confirm(witness, value, [NEAR_ID]);
      return value;
    })().catch((e) => { console.error(e); return null; });
    if (!alert) {
      tell(step, 'unsure', 'No suitable alert is in force right now, so the contract was not asked. The replay shows a past one.');
      return session;
    }
    const before = await balance(near.publicKey());
    const start = Date.now();
    try {
      const paid = await pay(stranger, chest, Buffer.from(alert.id, 'hex'), alert.info, [NEAR_ID], { alerts: deployment.alerts });
      const got = units((await balance(near.publicKey())) - before);
      session.paid = true;
      tell(step, 'done', `The home’s balance rose by ${got} XLM. A stranger asked for it, and it took ${((Date.now() - start) / 1000).toFixed(0)} seconds.`, paid.hash);
    } catch (e) {
      if (!e.code) throw e;
      tell(step, 'refused', e.code);
    }
    return session;
  } catch (e) {
    const lost = ['away', 'busy', 'unknown'].includes(e.kind) || /fetch|NetworkError|Load failed/i.test(e.message);
    tell(step, lost ? 'unsure' : 'failed', lost ? noAnswer() : e.message.slice(0, 160));
    return null;
  }
}

/** Asks the contract without sending a transaction. Returns the refusal code, or 0 when it would accept. */
async function ask(contract, fn, args) {
  try { await view(contract, fn, args); return 0; } catch (e) { if (e.code) return e.code; throw e; }
}
const list = (id) => v.list([v.bytes(id)]);
export const payAgain = (s) => ask(s.chest, 'pay', [v.bytes(Buffer.from(s.alert.id, 'hex')), v.u32(s.alert.info), list(NEAR_ID)]);
export async function payOutside(s) {
  if (!(await s.outside)) throw new Error('the second home could not be enrolled');
  return ask(s.chest, 'pay', [v.bytes(Buffer.from(s.alert.id, 'hex')), v.u32(s.alert.info), list(FAR_ID)]);
}
export async function payOther(s) {
  const chest = await s.other;
  if (!chest) throw new Error('the second chest could not be opened');
  return ask(chest, 'pay', [v.bytes(Buffer.from(s.alert.id, 'hex')), v.u32(s.alert.info), list(NEAR_ID)]);
}
/** `id` is the confirmed home that came too late, or the one nobody confirmed. */
async function payStrict(s, id) {
  const chest = await s.strict;
  if (!chest) throw new Error('the standard chest could not be opened');
  return ask(chest, 'pay', [v.bytes(Buffer.from(s.alert.id, 'hex')), v.u32(s.alert.info), list(id)]);
}
export const payLate = (s) => payStrict(s, NEAR_ID);
export const payAlone = (s) => payStrict(s, FAR_ID);
export const takeEarly = (s) => ask(s.chest, 'take_back', [v.address(s.donor.publicKey())]);
export const takeLate = (s) => takeBack(s.donor, s.chest);

/** Swaps the alert's event text for the visitor's words and submits the result with the genuine signatures. */
export async function forge(deployment, alert, words) {
  const { document, signatures, info } = await submitted(alert.hash);
  const escaped = words.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let n = -1;
  const text = document.toString().replace(/(<(?:cap:)?event>)([^<]*)/g, (all, tag) => (++n === info ? tag + escaped : all));
  return ask(deployment.alerts, 'record', [v.bytes(Buffer.from(text)), signed(signatures), v.u32(info)]);
}
