<img src="docs/logo.svg" alt="" width="88" align="right">

# Stormchest

![The storm breaks, the chest opens and one home is paid](docs/demo.jpg)

**A donation chest on Stellar that opens only when an official disaster alert covers an enrolled home. If no alert comes, donors take their money back.**

Made for **Stellar Hacks: Full Orbit**. It runs on Stellar testnet with real alerts. The homes and the money are invented.

**[Open the site](https://stormchest.vercel.app)** · **[Judge demo](https://stormchest.vercel.app/judge/)** · **[Demo video, 2 minutes](https://stormchest.vercel.app/stormchest-demo.mp4)** · [For judges](docs/JUDGES.md) · [Evidence](docs/evidence.md) · [Limitations](docs/limitations.md) · [Architecture](docs/architecture.md) · [MIT licence](LICENSE)

[![test](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml/badge.svg)](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml)

## What is new

Weather services already sign their alerts. Our Soroban contract checks that **RSA-2048 signature itself** and reads the danger, area, time and severity from the signed text. So the message that releases the money is the official one, and not somebody's report of it. We have [not found another contract](docs/competitive-analysis.md) that does this with public disaster alerts. Our search was limited.

## What works today

| On testnet | Proof |
|---|---|
| A signed alert is checked and recorded by the contract. <!--messagesAccepted-->432<!----> messages from <!--countriesSeen-->15<!----> countries so far, of <!--countriesSupported-->28<!----> it can read | [361d6d15](https://stellar.expert/explorer/testnet/tx/361d6d15e276dd8a622c01cc5ef42f38909708083f5faf9801f7427c78fe7cec), [live run](docs/live-run.md) |
| **A standing chest pays on its own, and rightly.** Solomon Islands, severe heavy rain, 26 December: three invented homes, confirmed four hours before, had 5 test XLM each 22 to 32 seconds after the alert was sent | [Gizo](https://stellar.expert/explorer/testnet/tx/1ca983d93a8f4a126eb309903f2fbbf18ec14b916f82a5ce32b9fc616cef71ee), [Auki](https://stellar.expert/explorer/testnet/tx/150e71df7df0ca7af1eb0c2cec5cb55d8d9d33cbca95a6392d1454e9e5914a6d) and [Noro](https://stellar.expert/explorer/testnet/tx/9034c4290122268eaf0cd135cb77e4fcc1a475dae13b3f1bf04f7c0f9502e842), [how we checked](docs/evidence.md#the-third-version) |
| A home under a real alert is paid, in XLM and in Circle's test USDC, from a practice chest | [XLM](https://stellar.expert/explorer/testnet/tx/be716774300bd8b1a0225af295f5408b397904aabb3169709afb27612dbba80d), [USDC](https://stellar.expert/explorer/testnet/tx/9890cfa3057afdc48700b4cde68fa80f604f8b5ec890e71910fc978cb86c8854), [the one in our video](https://stellar.expert/explorer/testnet/tx/a733930394c2618a073a0fd0d4ea04e519528571567510198c24e2f7cc23a5f7) |
| The donor takes back what is left | [90 XLM](https://stellar.expert/explorer/testnet/tx/61736e6e9ab9477dd19b04c9b0b9748f46f3b7f97f08f39e88173536bae58daf), [90 USDC](https://stellar.expert/explorer/testnet/tx/7939f8cd0c0c7e6cb43855c3ff2a8a6f60f938470ba49c40e1af2546f9e4aeca) |
| A gift from a real wallet to a standing chest | [Albedo](https://stellar.expert/explorer/testnet/tx/2e465956d97f1c242dc0fd44d06ca27093dff7a9fb3a856f865033cbf5b1c9a2), [Varial](https://stellar.expert/explorer/testnet/tx/6ec216b8ed7ab75286dbbd61f528685304842811b3f5d9f79918a0ce6e4988bc) |
| A relayer carries new alerts by itself. Median <!--medianSecondsPublisherToLedger-->113<!----> seconds from the publisher's timestamp to the ledger, for alerts sent while it was running | [live run](docs/live-run.md) |

Without a network, `npm run proof:v3` replays a signed rain alert on a standard chest: one payment, five refusals, the refunds, and [50 homes at once](docs/standard-v3.md).

A practice chest also pays homes enrolled during the alert, so that you can try it today. The standing chests refuse them. Since version 3 went live on 26 December 2026, alerts from the Solomon Islands, Iran, Ecuador and Canada have met their rules. Canada's came under the government's own key, and the home was [paid 97 seconds after the warning was sent](https://stellar.expert/explorer/testnet/tx/882e349b25c250217f29b4c7d75051588b64014d4df98cf95535437217e12412). Some payments were mistakes: [what we got wrong](#what-we-got-wrong).

## Try it

The [judge demo](https://stormchest.vercel.app/judge/) needs one button and no wallet. From a terminal, with Node 22 and no key or account:

```sh
npm ci
npm start                # the site: place a home, see it paid, try to cheat
npm run judge:replay     # real alerts on the deployed contract code, offline, 10 to 40 seconds
npm run judge            # the same, then real testnet transactions, about 5 minutes
npm run verify:evidence  # does Stellar confirm every payment we claim?
npm run judge:all        # the JavaScript tests and all of the above, in one go
```

Have a wallet? [Donate to a standing chest](https://stormchest.vercel.app/chest/?id=CC4EKF4AOF2WERUPAP2ZGQKPFPAJIX2HXAFW34T3B3A3VZKJR63A54UY#wallet) with test money from Varial or Albedo, and take back your share after it closes.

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
3. **Anyone can ask for a payment.** Our standing chests require confirmation before the first linked message. A chest pays a home at most once per [linked alert chain](docs/limitations.md#what-it-does-not-do). **An unlinked renewal may pay again**, even for the same storm.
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
| Use a boat warning for a house | Every danger named must be on the list. A warning its publisher files under another danger [still gets through](docs/evidence.md#the-third-version) | `a_small_craft_warning_pays_fishers_but_not_a_home_on_land` |
| Gain by rounding a refund | Random sequences must balance | `books_balance_whatever_happens` |

Not stopped: two people who invent homes together, a stolen publisher key, and a renewed warning that does not name the old one. [The full list](SECURITY.md).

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
| Alerts | [`CDWSNHMVH5OKOMEAPNQQV27GZVQI2YNIJPKKYOTB6DWSS2SM5TNRQRUP`](https://stellar.expert/explorer/testnet/contract/CDWSNHMVH5OKOMEAPNQQV27GZVQI2YNIJPKKYOTB6DWSS2SM5TNRQRUP) |
| Chest, homes in Canada | [`CAIN2TVCHPA4Z6HQCVXRDUS2UTUBG25XPLDEKIG7CCCR7K3G62STJK5U`](https://stellar.expert/explorer/testnet/contract/CAIN2TVCHPA4Z6HQCVXRDUS2UTUBG25XPLDEKIG7CCCR7K3G62STJK5U) |
| Chest, homes in 27 countries | [`CC4EKF4AOF2WERUPAP2ZGQKPFPAJIX2HXAFW34T3B3A3VZKJR63A54UY`](https://stellar.expert/explorer/testnet/contract/CC4EKF4AOF2WERUPAP2ZGQKPFPAJIX2HXAFW34T3B3A3VZKJR63A54UY) |
| Chest, fishing families | [`CANN3GTYX7OI3YC5D5YM5EOGIW6GECCW67VCFWJL7PMBDDDT7S6XO6FY`](https://stellar.expert/explorer/testnet/contract/CANN3GTYX7OI3YC5D5YM5EOGIW6GECCW67VCFWJL7PMBDDDT7S6XO6FY) |

[Functions, rules and refusal numbers](docs/contract-reference.md). [Hashes, earlier versions and how to deploy](docs/deployment.md).

## Why Stellar

A payment of a few dollars must cost almost nothing. Half of our recordings allowed a fee of at most <!--medianRecordingFeeAtMostXlm-->0.045<!----> XLM, and the largest alert allowed <!--largestRecordingFeeAtMostXlm-->0.32<!---->. A Stellar contract can run a whole RSA-2048 check and read a file of up to about 120 KB within one transaction, and any Stellar asset works, so a chest holds USDC as easily as XLM.

## What it does not do

- It pays on a **warning, not on damage**. That is the point: a family can still buy water or move its boat. It is also the risk: a warned home may stay dry. A chest narrows it. Of <!--blocksGraded-->320<!----> alert blocks recorded since version 2, <!--blocksForHomes-->42<!----> were both severe and about a danger to homes on land. The Belize association thought a valid warning can justify a payment even when the storm turns.
- 27 of the 28 countries share **one key, held by alert-hub.org**. Only Canada signs with a government key. That path has paid on its own too, [on 28 December](https://stellar.expert/explorer/testnet/tx/882e349b25c250217f29b4c7d75051588b64014d4df98cf95535437217e12412).
- It **trusts two people**, the organiser and the one who confirms, not to invent homes together. In our three standing chests, whose homes are invented, **we hold both keys**. Positions are public, to about a kilometre.
- It checks that a **home** was enrolled before the disaster began. It does not check that the money was there before; that is public, and anyone can compare. Later donors share the cost of earlier payments.
- A warning that is **renewed as a new message**, without naming the old one, counts as a new disaster.
- Turning USDC into **cash is not solved** in Belize, and we have never cashed anything out.
- It has **no audit, no endorsement, no user and no customer** yet.

[All limitations](docs/limitations.md). [Attacks we considered](SECURITY.md). [Who might pay for it, and what is unproven](docs/market-fit.md). [How others do it](docs/competitive-analysis.md).

## What we got wrong

The chests have made <!--payments-->37<!----> automatic payments to invented homes. Six came from version 1 and **were mistakes**: a warning for small boats paid a home on land, fog counted as severe, and four homes had joined after the rain began. Two came from version 2, to fishing families off Belize. The contract followed its rules, but the warning was a renewal of one that had begun before those homes joined. The first three from version 3, in the Solomon Islands, are the first we would call right. Three of its later ones were **wrong again**: on 28 December Iran's weather service sent a marine warning under a code we read as snow, and it paid homes on land. Five homes in Ecuador were paid twice for one forecast, because its messages did not name each other. [All three versions and their logs](docs/evidence.md#the-first-version).

## Tests

```sh
npm test                 # contracts (needs Rust) and JavaScript
npm run build && npm run check
npm run coverage         # JavaScript with the share of lines reached, about 92%
npm run test:e2e         # the site in Chromium, with every other address blocked
```

[What each covers, and what is not tested](docs/testing.md).

## More

[Privacy and enrolment](docs/privacy-and-enrollment.md) · [Build on it](docs/build-on-stormchest.md) · [Live run](docs/live-run.md) · [What was made for the hackathon](docs/hackathon-work.md) · [Our own review](docs/technical-audit.md) · [Contributing](CONTRIBUTING.md)

Not an official warning service. For your safety, follow your local authorities. Alert files belong to their publishers and are included only as test data. Map by OpenFreeMap, © OpenMapTiles, data from OpenStreetMap. Town names by GeoNames, CC BY 4.0.
