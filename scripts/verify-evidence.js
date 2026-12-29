// npm run verify:evidence            asks Stellar about every payment in docs/evidence.json. Changes nothing.
// npm run verify:evidence -- --save  also writes what was found to docs/verified.json, with today's date,
//                                    so that a copy remains when testnet is reset
//
// Exit codes: 0 every payment is confirmed, 1 one of them is wrong, 3 something could not be checked.
import fs from 'node:fs';
import * as S from '@stellar/stellar-sdk';
import { json } from '../lib/files.js';
import { chestOf, judgePayment } from './proof.js';

const HORIZON = 'https://horizon-testnet.stellar.org';
/** The answer, null when Stellar says there is no such thing, or an error when nobody answered. */
async function ask(path) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(`${HORIZON}${path}`, { signal: AbortSignal.timeout(15000) });
      if (r.status === 404) return null;
      if (r.ok) return await r.json();
      if (r.status !== 429 && r.status < 500) throw Object.assign(new Error(`HTTP ${r.status}`), { final: true });
    } catch (e) { if (e.final || i === 2) throw e; }
    if (i === 2) throw new Error('Stellar’s history server did not answer');
    await new Promise((ok) => setTimeout(ok, 1500 * (i + 1)));
  }
}

const evidence = json('docs/evidence.json');
const deployments = { 1: json('deployments/v1.json'), 2: json('deployments/v2.json'), 3: json('deployments/v3.json'), 4: json('deployment.json') };
const results = [];
let network;
try {
  network = (await ask('/')).network_passphrase;
  if (network !== S.Networks.TESTNET) { console.error(`This server speaks for another network: ${network}`); process.exit(1); }
  const gifts = new Map();
  /** When the money of a chest arrived, from the network and not from our files. */
  const giftTimes = async (chest) => {
    if (!gifts.has(chest.id)) gifts.set(chest.id, Promise.all(chest.donations.map(async (hash) => ({ hash, at: (await ask(`/transactions/${hash}`))?.created_at }))));
    return gifts.get(chest.id);
  };
  for (const p of evidence.payments) {
    let found;
    try {
      const chest = chestOf(deployments[p.version], p.chest);
      const [tx, operations, given] = await Promise.all([ask(`/transactions/${p.hash}`), ask(`/transactions/${p.hash}/operations`), chest ? giftTimes(chest) : []]);
      found = judgePayment(p, chest, tx, operations?._embedded.records ?? [], given);
    } catch (e) { found = { state: 'could not be checked', problems: [e.message] }; }
    results.push({ hash: p.hash, town: p.town, version: p.version, ...found });
    console.log(`${found.state.toUpperCase().padEnd(21)}${p.town}, version ${p.version}, ${p.hash.slice(0, 8)}${found.problems.map((x) => `\n    ${x}`).join('')}`);
  }
} catch (e) { console.log(`COULD NOT BE CHECKED  ${e.message}`); process.exit(3); }

const count = (s) => results.filter((r) => r.state === s).length;
const [good, bad, open] = ['confirmed', 'wrong', 'could not be checked'].map(count);
console.log(`\n${good} confirmed, ${bad} wrong, ${open} could not be checked, on ${network}.`);
if (process.argv.includes('--save') && !bad && !open) {
  fs.writeFileSync(new URL('../docs/verified.json', import.meta.url), `${JSON.stringify({ note: 'What Stellar’s own history server said about each payment on this date. Written by npm run verify:evidence -- --save.', checked: new Date().toISOString(), network, payments: results }, null, 1)}\n`);
  console.log('Saved to docs/verified.json');
}
process.exit(bad ? 1 : open || !results.length ? 3 : 0);
