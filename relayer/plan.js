// The relayer's decisions, without network or disk, so that they can be tested.
import { MODERATE, blocks } from '../lib/feeds.js';
import { allows } from '../lib/hazards.js';
import { SEVERITY, inside } from '../lib/stormchest.js';

export const MAX_REFERENCES = 40; // As in contracts/alerts.
export const MAX_BYTES = 120000; // A Stellar transaction holds at most 132 KB.
export const MAX_BLOCKS = 20; // Each block costs a transaction. The most severe go first, and what is left out is logged.

/** What to do with a file. `known` says whether an alert it refers to is already on Stellar. */
export function plan(alert, known, now = Date.now()) {
  if (alert.status !== 'Actual' || alert.scope !== 'Public') return { skip: 'left out', why: `${alert.status}, ${alert.scope}` };
  let chosen;
  let dropped = 0;
  if (alert.kind === 'Cancel') {
    if (!known) return { skip: 'left out', why: 'withdraws nothing recorded' };
    chosen = [{ n: 0, rings: [], event: 'withdrawal' }];
  } else {
    // An update of something on Stellar always goes in, even a mild one, because it retires the older alert.
    chosen = blocks(alert, MODERATE, now);
    if (!chosen.length && known) chosen = blocks(alert, 0, now).slice(0, 1);
    if (chosen.length > MAX_BLOCKS) {
      dropped = chosen.length - MAX_BLOCKS;
      chosen = [...chosen].sort((a, b) => SEVERITY.indexOf(b.severity) - SEVERITY.indexOf(a.severity)).slice(0, MAX_BLOCKS).sort((a, b) => a.n - b.n);
    }
    // One that is already over or names no area still ends what came before it.
    if (!chosen.length && known && alert.infos.length) chosen = [{ n: 0, rings: [], event: alert.infos[0].event, ends: true }];
    if (!chosen.length) return { skip: 'left out', why: 'mild, over, or without an area' };
  }
  if (alert.document.length > MAX_BYTES) return { skip: 'too large', why: `${alert.document.length} bytes` };
  return { blocks: chosen, dropped };
}

/**
 * What to do after a block could not be recorded, the `n`th time. Only a call that Stellar says it
 * cannot run is ever given up, and never one that retires something already on Stellar.
 */
export function after(e, n, known) {
  if (e.code) return 'refused';
  return e.kind === 'rejected' && !known && n >= 5 ? 'given up' : 'will try again';
}

/**
 * Which homes of a chest are worth asking for, given the alert as the contract stored it.
 * The chest decides again; this only saves pointless calls.
 * `paid` holds what this relayer knows to be settled, as "chest home disaster".
 */
export function covered(chest, stored, paid) {
  const under = chest.homes.filter((h) => inside([h.lat, h.lon], stored.rings));
  if (!under.length || stored.severity < 3) return { ask: [], refusal: null, under };
  if (!allows(chest.hazards, stored.hazards)) return { ask: [], refusal: stored.hazards ? 116 : 117, under };
  if (stored.urgency < 2 || stored.certainty < 3) return { ask: [], refusal: 109, under };
  const inTime = under.filter((h) => h.since < stored.began);
  if (!inTime.length) return { ask: [], refusal: 111, under };
  // An area can reach over a border, where another agency warns.
  const own = inTime.filter((h) => h.country === stored.country);
  if (!own.length) return { ask: [], refusal: 122, under: inTime };
  return { ask: own.filter((h) => !stored.incidents.some((i) => paid[`${chest.id} ${h.id} ${i}`])), refusal: null, under };
}

/** Seconds to leave a source alone after `failures` in a row: 1, 2, 4 ... up to 30 minutes. */
export const pause = (failures) => (failures ? Math.min(60 * 2 ** (failures - 1), 1800) : 0);
/** The same for one piece of work, from `first` seconds, with a random part so that relayers do not come back together. */
export const rest = (tries, first = 60, random = Math.random) => Math.min(first * 2 ** (Math.max(tries, 1) - 1), 1800) * (0.5 + random() / 2);

export function stateOf({ feeds, rpc, until, at }, now = Date.now()) {
  if (now - Date.parse(at) > 10 * 60000) return 'Stopped';
  if (!rpc.ok) return 'RPC unavailable';
  const down = Object.values(feeds).filter((f) => f.failures).length;
  if (down === Object.keys(feeds).length) return 'Feeds unavailable';
  if (down) return 'Degraded';
  return until > now ? 'Healthy' : 'Waiting for eligible alerts';
}
