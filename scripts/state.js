// How a live check ended. Kept apart so that it can be tested.
export const EXIT = { LIVE_PASSED: 0, LIVE_SKIPPED: 0, FAILED: 1, LIVE_UNAVAILABLE: 3 };

/** `live` says what it managed to do. That no publisher answers is not the same as calm weather. */
export const liveState = ({ done, answered }) => (done ? 'LIVE_PASSED' : answered ? 'LIVE_SKIPPED' : 'LIVE_UNAVAILABLE');

/** Whether an error only says that somebody could not be reached. A contract's refusal never does. */
export const unreachable = (e) => !Number.isInteger(e?.code) && (['away', 'busy', 'unknown'].includes(e?.kind) || e?.name === 'TimeoutError' || /^(fetch failed|HTTP (429|5\d\d))/.test(e?.message ?? ''));
