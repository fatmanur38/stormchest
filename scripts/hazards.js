// node scripts/hazards.js [--check] : writes the contract's hazard table from hazards.json, so both sides use one list.
import fs from 'node:fs';

const root = new URL('..', import.meta.url);
const { hazards, seaWords } = JSON.parse(fs.readFileSync(new URL('hazards.json', root)));
const file = new URL('contracts/shared/src/hazard_codes.rs', root);
const table = (scheme, prefix) => hazards.flatMap((h) => h[scheme].map((c) => `    (b"${prefix}${c}", ${h.key.toUpperCase()}),`)).join('\n');
const out = `// Written by scripts/hazards.js from hazards.json. Do not edit by hand.
${hazards.map((h, i) => `pub const ${h.key.toUpperCase()}: u32 = 1 << ${i};`).join('\n')}
/// Every hazard the contracts know.
pub const ALL: u32 = (1 << ${hazards.length}) - 1;

/// OASIS Event Terms List 1.2.
pub const OET: &[(&[u8], u32)] = &[
${table('OET:v1.2', 'OET-')}
];
/// Canadian Profile of CAP, Event References 0.4.
pub const CAP_CP: &[(&[u8], u32)] = &[
${table('profile:CAP-CP:Event:0.4', '')}
];
/// Words in a title that say the warning is for the sea.
#[rustfmt::skip]
pub const SEA_WORDS: &[&str] = &[
${seaWords.words.map((w) => `    "${w}",`).join('\n')}
];
`;
if (process.argv.includes('--check')) {
  if (fs.readFileSync(file, 'utf8') !== out) { console.error('hazard_codes.rs does not match hazards.json; run node scripts/hazards.js'); process.exit(1); }
} else fs.writeFileSync(file, out);
