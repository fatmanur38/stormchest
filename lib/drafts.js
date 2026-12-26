// Homes an organiser wrote down without a connection. A draft is a note, never an enrolment:
// only the ledger makes a home count, and only from the moment it stores it.
import { REASONS } from './stormchest.js';

/** What a note can be. `sent` means that a signed transaction may still land. */
export const STATES = { draft: 'Written down', waiting: 'Waiting for a connection', sent: 'Sent, no answer yet', confirmed: 'Enrolled on the ledger', refused: 'Refused' };
/** A signed transaction cannot land after its deadline. The margin is for a clock that runs fast. */
const MARGIN = 60;

/**
 * Takes one note as far as it can go. The home's number is made when the note is written, and the
 * chest takes a number once, so sending twice cannot enrol a home twice.
 *
 * `desk` does the outside work: save, now, home, rules, payee and enrol. Throws when nobody answered; the note is saved first.
 */
export async function sendDraft(d, desk) {
  const step = async (more) => { Object.assign(d, more); await desk.save(d); return d; };
  const enrolled = async () => { const h = await desk.home(d); return h && step({ state: 'confirmed', since: h.since, awaits: !h.confirmed, why: undefined }); };
  if (d.state === 'confirmed' || d.state === 'refused') return d;
  if (d.state === 'draft') await step({ state: 'waiting' });
  if (await enrolled()) return d;
  if (d.state === 'sent' && desk.now() < d.until + MARGIN) return d;
  // The rules may have run out since the note was written, so they are read again.
  const rules = await desk.rules(d);
  if (desk.now() >= Number(rules.closes)) return step({ state: 'refused', why: REASONS[102] });
  try {
    if (!d.payee) await step({ payee: await desk.payee(d, rules) });
    await desk.enrol(d, ({ hash, until }) => step({ state: 'sent', hash, until }));
    if (!(await enrolled())) throw new Error('enrolled, but not readable yet');
    return d;
  } catch (e) {
    if (e.code === 105 && (await enrolled())) return d;
    if (e.code) return step({ state: 'refused', why: REASONS[e.code] ?? `error ${e.code}` });
    // Turned away or failed: it can no longer land. Anything else after sending stays open.
    if (['failed', 'busy', 'poor'].includes(e.kind)) await step({ state: 'waiting', hash: undefined, until: undefined });
    throw e;
  }
}
