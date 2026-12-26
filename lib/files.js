// Reads the replay's files from disk, for Node. The site loads the same files with its bundler.
import fs from 'node:fs';
import { orderOf, signaturesOf } from './replay.js';

const root = new URL('..', import.meta.url);
export const bytes = (path) => fs.readFileSync(new URL(path, root));
export const json = (path) => JSON.parse(bytes(path));
export const issuers = json('issuers.json');
export const wasm = Object.fromEntries(['ledger', 'alerts', 'chest', 'grace'].map((n) => [n, bytes(`wasm/${n}.wasm`)]));
const order = orderOf(json('fixtures/issuers.json'), issuers);
export const fixture = (name) => ({ document: bytes(`fixtures/${name}/document.xml`), signatures: signaturesOf(bytes(`fixtures/${name}/signatures.bin`), order) });
