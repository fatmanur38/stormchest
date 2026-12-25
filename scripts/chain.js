import * as S from '@stellar/stellar-sdk';
import crypto from 'node:crypto';
import fs from 'node:fs';

export const NETWORK = S.Networks.TESTNET;
export const server = new S.rpc.Server('https://soroban-testnet.stellar.org');
export const XLM = S.Asset.native().contractId(NETWORK);
const { ScVal, ScMapEntry } = S.xdr;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const v = {
  bytes: (b) => ScVal.scvBytes(Buffer.from(b)),
  u32: (n) => S.nativeToScVal(n, { type: 'u32' }),
  i32: (n) => S.nativeToScVal(n, { type: 'i32' }),
  u64: (n) => S.nativeToScVal(BigInt(n), { type: 'u64' }),
  i128: (n) => S.nativeToScVal(BigInt(n), { type: 'i128' }),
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

/** Simulates, signs, sends and waits. A contract refusal throws with `code`. */
export async function send(key, op) {
  const tx = new S.TransactionBuilder(await server.getAccount(key.publicKey()), { fee: '10000', networkPassphrase: NETWORK })
    .addOperation(op).setTimeout(90).build();
  const sim = await server.simulateTransaction(tx);
  if (sim.error) {
    const err = new Error(sim.error.split('\n')[0]);
    err.code = Number(/Error\(Contract, #(\d+)\)/.exec(sim.error)?.[1]);
    throw err;
  }
  const ready = S.rpc.assembleTransaction(tx, sim).build();
  ready.sign(key);
  const sent = await server.sendTransaction(ready);
  if (sent.status !== 'PENDING') throw new Error(`not accepted: ${sent.status} ${sent.errorResult?.toXDR('base64') ?? ''}`);
  for (let i = 0; i < 45; i++) {
    const got = await server.getTransaction(sent.hash).catch(() => ({ status: 'NOT_FOUND' }));
    if (got.status === 'SUCCESS') {
      return { hash: sent.hash, value: got.returnValue && S.scValToNative(got.returnValue), fee: Number(sim.minResourceFee) / 1e7 };
    }
    if (got.status === 'FAILED') throw new Error(`failed on ledger ${sent.hash}`);
    await sleep(1000);
  }
  throw new Error(`no result yet ${sent.hash}`);
}

export const call = (key, contract, fn, args) => send(key, S.Operation.invokeContractFunction({ contract, function: fn, args }));

export async function deploy(key, name, constructorArgs) {
  const wasm = fs.readFileSync(new URL(`../target/wasm32v1-none/release/${name}.wasm`, import.meta.url));
  await send(key, S.Operation.uploadContractWasm({ wasm }));
  const made = await send(key, S.Operation.createCustomContract({
    address: S.Address.fromString(key.publicKey()), salt: crypto.randomBytes(32), constructorArgs,
    wasmHash: crypto.createHash('sha256').update(wasm).digest(),
  }));
  return made.value;
}

export async function balance(who) {
  const key = S.Keypair.random();
  const tx = new S.TransactionBuilder(new S.Account(key.publicKey(), '0'), { fee: '100', networkPassphrase: NETWORK })
    .addOperation(new S.Contract(XLM).call('balance', v.address(who))).setTimeout(60).build();
  return S.scValToNative((await server.simulateTransaction(tx)).result.retval);
}
