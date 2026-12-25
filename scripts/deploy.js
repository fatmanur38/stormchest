// node scripts/deploy.js : deploys the alerts contract and two standing chests on testnet,
// and enrols the invented homes of relayer/homes.json. Writes deployment.json. Safe to run again after a break.
import crypto from 'node:crypto';
import fs from 'node:fs';
import * as S from '@stellar/stellar-sdk';
import { XLM, account, create, send, v } from '../lib/chain.js';
import { donate, enrol, openChest } from '../lib/stormchest.js';

const root = new URL('..', import.meta.url);
const file = new URL('deployment.json', root);
const d = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { network: 'testnet', chests: {} };
const save = () => fs.writeFileSync(file, `${JSON.stringify(d, null, 1)}\n`);
const step = async (name, action) => { if (d[name] === undefined) { d[name] = await action(); save(); } };

async function secret(name) {
  const path = new URL(`.keys/${name}`, root);
  if (fs.existsSync(path)) return S.Keypair.fromSecret(fs.readFileSync(path, 'utf8').trim());
  const key = await account();
  fs.mkdirSync(new URL('.keys/', root), { recursive: true });
  fs.writeFileSync(path, key.secret(), { mode: 0o600 });
  return key;
}
async function upload(key, name) {
  const wasm = fs.readFileSync(new URL(`target/wasm32v1-none/release/${name}.wasm`, root));
  await send(key, S.Operation.uploadContractWasm({ wasm }));
  return crypto.createHash('sha256').update(wasm).digest('hex');
}

const issuers = JSON.parse(fs.readFileSync(new URL('issuers.json', root)));
const [organiser] = [await secret('organiser'), await secret('relayer')];
await step('alertsWasm', () => upload(organiser, 'stormchest_alerts'));
await step('chestWasm', () => upload(organiser, 'stormchest_chest'));
await step('alerts', async () => (await create(organiser, d.alertsWasm, [v.list(issuers.map((i) => v.struct({
  name: v.bytes(i.name), modulus: v.bytes(Buffer.from(i.modulus, 'hex')), before: v.bytes(i.before), after: v.bytes(i.after), prefix: v.bytes(i.prefix),
})))])).value);
console.log('alerts', d.alerts);

const places = JSON.parse(fs.readFileSync(new URL('relayer/homes.json', root)));
// Canada: the government's own key. Elsewhere: the key of the WMO-linked alert hub.
for (const [name, signers] of [['canada', 0b010], ['world', 0b001]]) {
  const c = (d.chests[name] ??= { homes: [] });
  if (!c.id) {
    c.id = (await openChest(organiser, d.chestWasm, {
      token: XLM, alerts: d.alerts, signers, amount: 5e7, payments: 10, cooldown: 3 * 86400, dailyLimit: 2e10, closes: Date.UTC(2027, 2, 31) / 1000,
    })).value;
    save();
  }
  c.donations ??= [];
  while (c.donations.length < 2) { c.donations.push((await donate(await account(), c.id, 9e10)).hash); save(); }
  console.log(name, c.id);
  for (const [town, lat, lon] of places[name].slice(c.homes.length)) {
    const payee = S.Keypair.random().publicKey();
    await send(organiser, S.Operation.createAccount({ destination: payee, startingBalance: '1.5' }), true);
    const home = crypto.createHash('sha256').update(`stormchest invented home: ${name}, ${town}`).digest();
    const { at } = await enrol(organiser, c.id, home, [lat, lon], payee).catch((e) => { if (e.code === 5) return { at: 0 }; throw e; });
    c.homes.push({ id: home.toString('hex'), town, lat, lon, payee, since: at });
    save();
  }
  console.log(name, c.homes.length, 'homes');
}
