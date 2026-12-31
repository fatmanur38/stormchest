import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as S from '@stellar/stellar-sdk';
import { v } from '../lib/chain.js';
import { EARLIER, isOurs, judgePayment } from '../lib/proof.js';

const CHEST = 'CDTZCEXORHMTWZF2WPB7N5V76ZO45T4UUSV6AP3OOIKTE42XROQJYL5E';
const [payee, other] = [1, 2].map((n) => S.Keypair.fromRawEd25519Seed(Buffer.alloc(32, n)).publicKey());
const [home, alert] = [Buffer.alloc(32, 7), Buffer.alloc(32, 8)].map((b) => b.toString('hex'));
const chest = { id: CHEST, homes: [{ id: home, town: 'A', payee, since: 1 }] };
const said = { chest: CHEST, homeId: home, alertId: alert, amount: 5, sent: '2026-12-26T12:00:00Z' };
const tx = { successful: true, ledger: 1, created_at: 'x', fee_charged: '100' };
const call = ({ fn = 'pay', to = payee, amount = '5.0000000', about = alert } = {}) => [{
  type: 'invoke_host_function',
  parameters: [v.address(CHEST), S.xdr.ScVal.scvSymbol(fn), v.bytes(Buffer.from(about, 'hex')), v.u32(0), v.list([v.bytes(Buffer.from(home, 'hex'))])].map((x) => ({ value: x.toXDR('base64') })),
  asset_balance_changes: [{ asset_type: 'native', type: 'transfer', from: CHEST, to, amount }],
}];
const early = [{ hash: 'g', at: '2026-12-20T00:00:00Z' }];
const state = (...a) => judgePayment(said, chest, ...a).state;

test('a payment is confirmed only when the chest, the alert, the home, the amount and the time of the gift all fit', () => {
  assert.equal(state(tx, call(), early), 'confirmed');
  assert.equal(state({ ...tx, successful: false }, call(), early), 'wrong');
  assert.equal(state(tx, call({ fn: 'donate' }), early), 'wrong');
  assert.equal(state(tx, call({ to: other }), early), 'wrong');
  assert.equal(state(tx, call({ amount: '4.0000000' }), early), 'wrong');
  assert.equal(state(tx, call({ about: home }), early), 'wrong');
  assert.equal(state(tx, call(), [{ hash: 'g', at: '2026-12-26T12:00:01Z' }]), 'wrong');
});

test('what the network no longer knows is said to be unchecked, not confirmed and not wrong', () => {
  assert.equal(state(null, [], early), 'could not be checked');
  assert.equal(state(tx, call(), [{ hash: 'g', at: undefined }]), 'could not be checked');
});

test('only our own chest code is taken for a chest', async () => {
  const read = (v) => JSON.parse(fs.readFileSync(new URL(`../${v}.json`, import.meta.url))).code.chest.sha256;
  const now = read('deployment');
  assert.deepEqual(EARLIER, ['v2', 'v3'].map((v) => read(`deployments/${v}`)));
  const server = (type, hash) => ({ getContractInstance: async () => ({ executable: { type, value: { value: Buffer.from(hash, 'hex') } } }) });
  for (const hash of [now, ...EARLIER]) assert.equal(await isOurs(server('contractExecutableWasm', hash), 'C', now), true);
  assert.equal(await isOurs(server('contractExecutableWasm', 'ab'.repeat(32)), 'C', now), false);
  // Code that is only pointed to can be exchanged later, and a token is no chest.
  assert.equal(await isOurs(server('contractExecutableExternalRef', now), 'C', now), false);
  assert.equal(await isOurs(server('contractExecutableStellarAsset', now), 'C', now), false);
  await assert.rejects(isOurs({ getContractInstance: async () => { throw new Error('busy'); } }, 'C', now));
});
