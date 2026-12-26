# Stormchest

![The storm breaks, the chest opens and one home is paid](docs/demo.jpg)

**A donation chest on Stellar that opens only when an official disaster alert covers an enrolled home. If no alert comes, donors take their money back.**

**[Open the site](https://stormchest.vercel.app)** · [Judge demo](https://stormchest.vercel.app/judge/) · [For judges](docs/JUDGES.md) · [Evidence](docs/evidence.md) · [Limitations](docs/limitations.md) · [Architecture](docs/architecture.md) · [MIT licence](LICENSE) · Stellar testnet, test money only

[![test](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml/badge.svg)](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml)

```sh
npm ci
npm start                # the site: place a home, see it paid, try to cheat
npm run judge:replay     # real alerts on the deployed contract code, offline, about 10 seconds
npm run judge            # the same, then real testnet transactions, about 5 minutes
npm run verify:evidence  # does Stellar confirm every payment we claim?
```

Node 22 is enough. No wallet, key or account is needed.

## The problem

After a disaster, money has to be raised, approved and sent. A warning usually came first. Agencies such as the Red Cross already [agree funding in advance and release it at a threshold](https://www.ifrc.org/happening-now/emergencies/anticipatory-pillar-dref), and a [randomised trial](https://www.nber.org/papers/w34414) found that early cash did more good than the same cash later. That works inside an institution everybody trusts. A diaspora group, a cooperative or a town has none, so its donors must trust the organiser with everything.

| A donor asks | Usual answer | Stormchest |
|---|---|---|
| Who says there is a disaster? | The organiser | The signature on the official alert ([whose?](docs/limitations.md#whose-signature-it-is)) |
| Can the organiser take the money? | Trust us | There is no function for it |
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

1. **An alert is checked, not reported.** The contract takes the exact text a publisher signed, verifies its RSA-2048 signature and reads the danger, area, time and severity from that text. There is no oracle.
2. **A chest has fixed rules.** Which dangers count, how much a home gets, the limits, the closing date. Nobody can change them, including us.
3. **Anyone can ask for a payment.** The chest pays a home once per disaster, and only if it was enrolled before the disaster began.
4. **The rest goes back.** After closing, every donor takes their share.

A second contract, [a loan that waits](docs/build-on-stormchest.md), uses the same alerts to show that other products can too.

## What has run

| On testnet, counted from the logs | |
|---|---|
| Official alert messages accepted | <!--messagesAccepted-->204<!----> |
| Countries they came from, of <!--countriesSupported-->28<!----> we can read | <!--countriesSeen-->10<!----> |
| Automatic payments to invented homes | <!--payments-->8<!----> |
| Seconds from the publisher's timestamp to the ledger, median | <!--medianSecondsPublisherToLedger-->114<!----> |

The first six payments were made by version 1, and **all six were mistakes**. A warning for small boats paid a home on land. Version 2 reads the danger from the signed code and would refuse all six. We kept [the old contracts and the log](docs/evidence.md#the-first-version), and the replay shows both.

A payment and a refund on testnet: [10 test USDC to a home](https://stellar.expert/explorer/testnet/tx/e36569e7e844ea85c4f87c9f0a4acd8b3afbc349e9bf8e504f3bd384bd4e081a), [90 back to the donor](https://stellar.expert/explorer/testnet/tx/65c06fc797a91d108b216c259f5d1ec4b876d48ca1d6f8460dc0bd4f938c06a8).

## Real and invented

| | Alerts | Contract code | Homes, donors, money |
|---|---|---|---|
| Live Testnet | Real | Deployed on testnet | Invented |
| Historical Replay | Real, at the hour they were sent | The same bytes, offline | Invented |
| Synthetic Scenario | Invented, and labelled so | The same bytes, offline | Invented |

## Contracts

| | Testnet address |
|---|---|
| Alerts | [`CBWRPHXSEXVALGSY5ZPYNXREUBGNICA7YTRLDDJTWUBNBCOT5GLZCEJN`](https://stellar.expert/explorer/testnet/contract/CBWRPHXSEXVALGSY5ZPYNXREUBGNICA7YTRLDDJTWUBNBCOT5GLZCEJN) |
| Chest, homes in Canada | [`CCIWGWGGYENZALRA4B5PUFM7HILZJ7BAP4CPU6H5NLUOEBKDBRBWOQCS`](https://stellar.expert/explorer/testnet/contract/CCIWGWGGYENZALRA4B5PUFM7HILZJ7BAP4CPU6H5NLUOEBKDBRBWOQCS) |
| Chest, homes in 27 countries | [`CDEVHCLGURZCOSIYGBRK6XHBAUVO64657HSIQXSRQGWWKEIR3F5SUMPV`](https://stellar.expert/explorer/testnet/contract/CDEVHCLGURZCOSIYGBRK6XHBAUVO64657HSIQXSRQGWWKEIR3F5SUMPV) |
| Chest, fishing families | [`CDTZCEXORHMTWZF2WPB7N5V76ZO45T4UUSV6AP3OOIKTE42XROQJYL5E`](https://stellar.expert/explorer/testnet/contract/CDTZCEXORHMTWZF2WPB7N5V76ZO45T4UUSV6AP3OOIKTE42XROQJYL5E) |

[Functions, rules and refusal numbers](docs/contract-reference.md). [Hashes, version 1 and how to deploy](docs/deployment.md).

## Why Stellar

A payment of a few dollars must cost almost nothing. Recording an alert took at most about <!--medianRecordingFeeAtMostXlm-->0.032<!----> XLM. A Stellar contract can run a whole RSA-2048 check and read a file of up to about 120 KB within one transaction, and any Stellar asset works, so a chest holds USDC as easily as XLM.

## What it does not do

- It pays on a **warning, not on damage**.
- It checks that a **home** was enrolled before the disaster began. It does not check that the money was there before; that is public, and anyone can compare.
- 27 of the 28 countries share **one key, held by alert-hub.org**. Only Canada signs with a government key.
- It **trusts the organiser** to enrol real homes. Positions are public, to about a kilometre.
- It has **no audit, no endorsement, no user and no customer** yet.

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
