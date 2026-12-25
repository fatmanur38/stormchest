// Real published files, byte for byte. The contract tests in contracts/ cover the other side.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { read } from '../lib/cap.js';
import { inside } from '../lib/stormchest.js';

const issuers = JSON.parse(fs.readFileSync(new URL('../issuers.json', import.meta.url)));
const file = (name) => fs.readFileSync(new URL(`published/${name}.xml`, import.meta.url));

for (const [name, signers] of [['paraguay-storm', [0]], ['iran-persian', [0]], ['madagascar', [0]], ['canada-two-signatures', [1, 2]]]) {
  test(`${name}: canonical text matches what the publisher signed`, () => {
    const alert = read(file(name), issuers);
    assert.deepEqual(alert.signatures.map((s) => s.issuer).sort(), signers);
    assert.ok(alert.infos.length > 0 && alert.sent > 0);
  });
}
test('a changed file is refused', () => {
  const changed = file('paraguay-storm').toString().replace('Severe', 'Extreme');
  assert.throws(() => read(Buffer.from(changed), issuers), /hash does not match/);
});
test('a changed signature is refused', () => {
  const changed = file('paraguay-storm').toString().replace(/(SignatureValue[^>]*>\s*)(.)/, (_, a, b) => a + (b === 'A' ? 'B' : 'A'));
  assert.throws(() => read(Buffer.from(changed), issuers), /unknown key/);
});
test('an unknown key is refused', () => {
  assert.throws(() => read(file('paraguay-storm'), issuers.slice(1)), /unknown key/);
});
test('an unsigned file is refused', () => {
  assert.throws(() => read(Buffer.from(file('paraguay-storm').toString().replace(/<ds:Signature[ >][\s\S]*<\/ds:Signature>/, '')), issuers), /unsigned/);
});
test('point in polygon', () => {
  const square = [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]];
  assert.ok(inside([5, 5], square) && !inside([5, 11], square) && !inside([-1, 5], square));
});
