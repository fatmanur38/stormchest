import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';

export const NETWORK = S.Networks.TESTNET;
export const server = new S.rpc.Server('https://soroban-testnet.stellar.org');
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
  throw new Error('friendbot unavailable');
}

/** The contract's own error number is kept as `code`. */
export function refusal(message) {
  const err = new Error(message.split('\n')[0]);
  err.code = Number(/Error\(Contract, #(\d+)\)/.exec(message)?.[1]);
  return err;
}

/** Simulates, signs, sends and waits. A contract refusal throws with `code`. Classic operations may come as a list. */
export async function send(key, op, classic = false) {
  const builder = new S.TransactionBuilder(await server.getAccount(key.publicKey()), { fee: '10000', networkPassphrase: NETWORK });
  for (const o of [op].flat()) builder.addOperation(o);
  const tx = builder.setTimeout(90).build();
  const sim = classic ? {} : await server.simulateTransaction(tx);
  if (sim.error) throw refusal(sim.error);
  if (!classic) {
    // Rent depends on the ledger the call lands in, so leave room. What is not used is refunded.
    sim.minResourceFee = String(Math.ceil(Number(sim.minResourceFee) * 1.15) + 30000);
    sim.transactionData.setResourceFee(sim.minResourceFee);
  }
  const ready = classic ? tx : S.rpc.assembleTransaction(tx, sim).build();
  ready.sign(key);
  let sent = await server.sendTransaction(ready);
  for (let i = 0; i < 5 && sent.status === 'TRY_AGAIN_LATER'; i++) {
    await sleep(3000);
    sent = await server.sendTransaction(ready);
  }
  if (sent.status !== 'PENDING') throw new Error(`not accepted: ${sent.status} ${sent.errorResult?.toXDR('base64') ?? ''}`);
  for (let i = 0; i < 45; i++) {
    const got = await server.getTransaction(sent.hash).catch(() => ({ status: 'NOT_FOUND' }));
    if (got.status === 'SUCCESS') {
      return { hash: sent.hash, value: got.returnValue && S.scValToNative(got.returnValue), fee: Number(sim.minResourceFee ?? 0) / 1e7, at: Number(got.createdAt) };
    }
    if (got.status === 'FAILED') throw new Error(`failed on ledger ${sent.hash}`);
    await sleep(1000);
  }
  throw new Error(`no result yet ${sent.hash}`);
}

/** What both ledgers offer, testnet here and the offline one in ledger.js: call a contract, and create one from uploaded code. */
export const operations = (net, salt = () => S.Keypair.random().rawPublicKey()) => ({
  call: (key, contract, fn, args) => net.send(key, S.Operation.invokeContractFunction({ contract, function: fn, args })),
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
