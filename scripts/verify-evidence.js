// npm run verify:evidence            asks Stellar about every payment in docs/evidence.json, and whether the contracts
//                                    run the code in wasm/. Changes nothing.
// npm run verify:evidence -- --save  also writes what was found to docs/verified.json, with today's date,
//                                    so that a copy remains when testnet is reset
//
// Exit codes: 0 everything is confirmed, 1 something is wrong, 3 something could not be checked.
import fs from 'node:fs';
import * as S from '@stellar/stellar-sdk';
import { server } from '../lib/chain.js';
import { json } from '../lib/files.js';
import { checkCode, checkPayments } from '../lib/proof.js';

const evidence = json('docs/evidence.json');
const now = json('deployment.json');
const deployments = { 1: json('deployments/v1.json'), 2: json('deployments/v2.json'), 3: json('deployments/v3.json'), 4: now };
const results = [];
const codes = [];
const line = (state, text, problems) => console.log(`${state.toUpperCase().padEnd(21)}${text}${problems.map((x) => `\n    ${x}`).join('')}`);
try {
  for (const [name, id] of [['alerts', now.alerts], ...Object.values(now.chests).map((c) => ['chest', c.id])]) {
    const got = await checkCode(server, id, name, now.code[name].sha256).catch((e) => ({ state: 'could not be checked', problems: [e.message] }));
    codes.push(got);
    line(got.state, `The code of ${id.slice(0, 8)}, functions: ${(got.functions ?? []).filter((f) => f !== '__constructor').join(', ')}`, got.problems);
  }
  for await (const { payment: p, ...found } of checkPayments(evidence.payments, deployments)) {
    results.push({ hash: p.hash, town: p.town, version: p.version, ...found });
    line(found.state, `${p.town}, version ${p.version}, ${p.hash.slice(0, 8)}`, found.problems);
  }
} catch (e) { console.log(`COULD NOT BE CHECKED  ${e.message}`); process.exit(e.final ? 1 : 3); }

const count = (list, s) => list.filter((r) => r.state === s).length;
const [good, bad, open] = ['confirmed', 'wrong', 'could not be checked'].map((s) => count(results, s));
const [codeBad, codeOpen] = ['wrong', 'could not be checked'].map((s) => count(codes, s));
console.log(`\n${good} payments confirmed, ${bad} wrong, ${open} could not be checked. ${count(codes, 'confirmed')} of ${codes.length} contracts run the code of this repository. On ${S.Networks.TESTNET}.`);
if (process.argv.includes('--save') && !bad && !open) {
  fs.writeFileSync(new URL('../docs/verified.json', import.meta.url), `${JSON.stringify({ note: 'What Stellar’s own history server said about each payment on this date. Written by npm run verify:evidence -- --save.', checked: new Date().toISOString(), network: S.Networks.TESTNET, payments: results }, null, 1)}\n`);
  console.log('Saved to docs/verified.json');
}
process.exit(bad || codeBad ? 1 : open || codeOpen || !results.length ? 3 : 0);
