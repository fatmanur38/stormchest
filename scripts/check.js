// npm run check : what a reader would trip over. Dead links in the documents, code that is not the deployed code,
// a secret or a missing page in the built site. Reads files only.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const at = (p) => path.join(root, p);
const walk = (dir) => fs.readdirSync(at(dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
const wrong = [];

// GitHub makes a heading's anchor like this.
const anchor = (heading) => heading.toLowerCase().replace(/<[^>]+>|[`*]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
const anchors = (file) => [...fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '').matchAll(/^#+\s+(.+)$/gm)].map((m) => anchor(m[1]));
const documents = [...fs.readdirSync(root).filter((f) => f.endsWith('.md')), ...walk('docs').filter((f) => f.endsWith('.md'))];
for (const file of documents) {
  const text = fs.readFileSync(at(file), 'utf8').replace(/```[\s\S]*?```/g, '');
  for (const [, , target] of [...text.matchAll(/(\]\(|(?:src|href)=")([^)"\s]+)/g)]) {
    if (/^(https?:|mailto:)/.test(target)) continue;
    const [to, hash] = target.split('#');
    const full = to ? path.resolve(path.dirname(at(file)), to) : at(file);
    if (!fs.existsSync(full)) wrong.push(`${file}: ${target} does not exist`);
    else if (hash && full.endsWith('.md') && !anchors(full).includes(hash)) wrong.push(`${file}: ${target} has no such heading`);
  }
}

const deployment = JSON.parse(fs.readFileSync(at('deployment.json')));
for (const [name, { sha256 }] of Object.entries(deployment.code)) {
  if (createHash('sha256').update(fs.readFileSync(at(`wasm/${name}.wasm`))).digest('hex') !== sha256) wrong.push(`wasm/${name}.wasm is not the deployed code`);
}

// The code itself says what built it, so the deployment file must say the same.
for (const name of Object.keys(deployment.code)) {
  const meta = WebAssembly.Module.customSections(new WebAssembly.Module(fs.readFileSync(at(`wasm/${name}.wasm`))), 'contractmetav0').map((s) => Buffer.from(s).toString('latin1')).join();
  const { rustc, sorobanSdk, stellarCli } = deployment.built;
  for (const said of [rustc, `${sorobanSdk}#`, `${stellarCli}#`]) if (!meta.includes(said)) wrong.push(`wasm/${name}.wasm was not built with ${said}`);
}
// The checked copy of the evidence must cover every payment that is claimed.
const verified = new Set(JSON.parse(fs.readFileSync(at('docs/verified.json'))).payments.filter((p) => p.state === 'confirmed').map((p) => p.hash));
for (const p of JSON.parse(fs.readFileSync(at('docs/evidence.json'))).payments) if (!verified.has(p.hash)) wrong.push(`payment ${p.hash.slice(0, 8)} is not in docs/verified.json; run npm run verify:evidence -- --save`);

const secret = /\bS[A-D][A-Z2-7]{54}\b/;
if (fs.existsSync(at('dist'))) {
  for (const page of ['index.html', 'judge/index.html', 'chest/index.html', 'evidence/index.html', 'give/index.html', 'check/index.html']) {
    if (!fs.existsSync(at(`dist/${page}`))) { wrong.push(`the built site has no ${page}`); continue; }
    if (/<!--part:|"~\//.test(fs.readFileSync(at(`dist/${page}`), 'utf8'))) wrong.push(`dist/${page} has an unfilled part`);
  }
  const code = walk('dist').filter((f) => /\.(js|html|css)$/.test(f)).map((f) => fs.readFileSync(at(f), 'utf8')).join('\n');
  if (secret.test(code)) wrong.push('the built site holds a Stellar secret key');
  if (!code.includes(deployment.alerts)) wrong.push('the built site does not name the deployed alerts contract');
}
for (const f of ['lib', 'relayer', 'scripts', 'web', 'runs', 'docs', 'deployments', 'e2e', 'test'].flatMap(walk).filter((x) => /\.(js|json|jsonl|md|html)$/.test(x))) if (secret.test(fs.readFileSync(at(f), 'utf8'))) wrong.push(`${f} holds a Stellar secret key`);

console.log(wrong.length ? wrong.join('\n') : `${documents.length} documents, 3 contract files and the built site are in order.`);
process.exit(wrong.length ? 1 : 0);
