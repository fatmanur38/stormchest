// Messages the relayer has seen but not finished. They are fetched again by their own address, because a
// feed may drop a file before the next round, and it would then be lost without a word.
import { rest } from './plan.js';

/** `tries` is kept on disk, by the address of the file: { feed, n, at, next }. */
export function unfinished(tries, { now = Date.now, random = Math.random } = {}) {
  return {
    /** Counts one more try and says how many there were. */
    later(url, feed, more = {}) {
      const old = tries[url];
      const n = (old?.n ?? 0) + 1;
      tries[url] = { ...old, ...more, feed, n, at: old?.at ?? now(), next: now() + rest(n, 60, random) * 1000 };
      return n;
    },
    /** Notes one for this round, without counting a try. */
    soon(url, feed) { tries[url] = { feed, n: 0, at: now(), next: 0 }; },
    /** Those whose time has come, as [address, feed]. */
    due: () => Object.entries(tries).filter(([, t]) => (t.next ?? 0) <= now()).map(([url, t]) => [url, t.feed]),
    has: (url) => url in tries,
    done(url) { delete tries[url]; },
  };
}
