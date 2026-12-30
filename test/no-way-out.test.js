// Nobody can take the money of a chest, change its rules or replace its code. If a function for that is ever
// added, this fails. CI builds the source again and compares every byte, so the files in wasm/ are the source.
import assert from 'node:assert/strict';
import test from 'node:test';
import { bytes, wasm } from '../lib/files.js';
import { FUNCTIONS, functionsOf } from '../lib/proof.js';

for (const [name, functions] of Object.entries(FUNCTIONS)) {
  test(`the ${name} contract offers exactly the functions we name`, () => assert.deepEqual(functionsOf(wasm[name]), functions));
}

test('money leaves a chest in two places only: to an enrolled home, and back to its donor', () => {
  const source = String(bytes('contracts/chest/src/lib.rs'));
  const moves = [...source.matchAll(/\.(transfer\w*|approve|burn\w*)\(([^;]*)\);/g)].map((m) => `${m[1]}: ${m[2].replace(/[&\s]/g, '')}`);
  assert.deepEqual(moves, ['transfer: donor,e.current_contract_address(),amount', 'transfer: e.current_contract_address(),home.payee,rules.amount', 'transfer: this,donor,amount']);
});

test('no contract can replace its own code, call an unnamed contract or be told new rules', () => {
  for (const name of ['alerts', 'chest', 'grace']) {
    const source = String(bytes(`contracts/${name}/src/lib.rs`)).split('#[cfg(test)]')[0];
    assert.doesNotMatch(source, /update_current_contract|invoke_contract|authorize_as_current_contract/, name);
  }
  const chest = String(bytes('contracts/chest/src/lib.rs'));
  assert.equal(chest.match(/set\(&Key::Rules/g)?.length, 1, 'the rules are written once, by the constructor');
});
