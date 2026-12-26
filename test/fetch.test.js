import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { fetcher, retryAfter } from '../relayer/fetch.js';

/** A publisher whose next answers are given in a list. */
async function publisher(t, answers) {
  const asked = [];
  const server = http.createServer((q, r) => {
    asked.push(q.headers['if-none-match']);
    const { status = 200, headers = {}, body = '', hang } = answers.shift();
    if (hang) return;
    r.writeHead(status, headers).end(body);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => { server.closeAllConnections(); server.close(); });
  return { url: `http://127.0.0.1:${server.address().port}/feed`, asked };
}

test('an unchanged feed is not read again, a changed one is, and a stale tag is replaced', async (t) => {
  const p = await publisher(t, [{ headers: { etag: '"a"' }, body: '1' }, { status: 304 }, { headers: { etag: '"b"' }, body: '2' }, { status: 304 }]);
  const f = fetcher();
  const get = () => f.get(p.url, { feed: true });
  assert.equal(String(await get()), '1');
  assert.equal(await get(), null);
  assert.equal(String(await get()), '2');
  assert.equal(await get(), null);
  assert.deepEqual(p.asked, [undefined, '"a"', '"a"', '"b"']);
});

test('a feed with unfinished work is read in full', async (t) => {
  const p = await publisher(t, [{ headers: { etag: '"a"' }, body: '1' }, { headers: { etag: '"a"' }, body: '1' }]);
  const f = fetcher();
  await f.get(p.url, { feed: true });
  f.forget(p.url);
  assert.equal(String(await f.get(p.url, { feed: true })), '1');
  assert.equal(p.asked[1], undefined);
});

test('limits, server trouble and silence pass; a missing file does not', async (t) => {
  const p = await publisher(t, [{ status: 429, headers: { 'retry-after': '120' } }, { status: 503 }, { status: 404 }, { hang: true }]);
  const f = fetcher(1500);
  const fail = () => f.get(p.url).then(() => assert.fail('must fail'), (e) => e);
  const limited = await fail();
  assert.deepEqual([limited.passing, limited.retryAfter], [true, 120]);
  assert.equal((await fail()).passing, true);
  assert.equal((await fail()).passing, false);
  assert.equal((await fail()).passing, true);
});

test('Retry-After may be a number or a date, and never means more than six hours', () => {
  const now = Date.parse('2026-12-26T12:00:00Z');
  assert.deepEqual(['30', 'Sat, 26 Dec 2026 12:01:00 GMT', 'soon', null, '999999'].map((v) => retryAfter(v, now)), [30, 60, 0, 0, 21600]);
});
