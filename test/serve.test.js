import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { page } from '../relayer/serve.js';

test('the hosted relayer says how it is doing, and nothing secret', async () => {
  page.listen(0);
  await once(page, 'listening');
  try {
    const r = await fetch(`http://localhost:${page.address().port}/`);
    assert.equal(r.status, 200);
    assert.deepEqual(Object.keys(await r.json()), ['version', 'state', 'lastRound', 'started', 'feeds', 'feedsAnswering', 'lastRecorded', 'lastPaid', 'paymentsWaiting']);
    const log = await fetch(`http://localhost:${page.address().port}/log`);
    assert.equal(log.status, 200);
    for (const line of (await log.text()).split('\n').filter(Boolean)) assert.ok(JSON.parse(line).at);
  } finally { page.close(); page.closeAllConnections(); }
});
