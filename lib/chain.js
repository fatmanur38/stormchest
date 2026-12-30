import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';

export const NETWORK = S.Networks.TESTNET;
/**
 * The RPC server, with one difference: its own errors never carry `code`. The SDK throws a server's
 * JSON-RPC error with a number of its own, which must not be taken for a contract's refusal.
 */
export const connect = (url, options) => new Proxy(new S.rpc.Server(url, options), {
  get(target, name) {
    const value = target[name];
    if (typeof value !== 'function') return value;
    return (...args) => {
      const got = value.apply(target, args);
      return typeof got?.then === 'function' ? got.catch((e) => { throw stop('away', `Stellar RPC: ${e?.message ?? e}`); }) : got;
    };
  },
});
const stop = (kind, text, hash) => Object.assign(new Error(text), { kind, hash });
export const server = connect('https://soroban-testnet.stellar.org');
export const XLM = S.Asset.native().contractId(NETWORK);
/** Circle's test dollar. https://developers.circle.com/stablecoins/usdc-contract-addresses */
export const USDC_ASSET = new S.Asset('USDC', 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5');
export const USDC = USDC_ASSET.contractId(NETWORK);
const { ScVal, ScMapEntry } = S.xdr;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const v = {
  bytes: (b) => ScVal.scvBytes(Buffer.from(b)),
  u32: (n) => S.nativeToScVal(n, { type: 'u32' }),
  i32: (n) => S.nativeToScVal(n, { type: 'i32' }),
  u64: (n) => S.nativeToScVal(BigInt(n), { type: 'u64' }),
  i128: (n) => S.nativeToScVal(BigInt(n), { type: 'i128' }),
  text: (s) => ScVal.scvString(s),
  bool: (b) => ScVal.scvBool(b),
  address: (a) => S.Address.fromString(a).toScVal(),
  list: (items) => ScVal.scvVec(items),
  // Contract structs are maps with sorted keys.
  struct: (o) => ScVal.scvMap(Object.keys(o).sort().map((k) => new ScMapEntry({ key: ScVal.scvSymbol(k), val: o[k] }))),
};

export async function account() {
  const key = S.Keypair.random();
  for (let i = 0; i < 6; i++) {
    const r = await fetch(`https://friendbot.stellar.org/?addr=${key.publicKey()}`).catch(() => ({ ok: false }));
    if (r.ok) return key;
    await sleep(2500);
  }
  throw stop('away', 'friendbot unavailable');
}

/** The contract's own error number is kept as `code`. */
export function refusal(message) {
  const err = new Error(message.split('\n')[0]);
  err.code = Number(/Error\(Contract, #(\d+)\)/.exec(message)?.[1]);
  return err;
}

/**
 * Simulates, signs, sends and waits. Classic operations may come as a list, and with a memo.
 * `key` is a key pair, or a wallet with `publicKey` and `signTransaction` that keeps its key to itself.
 *
 * A contract refusal throws with `code`. Other errors may carry `kind`:
 * `rejected` Stellar answered that it cannot run the call, `poor` the paying account is short of XLM, `failed` it reached the ledger and failed,
 * `unknown` it was signed and may still land, `busy` it was turned away, `away` nobody answered. `note({ hash, until })` hears of the
 * transaction before it is sent, so that a caller can look it up after a crash.
 */
export async function send(key, op, classic = false, note = undefined, memo = undefined) {
  const builder = new S.TransactionBuilder(await server.getAccount(key.publicKey()), { fee: '10000', networkPassphrase: NETWORK });
  for (const o of [op].flat()) builder.addOperation(o);
  if (memo) builder.addMemo(memo);
  // A person at a wallet needs longer than a program.
  const tx = builder.setTimeout(key.signTransaction ? 300 : 90).build();
  const sim = classic ? {} : await server.simulateTransaction(tx);
  if (sim.error) {
    const e = refusal(sim.error);
    throw e.code ? e : Object.assign(e, { kind: 'rejected' });
  }
  if (!classic) {
    // Rent depends on the ledger the call lands in, so leave room. What is not used is refunded.
    sim.minResourceFee = String(Math.ceil(Number(sim.minResourceFee) * 1.15) + 30000);
    sim.transactionData.setResourceFee(sim.minResourceFee);
  }
  let ready = classic ? tx : S.rpc.assembleTransaction(tx, sim).build();
  const hash = Buffer.from(ready.hash()).toString('hex');
  if (key.signTransaction) {
    ready = S.TransactionBuilder.fromXDR(await key.signTransaction(ready.toXDR()), NETWORK);
    // What comes back must be what was asked for, with a signature and nothing else changed.
    if (Buffer.from(ready.hash()).toString('hex') !== hash || !ready.signatures.length) throw stop('changed', 'the wallet returned another transaction');
  } else ready.sign(key);
  await note?.({ hash, until: Number(ready.timeBounds.maxTime) });
  // Once a request is on its way, a broken connection says nothing about the transaction.
  const post = () => server.sendTransaction(ready).catch((e) => { throw stop('unknown', `no answer after sending: ${e.message}`, hash); });
  let sent = await post();
  for (let i = 0; i < 5 && sent.status === 'TRY_AGAIN_LATER'; i++) {
    await sleep(3000);
    sent = await post();
  }
  // DUPLICATE means that the network already has exactly this transaction.
  if (!['PENDING', 'DUPLICATE'].includes(sent.status)) {
    const why = sent.errorResult?.result?.type ?? '';
    throw stop(/insufficientBalance|insufficientFee/i.test(why) ? 'poor' : 'busy', `not accepted: ${sent.status} ${why}`, hash);
  }
  for (let i = 0; i < 45; i++) {
    const got = await server.getTransaction(hash).catch(() => ({ status: 'NOT_FOUND' }));
    if (got.status === 'SUCCESS') {
      return { hash, value: got.returnValue && S.scValToNative(got.returnValue), fee: Number(sim.minResourceFee ?? 0) / 1e7, at: Number(got.createdAt) };
    }
    if (got.status === 'FAILED') throw stop('failed', `failed on ledger ${hash}`, hash);
    await sleep(1000);
  }
  throw stop('unknown', `no result yet ${hash}`, hash);
}

/** What both ledgers offer, testnet here and the offline one in ledger.js: call a contract, and create one from uploaded code. */
export const operations = (net, salt = () => S.Keypair.random().rawPublicKey()) => ({
  call: (key, contract, fn, args, note) => net.send(key, S.Operation.invokeContractFunction({ contract, function: fn, args }), false, note),
  create: (key, wasmHash, constructorArgs) => net.send(key, S.Operation.createCustomContract({
    address: S.Address.fromString(key.publicKey()), salt: salt(), constructorArgs, wasmHash: Buffer.from(wasmHash, 'hex'),
  })),
});
export const { call, create } = operations({ send });

/** Calls a contract without a transaction. */
export async function view(contract, fn, args = []) {
  const tx = new S.TransactionBuilder(new S.Account(S.Keypair.random().publicKey(), '0'), { fee: '100', networkPassphrase: NETWORK })
    .addOperation(new S.Contract(contract).call(fn, ...args)).setTimeout(60).build();
  const sim = await server.simulateTransaction(tx);
  if (sim.error) throw refusal(sim.error);
  return S.scValToNative(sim.result.retval);
}

export const balance = (who, token = XLM) => view(token, 'balance', [v.address(who)]);

/** Lets a classic account hold test USDC. Without this a payment to it fails. */
export const trustUsdc = (key) => send(key, S.Operation.changeTrust({ asset: USDC_ASSET }), true);
/** Swaps test XLM for test USDC on Stellar's own exchange, because Circle's faucet asks for a captcha. */
export const buyUsdc = (key, amount) => send(key, [
  S.Operation.changeTrust({ asset: USDC_ASSET }),
  S.Operation.pathPaymentStrictReceive({ sendAsset: S.Asset.native(), sendMax: '9000', destination: key.publicKey(), destAsset: USDC_ASSET, destAmount: String(amount), path: [] }),
], true);
