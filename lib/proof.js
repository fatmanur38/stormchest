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

const HORIZON = 'https://horizon-testnet.stellar.org';
/** The answer of Stellar's history server, null when it says there is no such thing, or an error when nobody answered. */
export async function ask(path, get = fetch) {
  for (let i = 0; ; i++) {
    try {
      const r = await get(`${HORIZON}${path}`, { signal: AbortSignal.timeout(15000) });
      if (r.status === 404) return null;
      if (r.ok) return await r.json();
      if (r.status !== 429 && r.status < 500) throw Object.assign(new Error(`HTTP ${r.status}`), { final: true });
    } catch (e) { if (e.final || i === 2) throw e; }
    if (i === 2) throw new Error('Stellar’s history server did not answer');
    await new Promise((ok) => setTimeout(ok, 1500 * (i + 1)));
  }
}

/** Asks Stellar about each claimed payment, one after the other. `deployments` by version. Yields { payment, state, problems, … }. */
export async function* checkPayments(payments, deployments, get = fetch) {
  const network = (await ask('/', get)).network_passphrase;
  if (network !== S.Networks.TESTNET) throw Object.assign(new Error(`This server speaks for another network: ${network}`), { final: true });
  const gifts = new Map();
  // When the money of a chest arrived, from the network and not from our files.
  const giftTimes = (chest) => {
    if (!gifts.has(chest.id)) gifts.set(chest.id, Promise.all(chest.donations.map(async (hash) => ({ hash, at: (await ask(`/transactions/${hash}`, get))?.created_at }))));
    return gifts.get(chest.id);
  };
  for (const payment of payments) {
    let found;
    try {
      const chest = chestOf(deployments[payment.version], payment.chest);
      const [tx, operations, given] = await Promise.all([ask(`/transactions/${payment.hash}`, get), ask(`/transactions/${payment.hash}/operations`, get), chest ? giftTimes(chest) : []]);
      found = judgePayment(payment, chest, tx, operations?._embedded.records ?? [], given);
    } catch (e) { found = { state: 'could not be checked', problems: [e.message] }; }
    yield { payment, ...found };
  }
}

/** Every function the deployed contracts offer. None of them withdraws, pauses, changes a rule or replaces the code. */
export const FUNCTIONS = {
  alerts: ['__constructor', 'active', 'issuers', 'record'],
  chest: ['__constructor', 'books', 'confirm', 'donate', 'donation', 'enrol', 'home', 'pay', 'rules', 'take_back'],
  grace: ['__constructor', 'extend', 'loan'],
};
/** The functions a compiled contract offers, read from its own bytes. */
export const functionsOf = (code) => WebAssembly.Module.exports(new WebAssembly.Module(code)).filter((x) => x.kind === 'function' && x.name !== '_').map((x) => x.name).sort();

/** The chest code of versions 2 and 3, whose chests are still on testnet. */
export const EARLIER = ['7fa17d51975d7adff76fcba70bfd282fa76ce47b63cd41245b039d5ef0e784ba', '67212605f2b0859c4a3ecc1780deffee5efc3431ec5837a769024ea74f94dcbe'];
/** Whether an address runs our chest code. A foreign contract can answer every question like a chest and still take all a donor has.
    Our code cannot be replaced once it is deployed, so the answer stays true. Code that is only pointed to could be, and does not count. */
export async function isOurs(server, id, sha256) {
  const { executable } = await server.getContractInstance(id);
  return executable.type === 'contractExecutableWasm' && [sha256, ...EARLIER].includes(Buffer.from(executable.value.value).toString('hex'));
}

/** Fetches the code Stellar runs at an address and compares it with ours. `server` is the RPC server. */
export async function checkCode(server, id, name, sha256) {
  const code = await server.getContractWasmByContractId(id);
  const hash = Buffer.from(await crypto.subtle.digest('SHA-256', code)).toString('hex');
  const functions = functionsOf(code);
  const problems = [...(hash === sha256 ? [] : [`the code is ${hash.slice(0, 8)}…, not ${sha256.slice(0, 8)}…`]), ...(functions.join() === FUNCTIONS[name].join() ? [] : ['it offers other functions than we say'])];
  return { id, name, hash, functions, state: problems.length ? 'wrong' : 'confirmed', problems };
}
