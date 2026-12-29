// Real alerts, replayed at the time they were sent against the deployed contract code, offline.
// Homes, donors and money are invented. Nothing here touches a network.
import { Buffer } from 'buffer';
import { countryName } from './countries.js';
import { FOR_FISHERS, FOR_HOMES, mask, names } from './hazards.js';
import { check, openWorld } from './world.js';

const MINUTE = 60;
const DAY = 86400;
const seconds = (iso) => Date.parse(iso) / 1000;
const clock = (t) => `${new Date(t * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC`;
const paidTen = (home) => async () => {
  const holds = await home.holds();
  return { ok: holds === 10, text: `Paid. The home holds ${holds} test XLM` };
};
const then = (first, next) => async () => { await first(); return next(); };

const LIBYA = [
  'f6415c1c616449632d66740753892eed16a3bf7da12127de97a533df18166a7a',
  '8200975decd30b1a0cff5d485dccb25176d1104ee5e431d2c50922bf38b888d3',
  'f6563e48006a829f8e59623f3114dc5176bc8d8fb11f512d6283e3de7238a93e',
  '2e56013257f5868e203e62834b3c1179294364ef3e7d803f16135bf4dc23ee4f',
];

// Payments of the third version that the fourth would refuse, by the start of their hash.
const PAID = Object.fromEntries([
  '51904a9849ed92cc88dfe31e2c391431ed62366b6477fc57404942eee407ad71',
  'e6b34878bc655037ff0f0704735041097e36032ce6e809f39d6df8a91f3a3617',
  '9c0d7b18520933f436799d93100128db394fc4ae13c70118f8a92e3d4a843dbf',
  'ca7aa935dd80e85f15ec094e9bc99d82d4e17080dbe386e714c0675f6a55fefc',
  '7256ca5d537c05fa956d62c5d23d3bea69528b3c584bec431d9e79a9be6a8b67',
].map((h) => [h.slice(0, 10), h]));

