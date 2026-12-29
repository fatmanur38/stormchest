// A chest's rules in the words a donor would use. Everything is worked out from the rules themselves.
import { names } from './hazards.js';
import { units } from './money.js';

const LEVEL = { 2: 'moderate', 3: 'severe', 4: 'extreme' };
const list = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} or ${words.at(-1)}`);
const day = (t) => new Date(Number(t) * 1000).toLocaleDateString('en', { dateStyle: 'long' });

/** What a donor could take back of a gift made now, in tenths of a percent cut off. A chest that already paid gives back less. */
export const claim = (holds, waiting) => (waiting ? Number((BigInt(holds) * 1000n) / BigInt(waiting)) / 10 : 100);

/** `r` are the rules, `b` the books, `holds` what is in the chest, `now` in seconds. `ours` is one of our own chests, with invented homes. */
export function plain(r, b, holds, { unit, now, ours = false }) {
  const closed = now >= Number(r.closes);
  const pays = `${units(r.amount)} test ${unit}`;
  const homes = Number(b.homes);
  const back = claim(holds, b.waiting);
  return {
    closed,
    promise: closed ? 'This chest is closed. It takes no more gifts, and donors can take back what is left.' : 'Give before the disaster. The money is paid out only if an official warning covers an enrolled home. If none comes, you take it back.',
    turns: closed ? [] : [
      ['If a warning comes', `Each home it covers gets ${pays}, without anybody’s approval, as long as the money lasts. It has to be an official warning for ${list(names(r.hazards).map((n) => n.toLowerCase()))}, rated ${LEVEL[r.min_severity] ?? 'minor'} or worse.`],
      ['If none comes', `From ${day(r.closes)} you take your gift back yourself. Nobody can stop that.`],
      ['If some is paid out', 'The donors share the rest, each in proportion to their gift.'],
    ],
    now: `${homes ? `${homes} ${homes === 1 ? 'home is' : 'homes are'} on the list` : 'No home is on the list yet'}, and ${units(holds)} test ${unit} ${closed ? 'are left' : 'are waiting'}. ${Number(b.payments) ? `The chest has made ${b.payments} ${Number(b.payments) === 1 ? 'payment' : 'payments'} so far${closed ? '.' : `, so today you would get back ${back}% of a new gift.`}` : 'It has not paid anybody yet.'}`,
    care: [
      'This is a test on Stellar testnet, with test money. Never send real money.',
      ...(ours ? ['This is one of our own chests. Its homes are invented, and we hold both of its keys.'] : []),
      'It pays on a warning, not on damage. A paid home may stay dry, and a flooded one may never be warned.',
      `The organiser cannot take the money out. ${r.witness ? 'But the organiser and the second person who confirms each home could invent homes together.' : 'But nobody checks the homes the organiser adds, so they could be invented.'}`,
      ...(r.practice ? ['This is a practice chest. It also pays homes that join after a warning.'] : []),
    ],
  };
}
