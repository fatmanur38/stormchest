// Taking money out through an anchor, the way Stellar's own standards describe it: SEP-1 to find it, SEP-10 to
// sign in, SEP-24 for the withdrawal. The receiver tells the anchor who they are on the anchor's own page, so
// neither the chest nor this code learns a name.
import * as S from '@stellar/stellar-sdk';
import { NETWORK, send } from './chain.js';

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function ask(url, { token, ...options } = {}) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), ...options, headers: { ...(options.body && { 'content-type': 'application/json' }), ...(token && { authorization: `Bearer ${token}` }) } });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${new URL(url).pathname}: HTTP ${r.status} ${body.error ?? body.type ?? ''}`.trim());
  return body;
}

/** The addresses an anchor publishes about itself. */
export function addresses(toml) {
  const value = (name) => new RegExp(`^${name}\\s*=\\s*"([^"]+)"`, 'm').exec(toml)?.[1];
  const found = { key: value('SIGNING_KEY'), auth: value('WEB_AUTH_ENDPOINT'), transfer: value('TRANSFER_SERVER_SEP0024'), network: value('NETWORK_PASSPHRASE') };
  for (const [name, v] of Object.entries(found)) if (!v) throw new Error(`the anchor does not publish its ${name}`);
  if (found.network !== NETWORK) throw new Error('the anchor is on another network');
  return found;
}
export const findAnchor = async (domain) => addresses(await (await fetch(`https://${domain}/.well-known/stellar.toml`, { signal: AbortSignal.timeout(20000) })).text());

/** Proves that the account is ours. The SDK checks that the challenge comes from this anchor and cannot move money. */
export async function signIn(anchor, domain, key) {
  const { transaction } = await ask(`${anchor.auth}?account=${key.publicKey()}&home_domain=${domain}`);
  const { tx, clientAccountID } = S.WebAuth.readChallengeTx(transaction, anchor.key, NETWORK, domain, new URL(anchor.auth).host);
  if (clientAccountID !== key.publicKey()) throw new Error('the challenge is for another account');
  tx.sign(key);
  return (await ask(anchor.auth, { method: 'POST', body: JSON.stringify({ transaction: tx.toXDR() }) })).token;
}

/** What the transfer must look like, once the anchor has said where to send it. */
export function transfer(t, asset, amount) {
  if (!t.withdraw_anchor_account || !t.withdraw_memo) throw new Error('the anchor did not say where to send the money');
  if (Number(t.amount_in) !== Number(amount)) throw new Error(`the anchor expects ${t.amount_in}, not ${amount}`);
  const memo = { id: S.Memo.id, text: S.Memo.text, hash: (m) => S.Memo.hash(Buffer.from(m, 'base64')) }[t.withdraw_memo_type];
  if (!memo) throw new Error(`unknown kind of memo: ${t.withdraw_memo_type}`);
  return { memo: memo(t.withdraw_memo), payment: S.Operation.payment({ destination: t.withdraw_anchor_account, asset, amount: String(amount) }) };
}

/**
 * Sends `amount` of a classic asset to the anchor to be paid out. `fill(address)` shows the anchor's page to the
 * receiver. Resolves to the anchor's last word on the withdrawal, the payment to it, and the steps on the way.
 */
export async function withdraw({ domain, key, asset, amount, fill, seconds = 600 }) {
  const anchor = await findAnchor(domain);
  const token = await signIn(anchor, domain, key);
  const { id, url } = await ask(`${anchor.transfer}/transactions/withdraw/interactive`, { token, method: 'POST', body: JSON.stringify({ asset_code: asset.isNative() ? 'native' : asset.code, account: key.publicKey(), amount: String(amount) }) });
  await fill(url);
  const until = Date.now() + seconds * 1000;
  const steps = [];
  let sent;
  while (Date.now() < until) {
    const { transaction: t } = await ask(`${anchor.transfer}/transaction?id=${id}`, { token });
    if (steps.at(-1) !== t.status) steps.push(t.status);
    if (t.status === 'completed') return { id, steps, sent, last: t };
    if (['error', 'expired', 'refunded', 'no_market', 'too_small', 'too_large'].includes(t.status)) throw new Error(`the anchor ended it: ${t.status} ${t.message ?? ''}`);
    if (t.status === 'pending_user_transfer_start' && !sent) {
      const { memo, payment } = transfer(t, asset, amount);
      // The home's own account sends it, with the memo by which the anchor knows it.
      sent = await send(key, payment, true, undefined, memo);
    }
    await wait(2000);
  }
  throw new Error(`the anchor had not finished after ${seconds} seconds, its last word was ${steps.at(-1)}`);
}
