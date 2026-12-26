// What makes a transaction proof of a payment. A hash that exists is not enough: the right chest must have been
// asked, about this alert, and the money must have gone from it to the account of an enrolled home.
import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';

export const chestOf = (deployment, id) => Object.values(deployment.chests).find((c) => c.id === id);
const arg = (p) => S.scValToNative(S.xdr.ScVal.fromXDR(p.value, 'base64'));

/** `tx` and `operations` as Horizon gives them, `given` the chest's donations as [{ hash, at }]. */
export function judgePayment(p, chest, tx, operations, given) {
  const problems = [];
  const must = (ok, text) => { if (!ok) problems.push(text); };
  if (!chest) return { state: 'wrong', problems: ['the chest is not in the deployment files'] };
  if (!tx) return { state: 'could not be checked', problems: ['Stellar no longer knows this transaction; testnet may have been reset'] };
  must(tx.successful === true, 'the transaction failed');
  const [op] = operations;
  let amount;
  let home;
  if (operations.length !== 1 || op.type !== 'invoke_host_function') must(false, 'it is not one contract call');
  else {
    const [contract, fn, alert, , homes] = op.parameters.map(arg);
    must(contract === p.chest, `it calls ${contract}, not the chest`);
    must(fn === 'pay', `it calls ${fn}, not pay`);
    if (p.alertId) must(Buffer.from(alert ?? []).toString('hex') === p.alertId, 'it names another alert');
    home = chest.homes.find((h) => (homes ?? []).some((b) => Buffer.from(b).toString('hex') === h.id) && h.id === p.homeId);
    must(home, 'it does not name this home');
    const moves = (op.asset_balance_changes ?? []).filter((c) => c.type === 'transfer' && c.from === p.chest && c.to === home?.payee);
    must(moves.length === 1, 'no single transfer from the chest to the home');
    amount = Number(moves[0]?.amount);
    must(amount === p.amount && moves[0]?.asset_type === 'native', `the home received ${moves[0]?.amount ?? 'nothing'}, not ${p.amount} XLM`);
  }
  const funded = given.map((g) => g.at).filter(Boolean).sort()[0] ?? null;
  if (!funded) problems.push('the time of the first gift is not known');
  const beforeAlert = funded ? Date.parse(funded) < Date.parse(p.sent) : null;
  if (funded) must(beforeAlert, 'the chest was funded after the alert was sent');
  return { state: problems.length ? (funded ? 'wrong' : 'could not be checked') : 'confirmed', problems, ledger: tx.ledger, at: tx.created_at, amount, payee: home?.payee, funded, enrolled: home?.since ? new Date(home.since * 1000).toISOString() : null, feeCharged: Number(tx.fee_charged) / 1e7 };
}
