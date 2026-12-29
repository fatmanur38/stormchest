// Why a chest would pay a home or refuse it, in the order the contract checks. The contract decides; this only explains.
import { countryName } from './countries.js';
import { allows, names } from './hazards.js';
import { CERTAINTY, REASONS, SEVERITY, URGENCY, inside } from './stormchest.js';

const list = (words) => (words.length ? words.join(', ').toLowerCase() : 'none');

/**
 * `rules` as the contract returns them, `home` as { place, since, paid, last, covered, coveredFor }, `alert` as readAlerts gives it.
 * `checks` holds every rule with its answer; `code` is the first refusal, or 0 when the home would be paid.
 */
export function explain(rules, home, alert, now = Date.now() / 1000) {
  const checks = [
    ['In force', alert.expires > now, 6, `until ${new Date(alert.expires * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC`],
    ['Not withdrawn', !alert.replaced, 10, alert.replaced ? 'the issuer withdrew or updated it' : 'the issuer still stands by it'],
    ['Signed by the right key', (alert.signers & rules.signers) === rules.signers, 107, alert.signers & 2 ? 'Government of Canada' : alert.signers & 4 ? 'Pelmorex' : 'alert-hub.org'],
    ['Danger is clear', alert.hazards !== 0, 117, list(names(alert.hazards))],
    ['Danger is covered', allows(rules.hazards, alert.hazards), 116, `this chest covers ${list(names(rules.hazards))}`],
    ['Serious enough', alert.severity >= rules.min_severity && alert.urgency >= rules.min_urgency && alert.certainty >= rules.min_certainty, 109,
      `${SEVERITY[alert.severity]}, ${URGENCY[alert.urgency]}, ${CERTAINTY[alert.certainty]}`.toLowerCase()],
    ...(rules.witness ? [['Confirmed by a second person', home.confirmed !== false, 120, home.confirmed === false ? 'only the organiser has vouched for it so far' : 'the organiser and the witness both vouch for it']] : []),
    ['Enrolled in time', rules.practice || home.since < alert.began, 111, rules.practice ? 'a practice chest skips this check' : `the disaster began ${new Date(alert.began * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC`],
    ['No paid warning still running', !(now < (home.covered ?? 0) && home.coveredFor & alert.hazards), 123, now < (home.covered ?? 0) ? `paid for ${list(names(home.coveredFor))} until ${new Date(home.covered * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC` : 'no earlier payment covers this time'],
    ['Payments left', (home.paid ?? 0) < rules.payments_per_home, 112, `${home.paid ?? 0} of ${rules.payments_per_home} used`],
    ['Waited long enough', !home.paid || now >= Number(home.last) + Number(rules.cooldown), 113, home.paid ? 'paid before' : 'never paid before'],
    ['Inside the alert area', inside(home.place, alert.rings), 110, `${home.place[0]}, ${home.place[1]}`],
    ['Sent by the home’s own country', !home.place[2] || home.place[2] === alert.country, 122, home.place[2] ? `the home is in ${countryName(home.place[2])}, the alert is from ${countryName(alert.country)}` : 'this home names no country, which only a practice chest allows'],
  ].map(([name, ok, code, text]) => ({ name, ok, code, text }));
  const code = checks.find((c) => !c.ok)?.code ?? 0;
  return { code, reason: code ? REASONS[code] : null, checks };
}
