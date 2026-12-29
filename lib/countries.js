// The countries whose alerts we read. The number is ISO 3166, as it stands in the identifier of a
// signed alert, `urn:oid:2.49.0.1.364...`. The contract compares it with the home's.
export const COUNTRIES = {
  AO: 24, BH: 48, BW: 72, BZ: 84, SB: 90, CM: 120, CA: 124, CR: 188, DO: 214, EC: 218, GY: 328, IR: 364, JO: 400, LY: 434, MG: 450, MN: 496, MZ: 508,
  MU: 480, VU: 548, NG: 566, NU: 570, PK: 586, PA: 591, PY: 600, QA: 634, SZ: 748, TC: 796, EG: 818, TZ: 834,
};
const NAME = new Intl.DisplayNames(['en'], { type: 'region' });
const letters = new Map(Object.entries(COUNTRIES).map(([k, n]) => [n, k]));
/** A country's English name, or its number when we do not read its alerts. */
export const countryName = (number) => (letters.has(number) ? NAME.of(letters.get(number)) : number ? `country ${number}` : 'no country given');
