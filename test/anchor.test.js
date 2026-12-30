// Taking money out through an anchor, without the network: what we refuse to sign or send.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as S from '@stellar/stellar-sdk';
import { addresses, signIn, transfer } from '../lib/anchor.js';
import { NETWORK, USDC_ASSET } from '../lib/chain.js';

const DOMAIN = 'anchor.example';
const toml = (more = {}) => Object.entries({ SIGNING_KEY: 'G1', WEB_AUTH_ENDPOINT: 'https://anchor.example/auth', TRANSFER_SERVER_SEP0024: 'https://anchor.example/sep24', NETWORK_PASSPHRASE: NETWORK, ...more }).filter(([, v]) => v).map(([k, v]) => `${k} = "${v}"`).join('\n');

test('an anchor must publish all its addresses, and be on our network', () => {
  assert.equal(addresses(`TRANSFER_SERVER = "https://other.example"\n${toml()}`).transfer, 'https://anchor.example/sep24');
  assert.throws(() => addresses(toml({ TRANSFER_SERVER_SEP0024: '' })), /does not publish its transfer/);
  assert.throws(() => addresses(toml({ NETWORK_PASSPHRASE: S.Networks.PUBLIC })), /another network/);
});

test('only a challenge signed by the anchor itself is answered', async (t) => {
  const [anchor, thief, home] = [1, 2, 3].map(() => S.Keypair.random());
  const at = addresses(toml({ SIGNING_KEY: anchor.publicKey() }));
  let signer = anchor;
  let account = home;
  let returned;
  t.mock.method(globalThis, 'fetch', async (url, { method, body } = {}) => {
    if (method === 'POST') { returned = JSON.parse(body).transaction; return Response.json({ token: 'yes' }); }
    return Response.json({ transaction: S.WebAuth.buildChallengeTx(signer, account.publicKey(), DOMAIN, 300, NETWORK, new URL(url).host) });
  });
  assert.equal(await signIn(at, DOMAIN, home), 'yes');
  assert.equal(S.TransactionBuilder.fromXDR(returned, NETWORK).signatures.length, 2);
  returned = undefined;
  signer = thief;
  await assert.rejects(signIn(at, DOMAIN, home));
  signer = anchor;
  account = thief;
  await assert.rejects(signIn(at, DOMAIN, home), /another account/);
  assert.equal(returned, undefined, 'nothing was signed and sent back');
});

test('the money goes where the anchor said, with its memo, and only in the amount we meant', () => {
  const to = S.Keypair.random().publicKey();
  const t = { withdraw_anchor_account: to, withdraw_memo: '42', withdraw_memo_type: 'id', amount_in: '10' };
  const { memo, payment } = transfer(t, USDC_ASSET, 10);
  assert.deepEqual([memo.type, memo.value], ['id', '42']);
  assert.equal(S.Operation.fromXDRObject(payment).destination, to);
  assert.throws(() => transfer({ ...t, amount_in: '11' }, USDC_ASSET, 10), /expects 11/);
  assert.throws(() => transfer({ ...t, withdraw_memo: undefined }, USDC_ASSET, 10), /where to send/);
  assert.throws(() => transfer({ ...t, withdraw_memo_type: 'odd' }, USDC_ASSET, 10), /unknown kind/);
});