/** Each story replays one or more real alerts. `tx` links to what really happened on testnet at the time. */
export const STORIES = [
  {
    id: 'one', alerts: ['belize-small-craft', 'libya-rain'], title: 'One chest, from the first gift to the last refund',
    why: 'Two donors, two neighbours, two dangers. The money was there a week before the rain. One neighbour is paid, the other is not, and what is left goes back.',
    history: [],
    async run(w, alert, step) {
      const [sea, rain] = [seconds('2026-12-25T23:31:57Z'), seconds('2026-12-26T08:12:50Z')];
      const tripoli = [32.89, 13.19, 434];
      w.at(rain - 7 * DAY);
      const chest = await w.chest({ gifts: [60, 40], witnessed: true });
      const [early, away] = [await chest.home(tripoli), await chest.home([27.04, 14.43, 434])];
      await chest.confirm(early);
      await chest.confirm(away);
      await step('19 December. Two donors give 60 and 40', '100 in a standard chest, before any alert', async () => {
        const [holds, { practice, witness, organiser }] = [await chest.holds(), await chest.rules()];
        return { ok: holds === 100 && practice === false && !!witness && witness !== organiser, text: `The chest holds ${holds} test XLM. Practice mode is ${practice ? 'on' : 'off'}. The organiser enrolled the homes and a second key confirmed them` };
      });
      w.at(rain - DAY);
      const late = await chest.home(tripoli);
      await chest.confirm(late);
      w.at(sea + MINUTE);
      const boats = await w.record(alert('belize-small-craft'));
      await step('25 December. A warning for small boats, from Belize', 'refused, not a danger to homes', () => chest.pay(boats, early), 116);
      w.at(rain + MINUTE);
      let id;
      await step('26 December. Heavy rain in Libya, signed with alert-hub.org’s key', 'accepted, and it began on 24 December', async () => {
        id = await w.record(alert('libya-rain'));
        const { hazards, began } = await w.active(id);
        return { ok: hazards === mask('rain') && Number(began) === seconds('2026-12-24T09:03:50Z'), text: `Accepted. ${names(hazards).join(', ')}, began ${clock(Number(began))}` };
      });
      const due = seconds('2026-12-31T00:00:00Z');
      const loan = await w.loan(tripoli, { due, grace: 30 * DAY });
      await step('A home in Tripoli, enrolled on 19 December', 'pays 10', then(() => chest.pay(id, early), paidTen(early)));
      await step('Its neighbour, enrolled on 25 December', 'refused, the rain had already begun', () => chest.pay(id, late), 111);
      await step('A home in Sabha, 660 km to the south', 'refused, outside', () => chest.pay(id, away), 110);
      await step('The first home again', 'refused, once per linked alert chain', () => chest.pay(id, early), 118);
      await step('A donor wants the money back now', 'refused, still open', () => chest.takeBack(0), 103);
      await step('What did the five refusals move?', 'nothing', async () => {
        const [holds, next, far] = [await chest.holds(), await late.holds(), await away.holds()];
        return { ok: holds === 90 && next === 0 && far === 0, text: `The chest still holds ${holds}, the other homes ${next + far}` };
      });
      await loan.extend(id);
      w.at(chest.closes);
      await step('The season ends. Each donor takes back a share', '54 and 36 of the 90 left', async () => {
        const back = [await chest.takeBack(0), await chest.takeBack(1)];
        const left = await chest.holds();
        return { ok: back[0] === 54 && back[1] === 36 && left === 0, text: `${back.join(' and ')} test XLM returned` };
      });
      await step('Another contract had read the same alert: a loan in Tripoli', 'due 30 days later', async () => {
        const to = await loan.due();
        return { ok: to === due + 30 * DAY, text: `Now due ${clock(to)}, not ${clock(due)}` };
      });
    },
  },
  {
    id: 'belize', alerts: ['belize-small-craft'], title: 'A small craft warning is not for homes',
    why: 'This warning caused our first automatic payment, to a home on land. The old chest looked at severity and area only. The new one reads the signed hazard.',
    history: [{ text: 'What the first version did on testnet: it paid the home in Belize City', tx: '4d414ab5cbd03cec2bed1aad7679d03c28d2bb78be8b5b3ecff8eaff5ec239e6' }],
    async run(w, alert, step) {
      const sent = seconds('2026-12-25T23:31:57Z');
      const city = [17.5, -88.19, 84];
      w.at(sent - 7 * DAY);
      const [homes, fishers] = [await w.chest({ hazards: FOR_HOMES }), await w.chest({ hazards: FOR_FISHERS })];
      const [house, boat, away] = [await homes.home(city), await fishers.home(city), await fishers.home([51.1, 17, 84])];
      w.at(sent + MINUTE);
      const real = alert('belize-small-craft');
      let id;
      await step('The contract checks the publisher’s signature', 'accepted', async () => { id = await w.record(real); return `Accepted at ${clock(w.ledger.now)}`; });
      await step('It reads the danger from the signed code and title', 'strong wind, danger at sea', async () => {
        const found = (await w.active(id)).hazards;
        return { ok: found === mask('wind', 'marine'), text: names(found).join(', ') };
      });
      await step('A chest for homes on land', 'refuses this hazard', () => homes.pay(id, house), 116);
      await step('A chest for fishing families', 'pays 10', then(() => fishers.pay(id, boat), paidTen(boat)));
      await step('The same family again', 'refused, once per linked alert chain', () => fishers.pay(id, boat), 118);
      await step('A family outside the warned area', 'refused, outside', () => fishers.pay(id, away), 110);
      await step('The same warning with one letter changed', 'refused, the signature breaks', () => {
        const document = Buffer.from(real.document);
        document[document.length >> 1] ^= 1;
        return w.record({ ...real, document });
      }, 1);
      await step('The donor asks for the money back early', 'refused, still open', () => fishers.takeBack(), 103);
      w.at(fishers.closes);
      await step('After closing, the donor takes back the rest', '90 test XLM', async () => { const back = await fishers.takeBack(); return { ok: back === 90, text: `${back} test XLM returned` }; });
    },
  },
  {
    id: 'jordan', alerts: ['jordan-fog'], title: 'Fog at the airport',
    why: 'Jordan warned of fog and marked it severe. The message carries no hazard code, and a chest does not guess.',
    history: [{ text: 'The first version paid a home in Amman for this', tx: '6f06327f403a85e1205af350764a5c059811b9fec4d69ccef124f5f8f6f959ab' }],
    async run(w, alert, step) {
      const sent = seconds('2026-12-26T10:54:07Z');
      w.at(sent - DAY);
      const chest = await w.chest();
      const home = await chest.home([31.95, 35.93, 400]);
      w.at(sent + MINUTE);
      const id = await w.record(alert('jordan-fog'));
      await step('The contract looks for a hazard code', 'none, this message has no code', async () => { const found = (await w.active(id)).hazards; return { ok: found === 0, text: 'No hazard named in a code the contract knows' }; });
      await step('A chest for homes on land', 'refuses what it cannot classify', () => chest.pay(id, home), 117);
    },
  },
  {
    id: 'libya', alerts: ['libya-rain'], title: 'An Arabic alert, and a home that came too late',
    why: 'The alert is an update. Its signed text names earlier messages, the first from 24 December. Homes enrolled after that date must not be paid.',
    history: ['Tripoli', 'Benghazi', 'Misrata', 'Derna'].map((town, i) => ({ text: `The first version paid the home in ${town}, enrolled a day after the rain began`, tx: LIBYA[i] })),
    async run(w, alert, step) {
      const sent = seconds('2026-12-26T08:12:50Z');
      const tripoli = [32.89, 13.19, 434];
      w.at(sent - 7 * DAY);
      const chest = await w.chest();
      const early = await chest.home(tripoli);
      w.at(sent - DAY);
      const late = await chest.home(tripoli);
      w.at(sent + MINUTE);
      const id = await w.record(alert('libya-rain'));
      await step('The word is أمطار. The signed code is OET-159', 'heavy rain', async () => {
        const found = (await w.active(id)).hazards;
        return { ok: found === mask('rain'), text: names(found).join(', ') };
      });
      await step('When did this disaster begin?', '24 December, from the signed references', async () => {
        const began = Number((await w.active(id)).began);
        return { ok: began === seconds('2026-12-24T09:03:50Z'), text: clock(began) };
      });
      await step('A home enrolled a week earlier', 'pays 10', then(() => chest.pay(id, early), paidTen(early)));
      await step('A home enrolled during the rain', 'refused, too late', () => chest.pay(id, late), 111);
      w.at(seconds('2026-12-27T11:00:00Z'));
      await step('The same alert after its last hour', 'refused, expired', () => chest.pay(id, early), 6);
    },
  },
  {
    id: 'canada', alerts: ['canada-flood'], title: 'A Canadian flood needs two signatures',
    why: 'Canada’s alerts carry the government’s signature and the distributor’s. This chest asks for both.',
    history: [],
    async run(w, alert, step) {
      const sent = seconds('2026-12-26T00:31:53Z');
      w.at(sent - 7 * DAY);
      const rules = { signers: 0b110, hazards: mask('flood') };
      const [soon, now] = [await w.chest({ ...rules, urgency: 2 }), await w.chest({ ...rules, urgency: 3 })];
      const skidegate = [53.27, -132, 124];
      const [home, other] = [await soon.home(skidegate), await now.home(skidegate)];
      w.at(sent + MINUTE);
      const real = alert('canada-flood');
      let id;
      await step('Recorded with one signature only', 'accepted, but weaker', async () => { id = await w.record({ ...real, signatures: real.signatures.slice(0, 1) }); return 'Accepted with one signature'; });
      await step('The chest asks for both signers', 'refused, one is missing', () => soon.pay(id, home), 107);
      await step('Recorded again with both signatures', 'accepted', async () => { await w.record(real); return 'Both signatures are now on record'; });
      await step('A flood chest that helps before the water comes', 'pays 10', then(() => soon.pay(id, home), paidTen(home)));
      await step('A flood chest that waits for “expected” or “immediate”', 'refused, this one says “future”', () => now.pay(id, other), 109);
    },
  },
  {
    id: 'madagascar', alerts: ['madagascar-sea-1', 'madagascar-sea-2', 'madagascar-sea-3'], title: 'Three linked messages, one payment',
    why: 'Publishers update their alerts for days. Each update is a new message, but the same disaster.',
    history: [],
    async run(w, alert, step) {
      const first = seconds('2026-12-23T11:52:22Z');
      w.at(first - DAY);
      const chest = await w.chest({ hazards: FOR_FISHERS });
      const home = await chest.home([-25.03, 47, 450]);
      w.at(first + MINUTE);
      const one = await w.record(alert('madagascar-sea-1'));
      await step('23 December, first alert', 'pays 10', then(() => chest.pay(one, home), paidTen(home)));
      w.at(seconds('2026-12-24T12:15:35Z') + MINUTE);
      const two = await w.record(alert('madagascar-sea-2'));
      await step('24 December, the first alert was replaced', 'refused, updated', () => chest.pay(one, home), 10);
      await step('24 December, the update only calls it possible', 'refused, too mild', () => chest.pay(two, home), 109);
      w.at(seconds('2026-12-25T12:11:35Z') + MINUTE);
      const three = await w.record(alert('madagascar-sea-3'));
      await step('25 December, the danger is back in the third message', 'refused, already paid for this alert chain', () => chest.pay(three, home), 118);
      await step('The books', 'one payment of 10', async () => { const b = await chest.books(); return { ok: b.payments === 1 && b.paid === 100000000n, text: `${b.payments} payment, ${Number(b.paid) / 1e7} test XLM` }; });
    },
  },
  {
    id: 'botswana', alerts: ['cancelled', 'cancel', 'test-message'], title: 'An official cancellation, and a drill',
    why: 'An agency can withdraw its own alert. What was paid before that stays paid.',
    history: [],
    async run(w, alert, step) {
      const sent = seconds('2026-12-10T11:34:28Z');
      w.at(sent - DAY);
      const chest = await w.chest({ hazards: mask('heat') });
      const [quick, slow] = [await chest.home([-24.65, 25.91, 72]), await chest.home([-21.17, 27.51, 72])];
      w.at(sent + MINUTE);
      const id = await w.record(alert('cancelled'));
      await step('10 December, 13:34, extreme heat', 'pays 10', then(() => chest.pay(id, quick), paidTen(quick)));
      w.at(seconds('2026-12-10T13:50:51Z') + MINUTE);
      await step('15:50, the agency withdraws it', 'accepted', async () => { await w.record(alert('cancel')); return 'Withdrawal recorded'; });
      await step('A second home asks after the withdrawal', 'refused, withdrawn', () => chest.pay(id, slow), 10);
      await step('Somebody submits the withdrawn alert again', 'still refused', async () => { await w.record(alert('cancelled')); return chest.pay(id, slow); }, 10);
      await step('The first home', 'keeps its 10', paidTen(quick));
      w.at(seconds('2026-12-17T10:20:42Z') + MINUTE);
      await step('17 December, a correctly signed test message', 'refused, a drill', () => w.record(alert('test-message')), 4);
    },
  },
  {
    id: 'over', alerts: ['canada-snow', 'canada-snow-over'], title: 'An alert that ended early',
    why: 'Canada ended this snow alert with an update that expired the second it was sent. Our second version refused that update, so the old alert stayed payable for nine more hours. Our own review, with AI reviewers told to be hostile, found it on 26 December.',
    history: [{ text: 'The alert as the second version recorded it, still payable after the update', tx: 'b2087453b99328e4857ff7222b4024de9da82f4ec923c63c0cba71a8c3fc0e2c' }],
    async run(w, alert, step) {
      const [sent, over] = [seconds('2026-12-26T02:20:49Z'), seconds('2026-12-26T09:10:37Z')];
      const fortSevern = [55.99, -87.63, 124];
      w.at(sent - 7 * DAY);
      const chest = await w.chest({ signers: 0b010, hazards: mask('winter'), severity: 2, urgency: 2 });
      const [quick, slow] = [await chest.home(fortSevern), await chest.home(fortSevern)];
      w.at(sent + MINUTE);
      let id;
      await step('02:20, blowing snow in Fort Severn', 'accepted', async () => { id = await w.record(alert('canada-snow')); return `In force until ${clock(Number((await w.active(id)).expires))}`; });
      await step('A chest that also pays for moderate snow', 'pays 10', then(() => chest.pay(id, quick), paidTen(quick)));
      w.at(over + MINUTE);
      let end;
      await step('09:10, the update that ends it, already expired', 'accepted, as an ending', async () => { end = await w.record(alert('canada-snow-over')); return 'The ending is on record'; });
      await step('A second home asks after that', 'refused, updated', () => chest.pay(id, slow), 10);
      await step('Can a home be paid for the update itself?', 'no, it is not an alert', () => chest.pay(end, slow), 9);
    },
  },
  {
    id: 'iran', alerts: ['iran-marine'], title: 'A marine warning under a code for snow',
    why: 'Iran’s weather service filed a warning for the Persian Gulf under a code we read as snow. Our third version paid three homes on land for it, two of them in Bahrain and Qatar. The title says دریایی, “marine”, and the identifier says which country sent it.',
    history: [['Manama', '51904a9849'], ['Bandar Abbas', 'e6b34878bc'], ['Madīnat ash Shamāl', '9c0d7b1852']].map(([town, tx]) => ({ text: `The third version paid the home in ${town}`, tx: PAID[tx] })),
    async run(w, alert, step) {
      const sent = seconds('2026-12-28T07:38:24Z');
      const [bandarAbbas, manama] = [[27.18, 56.28, 364], [26.23, 50.59, 48]];
      w.at(sent - 7 * DAY);
      const [homes, any] = [await w.chest(), await w.chest({ hazards: mask('winter', 'marine') })];
      const [land, coast, abroad] = [await homes.home(bandarAbbas), await any.home(bandarAbbas), await any.home(manama)];
      w.at(sent + MINUTE);
      const id = await w.record(alert('iran-marine'));
      await step('The contract reads the code and the title', 'snow by the code, danger at sea by the title', async () => {
        const { hazards, country } = await w.active(id);
        return { ok: hazards === mask('winter', 'marine') && country === 364, text: `${names(hazards).join(', ')}, sent by ${countryName(country)}` };
      });
      await step('A home on land in Bandar Abbas', 'refused, not a danger to homes', () => homes.pay(id, land), 116);
      await step('A chest that accepts both dangers, a home in Bandar Abbas', 'pays 10', then(() => any.pay(id, coast), paidTen(coast)));
      await step('The same chest, a home in Bahrain inside the drawn area', 'refused, another country’s warning', () => any.pay(id, abroad), 122);
    },
  },
  {
    id: 'ecuador', alerts: ['ecuador-rain-1', 'ecuador-rain-2'], title: 'One forecast, two messages without a link',
    why: 'Ecuador sent the same rain forecast twice within six minutes, and the second message does not name the first. A day later our third version paid homes again. Now a home gets nothing more for the same danger while the warning it was paid for runs.',
    history: [{ text: 'The third version’s first payment to Guayaquil', tx: PAID.ca7aa935dd }, { text: 'Its second payment to the same home, a day later', tx: PAID['7256ca5d53'] }],
    async run(w, alert, step) {
      const [one, two] = [seconds('2026-12-27T22:37:36Z'), seconds('2026-12-27T22:43:40Z')];
      w.at(one - 7 * DAY);
      const chest = await w.chest({ cooldown: DAY });
      const home = await chest.home([-2.19, -79.89, 218]);
      w.at(one + MINUTE);
      const first = await w.record(alert('ecuador-rain-1'));
      await step('27 December, 17:37 in Ecuador, heavy rain until 1 January', 'pays 10', then(() => chest.pay(first, home), paidTen(home)));
      w.at(two + MINUTE);
      const second = await w.record(alert('ecuador-rain-2'));
      await step('17:43, the second message', 'a separate disaster, as far as its links say', async () => {
        const [a, b] = [await w.active(first), await w.active(second)];
        const linked = b.incidents.some((i) => a.incidents.some((j) => Buffer.from(i).equals(Buffer.from(j))));
        return { ok: !linked, text: 'The two messages name no common history' };
      });
      w.at(two + DAY + 2 * MINUTE);
      await step('A day later the chest’s waiting time is over', 'refused, the paid warning still runs', () => chest.pay(second, home), 123);
      await step('The home', 'keeps its 10', paidTen(home));
    },
  },
  {
    id: 'two', alerts: ['libya-rain'], title: 'The organiser cannot do it alone',
    why: 'An organiser could enrol homes that do not exist and collect at the next storm. In a chest with a second person, a home counts only after both have vouched for it. If the two work together, the contract cannot tell.',
    history: [],
    async run(w, alert, step) {
      const sent = seconds('2026-12-26T08:12:50Z');
      const tripoli = [32.89, 13.19, 434];
      w.at(sent - 7 * DAY);
      const chest = await w.chest({ witnessed: true });
      const [real, invented, late] = [await chest.home(tripoli), await chest.home(tripoli), await chest.home(tripoli)];
      await step('The organiser enrols three homes, the second person confirms one', 'one home counts', async () => { await chest.confirm(real); const { homes } = await chest.books(); return { ok: homes === 1, text: `${homes} of 3 homes counts` }; });
      await step('The organiser enrols a fourth home on an account already in use', 'refused, one home per account', () => chest.again(tripoli, real.payee), 121);
      w.at(sent + MINUTE);
      const id = await w.record(alert('libya-rain'));
      await step('The home both vouched for', 'pays 10', then(() => chest.pay(id, real), paidTen(real)));
      await step('The home only the organiser vouched for', 'refused, not confirmed', () => chest.pay(id, invented), 120);
      await step('A home confirmed now, during the rain', 'refused, too late', async () => { await chest.confirm(late); return chest.pay(id, late); }, 111);
    },
  },
  {
    id: 'cameroon', alerts: ['cameroon-flash-flood'], title: 'Severe, but only possible',
    why: 'The agency calls this flash flood severe and only possible. The rules of a chest decide how sure is sure enough.',
    history: [],
    async run(w, alert, step) {
      const sent = seconds('2026-11-04T13:06:41Z');
      w.at(sent - DAY);
      const [sure, eager] = [await w.chest({ certainty: 3 }), await w.chest({ certainty: 2 })];
      const place = [4.05, 9.7, 120];
      const [a, b] = [await sure.home(place), await eager.home(place)];
      w.at(sent + MINUTE);
      const id = await w.record(alert('cameroon-flash-flood'));
      await step('A chest that wants “likely”', 'refused, too mild', () => sure.pay(id, a), 109);
      await step('A chest that accepts “possible”', 'pays 10', then(() => eager.pay(id, b), paidTen(b)));
    },
  },
  {
    id: 'loan', alerts: ['madagascar-sea-1', 'madagascar-sea-3'], title: 'Another product on the same alerts: a loan',
    why: 'The example loan gives a borrower 30 more days when an alert covers the home. The lender cannot stop it.',
    history: [],
    async run(w, alert, step) {
      const first = seconds('2026-12-23T11:52:22Z');
      w.at(first + MINUTE);
      const due = seconds('2026-12-31T00:00:00Z');
      const terms = { due, grace: 30 * DAY, hazards: FOR_FISHERS };
      const [loan, inland] = [await w.loan([-25.03, 47, 450], terms), await w.loan([-18.88, 47.51, 450], terms)];
      const id = await w.record(alert('madagascar-sea-1'));
      await step('A borrower in the warned port', `due date moves from ${clock(due)}`, async () => { const to = await loan.extend(id); return { ok: to === due + 30 * DAY, text: `Now due ${clock(to)}` }; });
      await step('A borrower in the capital, inland', 'refused, not covered', () => inland.extend(id), 201);
      w.at(seconds('2026-12-25T12:11:35Z') + MINUTE);
      const update = await w.record(alert('madagascar-sea-3'));
      await step('The update of the same disaster', 'refused, counted once', () => loan.extend(update), 202);
    },
  },
];

/**
 * Runs one story from an empty ledger. `load(name)` gives a fixture's { document, signatures }.
 * `tell` hears each finished step. Resolves to all steps.
 */
export async function replay(story, files, issuers, load, tell = () => {}) {
  const loaded = new Map(await Promise.all(story.alerts.map(async (name) => [name, await load(name)])));
  const world = await openWorld(files, issuers, seconds('2026-11-01T00:00:00Z'));
  const steps = [];
  await story.run(world, (name) => loaded.get(name), async (...args) => { const s = await check(...args); steps.push(s); await tell(s); });
  return steps;
}

/** A fixture's signatures.bin: one byte for the key's place in fixtures/issuers.json, then 256 bytes, repeated. */
export function signaturesOf(bytes, order) {
  return Array.from({ length: bytes.length / 257 }, (_, i) => ({ issuer: order[bytes[i * 257]], value: Buffer.from(bytes.subarray(i * 257 + 1, (i + 1) * 257)) }));
}
/** Where each key of fixtures/issuers.json stands in the list the contracts were deployed with. */
export const orderOf = (fixtureIssuers, issuers) => fixtureIssuers.map((f) => issuers.findIndex((i) => i.modulus === f.modulus && i.before === f.before));
