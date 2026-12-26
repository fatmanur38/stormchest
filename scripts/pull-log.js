// npm run evidence:pull : adds what the hosted relayer has logged since to runs/log.jsonl. Its own copy is lost
// when the host restarts it, so run this before every deployment.
import fs from 'node:fs';

const from = process.argv[2] ?? 'https://stormchest-relayer.onrender.com/log';
const file = new URL('../runs/log.jsonl', import.meta.url);
const r = await fetch(from, { signal: AbortSignal.timeout(60000) });
if (!r.ok) throw new Error(`HTTP ${r.status}`);
const mine = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : [];
const known = new Set(mine);
const fresh = (await r.text()).split('\n').filter((l) => l && !known.has(l) && JSON.parse(l).at);
fs.writeFileSync(file, [...mine, ...fresh].sort((a, b) => JSON.parse(a).at.localeCompare(JSON.parse(b).at)).map((l) => `${l}\n`).join(''));
console.log(`${fresh.length} new lines, ${mine.length + fresh.length} in all.`);
