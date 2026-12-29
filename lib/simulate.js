// SIMULATION. An agency that does not exist signs alerts that never happened, with a key made on the spot.
// Its key is known only to the offline ledger, so nothing made here could be accepted on testnet.
import { Buffer } from 'buffer';
import data from '../hazards.json' with { type: 'json' };
import { FOR_FISHERS, FOR_HOMES, mask, names } from './hazards.js';
import { check, openWorld } from './world.js';

const BEFORE = '<SignedInfo xmlns="http://www.w3.org/2000/09/xmldsig#"><Reference URI=""><DigestValue>';
const AFTER = '</DigestValue></Reference></SignedInfo>';
const SENDER = 'simulated-agency@example.org';
const START = Date.UTC(2030, 0, 1) / 1000;
const HOUR = 3600;
const time = (t) => `${new Date(t * 1000).toISOString().slice(0, 19)}+00:00`;
const base64url = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');

export async function simulatedAgency() {
  const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const { privateKey, publicKey } = await crypto.subtle.generateKey({ ...algorithm, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['sign', 'verify']);
  const { n } = await crypto.subtle.exportKey('jwk', publicKey);
  return {
    issuer: { name: 'Simulated agency', modulus: base64url(n).toString('hex'), before: BEFORE, after: AFTER, prefix: '' },
    async sign(document) {
      const hash = Buffer.from(await crypto.subtle.digest('SHA-256', document)).toString('base64');
      return { document, signatures: [{ issuer: 0, value: Buffer.from(await crypto.subtle.sign(algorithm.name, privateKey, Buffer.from(BEFORE + hash + AFTER))) }] };
    },
  };
}

/** 999 belongs to no country. */
const NUMBER = 'urn:oid:2.49.0.1.999.';
/** A square of about 100 km around the invented town at 0, 0. */
const AREA = '-0.5,-0.5 -0.5,0.5 0.5,0.5 0.5,-0.5 -0.5,-0.5';
function message(name, sent, { kind = 'Alert', status = 'Actual', references = '', code = 'OET-081', severity = 'Severe', urgency = 'Immediate', certainty = 'Observed', hours = 12 }) {
  const eventCode = code ? `<eventCode><valueName>OET:v1.2</valueName><value>${code}</value></eventCode>` : '';
  return Buffer.from(`<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2"><identifier>${NUMBER}${name}</identifier><sender>${SENDER}</sender><sent>${time(sent)}</sent><status>${status}</status><msgType>${kind}</msgType><scope>Public</scope><references>${references}</references><info><event>SIMULATION</event><urgency>${urgency}</urgency><severity>${severity}</severity><certainty>${certainty}</certainty>${eventCode}<expires>${time(sent + hours * HOUR)}</expires><area><areaDesc>Invented town</areaDesc><polygon>${AREA}</polygon></area></info></alert>`);
}

export const CHESTS = { homes: { label: 'Homes on land', hazards: FOR_HOMES }, flood: { label: 'Floods only', hazards: mask('flood') }, fishers: { label: 'Fishing families', hazards: FOR_FISHERS } };
/** One code per hazard for the menu, and one general code that no chest accepts. */
export const DANGERS = [...data.hazards.map((h) => ({ code: `OET-${h['OET:v1.2'][0]}`, label: h.label })), { code: 'OET-216', label: 'Just “weather”' }];
DANGERS[0].code = 'OET-081';

const TOWN = [0.1, 0.1, 999];
const FAR = [2, 2, 999];

/** The ready-made cases. `set` changes the alert or the chest; `then` runs after the first request. */
export const SCENARIOS = [
  { id: 'flood', title: 'Severe flood over a home', set: {}, refusal: 0 },
  { id: 'outside', title: 'Home outside the area', set: { place: FAR }, refusal: 110 },
  { id: 'abroad', title: 'Another country’s alert reaches over the border', set: { place: [0.1, 0.1, 998] }, refusal: 122 },
  { id: 'category', title: 'A danger the chest does not cover', set: { chest: 'flood', code: 'OET-100' }, refusal: 116 },
  { id: 'unknown', title: 'No clear danger named', set: { code: 'OET-216' }, refusal: 117 },
  { id: 'mild', title: 'Mild alert', set: { severity: 'Moderate' }, refusal: 109 },
  { id: 'expired', title: 'Expired alert', set: { wait: 13 }, refusal: 6 },
  { id: 'cancelled', title: 'Cancelled alert', set: { cancel: true }, refusal: 10 },
  { id: 'drill', title: 'A drill', set: { status: 'Exercise' }, refusal: 4 },
  { id: 'late', title: 'Home enrolled after the alert', set: { late: true }, refusal: 111 },
  { id: 'duplicate', title: 'Asking twice', set: { twice: true }, refusal: 118 },
  { id: 'early', title: 'Donor asks too early', set: { refund: 'early' }, refusal: 103 },
  { id: 'quiet', title: 'A season without a disaster', set: { refund: 'quiet' }, refusal: 0 },
  { id: 'closed', title: 'One payment, then the rest goes back', set: { refund: 'after' }, refusal: 0 },
];

/** Plays one case on a fresh offline ledger. Resolves to the finished steps. */
export async function simulate(files, set, refusal, tell = () => {}) {
  const agency = await simulatedAgency();
  const world = await openWorld(files, [agency.issuer], START);
  const steps = [];
  const step = async (...args) => { const s = await check(...args); steps.push(s); await tell(s); return s; };
  const chest = await world.chest({ hazards: CHESTS[set.chest ?? 'homes'].hazards });
  await step('A donor puts 100 test XLM in a chest', 'accepted', async () => `The chest pays for: ${names(CHESTS[set.chest ?? 'homes'].hazards).join(', ')}`);
  let home = set.late ? null : await chest.home(set.place ?? TOWN);
  const rest = async (expected) => {
    world.at(chest.closes);
    await step('The chest closes and the donor takes back the rest', `${expected} test XLM`, async () => { const back = await chest.takeBack(); return { ok: back === expected, text: `${back} test XLM returned` }; });
  };
  if (set.refund === 'quiet') { await rest(100); return steps; }

  const sent = START + HOUR;
  world.at(sent + 60);
  if (set.late) home = await chest.home(set.place ?? TOWN);
  const signed = await agency.sign(message('sim-1', sent, set));
  let id;
  const recorded = await step('The simulated agency signs an alert', set.status === 'Exercise' ? 'refused, a drill' : 'accepted', async () => { id = await world.record(signed); return 'Signature checked, alert recorded'; }, set.status === 'Exercise' ? 4 : 0);
  if (!recorded.ok || recorded.code) return steps;
  if (set.cancel) {
    const cancel = await agency.sign(message('sim-2', sent + 30, { ...set, kind: 'Cancel', references: `${SENDER},${NUMBER}sim-1,${time(sent)}` }));
    await step('The agency withdraws it', 'accepted', async () => { await world.record(cancel); return 'Withdrawal recorded'; });
  }
  if (set.wait) world.at(sent + set.wait * HOUR);
  const ask = async () => { await chest.pay(id, home); const holds = await home.holds(); return { ok: holds === 10, text: `Paid. The home holds ${holds} test XLM` }; };
  const first = set.twice || set.refund ? 0 : refusal;
  await step('Somebody asks the chest to pay the home', first ? 'refused' : 'pays 10', ask, first);
  if (set.twice) await step('Somebody asks again', 'refused', ask, 118);
  if (set.refund === 'early') await step('The donor asks for the money back at once', 'refused', () => chest.takeBack(), 103);
  if (set.refund === 'after') await rest(90);
  return steps;
}

/** What the contracts should answer to a free choice of settings, by the published rules. */
export function foresee(set) {
  const place = set.place ?? TOWN;
  const danger = DANGERS.find((d) => d.code === set.code);
  if (danger && !names(CHESTS[set.chest ?? 'homes'].hazards).includes(danger.label)) return danger.code === 'OET-216' ? 117 : 116;
  if (['Minor', 'Moderate'].includes(set.severity)) return 109;
  if (Math.abs(place[0]) >= 0.5 || Math.abs(place[1]) >= 0.5) return 110;
  return place[2] === 999 ? 0 : 122;
}
