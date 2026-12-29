// The hazard list the contracts use, for reading and showing alerts. The contract decides; this only explains.
import data from '../hazards.json' with { type: 'json' };

export const HAZARDS = data.hazards.map((h, i) => ({ key: h.key, label: h.label, bit: 1 << i }));
const codes = Object.fromEntries(Object.keys(data.sources).map((scheme) => [scheme, new Map(data.hazards.flatMap((h, i) => h[scheme].map((c) => [scheme.startsWith('OET') ? `OET-${c}` : c, 1 << i])))]));

/** `mask('flood', 'rain')` */
export const mask = (...keys) => keys.reduce((m, k) => {
  const found = HAZARDS.find((h) => h.key === k);
  if (!found) throw new Error(`no hazard called ${k}`);
  return m | found.bit;
}, 0);
export const ALL = (1 << HAZARDS.length) - 1;
export const names = (bits) => HAZARDS.filter((h) => bits & h.bit).map((h) => h.label);
export const allows = (allowed, found) => found !== 0 && (found & ~allowed) === 0;

/** What threatens a house on land. Danger at sea, fog, dust, bad air and drought are left out. */
export const FOR_HOMES = mask('flood', 'rain', 'storm', 'cyclone', 'wind', 'winter', 'cold', 'heat', 'wildfire', 'landslide', 'earthquake', 'tsunami', 'volcano');
/** What keeps a fishing boat in port. */
export const FOR_FISHERS = mask('marine', 'wind', 'storm', 'cyclone', 'tsunami');

/** The same rule as contracts/shared/src/hazard.rs. `list` holds [scheme, value] pairs of one block. */
export function hazardsOf(list, title = '') {
  let found = 0;
  for (const [scheme, value] of list) {
    if (!codes[scheme]) continue;
    if (!codes[scheme].has(value)) return 0;
    found |= codes[scheme].get(value);
  }
  // Plain letters only are lowered, as the contract does.
  const words = title.replace(/[A-Z]/g, (c) => c.toLowerCase());
  return found && data.seaWords.words.some((w) => words.includes(w)) ? found | mask('marine') : found;
}
