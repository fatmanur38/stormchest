// A private ledger for one visitor, offline. It runs the contracts' own bytes inside Stellar's
// contract host (see ledger/src/lib.rs), so its answers come from the deployed code, not from a copy.
// The clock is ours to set, which is what makes a past alert repeatable.
import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';
import { operations, refusal } from './chain.js';

const { xdr } = S;
const ONE = 10000000n;

/** The few system calls the compiled host asks for. It gets no files, no network and no real clock. */
function system(memory) {
  const view = () => new DataView(memory().buffer);
  return { wasi_snapshot_preview1: {
    random_get(at, length) { crypto.getRandomValues(new Uint8Array(memory().buffer, at, length)); return 0; },
    environ_sizes_get(count, size) { view().setUint32(count, 0, true); view().setUint32(size, 0, true); return 0; },
    environ_get: () => 0,
    fd_write(_fd, list, count, written) {
      let [text, total] = ['', 0];
      for (let i = 0; i < count; i++) {
        const [at, length] = [view().getUint32(list + i * 8, true), view().getUint32(list + i * 8 + 4, true)];
        text += new TextDecoder().decode(new Uint8Array(memory().buffer, at, length));
        total += length;
      }
      view().setUint32(written, total, true);
      console.error(text);
      return 0;
    },
    proc_exit(code) { throw new Error(`the offline ledger stopped with ${code}`); },
  } };
}

/** `module` is wasm/ledger.wasm, as bytes or compiled. Resolves to an empty ledger set to `now`. */
export async function openLedger(module, now) {
  let host;
  const made = await WebAssembly.instantiate(module, system(() => host.memory));
  host = (made.instance ?? made).exports;
  host._initialize?.();
  host.reset();

  let names = 0;
  let calls = 0;
  const give = (bytes) => {
    const at = host.room(bytes.length);
    new Uint8Array(host.memory.buffer, at, bytes.length).set(bytes);
    return [at, bytes.length];
  };
  const take = (packed) => new TextDecoder().decode(new Uint8Array(host.memory.buffer, Number(packed >> 32n), Number(packed & 0xffffffffn)));
  const put = (data) => {
    const entry = new xdr.LedgerEntry({ lastModifiedLedgerSeq: 1, data, ext: xdr.LedgerEntryExt.v0() });
    if (!host.put(...give(entry.toXDR()))) throw new Error('the offline ledger did not take this entry');
  };

  function run(key, op, keep) {
    // Contract addresses depend on a random salt; the counter keeps every run the same.
    const seed = Buffer.alloc(32);
    seed.writeUInt32BE(++calls, 28);
    const input = Buffer.concat([seed, key.xdrAccountId().toXDR(), op.body.invokeHostFunctionOp.hostFunction.toXDR()]);
    const got = JSON.parse(take(host.invoke(...give(input), BigInt(ledger.now), keep ? 1 : 0)));
    if (got.error) throw refusal(got.code ? `Error(Contract, #${got.code})` : got.error);
    return {
      value: S.scValToNative(xdr.ScVal.fromXDR(got.value, 'hex')), at: ledger.now, cpu: got.cpu, writeBytes: got.writeBytes,
      events: got.events.map((e) => xdr.ContractEvent.fromXDR(e, 'hex')),
    };
  }

  const nobody = S.Keypair.fromRawEd25519Seed(Buffer.alloc(32, 250));
  const ledger = {
    /** Seconds since 1970, as the contracts see it. */
    now,
    /** A funded account. The same order of calls always gives the same addresses. */
    account(balance = 10000n * ONE) {
      const seed = Buffer.alloc(32, ++names);
      // One byte repeats after 255 accounts.
      if (names > 255) seed.writeUInt32BE(names);
      const key = S.Keypair.fromRawEd25519Seed(seed);
      put(xdr.LedgerEntryData.account(new xdr.AccountEntry({
        accountId: key.xdrAccountId(), balance, seqNum: 1n, numSubEntries: 0, inflationDest: null, flags: 0, homeDomain: '',
        thresholds: Buffer.from([1, 0, 0, 0]), signers: [], ext: xdr.AccountEntryExt.v0(),
      })));
      return key;
    },
    /** Uploads contract code and returns its hash. */
    upload: (key, wasm) => Buffer.from(run(key, S.Operation.uploadContractWasm({ wasm }), true).value).toString('hex'),
    /** The network's own token contract for `asset`. */
    token: (key, asset) => run(key, S.Operation.createStellarAssetContract({ asset }), true).value,
    send: async (key, op) => run(key, op, true),
    view: async (contract, fn, args = []) => run(nobody, S.Operation.invokeContractFunction({ contract, function: fn, args }), false).value,
  };
  let salts = 0;
  Object.assign(ledger, operations(ledger, () => Buffer.alloc(32, ++salts)));
  return ledger;
}
