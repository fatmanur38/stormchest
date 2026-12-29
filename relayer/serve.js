// npm run relay:serve : the relayer with a small page that says how it is doing, for hosts that expect a web service.
// STAY_AWAKE_UNTIL, a date, asks its own public address every ten minutes until then, because a free host
// stops a service that nobody visits. It has an end because such hosts give an account limited hours.
import fs from 'node:fs';
import http from 'node:http';

const { PORT = 10000, RENDER_EXTERNAL_URL: address, STAY_AWAKE_UNTIL } = process.env;
const file = new URL('../runs/status.json', import.meta.url);
const log = new URL('../runs/log.jsonl', import.meta.url);
const started = new Date().toISOString();
const { version } = JSON.parse(fs.readFileSync(new URL('../deployment.json', import.meta.url)));

/** Always 200 while the process lives. A quiet feed is no reason for the host to restart it. */
export const answer = () => {
  const s = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { state: 'Starting', at: null, feeds: {} };
  const late = s.at && Date.now() - Date.parse(s.at) > 600000;
  const feeds = Object.values(s.feeds);
  return { version, state: late ? 'Stopped' : s.state, lastRound: s.at, started, feeds: feeds.length, feedsAnswering: feeds.filter((f) => !f.failures).length, lastRecorded: s.lastRecorded ?? null, lastPaid: s.lastPaid ?? null, paymentsWaiting: s.waiting?.length ?? 0 };
};
/** `/log` is what the evidence is counted from. It holds public alerts and transactions only. */
export const page = http.createServer((req, res) => {
  if (req.url === '/log') {
    res.writeHead(200, { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' });
    res.end(fs.existsSync(log) ? fs.readFileSync(log) : '');
    return;
  }
  res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': '*' });
  res.end(JSON.stringify(answer(), null, 1));
});

if (process.argv[1] === new URL(import.meta.url).pathname) {
  page.listen(PORT);
  const until = Date.parse(STAY_AWAKE_UNTIL ?? '');
  if (address && until) setInterval(() => { if (Date.now() < until) fetch(address, { signal: AbortSignal.timeout(20000) }).catch((e) => console.log('own address did not answer', e.message)); }, 600000);
  await import('./run.js');
}
