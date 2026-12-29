// node scripts/deploy.js : deploys the contracts of wasm/ and the standing chests on testnet, enrols the
// invented homes of relayer/homes.json and writes deployment.json. Safe to run again after a break.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import * as S from '@stellar/stellar-sdk';
import { XLM, account, send, server } from '../lib/chain.js';
import { confirm, createAlerts, donate, enrol, openChest } from '../lib/stormchest.js';
import { COUNTRIES } from '../lib/countries.js';
import { FOR_FISHERS, FOR_HOMES } from '../lib/hazards.js';

const root = new URL('..', import.meta.url);
const read = (path) => fs.readFileSync(new URL(path, root));
const file = new URL('deployment.json', root);
const git = (...args) => execFileSync('git', args, { cwd: root }).toString().trim();
const d = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {
  network: 'testnet', version: 4, earlier: ['deployments/v1.json', 'deployments/v2.json', 'deployments/v3.json'], started: new Date().toISOString(), commit: git('rev-parse', 'HEAD'),
  startLedger: (await server.getLatestLedger()).sequence, code: {}, chests: {},
  // scripts/check.js compares this with what the compiled files say of themselves.
  built: { rustc: '1.98.1', sorobanSdk: '28.0.0', stellarCli: '28.0.0', target: 'wasm32v1-none', source: 'github:fatmanur38/stormchest' },
};
const save = () => fs.writeFileSync(file, `${JSON.stringify(d, null, 1)}\n`);

async function secret(name) {
  const path = new URL(`.keys/${name}`, root);
  if (fs.existsSync(path)) return S.Keypair.fromSecret(fs.readFileSync(path, 'utf8').trim());
  const key = await account();
  fs.mkdirSync(new URL('.keys/', root), { recursive: true });
  fs.writeFileSync(path, key.secret(), { mode: 0o600 });
  return key;
}

const deployer = await secret('deployer');
for (const name of ['alerts', 'chest', 'grace']) {
  if (d.code[name]) continue;
  const wasm = read(`wasm/${name}.wasm`);
  const { hash } = await send(deployer, S.Operation.uploadContractWasm({ wasm }));
  d.code[name] = { sha256: crypto.createHash('sha256').update(wasm).digest('hex'), uploaded: hash };
  save();
}
if (!d.alerts) {
  const { value, hash, at } = await createAlerts(deployer, d.code.alerts.sha256, JSON.parse(read('issuers.json')));
  Object.assign(d, { alerts: value, alertsCreated: { hash, at: new Date(at * 1000).toISOString() } });
  save();
}
console.log('alerts', d.alerts);

const places = JSON.parse(read('relayer/homes.json'));
// Canada: the government's own key. Elsewhere: the key of alert-hub.org.
// "Future" is accepted because help before the danger arrives is the point.
const STANDING = {
  'homes-canada': { name: 'Homes in Canada', signers: 0b010, hazards: FOR_HOMES },
  // The name on Stellar is from before Mozambique, the 28th country, and cannot be changed.
  'homes-world': { name: 'Homes in 27 countries', signers: 0b001, hazards: FOR_HOMES },
  fishers: { name: 'Fishing families', signers: 0b001, hazards: FOR_FISHERS },
};
await Promise.all(Object.entries(STANDING).map(async ([key, rules]) => {
  const c = (d.chests[key] ??= { ...rules, homes: [] });
  const [organiser, witness] = [await secret(`organiser-${key}`), await secret(`witness-${key}`)];
  if (!c.id) {
    const made = await openChest(organiser, d.code.chest.sha256, {
      ...rules, witness: witness.publicKey(), token: XLM, alerts: d.alerts, urgency: 2, amount: 5e7, payments: 10, cooldown: 86400, dailyLimit: 2e10, closes: Date.UTC(2027, 2, 31) / 1000,
    });
    Object.assign(c, { id: made.value, created: made.hash });
    save();
  }
  c.donations ??= [];
  while (c.donations.length < 2) { c.donations.push((await donate(await account(), c.id, 9e10)).hash); save(); }
  const waiting = places[key].slice(c.homes.length);
  // The people are invented, so their accounts are made here and nobody holds the keys.
  const payees = waiting.map(() => S.Keypair.random().publicKey());
  for (let i = 0; i < payees.length; i += 50) {
    await send(organiser, payees.slice(i, i + 50).map((destination) => S.Operation.createAccount({ destination, startingBalance: '1.5' })), true);
  }
  for (const [i, [town, lat, lon, letters]] of waiting.entries()) {
    const country = COUNTRIES[letters];
    const home = crypto.createHash('sha256').update(`stormchest invented home: ${key}, ${town}`).digest();
    const { at, hash } = await enrol(organiser, c.id, home, [lat, lon, country], payees[i]);
    // Until the witness has confirmed it, `since` is only when it was written down.
    c.homes.push({ id: home.toString('hex'), town, lat, lon, country, payee: payees[i], since: at, enrolled: hash });
    save();
  }
  // The second person vouches for the homes, thirty in one call. A home counts from then on.
  for (let open = c.homes.filter((h) => !h.confirmed); open.length; open = c.homes.filter((h) => !h.confirmed)) {
    const part = open.slice(0, 30);
    const { at, hash } = await confirm(witness, c.id, part.map((h) => Buffer.from(h.id, 'hex')));
    for (const h of part) Object.assign(h, { since: at, confirmed: hash });
    save();
  }
  console.log(key, c.id, c.homes.length, 'homes');
}));
d.finished = new Date().toISOString();
save();
