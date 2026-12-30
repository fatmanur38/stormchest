<img src="docs/logo.svg" alt="" width="88" align="right">

# Stormchest

![The storm breaks, the chest opens and one home is paid](docs/demo.jpg)

**Collect for a storm before it comes. When an official warning covers an enrolled home, the chest pays it without anybody's approval. What no warning has used goes back to the donors.**

Stormchest is for a group that collects for one place: an association abroad, a cooperative, a town. Today its donors must trust the organiser with everything. Here an official disaster alert, signed by its publisher and checked by a contract on Stellar, decides when the money moves. Someone only has to ask for the payment: our program does it for our own chests, and anyone can press the button for any other.

**[Try it on the site](https://stormchest.vercel.app)** · **[Judge demo, no wallet](https://stormchest.vercel.app/judge/)** · **[Video, 2 minutes](https://youtu.be/r2SeEiuNURs)** · **[Check it yourself](https://stormchest.vercel.app/check/)** · [What a donor sees](https://stormchest.vercel.app/give/) · [Guide for judges](docs/JUDGES.md) · [Run your own chest](docs/run-a-chest.md)

[![test](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml/badge.svg)](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml) [![evidence, checked daily](https://github.com/fatmanur38/stormchest/actions/workflows/verify.yml/badge.svg)](https://github.com/fatmanur38/stormchest/actions/workflows/verify.yml)

| | Today | With a chest |
|---|---|---|
| The money is raised | After the disaster | Before it |
| Who starts a payment | The organiser | The official warning |
| What nobody needed | Usually stays in the fund | Goes back to the donors |
| First money | 2 to 4 days after the disaster, by the estimate of [an association in Belize](docs/interviews.md) | [129 seconds after a warning](https://stellar.expert/explorer/testnet/tx/1e7b68a455387723aac500a0eed0198b52826aa1a35142c3ded70c23fff16051), and almost 21 hours before the storm was due. Test money, on testnet |

The last row is not a fair race: their days are counted from the disaster and end with money a family can spend, our seconds are counted from the warning and end with test money in an invented home's account. **No family has turned it into cash yet.** The way out is [tried with a test anchor](docs/evidence.md#from-the-chest-to-an-anchor).

- **It has paid before the storm, on a government's own alert.** On 30 December 2026 at 09:06:58 UTC Canada signed an orange winter storm warning for Makkovik, for a storm due from 06:00 the next day. At 09:09:07 [an enrolled home there was paid](https://stellar.expert/explorer/testnet/tx/1e7b68a455387723aac500a0eed0198b52826aa1a35142c3ded70c23fff16051), and nobody pressed a button. Two days earlier a wind warning had paid another home [in 97 seconds](https://stellar.expert/explorer/testnet/tx/882e349b25c250217f29b4c7d75051588b64014d4df98cf95535437217e12412). The contract checked the government's RSA-2048 signature itself and read the danger, area, time and severity from the signed text. We have [not found another contract](docs/competitive-analysis.md) that does this with public disaster alerts. Our search was limited.
- **The version that runs now has paid <!--paymentsOfThisVersion-->16<!----> homes on its own, in Canada, Paraguay and the Solomon Islands**, and we know of no wrong payment among them. Three of the first 16 are debatable, and 16 from three warnings are still few. The 14 wrong payments we made came from versions 1 and 3, which it replaced on 29 December. [All of them are public](docs/evidence.md#what-each-version-got-wrong).
- **Thirteen friends who did not build it** [gave test money from their own phones](docs/testing.md#the-first-people-who-did-not-build-it). The first got stuck twice, and we fixed both.
- **Who would pay, and how often.** The organiser, once a season, from its running costs and never from the gifts. The association in Belize would consider 100 to 250 dollars a season if the savings can be measured. Nobody has paid yet.

The alerts, signatures, contracts and transactions are real. The homes, donors and money are invented, and we hold both keys of our standing chests. It runs on testnet, made for Stellar Hacks: Full Orbit, and has no audit, user or customer yet.

## In 60 seconds

1. **Before the storm** donors fill a chest with fixed rules: which dangers count, how much a home gets, when it closes. Homes are enrolled and a second key confirms them.
2. **An official warning is published with a signature**, as already happens today. Canada's government signs its own. For the other 28 countries alert-hub.org signs what the national weather service entered. Anyone can carry it to Stellar, and the contract checks the signature.
3. **The covered homes are paid** a fixed amount each. Nobody has to approve it, and anyone may ask for it.
4. **What is left goes back** to the donors after closing. Nobody can withdraw it, us included.

## What works today

| On testnet | Proof |
|---|---|
| A signed alert is checked and recorded by the contract. <!--messagesAccepted-->630<!----> messages from <!--countriesSeen-->15<!----> countries so far, of <!--countriesSupported-->29<!----> it can read | [One of them](https://stellar.expert/explorer/testnet/tx/361d6d15e276dd8a622c01cc5ef42f38909708083f5faf9801f7427c78fe7cec), [live run](docs/live-run.md) |
| A standing chest pays without a click, because our relayer asks for it. <!--payments-->53<!----> automatic payments so far, <!--paymentsOfThisVersion-->16<!----> of them by version 4, which replaced version 3 on 29 December. By our own reading 13 of its first 16 were right, 3 debatable and none wrong. The 14 wrong ones are from versions 1 and 3, [and we say why](#what-we-got-wrong) | [Canada](https://stellar.expert/explorer/testnet/tx/1e7b68a455387723aac500a0eed0198b52826aa1a35142c3ded70c23fff16051), [Paraguay](https://stellar.expert/explorer/testnet/tx/65d8ffc9b822951184741ab1fff0e38dba18eab316a375efcc0f11498c920812), [Solomon Islands](https://stellar.expert/explorer/testnet/tx/1ca983d93a8f4a126eb309903f2fbbf18ec14b916f82a5ce32b9fc616cef71ee), [all of them](docs/live-run.md#payments) |
| A home under a real alert is paid, in XLM and in Circle's test USDC, from a practice chest | [XLM](https://stellar.expert/explorer/testnet/tx/172df9c1b22ec2b377d543aabf4846592ba577d3cc2f49883248830e5fec2382), [USDC](https://stellar.expert/explorer/testnet/tx/65136f5af4453b7242582cc88aecc8edc4c95e168b2681a7806528a8a702ec74) |
| The way out: a home paid in test USDC sends it on to an anchor, by the standard that cash-out services on Stellar follow (SEP-24). The anchor called it completed 26 seconds after the chest's payment. It is the public test anchor of Stellar's foundation, so no money left it | [The chest pays](https://stellar.expert/explorer/testnet/tx/cfa271e83f1af21ea8a7adc80c421d5e4f1986aea4db9299111a22cae5eed522), [the home sends it on](https://stellar.expert/explorer/testnet/tx/7c3f386edbc85184904e8d898cb5df1d3b4b2cc89f98017f79b6e7cbbeab51d4), [what this shows and what not](docs/evidence.md#from-the-chest-to-an-anchor) |
| 14 attacks, signed and sent anyway. All 14 failed on the ledger | [The failed transactions](docs/attacks.md) |
| 30 donors gave to one chest, 5 homes were paid in one call, and all 30 took back their share. Nothing was left over | [Every gift and refund](docs/attacks.md#thirty-donors-at-once) |
| The donor takes back what is left | [90 XLM](https://stellar.expert/explorer/testnet/tx/b33df4d514aabc75b4503b6316b9faa2c5ce1220a3eedf4b5017a955324e656a), [90 USDC](https://stellar.expert/explorer/testnet/tx/066104e68eea2a81270dddcad8e2f2d0d127fdf240de68bcec559eb3b64d1216) |
| A gift from a real wallet to a standing chest | [Albedo](https://stellar.expert/explorer/testnet/tx/2e465956d97f1c242dc0fd44d06ca27093dff7a9fb3a856f865033cbf5b1c9a2), [Varial](https://stellar.expert/explorer/testnet/tx/6ec216b8ed7ab75286dbbd61f528685304842811b3f5d9f79918a0ce6e4988bc) |
| Thirteen friends of ours, who did not build it, gave test money from their own phones on 29 and 30 December. The first got stuck twice at the wallet window, and [we fixed both](docs/testing.md#the-first-people-who-did-not-build-it). The nine after that gave without trouble, and three more followed | [First](https://stellar.expert/explorer/testnet/tx/1e0eac13e168bf62b0f0de293ac37b58c604c35b8774a5d46c6146f601653e92), [second](https://stellar.expert/explorer/testnet/tx/d8fdcb38a2d85e61f98a06d727545e5248a3ea7873405503813291f718cda490), [all of them](docs/testing.md#the-first-people-who-did-not-build-it) |
| A relayer carries new alerts by itself. Median <!--medianSecondsPublisherToLedger-->114<!----> seconds from the publisher's timestamp to the ledger | [live run](docs/live-run.md) |
| The code on testnet is this source. CI builds it again on every push and compares every byte, and GitHub signs a statement that it built them | [Check it yourself](docs/testing.md#rebuilding-the-contracts) |
| The contract and an ordinary XML parser read our 445 recorded messages alike, in all 461 alert blocks that were in force. 30,000 damaged copies of an alert are part of the contract tests, and so are 257 signature cases of [Project Wycheproof](https://github.com/C2SP/wycheproof), most of them forged | [Comparison](docs/replay-all.md#does-the-contract-read-what-the-message-says), [tests](docs/testing.md) |

Without a network, `npm run proof` replays a signed rain alert on a standard chest: one payment, five refusals, the refunds, and [50 homes at once](docs/standard.md).

A **standing chest** is funded and enrolled before any alert, and refuses homes that join late. A **practice chest** also pays a home that joins during an alert, so that you can try the site today.

## How to run

You need Node 22 or newer. No key, wallet or account.

```sh
git clone https://github.com/fatmanur38/stormchest && cd stormchest
npm ci
npm start                # the site: place a home, see it paid, try to cheat
npm run judge:replay     # real alerts on the deployed contract code, offline, about a minute
npm run judge            # the same, then real testnet transactions, about 5 minutes
npm run attacks          # 14 attacks and 30 donors on testnet, about 3 minutes
npm run cashout          # a paid home sends its test USDC on to a test anchor
npm run replay:all       # 445 recorded messages, on the old and the new contracts, offline
npm run verify:evidence  # does Stellar confirm every payment we claim, and our contracts' code?
npm test                 # all contract and JavaScript tests (the contracts need Rust)
```

Have a wallet? [Donate to a standing chest](https://stormchest.vercel.app/chest/?id=CCPX5ILCBRPZF7TT4RMUWYZ6WDWEZWUMWWESF2ZJUETTZRXGUEJH4NZA#wallet) with test money from Varial or Albedo, and take back your share after it closes.

## Attacks, and what stops each

Twelve attacks have a contract test each, from a changed byte to a home the organiser invented. A wallet drops a refused call before it is sent, so we also signed and sent them anyway: [14 transactions that Stellar itself marks as failed](docs/attacks.md). [Each attack, the rule that stops it and its test](SECURITY.md#attacks-and-the-tests-that-hold-them).

Not stopped: two people who invent homes together, a stolen publisher key, and a warning renewed after the first has run out.

## The problem

After a disaster, money has to be raised, approved and sent. A warning usually came first. Agencies such as the Red Cross already [agree funding in advance and release it at a threshold](https://www.ifrc.org/happening-now/emergencies/anticipatory-pillar-dref), and a [randomised trial](https://www.nber.org/papers/w34414) found that early cash did more good than the same cash later. That works inside an institution everybody trusts. A diaspora group, a cooperative or a town has none, so its donors must trust the organiser with everything.

| A donor asks | Usual answer | Stormchest |
|---|---|---|
| Who says there is a disaster? | The organiser | The signature on the official alert ([whose?](docs/limitations.md#whose-signature-it-is)) |
| Can the organiser take the money? | Trust us | Not by withdrawing: no such function exists. In a witnessed chest a second key must confirm each home. [Two who work together still could](docs/limitations.md#what-it-does-not-do) |
| What if nothing happens? | It goes to the general fund | You take back your share of what is left |
| Can I check? | Read the annual report | Every payment names the alert behind it |

We [asked two organisations](docs/interviews.md) that could run a chest, in Belize and in Turkey. By their own estimates the first money takes them one to four days, mostly for raising it, checking homes and approval. The one in Belize wants it ready "before families need to borrow". Neither is a partner or a customer.

## One season, in numbers

The first user we have in mind is an association that collects for the region its members come from. This example uses the numbers the one in Belize gave us. Belize signs warnings for land too, not only for boats: in its archive since June 2026 we found 12 severe ones for heavy rain or thunderstorms, and [six of them would have paid a home](docs/market-fit.md#the-first-region-we-would-try-belize) in one of six towns we tried. How it will code a hurricane we do not know yet.

| One hurricane season | |
|---|---|
| Money waiting | 5,000 dollars, for 50 homes at 100 each |
| Work on payments, books and donor reports today | 22 to 34 hours for a campaign of 10,000 |
| What the contract takes over | The trigger, the payments, the public books and the refunds |
| Fees on Stellar | About 9 to 41 XLM for the whole season, from fees measured on testnet. [The sum](docs/market-fit.md#what-a-season-costs-on-stellar) |

People already send money home after disasters. That shows that they want to help, not that they would use a chest. A [recent model](https://arxiv.org/abs/2512.16373) puts what migrants sent home because of disasters at about 332 billion dollars between 2010 and 2019.

**[Run your own chest](docs/run-a-chest.md)** goes through such a season step by step, on testnet, and says what is still missing. The site is a trial for organisers: it keeps the organiser's key only until the tab closes. A whole season needs the terminal steps in that guide.

[Market fit](docs/market-fit.md) keeps what we know and what we only believe apart.

## The nearest projects

Insurance projects such as [DryTrigger](https://github.com/josiasdev/drytrigger) and [Sentinel](https://github.com/SentinelFi/core) pay on what a worker or an oracle reports. In a chest the contract checks the publisher's own signature, and unused money goes back to the donors. Others are stronger in reach, privacy and coverage: [the comparison](docs/competitive-analysis.md) says where.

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

1. **An alert is checked, not reported.** The contract takes the exact text a publisher signed, verifies its RSA-2048 signature and reads the danger, area, time and severity from that text. We report nothing ourselves. You do trust whoever holds the key: a government for Canada, alert-hub.org for the other 28 countries.
2. **A chest has fixed rules.** Which dangers count, how much a home gets, the limits, the closing date. Nobody can change them, including us. In our standing chests the organiser enrols homes and a second key confirms them. Our team holds both keys.
3. **Anyone can ask for a payment.** Our standing chests require confirmation before the first linked message. The alert must come from the home's own country. A chest pays a home once per linked alert chain, and nothing more for the same danger while a warning it was paid for still runs. [What that leaves open](docs/limitations.md#what-it-does-not-do).
4. **What is left goes back.** After closing, every donor takes their share.

A second contract, [a small example](docs/build-on-stormchest.md), reads the same alerts and moves a loan's due date by thirty days. It holds the date only, no money.

## Contracts

| | Testnet address |
|---|---|
| Alerts | [`CBQGWXWHABS76OTY2YDYY5YYFAASAEASQTY3C6CPATWVB4DOJR5DF5C4`](https://stellar.expert/explorer/testnet/contract/CBQGWXWHABS76OTY2YDYY5YYFAASAEASQTY3C6CPATWVB4DOJR5DF5C4) |
| Chest, homes in Canada | [`CBTLPLG4I77YG2JYVI2UR2ZQMICIXDUVQ4LONVZWBTZASOYBD2GVDMHJ`](https://stellar.expert/explorer/testnet/contract/CBTLPLG4I77YG2JYVI2UR2ZQMICIXDUVQ4LONVZWBTZASOYBD2GVDMHJ) |
| Chest, homes in 28 countries | [`CCPX5ILCBRPZF7TT4RMUWYZ6WDWEZWUMWWESF2ZJUETTZRXGUEJH4NZA`](https://stellar.expert/explorer/testnet/contract/CCPX5ILCBRPZF7TT4RMUWYZ6WDWEZWUMWWESF2ZJUETTZRXGUEJH4NZA) |
| Chest, fishing families | [`CA3OWAROLZZSLIDIM4EXEWL3JXVUDOOLAJGTATRWQPO4SW4ZJ6743IFB`](https://stellar.expert/explorer/testnet/contract/CA3OWAROLZZSLIDIM4EXEWL3JXVUDOOLAJGTATRWQPO4SW4ZJ6743IFB) |

[Functions, rules and refusal numbers](docs/contract-reference.md). [Hashes, earlier versions and how to deploy](docs/deployment.md).

## Why Stellar

A payment of a few dollars must cost almost nothing. Half of our recordings allowed a fee of at most <!--medianRecordingFeeAtMostXlm-->0.053<!----> XLM, and the largest alert allowed <!--largestRecordingFeeAtMostXlm-->0.338<!---->. A Stellar contract can run a whole RSA-2048 check and read a file of up to about 120 KB within one transaction, and any Stellar asset works, so a chest holds USDC as easily as XLM.

## What it does not do

- It pays on a **warning, not on damage**. That is the point: a family can still buy water or move its boat. It is also the risk: a warned home may stay dry. A chest narrows it. Of <!--blocksGraded-->537<!----> alert blocks recorded since version 2, <!--blocksForHomes-->65<!----> were both severe and about a danger to homes on land. The Belize association thought a valid warning can justify a payment even when the storm turns.
- 28 of the 29 countries share **one key, held by alert-hub.org**. Only Canada signs with a government key. That path has paid on its own too, on [28](https://stellar.expert/explorer/testnet/tx/882e349b25c250217f29b4c7d75051588b64014d4df98cf95535437217e12412) and [30 December](https://stellar.expert/explorer/testnet/tx/1e7b68a455387723aac500a0eed0198b52826aa1a35142c3ded70c23fff16051).
- It **trusts two people**, the organiser and the one who confirms, not to invent homes together. In our three standing chests, whose homes are invented, **we hold both keys**. Positions are public, to about a kilometre.
- It checks that a **home** was enrolled before the disaster began. It does not check that the money was there before; that is public, and anyone can compare. **If you give after a chest has paid homes, you share that cost and get back less than you gave.**
- A warning **renewed after the paid one has run out**, without naming it, counts as a new disaster. And a second, really new disaster of the same kind gets nothing while the first warning still runs.
- **No family can get cash from it yet.** We have [tried the technical way out](docs/evidence.md#from-the-chest-to-an-anchor) with a test anchor, which pays nobody. We have no agreement with a real one, and do not know of one that serves Belize.
- **Nobody can stop a chest**, not even when it pays wrongly. Its limits and its closing date bound the loss.
- Most countries, among them the United States and Turkey, publish **no warning we can use**.
- It has **no audit, no legal review, no endorsement, no user and no customer** yet.

[All limitations](docs/limitations.md). [Attacks we considered](SECURITY.md). [Who might pay for it, and what is unproven](docs/market-fit.md). [How others do it](docs/competitive-analysis.md).

## Does it pay the right homes?

We played the 445 messages our programs had put on Stellar by 29 December, 10:57 UTC, on the compiled code of both versions:

| | Version 3 | Version 4, now |
|---|---|---|
| Payments | 76 | 68 |
| Right, in our own reading | 64 | 64 |
| Debatable | 4 | 4 |
| **Wrong** | **8** | **0** |

Those eight really happened, on testnet on 28 December. We wrote the new rules after seeing them, so the table shows that they are fixed and that no right payment is lost. It does not promise the same for messages nobody has seen yet. The messages that came later are not in this table, among them the three warnings version 4 has paid on; [we read those by hand](docs/evidence.md#the-fourth-version). No meteorologist has checked our reading. [Every message, with our reasons](docs/replay-all.md).

## What we got wrong

14 of the 37 automatic payments of the earlier versions were wrong: all six of version 1 and eight of version 3. Each version was replaced because we looked at what it had paid, or attacked it ourselves. On 30 December AI reviewers found that our relayer could have missed a payment in four ways. We found none that was lost, and [fixed all four](docs/evidence.md#what-the-relayer-could-have-missed). Of version 4 we know no wrong one, but its first 16 payments came from only three warnings, which is too few to call it reliable. [What each version got wrong](docs/evidence.md#what-each-version-got-wrong).

## Tests

```sh
npm test                 # contracts (needs Rust) and JavaScript
npm run replay:all       # 445 recorded messages on versions 3 and 4, and the contract's reader against an ordinary XML parser
npm run build && npm run check
npm run coverage         # JavaScript with the share of lines reached, about 92%
npm run test:e2e         # the site in Chromium, with every other address blocked
```

[What each covers, and what is not tested](docs/testing.md).

## More

[Run your own chest](docs/run-a-chest.md) · [Attacks on testnet](docs/attacks.md) · [Privacy and enrolment](docs/privacy-and-enrollment.md) · [Build on it](docs/build-on-stormchest.md) · [Live run](docs/live-run.md) · [What was made for the hackathon](docs/hackathon-work.md) · [Our own review](docs/technical-audit.md) · [Contributing](CONTRIBUTING.md)

Not an official warning service. For your safety, follow your local authorities. Alert files belong to their publishers and are included only as test data. Map by OpenFreeMap, © OpenMapTiles, data from OpenStreetMap. Town names by GeoNames, CC BY 4.0.
