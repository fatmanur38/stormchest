// A wallet keeps its key to itself, so what it hands back is checked before anything is sent.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as S from '@stellar/stellar-sdk';
import { NETWORK, send, server } from '../lib/chain.js';

const me = S.Keypair.random();
const pay = (amount) => S.Operation.payment({ destination: S.Keypair.random().publicKey(), asset: S.Asset.native(), amount });
const wallet = (change) => ({ publicKey: () => me.publicKey(), signTransaction: async (xdr) => { const tx = change(S.TransactionBuilder.fromXDR(xdr, NETWORK)); return tx.toXDR(); } });
const signed = (tx) => { tx.sign(me); return tx; };

test('only the very transaction that was shown to the wallet is sent, and only signed', async (t) => {
  const sent = [];
  t.mock.method(server, 'getAccount', async () => new S.Account(me.publicKey(), '1'));
  t.mock.method(server, 'sendTransaction', async (tx) => { sent.push(tx); return { status: 'ERROR' }; });

  const other = () => signed(new S.TransactionBuilder(new S.Account(me.publicKey(), '1'), { fee: '100', networkPassphrase: NETWORK }).addOperation(pay('9')).setTimeout(60).build());
  await assert.rejects(send(wallet(other), pay('1'), true), { kind: 'changed' });
  await assert.rejects(send(wallet((tx) => tx), pay('1'), true), { kind: 'changed' });
  assert.equal(sent.length, 0);

  // The honest wallet gets as far as the network, which here turns everything away.
  await assert.rejects(send(wallet(signed), pay('1'), true), (e) => e.kind !== 'changed');
  assert.equal(sent.length, 1);
  assert.equal(sent[0].signatures.length, 1);
});
