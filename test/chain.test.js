import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { connect, refusal } from '../lib/chain.js';
import { REASONS, explained } from '../lib/stormchest.js';

test('an error of the RPC server is never taken for a refusal by a contract', async (t) => {
  const server = http.createServer((q, r) => r.setHeader('content-type', 'application/json').end(JSON.stringify({ jsonrpc: '2.0', id: 1, error: { code: -32603, message: 'internal' } })));
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => { server.closeAllConnections(); server.close(); });
  for (const url of [`http://127.0.0.1:${server.address().port}`, 'http://127.0.0.1:1']) {
    const e = await connect(url, { allowHttp: true }).getLatestLedger().then(() => assert.fail('must fail'), (x) => x);
    assert.ok(e instanceof Error);
    assert.deepEqual([e.code, e.kind], [undefined, 'away']);
  }
});

test('the same number from the token and from the alerts contract gets its own reason', async () => {
  const ten = () => refusal('HostError: Error(Contract, #10)');
  const over = async () => { throw refusal('Error(Contract, #10)'); };
  assert.match(REASONS[(await explained(ten(), over)).code], /withdrew/);
  assert.match(REASONS[(await explained(ten(), async () => ({}))).code], /does not hold enough/);
  assert.match(REASONS[(await explained(refusal('Error(Contract, #13)'), over)).code], /cannot hold this token/);
  await assert.rejects(explained(ten(), async () => { throw new Error('fetch failed'); }), /fetch failed/);
});
