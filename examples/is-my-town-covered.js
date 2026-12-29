// npm run example -- 32.89 13.19
// The smallest useful thing to build on Stormchest: is there a signed, official alert over this place now?
// It only reads. No key, no fee, no account. Works with alerts contract version 4 (see deployment.json).
import deployment from '../deployment.json' with { type: 'json' };
import { names } from '../lib/hazards.js';
import { SEVERITY, events, inside, readAlerts } from '../lib/stormchest.js';

if (deployment.version !== 4) throw new Error('This example was written for version 4 of the alerts contract.');

/** Alerts that are in force, not withdrawn, at least severe, and over `place`. `alerts` is what `readAlerts` returns. */
export const over = (alerts, place, now = Date.now() / 1000) => alerts.filter((a) => !a.replaced && a.expires > now && a.severity >= 3 && inside(place, a.rings));

export async function find(place) {
  const recorded = (await events([deployment.alerts], deployment.startLedger)).filter((e) => e.name === 'recorded');
  const list = new Map(recorded.map((e) => [`${Buffer.from(e.topics[0]).toString('hex')}.${e.data.info}`, { id: Buffer.from(e.topics[0]).toString('hex'), info: e.data.info }]));
  return over(await readAlerts(deployment.alerts, [...list.values()]), place);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const place = process.argv.slice(2, 4).map(Number);
  if (place.length !== 2 || place.some(Number.isNaN)) { console.error('Give a latitude and a longitude, for example: npm run example -- 32.89 13.19'); process.exit(1); }
  try {
    const found = await find(place);
    for (const a of found) console.log(`${a.event}: ${names(a.hazards).join(', ') || 'no hazard code'}, ${SEVERITY[a.severity].toLowerCase()}, until ${new Date(a.expires * 1000).toISOString()}`);
    if (!found.length) console.log('No severe alert that Stellar knows of covers this place now.');
  } catch (e) { console.error(`Stellar did not answer, so nothing is known about this place: ${e.message}`); process.exit(3); }
}
