import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { links, trusted } from '../lib/feeds.js';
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

test('a feed may only name files of its own publisher', () => {
  const canada = 'https://rss.naad-adna.pelmorex.com/';
  const world = 'https://cap-sources.s3.amazonaws.com/py-dmh-es/rss.xml';
  assert.ok(trusted('http://capcp2.naad-adna.pelmorex.com/2026-12-30/a.xml', canada));
  assert.ok(trusted('https://cap-sources.s3.amazonaws.com/py-dmh-es/a.xml', world));
  for (const url of ['http://127.0.0.1/', 'http://169.254.169.254/latest', 'http://localhost:8080/', 'https://cap-sources.s3.amazonaws.com.evil.example/a.xml', 'https://cap-sources.s3.amazonaws.com:8443/a', 'https://a@cap-sources.s3.amazonaws.com/a', 'file:///etc/passwd', 'nonsense']) {
    assert.equal(trusted(url, world), false, url);
    assert.equal(trusted(url, canada), false, url);
  }
  assert.equal(trusted('http://evilnaad-adna.pelmorex.com/a', canada), false);
});

test('a redirect is not followed and an endless answer is cut off', async (t) => {
  const p = await publisher(t, [{ status: 302, headers: { location: 'http://127.0.0.1:1/' } }, { body: 'x'.repeat(2000) }, { body: 'x'.repeat(900) }]);
  const f = fetcher(5000, 1000);
  await assert.rejects(f.get(p.url));
  await assert.rejects(f.get(p.url), (e) => /more than 1000 bytes/.test(e.message) && e.passing === false);
  assert.equal((await f.get(p.url)).length, 900);
});

test('a broken feed of a megabyte is read in a moment', () => {
  const started = performance.now();
  assert.deepEqual(links('<item '.repeat(2e5), false), []);
  assert.deepEqual(links(`href="http:a${'capcp'.repeat(2e5)}`, true), []);
  assert.ok(performance.now() - started < 1500);
  assert.deepEqual(links('<item><link><![CDATA[https://a.example/1?x=1&amp;y=2]]></link></item><item><title>none</title></item>', false), ['https://a.example/1?x=1&y=2']);
  assert.deepEqual(links('<a href="http://capcp2.example/1.xml"/><a href="http://other.example/2.xml"/>', true), ['http://capcp2.example/1.xml']);
});
