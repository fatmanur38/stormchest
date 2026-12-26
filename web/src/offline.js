// Loads what the replay and the simulation need: the contract code, the host that runs it, and the signed alerts.
import { Buffer } from 'buffer';
import issuers from '../../issuers.json';
import fixtureIssuers from '../../fixtures/issuers.json';
import ledger from '../../wasm/ledger.wasm?url';
import alerts from '../../wasm/alerts.wasm?url';
import chest from '../../wasm/chest.wasm?url';
import grace from '../../wasm/grace.wasm?url';
import { orderOf, signaturesOf } from '../../lib/replay.js';

const documents = import.meta.glob('../../fixtures/*/document.xml', { query: '?url', import: 'default', eager: true });
const signatures = import.meta.glob('../../fixtures/*/signatures.bin', { query: '?url', import: 'default', eager: true });
const order = orderOf(fixtureIssuers, issuers);
const get = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
};

let files;
/** Fetched once. The host is compiled once too, so each new ledger starts at once. */
export const loadFiles = () => (files ??= (async () => {
  const names = { ledger, alerts, chest, grace };
  const all = Object.fromEntries(await Promise.all(Object.entries(names).map(async ([n, url]) => [n, await get(url)])));
  all.ledger = await WebAssembly.compile(all.ledger);
  return all;
})().catch((e) => { files = undefined; throw e; }));

const kept = new Map();
export async function loadFixture(name) {
  if (!kept.has(name)) kept.set(name, { document: await get(documents[`../../fixtures/${name}/document.xml`]), signatures: signaturesOf(await get(signatures[`../../fixtures/${name}/signatures.bin`]), order) });
  return kept.get(name);
}
export { issuers };
