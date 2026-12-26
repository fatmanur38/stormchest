# Stormchest

![The storm breaks, the chest opens and one home is paid](docs/demo.jpg)

**A donation chest on Stellar that opens only when an official disaster alert covers an enrolled home. If no alert comes, donors take their money back.** The alerts are real. The homes and the money here are invented.

**[Open the site](https://stormchest.vercel.app)** · [Judge demo](https://stormchest.vercel.app/judge/) · [For judges](docs/JUDGES.md) · [Evidence](docs/evidence.md) · [Limitations](docs/limitations.md) · [Architecture](docs/architecture.md) · [MIT licence](LICENSE) · Stellar testnet, test money only

[![test](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml/badge.svg)](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml)

```sh
npm ci
npm start                # the site: place a home, see it paid, try to cheat
npm run judge:replay     # real alerts on the deployed contract code, offline, 10 to 40 seconds
npm run judge            # the same, then real testnet transactions, about 5 minutes
npm run verify:evidence  # does Stellar confirm every payment we claim?
```

Node 22 is enough. No wallet, key or account is needed.

Have a wallet? [Donate to a standing chest](https://stormchest.vercel.app/chest/?id=CC4EKF4AOF2WERUPAP2ZGQKPFPAJIX2HXAFW34T3B3A3VZKJR63A54UY#wallet) with test money from Varial or Albedo, and take back your share after it closes.

## The problem

After a disaster, money has to be raised, approved and sent. A warning usually came first. Agencies such as the Red Cross already [agree funding in advance and release it at a threshold](https://www.ifrc.org/happening-now/emergencies/anticipatory-pillar-dref), and a [randomised trial](https://www.nber.org/papers/w34414) found that early cash did more good than the same cash later. That works inside an institution everybody trusts. A diaspora group, a cooperative or a town has none, so its donors must trust the organiser with everything.

| A donor asks | Usual answer | Stormchest |
|---|---|---|
| Who says there is a disaster? | The organiser | The signature on the official alert ([whose?](docs/limitations.md#whose-signature-it-is)) |
| Can the organiser take the money? | Trust us | Not by withdrawing: no such function exists. Not by inventing homes alone: a second person must confirm each one. [Two who work together still could](docs/limitations.md#what-it-does-not-do) |
| What if nothing happens? | It goes to the general fund | You take your share back |
| Can I check? | Read the annual report | Every payment names the alert behind it |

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

1. **An alert is checked, not reported.** The contract takes the exact text a publisher signed, verifies its RSA-2048 signature and reads the danger, area, time and severity from that text. No oracle of ours stands in between, but you do trust whoever holds the publisher's key.
2. **A chest has fixed rules.** Which dangers count, how much a home gets, the limits, the closing date. Nobody can change them, including us. The organiser enrols homes, and a second person confirms them.
3. **Anyone can ask for a payment.** The chest pays a home once per disaster, and only if it was enrolled and confirmed before the disaster began.
4. **The rest goes back.** After closing, every donor takes their share.

A second contract, [a loan that waits](docs/build-on-stormchest.md), uses the same alerts to show that other products can too.

## What has run

| On testnet, counted from the logs | |
|---|---|
| Official alert messages accepted | <!--messagesAccepted-->207<!----> |
| Countries they came from, of <!--countriesSupported-->28<!----> we can read | <!--countriesSeen-->10<!----> |
| Automatic payments to invented homes | <!--payments-->8<!----> |
| Seconds from the publisher's timestamp to the ledger, median | <!--medianSecondsPublisherToLedger-->114<!----> |

Read that last number with care. Six payments came from version 1 and **were mistakes**: a warning for small boats paid a home on land. Two came from version 2, to fishing families, for a warning to small boats. **No chest for homes on land has paid correctly on its own yet**; the replay shows one that does. Version 3 has stood since 26 December 2026. [All three versions and their logs](docs/evidence.md#the-first-version).

A payment from a practice chest and its refund, on testnet: [10 test USDC to a home](https://stellar.expert/explorer/testnet/tx/9890cfa3057afdc48700b4cde68fa80f604f8b5ec890e71910fc978cb86c8854), [90 back to the donor](https://stellar.expert/explorer/testnet/tx/7939f8cd0c0c7e6cb43855c3ff2a8a6f60f938470ba49c40e1af2546f9e4aeca).

## Contracts

| | Testnet address |
|---|---|
| Alerts | [`CDWSNHMVH5OKOMEAPNQQV27GZVQI2YNIJPKKYOTB6DWSS2SM5TNRQRUP`](https://stellar.expert/explorer/testnet/contract/CDWSNHMVH5OKOMEAPNQQV27GZVQI2YNIJPKKYOTB6DWSS2SM5TNRQRUP) |
| Chest, homes in Canada | [`CAIN2TVCHPA4Z6HQCVXRDUS2UTUBG25XPLDEKIG7CCCR7K3G62STJK5U`](https://stellar.expert/explorer/testnet/contract/CAIN2TVCHPA4Z6HQCVXRDUS2UTUBG25XPLDEKIG7CCCR7K3G62STJK5U) |
| Chest, homes in 27 countries | [`CC4EKF4AOF2WERUPAP2ZGQKPFPAJIX2HXAFW34T3B3A3VZKJR63A54UY`](https://stellar.expert/explorer/testnet/contract/CC4EKF4AOF2WERUPAP2ZGQKPFPAJIX2HXAFW34T3B3A3VZKJR63A54UY) |
| Chest, fishing families | [`CANN3GTYX7OI3YC5D5YM5EOGIW6GECCW67VCFWJL7PMBDDDT7S6XO6FY`](https://stellar.expert/explorer/testnet/contract/CANN3GTYX7OI3YC5D5YM5EOGIW6GECCW67VCFWJL7PMBDDDT7S6XO6FY) |

[Functions, rules and refusal numbers](docs/contract-reference.md). [Hashes, earlier versions and how to deploy](docs/deployment.md).

## Why Stellar

A payment of a few dollars must cost almost nothing. Recording an alert took at most about <!--medianRecordingFeeAtMostXlm-->0.034<!----> XLM. A Stellar contract can run a whole RSA-2048 check and read a file of up to about 120 KB within one transaction, and any Stellar asset works, so a chest holds USDC as easily as XLM.

## What it does not do

- It pays on a **warning, not on damage**.
- It checks that a **home** was enrolled before the disaster began. It does not check that the money was there before; that is public, and anyone can compare. Later donors share the cost of earlier payments.
- 27 of the 28 countries share **one key, held by alert-hub.org**. Only Canada signs with a government key.
- It **trusts two people**, the organiser and the one who confirms, not to invent homes together. Positions are public, to about a kilometre.
- It has **no audit, no endorsement, no user and no customer** yet.

We [asked two organisations](docs/interviews.md) that could run a chest, in Belize and in Turkey. By their own estimates the first money takes them one to four days. Both told us what is still missing.

[All limitations](docs/limitations.md). [Attacks we considered](SECURITY.md). [Who might pay for it, and what is unproven](docs/market-fit.md). [How others do it](docs/competitive-analysis.md).

## Tests

```sh
npm test                 # contracts (needs Rust) and JavaScript
npm run build && npm run check
npm run test:e2e         # the site in Chromium, with every other address blocked
```

[What each covers, and what is not tested](docs/testing.md).

## More

[Privacy and enrolment](docs/privacy-and-enrollment.md) · [Build on it](docs/build-on-stormchest.md) · [Live run](docs/live-run.md) · [What was made for the hackathon](docs/hackathon-work.md) · [Our own review](docs/technical-audit.md) · [Contributing](CONTRIBUTING.md)

Not an official warning service. For your safety, follow your local authorities. Alert files belong to their publishers and are included only as test data. Map by OpenFreeMap, © OpenMapTiles, data from OpenStreetMap. Town names by GeoNames, CC BY 4.0.
