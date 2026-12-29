// npm run evidence:pull : adds what the hosted relayer has logged since to runs/log.jsonl. Its own copy is lost
// when the host restarts it, so run this before every deployment.
import fs from 'node:fs';

const from = process.argv[2] ?? 'https://stormchest-relayer.onrender.com/log';
const file = new URL(process.argv[3] ?? '../runs/log.jsonl', import.meta.url);
const r = await fetch(from, { signal: AbortSignal.timeout(60000) });
if (!r.ok) throw new Error(`HTTP ${r.status}`);
const mine = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : [];
// A relayer that starts afresh meets the same messages again, so the same news about the same message counts once.
const same = (line) => { const { what, url, alert, info, chest, home, at } = JSON.parse(line); return url || alert ? JSON.stringify([what, url, alert, info, chest, home]) : JSON.stringify([what, at, line]); };
const known = new Set(mine.map(same));
const fresh = (await r.text()).split('\n').filter((l) => l && !known.has(same(l)) && known.add(same(l)));
fs.writeFileSync(file, [...mine, ...fresh].sort((a, b) => JSON.parse(a).at.localeCompare(JSON.parse(b).at)).map((l) => `${l}\n`).join(''));
console.log(`${fresh.length} new lines, ${mine.length + fresh.length} in all.`);
