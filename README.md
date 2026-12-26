# Stormchest

**Donate before the storm. The money leaves only when an official disaster alert covers an enrolled home. If no alert comes, donors take it back.**

Official alerts from 28 countries are already published with a digital signature. A Stellar contract checks that signature itself and reads the alert's area, severity and expiry. No oracle, no admin and no committee decides who gets paid.

![A home under a real alert in Belize has been paid, and four attempts to cheat were refused](docs/demo.png)

## Try it

```sh
npm install
npm start        # opens the site: place a home, watch it get paid, then try to cheat
npm run judge    # proves every claim below on testnet in about two minutes
npm test         # contract and reader tests (needs Rust with the wasm32v1-none target)
```

You need Node 22. You need no wallet, key or account. The browser makes throwaway test accounts and talks to Stellar directly.

`npm run judge` does not use our relayer. It fetches an alert from its publisher, submits it from a fresh account, opens a chest, pays a home, checks four refusals, waits for the chest to close and takes the donation back.

## Why

After a disaster, aid often waits for an appeal, an assessment and a transfer. A warning is usually there first. A [randomised trial in Nepal and Bangladesh](https://www.nber.org/papers/w34414) compared cash sent within days of a flood with the same cash sent weeks later, and the early cash did more good.

Paying on a trigger is established practice. The Red Cross and Red Crescent [agree funding in advance and release it when a threshold is reached](https://www.ifrc.org/happening-now/emergencies/anticipatory-pillar-dref). That works inside one trusted institution. Stormchest is for the case without one: a diaspora group, a cooperative or a town raising money from donors who do not know each other.

| A donor asks | Usual answer | Stormchest |
|---|---|---|
| Who decides that a disaster is happening? | The organiser | The signature on the official alert ([whose?](#whose-signature-it-is)) |
| Can the organiser take the money? | Trust us | There is no function for it |
| What if nothing happens? | It goes to the general fund | You take your share back |
| Can I check? | Read the annual report | Every payment names the alert that caused it |

## Who would pay for it

This is our plan, not a result.

- **First user:** a small organiser who already raises money for one region, such as a diaspora association or a farming cooperative. They get a chest donors can check without trusting them.
- **Income:** a fixed fee per season for running the enrolment, reminders and reporting around a chest. The contracts take no cut, so a donated coin is never reduced on its way.
- **Later:** insurers, lenders and employers who want a checked alert as a trigger. They can already call the alerts contract, as the loan example shows.

## How it works

```
official feed ──signed alert──▶ anyone ──▶ alerts contract ◀──asks── chest ──▶ home
                                             checks RSA signature      rules, area, limits
```

1. **Alerts** ([contracts/alerts](contracts/alerts/src/lib.rs)). `record` takes the exact text the publisher signed. It rebuilds the signed block around the text's SHA-256 hash and verifies RSA-2048 against keys fixed at deployment. It then reads the time, severity and area from that text. A later update or cancellation from the same sender retires the alert.
2. **Chest** ([contracts/chest](contracts/chest/src/lib.rs)). It holds donations under rules nobody can change. `pay` can be called by anyone and succeeds only if the alert is in force, strong enough, and its area contains the home. After closing, `take_back` returns each donor's share.
3. **Relayer** ([relayer/run.js](relayer/run.js)). It carries alerts from public feeds to the contract. It has no special right. Anyone can run one, and the site can do the same from a browser.
4. **Example** ([contracts/grace](contracts/grace/src/lib.rs)). A loan that gives its borrower more time when an alert covers their home. It shows that other products can use the same checked alerts.

## Live on testnet

| | |
|---|---|
| Alerts contract | [`CBJIP2CVOS7BGUPYCHELPJCDW7BDKEM37VSEMJRCROR3BP7NE553QX5R`](https://stellar.expert/explorer/testnet/contract/CBJIP2CVOS7BGUPYCHELPJCDW7BDKEM37VSEMJRCROR3BP7NE553QX5R) |
| Chest, Canada (50 invented homes) | [`CARDGNFUSG4UUXHG2LR33U4EHZXFPJ4NN33NGWPZRFKU4NKHGJVC7LXH`](https://stellar.expert/explorer/testnet/contract/CARDGNFUSG4UUXHG2LR33U4EHZXFPJ4NN33NGWPZRFKU4NKHGJVC7LXH) |
| Chest, 27 other countries | [`CDQ6PFWOVYWTS22ZZVV557FKW6T4E2RYCSNVUZ2IEAEJZPSUZOMFA7WA`](https://stellar.expert/explorer/testnet/contract/CDQ6PFWOVYWTS22ZZVV557FKW6T4E2RYCSNVUZ2IEAEJZPSUZOMFA7WA) |

The two chests enrolled their homes first and have been waiting for real alerts since. [docs/live-run.md](docs/live-run.md) lists what arrived, how long it took, what was paid and what was left out. `npm run evidence` rebuilds it from the log.

The first payment nobody pressed a button for came on 25 December 2026. Belize's weather service sent a small craft warning at 23:31:57 UTC, and 5 test XLM reached the invented home in Belize City at 23:32:44, 47 seconds later ([transaction](https://stellar.expert/explorer/testnet/tx/4d414ab5cbd03cec2bed1aad7679d03c28d2bb78be8b5b3ecff8eaff5ec239e6)).

## Whose signature it is

| Alerts from | Signed by | What you trust |
|---|---|---|
| Canada | The government's key (`*.weather.gc.ca`), and a second one from the distributor, Pelmorex | The government of Canada |
| 27 countries, from Paraguay to Vanuatu | One key, held by alert-hub.org | That alert-hub signs only what the national service entered |

We looked at 115 countries. In 86 of them the alerts we sampled carried no signature, and the United States signs only some tsunami messages, with an older method. Those countries cannot be used yet.

## What it does not do

- **It pays on a warning, not on damage.** Among 255 past alerts from the 27 countries (8 October to 25 December 2026), 53 met our sample rules. One of those 53 was later cancelled. A chest would have paid on it if someone asked before the cancellation.
- **It does not look at the kind of danger.** A chest checks severity, urgency, certainty and area. Our first automatic payment came from a warning meant for small boats, which a home on land may not feel. A real chest should also name the kinds of alert it pays on.
- **It trusts the organiser about homes.** The organiser cannot move money, but could enrol a home that does not exist. Positions are public on chain, so a real chest should enrol a village square, not a front door.
- **Keys do not renew themselves.** When an agency changes its key, a new alerts contract is needed. Canada's government certificate runs to May 2027 and the distributor's to January 2027.
- **An alert must reach the chain.** If nobody carries it, nobody is paid. An alert file over about 130 KB does not fit in one transaction. In our Canadian sample that was 4 of 100, such as files with embedded audio.
- **It is not audited and no agency or aid group has endorsed it.** We have not found a paying customer yet. The next step is one season with one small organiser.

## Attacks we considered

| Attack | What stops it |
|---|---|
| Change a word or a coordinate | The hash no longer matches the signature |
| Send a drill or a test message | Only `Actual` and `Public` messages count |
| Send an old alert again | Expiry is checked twice; alerts older than 30 days are refused |
| Send a withdrawn alert again | Withdrawals are remembered for 60 days |
| Send a two-signature alert with one signature, to weaken the record | Signatures add up and are never removed |
| Withdraw another agency's alert | Only the same sender with the same key can |
| Enrol a home once the alert is out | Homes enrolled after the alert was sent are refused. Practice chests, like the one on the site, turn this off and say so. |
| Drain the chest with many homes | Daily limit, payment limit and waiting time per home |
| Take a donor's share | It can only be paid to the donor |

## Layout

`contracts/` Rust contracts and tests, `lib/` shared JavaScript for Node and browser, `relayer/`, `web/`, `art/` the Blender script behind the 3D pictures, `scripts/` deployment, judge check and evidence, `fixtures/` and `test/published/` real alerts used by the tests. Only `fixtures/made-up/` is invented, for attacks no real alert can show.

Alert files belong to their publishers and are included only as test data. Map by OpenFreeMap, © OpenMapTiles, data from OpenStreetMap. Code under the [MIT licence](LICENSE).
