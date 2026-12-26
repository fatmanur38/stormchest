// How the numbers in docs/evidence.json are counted. Apart from the script, so that they can be tested.

/** The middle value, or the mean of the two middle ones. Null for an empty list. */
export function median(list) {
  if (!list.length) return null;
  const s = [...list].sort((a, b) => a - b);
  const half = s.length >> 1;
  return s.length % 2 ? s[half] : (s[half - 1] + s[half]) / 2;
}
export const distinct = (list, key) => new Set(list.map(key)).size;
/** Keeps the first line of each key, in order. */
export const first = (list, key) => { const seen = new Set(); return list.filter((l) => !seen.has(key(l)) && seen.add(key(l))); };
/** One alert block counts once per contract, even when it was sent again. */
export const blockKey = (l) => `${l.v}.${l.id}.${l.info}`;
/** One payment is one transaction and one home, even when the relayer wrote it down twice. */
export const paymentKey = (p) => `${p.hash}.${p.home ?? p.town}`;
const between = (list, from, to) => {
  const m = median(list.filter((x) => x[from] && x[to]).map((x) => Date.parse(x[to]) - Date.parse(x[from])));
  return m === null ? null : Math.round(m / 1000);
};
/** Three separate spans, never added up or mixed: each is the median of its own list. */
export const spans = (payments) => ({
  medianSecondsPublisherToPayment: between(payments, 'sent', 'paid'),
  medianSecondsRecordToPayment: between(payments, 'recorded', 'paid'),
});
export const seconds = between;
