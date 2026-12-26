// What the pages read from Stellar: every accepted alert, and every movement of the standing chests.
import deployment from '../../deployment.json';
import { events, readAlerts } from '../../lib/stormchest.js';
import { hex } from './ui.js';

export { deployment };
export const standing = Object.entries(deployment.chests).map(([key, chest]) => ({ key, ...chest }));
export const inForce = (a) => !a.replaced && a.expires > Date.now() / 1000 + 90;
// Who signed is what the contract checked. The sender's name in the text is only what they typed.
export const signedBy = (a) => (a.signers & 2 ? 'the Government of Canada' : a.signers & 4 ? 'Pelmorex, Canada’s alert distributor' : 'alert-hub.org’s key');

/** `moves` are the chests' own events, oldest first. `accepted` counts alert blocks, also those whose storage has expired. */
export async function readChain(chests = standing.map((c) => c.id), from = deployment.startLedger) {
  const all = await events([deployment.alerts, ...chests], from);
  const recorded = all.filter((e) => e.contract === deployment.alerts && e.name === 'recorded' && e.data.severity > 0);
  const unique = [...new Map(recorded.map((e) => [`${hex(e.topics[0])}.${e.data.info}`, { id: hex(e.topics[0]), info: e.data.info, hash: e.hash, at: e.at }])).values()];
  return { accepted: unique.length, alerts: await readAlerts(deployment.alerts, unique), moves: all.filter((e) => e.contract !== deployment.alerts) };
}
