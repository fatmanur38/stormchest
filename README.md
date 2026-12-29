<img src="docs/logo.svg" alt="" width="88" align="right">

# Stormchest

![The storm breaks, the chest opens and one home is paid](docs/demo.jpg)

**A donation chest on Stellar that opens only when an official disaster alert covers an enrolled home. If no alert comes, donors take their money back.**

**Our Soroban contract checks the weather service's own RSA-2048 signature on-chain.** It then reads the danger, area, time, severity and country from the signed text. So the message that releases the money is the official one, and not somebody's report of it. We have [not found another contract](docs/competitive-analysis.md) that does this with public disaster alerts. Our search was limited.

**[Try it on the site](https://stormchest.vercel.app)** · **[Judge demo, no wallet](https://stormchest.vercel.app/judge/)** · **[Video, 2 minutes](https://youtu.be/r2SeEiuNURs)** · [Guide for judges](docs/JUDGES.md)

[![test](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml/badge.svg)](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml)

## In 60 seconds

1. **Before the storm** donors fill a chest with fixed rules: which dangers count, how much a home gets, when it closes. Homes are enrolled and a second key confirms them.
2. **A weather service signs a warning**, as it already does today. Anyone can carry it to Stellar. The contract checks the signature.
3. **The covered homes are paid.** On 28 December Canada's own key signed a wind warning, and [the home was paid 97 seconds later](https://stellar.expert/explorer/testnet/tx/882e349b25c250217f29b4c7d75051588b64014d4df98cf95535437217e12412) with nobody pressing a button.
4. **The rest goes back** to the donors after closing. Nobody can withdraw it, us included.

| Where it stands | |
|---|---|
| Runs on | Stellar **testnet**, contracts version 4, since 29 December 2026 |
| Real | The alerts, their signatures, the contracts, the transactions |
| Invented | The homes, the donors, the money. We hold both keys of our three standing chests |
| Missing | An audit, a user, a customer |
| Made for | Stellar Hacks: Full Orbit |

A **standing chest** is funded and enrolled before any alert, and refuses homes that join late. A **practice chest** also pays a home that joins during an alert, so that you can try the site today. Both say in their public rules which one they are.

## How to run

You need Node 22 or newer. No key, wallet or account.

```sh
git clone https://github.com/fatmanur38/stormchest && cd stormchest
npm ci
npm start                # the site: place a home, see it paid, try to cheat
npm run judge:replay     # real alerts on the deployed contract code, offline, about a minute
npm run judge            # the same, then real testnet transactions, about 5 minutes
npm run replay:all       # all 445 recorded messages, on the old and the new contracts, offline
npm run verify:evidence  # does Stellar confirm every payment we claim?
npm test                 # all contract and JavaScript tests (the contracts need Rust)
```

Have a wallet? [Donate to a standing chest](https://stormchest.vercel.app/chest/?id=CCPX5ILCBRPZF7TT4RMUWYZ6WDWEZWUMWWESF2ZJUETTZRXGUEJH4NZA#wallet) with test money from Varial or Albedo, and take back your share after it closes.

## Does it pay the right homes?

We played every message our programs ever put on Stellar again, 445 in all, on the compiled code of both versions:

| | Version 3 | Version 4, now |
|---|---|---|
| Payments | 76 | 68 |
| Right, in our own reading | 64 | 64 |
| Debatable | 4 | 4 |
| **Wrong** | **8** | **0** |

Those eight really happened, on testnet on 28 December. We wrote the new rules after seeing them, so the table shows that they are fixed and that no right payment is lost. It does not promise the same for messages nobody has seen yet. [Every message, with our reasons](docs/replay-all.md).

## What works today

| On testnet | Proof |
|---|---|
| A signed alert is checked and recorded by the contract. <!--messagesAccepted-->434<!----> messages from <!--countriesSeen-->15<!----> countries so far, of <!--countriesSupported-->28<!----> it can read | [One of them](https://stellar.expert/explorer/testnet/tx/361d6d15e276dd8a622c01cc5ef42f38909708083f5faf9801f7427c78fe7cec), [live run](docs/live-run.md) |
| A standing chest pays on its own. <!--payments-->37<!----> automatic payments so far, <!--paymentsOfThisVersion-->0<!----> of them by version 4, which pays only for disasters that began after 29 December | [Canada](https://stellar.expert/explorer/testnet/tx/882e349b25c250217f29b4c7d75051588b64014d4df98cf95535437217e12412), [Solomon Islands](https://stellar.expert/explorer/testnet/tx/1ca983d93a8f4a126eb309903f2fbbf18ec14b916f82a5ce32b9fc616cef71ee), [all of them](docs/live-run.md#payments) |
| A home under a real alert is paid, in XLM and in Circle's test USDC, from a practice chest | [XLM](https://stellar.expert/explorer/testnet/tx/172df9c1b22ec2b377d543aabf4846592ba577d3cc2f49883248830e5fec2382), [USDC](https://stellar.expert/explorer/testnet/tx/65136f5af4453b7242582cc88aecc8edc4c95e168b2681a7806528a8a702ec74) |
| The donor takes back what is left | [90 XLM](https://stellar.expert/explorer/testnet/tx/b33df4d514aabc75b4503b6316b9faa2c5ce1220a3eedf4b5017a955324e656a), [90 USDC](https://stellar.expert/explorer/testnet/tx/066104e68eea2a81270dddcad8e2f2d0d127fdf240de68bcec559eb3b64d1216) |
| A gift from a real wallet to a standing chest | [Albedo](https://stellar.expert/explorer/testnet/tx/2e465956d97f1c242dc0fd44d06ca27093dff7a9fb3a856f865033cbf5b1c9a2), [Varial](https://stellar.expert/explorer/testnet/tx/6ec216b8ed7ab75286dbbd61f528685304842811b3f5d9f79918a0ce6e4988bc) |
| A relayer carries new alerts by itself. Median <!--medianSecondsPublisherToLedger-->113<!----> seconds from the publisher's timestamp to the ledger | [live run](docs/live-run.md) |
| The code on testnet is this source. CI builds it again on every push and compares every byte | [Check it yourself](docs/testing.md#rebuilding-the-contracts) |

Without a network, `npm run proof` replays a signed rain alert on a standard chest: one payment, five refusals, the refunds, and [50 homes at once](docs/standard.md).

## How it works

```mermaid
flowchart LR
  P[Weather service] -->|signed alert| X[Anyone]
  X -->|record| A[Alerts contract]
  D[Donors] -->|donate| C[Chest]
  C -->|genuine and in force?| A
  C -->|fixed amount| H[Enrolled home]
  C -->|after closing| D
```

1. **An alert is checked, not reported.** The contract takes the exact text a publisher signed, verifies its RSA-2048 signature and reads the danger, area, time and severity from that text. We report nothing ourselves. You do trust whoever holds the key: a government for Canada, alert-hub.org for the other 27 countries.
2. **A chest has fixed rules.** Which dangers count, how much a home gets, the limits, the closing date. Nobody can change them, including us. In our standing chests the organiser enrols homes and a second key confirms them. Our team holds both keys.
3. **Anyone can ask for a payment.** Our standing chests require confirmation before the first linked message. The alert must come from the home's own country. A chest pays a home once per linked alert chain, and nothing more for the same danger while a warning it was paid for still runs. [What that leaves open](docs/limitations.md#what-it-does-not-do).
4. **The rest goes back.** After closing, every donor takes their share.

A second contract, [a loan that waits](docs/build-on-stormchest.md), uses the same alerts to show that other products can too.

## Attacks, and the test that stops each

| Attack | Refused because | Test |
|---|---|---|
| Change one byte of an alert | The signature no longer fits | `any_changed_byte_is_refused` |
| Sign with another key, or not at all | Only keys fixed at deployment count | `wrong_key_no_signature_and_unknown_issuer_are_refused` |
| Send a genuine drill | Only real, public messages count | `test_message_with_a_genuine_signature_is_refused` |
| Bring back a withdrawn alert | Withdrawals are remembered | `an_old_alert_cannot_outlive_its_withdrawal` |
| Withdraw somebody else's alert | Same sender and same key only | `only_the_same_sender_with_the_same_key_can_withdraw_an_alert` |
| Collect again on an update | Linked updates share an incident | `updates_of_one_disaster_pay_a_home_once` |
| Join after the warning | The first message's time decides | `a_home_enrolled_after_the_disaster_began_is_not_paid` |
| Invent a home as the organiser | A second person must confirm it | `a_home_counts_only_from_the_moment_the_witness_confirms_it` |
| Use a boat warning for a house | Every danger named must be on the list, and words for the sea in the title count too | `irans_marine_warning_pays_nobody_on_land_and_nobody_abroad` |
| Collect again on a renewal that names no earlier message | The paid warning still runs | `an_unlinked_renewal_pays_nothing_while_the_paid_warning_runs` |
| Use a neighbouring country's warning | The country in the signed identifier must be the home's | `a_neighbouring_countrys_warning_does_not_pay` |
| Gain by rounding a refund | Random sequences must balance | `books_balance_whatever_happens` |

Not stopped: two people who invent homes together, a stolen publisher key, and a warning renewed after the first has run out. [The full list](SECURITY.md).

## The problem

After a disaster, money has to be raised, approved and sent. A warning usually came first. Agencies such as the Red Cross already [agree funding in advance and release it at a threshold](https://www.ifrc.org/happening-now/emergencies/anticipatory-pillar-dref), and a [randomised trial](https://www.nber.org/papers/w34414) found that early cash did more good than the same cash later. That works inside an institution everybody trusts. A diaspora group, a cooperative or a town has none, so its donors must trust the organiser with everything.

| A donor asks | Usual answer | Stormchest |
|---|---|---|
| Who says there is a disaster? | The organiser | The signature on the official alert ([whose?](docs/limitations.md#whose-signature-it-is)) |
| Can the organiser take the money? | Trust us | Not by withdrawing: no such function exists. In a witnessed chest a second key must confirm each home. [Two who work together still could](docs/limitations.md#what-it-does-not-do) |
| What if nothing happens? | It goes to the general fund | You take your share back |
| Can I check? | Read the annual report | Every payment names the alert behind it |

We [asked two organisations](docs/interviews.md) that could run a chest, in Belize and in Turkey. By their own estimates the first money takes them one to four days, mostly for raising it, checking homes and approval. The one in Belize wants it ready "before families need to borrow". Neither is a partner or a customer.

## Who it is for

People abroad already pay for disasters at home. One [recent model](https://arxiv.org/abs/2512.16373) puts the money migrants sent because of disasters at about 332 billion dollars between 2010 and 2019. It moves after the disaster, from many people, with nobody in between whom they all trust.

The first user we have in mind is an association that collects for the region its members come from. A worked example with the numbers the one in Belize gave us:

| One hurricane season | |
|---|---|
| Money waiting | 5,000 dollars, for 50 homes at 100 each |
| When the first money arrives today | 2 to 4 days after, by their estimate |
| Work on payments, books and donor reports today | 22 to 34 hours for a campaign of 10,000 |
| What the contract takes over | The trigger, the payments, the public books and the refunds |
| A price they would consider | A fixed 100 to 250 dollars a season, no commission |
| Cost on Stellar | Cents. [The sum](docs/market-fit.md#what-a-season-costs-on-stellar) |

It is an example and not a sale. [Market fit](docs/market-fit.md) keeps what we know and what we only believe apart.

## Contracts

| | Testnet address |
|---|---|
| Alerts | [`CBQGWXWHABS76OTY2YDYY5YYFAASAEASQTY3C6CPATWVB4DOJR5DF5C4`](https://stellar.expert/explorer/testnet/contract/CBQGWXWHABS76OTY2YDYY5YYFAASAEASQTY3C6CPATWVB4DOJR5DF5C4) |
| Chest, homes in Canada | [`CBTLPLG4I77YG2JYVI2UR2ZQMICIXDUVQ4LONVZWBTZASOYBD2GVDMHJ`](https://stellar.expert/explorer/testnet/contract/CBTLPLG4I77YG2JYVI2UR2ZQMICIXDUVQ4LONVZWBTZASOYBD2GVDMHJ) |
| Chest, homes in 27 countries | [`CCPX5ILCBRPZF7TT4RMUWYZ6WDWEZWUMWWESF2ZJUETTZRXGUEJH4NZA`](https://stellar.expert/explorer/testnet/contract/CCPX5ILCBRPZF7TT4RMUWYZ6WDWEZWUMWWESF2ZJUETTZRXGUEJH4NZA) |
| Chest, fishing families | [`CA3OWAROLZZSLIDIM4EXEWL3JXVUDOOLAJGTATRWQPO4SW4ZJ6743IFB`](https://stellar.expert/explorer/testnet/contract/CA3OWAROLZZSLIDIM4EXEWL3JXVUDOOLAJGTATRWQPO4SW4ZJ6743IFB) |

[Functions, rules and refusal numbers](docs/contract-reference.md). [Hashes, earlier versions and how to deploy](docs/deployment.md).

## Why Stellar

A payment of a few dollars must cost almost nothing. Half of our recordings allowed a fee of at most <!--medianRecordingFeeAtMostXlm-->0.047<!----> XLM, and the largest alert allowed <!--largestRecordingFeeAtMostXlm-->0.338<!---->. A Stellar contract can run a whole RSA-2048 check and read a file of up to about 120 KB within one transaction, and any Stellar asset works, so a chest holds USDC as easily as XLM.

## What it does not do

- It pays on a **warning, not on damage**. That is the point: a family can still buy water or move its boat. It is also the risk: a warned home may stay dry. A chest narrows it. Of <!--blocksGraded-->322<!----> alert blocks recorded since version 2, <!--blocksForHomes-->42<!----> were both severe and about a danger to homes on land. The Belize association thought a valid warning can justify a payment even when the storm turns.
- 27 of the 28 countries share **one key, held by alert-hub.org**. Only Canada signs with a government key. That path has paid on its own too, [on 28 December](https://stellar.expert/explorer/testnet/tx/882e349b25c250217f29b4c7d75051588b64014d4df98cf95535437217e12412).
- It **trusts two people**, the organiser and the one who confirms, not to invent homes together. In our three standing chests, whose homes are invented, **we hold both keys**. Positions are public, to about a kilometre.
- It checks that a **home** was enrolled before the disaster began. It does not check that the money was there before; that is public, and anyone can compare. Later donors share the cost of earlier payments.
- A warning **renewed after the paid one has run out**, without naming it, counts as a new disaster. And a second, really new disaster of the same kind gets nothing while the first warning still runs.
- Turning USDC into **cash is not solved** in Belize, and we have never cashed anything out.
- It has **no audit, no endorsement, no user and no customer** yet.

[All limitations](docs/limitations.md). [Attacks we considered](SECURITY.md). [Who might pay for it, and what is unproven](docs/market-fit.md). [How others do it](docs/competitive-analysis.md).

## What we got wrong

Each version was replaced because we looked at what it had paid, or attacked it ourselves:

| Version | Automatic payments | Wrong |
|---|---|---|
| 1, 25 December | 6 | All six. A boat warning paid a home on land, fog counted as severe, and four homes had joined after the rain began |
| 2, 26 December | 2 | By its rules none. We would not call them right: the warning renewed one that had begun before the homes joined |
| 3, 26 to 29 December | 29 | Eight. A marine warning filed under a code for snow paid three homes, two of them abroad. Five homes were paid twice for one forecast |
| 4, now | <!--paymentsOfThisVersion-->0<!----> | None known |

The old contracts, their transactions and their logs [stay public](docs/evidence.md#the-first-version).

## Tests

```sh
npm test                 # contracts (needs Rust) and JavaScript
npm run replay:all       # every recorded message on versions 3 and 4, and the contract's reader against an ordinary XML parser
npm run build && npm run check
npm run coverage         # JavaScript with the share of lines reached, about 92%
npm run test:e2e         # the site in Chromium, with every other address blocked
```

[What each covers, and what is not tested](docs/testing.md).

## More

[Privacy and enrolment](docs/privacy-and-enrollment.md) · [Build on it](docs/build-on-stormchest.md) · [Live run](docs/live-run.md) · [What was made for the hackathon](docs/hackathon-work.md) · [Our own review](docs/technical-audit.md) · [Contributing](CONTRIBUTING.md)

Not an official warning service. For your safety, follow your local authorities. Alert files belong to their publishers and are included only as test data. Map by OpenFreeMap, © OpenMapTiles, data from OpenStreetMap. Town names by GeoNames, CC BY 4.0.
