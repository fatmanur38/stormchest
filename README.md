<img src="docs/logo.svg" alt="" width="88" align="right">

# Stormchest

**Donors give before the storm. When a signed official warning covers an enrolled home, a contract on Stellar pays it. What no warning uses goes back to the donors.**

It is a storm fund for a small group that collects for one region: a local association, or people who moved away from it. Nobody has to approve a payment: the contract checks the signature on the published warning itself. Canada's government signs its own; alert-hub.org signs for 28 other countries.

**It has paid before a storm.** On 30 December 2026 Canada's government signed a winter storm warning for Makkovik. [129 seconds later](https://stellar.expert/explorer/testnet/tx/1e7b68a455387723aac500a0eed0198b52826aa1a35142c3ded70c23fff16051) an invented home there received 5 test XLM, almost 21 hours before the storm was due. Our program carried the warning and asked for the payment. Nobody pressed a button.

**Real:** the warnings, their signatures, the contracts and every testnet transaction. Thirteen friends gave test money from their own phones, and two more opened and confirmed a chest of their own. **Invented, so that anyone can test it:** the homes and all other donors. It is all test money, and we hold both keys of our standing chests. No family has received cash, and there is no audit, user or customer yet.

**[Try it, then try to cheat it](https://stormchest.vercel.app/#try)** · **[Judge demo, no wallet](https://stormchest.vercel.app/judge/)** · **[Video, 2 minutes](https://youtu.be/FarChL5isgM)** · **[Check every payment yourself](https://stormchest.vercel.app/check/)** · [Guide for judges](docs/JUDGES.md)

[![The storm breaks, the chest opens and one home is paid](docs/demo.jpg)](https://stormchest.vercel.app)

[![test](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml/badge.svg)](https://github.com/fatmanur38/stormchest/actions/workflows/test.yml) [![evidence](https://github.com/fatmanur38/stormchest/actions/workflows/verify.yml/badge.svg)](https://github.com/fatmanur38/stormchest/actions/workflows/verify.yml)

## Check it in five minutes

| Do this | It needs | You see |
|---|---|---|
| Open the [judge demo](https://stormchest.vercel.app/judge/) and press Start | Nothing | A real alert, replayed on the deployed contract code. One home is paid, its late neighbour is refused, and the donors get 54 and 36 back |
| Open [Try it live](https://stormchest.vercel.app/#try) | A severe alert in force somewhere | A home you place is paid on testnet, from a practice chest that lets it join late. Then try to cheat in seven ways |
| `npm ci && npm run judge:replay` | Node 22 | `28 passed, 0 failed`, offline, in about a minute |
| Press the button on [Check](https://stormchest.vercel.app/check/) | Nothing | Your own browser asks Stellar about every payment we claim, and which code runs |

**Why trust the code.** No function withdraws the money or changes a rule, and a test fails if one is added. CI rebuilds the contracts and compares every byte with the deployed code. 221 tests pass. We also broke the contracts in 583 ways, and the tests caught 571. [How the code is checked](#how-the-code-is-checked).

## Who it is for, and who would pay

**The user** is a small group that collects money for one region: a local association, or people who moved away from it. **The need:** a warning often comes before the disaster, but the money comes after it, because it still has to be raised, approved and sent.

| We asked | An association on the coast of Belize answered, by its own estimate |
|---|---|
| When does the first money reach a family? | After 2 to 4 days. It wants it ready "before families need to borrow" |
| What work does a campaign of 10,000 dollars take? | 64 to 103 staff hours, 22 to 34 of them for payments, books and donor reports |
| What would you pay? | It would consider a fixed 100 to 250 dollars a season, if the savings can be measured. No share of the gifts |
| What would a first season be? | 50 homes in two communities, with test money first |

**Our plan is that the association pays**, once a season, from its running costs and never from the gifts. The fees on Stellar would be [about 9 to 41 XLM](docs/market-fit.md#what-a-season-costs-on-stellar) by our own count. We do not know yet how much time a chest saves.

We [interviewed two organisations](docs/interviews.md), and they changed the product. A cooperative in Turkey would not publish a home to within a kilometre, because in a village that can be one family, so a chest can now store homes on a grid of about 5 or 10 kilometres. Belize asked for records it can export, so the table of payments can be saved as a spreadsheet. Neither is a partner or a customer.

## What works today

| On testnet | Proof |
|---|---|
| <!--messagesAccepted-->649<!----> signed messages from <!--countriesSeen-->15<!----> countries checked by the contract, of <!--countriesSupported-->29<!----> it can read | [Live run](docs/live-run.md) |
| <!--payments-->53<!----> automatic payments, <!--paymentsOfThisVersion-->16<!----> of them by the present version | [Canada](https://stellar.expert/explorer/testnet/tx/1e7b68a455387723aac500a0eed0198b52826aa1a35142c3ded70c23fff16051), [Paraguay](https://stellar.expert/explorer/testnet/tx/65d8ffc9b822951184741ab1fff0e38dba18eab316a375efcc0f11498c920812), [all](docs/live-run.md#payments) |
| Payment and refund in XLM and in Circle's test USDC | In USDC, from a practice chest: [a home is paid](https://stellar.expert/explorer/testnet/tx/65136f5af4453b7242582cc88aecc8edc4c95e168b2681a7806528a8a702ec74), [the donor takes back the rest](https://stellar.expert/explorer/testnet/tx/066104e68eea2a81270dddcad8e2f2d0d127fdf240de68bcec559eb3b64d1216). [Each step](docs/evidence.md#full-checks-on-testnet) |
| 14 attacks that we signed and sent anyway. All 14 failed | [A changed alert](https://stellar.expert/explorer/testnet/tx/84bcff58e68f96d22f32dd126703c71d6c4a7d44833d23ecef887df43a093020), [a home that joined too late](https://stellar.expert/explorer/testnet/tx/1d59929ec409b8ff8e05543a12d4b140dacba0890b0b3beddefc45dafbfd48ca), [a refund before closing](https://stellar.expert/explorer/testnet/tx/05ba4ca8b6415c22dd99e49a6ab3b59d6a6ca3056c3dd307bf545c848a47dd33), [all 14](docs/attacks.md) |
| 30 test wallets of ours gave, 5 homes were paid, all 30 took back their share, and nothing was left over | [Five homes in one call](https://stellar.expert/explorer/testnet/tx/eb612b1b83ec93294d242369d6673a56a2067c5842d42df9e2d7613a4a633c55), [every gift and refund](docs/attacks.md#thirty-donors-at-once) |
| Thirteen friends gave test money from their own phones. The first got stuck twice, and we fixed both | [What they found](docs/testing.md#the-first-people-who-did-not-build-it) |
| Two other friends ran a chest whose keys are not ours. One opened it and enrolled five invented homes, the other confirmed them from their own wallet and gave test money. They followed steps we wrote. It has paid nobody yet | [Their chest](https://stormchest.vercel.app/chest/?id=CC5CW2TTPXBYL5BKWMKTEZEJABVJW2AKBTYV4P25YS4YM4FYGFKI35ST), [the confirmation](https://stellar.expert/explorer/testnet/tx/fc33e67892c96243a14703bf3fdd1ac9ff6b97785ece678989811e47043c81ea), [where one got stuck](docs/testing.md#a-chest-whose-keys-are-not-ours) |
| A paid home sent its test USDC on to an anchor, the way cash-out services on Stellar work. It was a test anchor, which pays nobody | [What this shows, and what not](docs/evidence.md#from-the-chest-to-an-anchor) |

**Contracts on testnet**

| Contract | Address |
|---|---|
| Alerts | [`CBQGWXWHABS76OTY2YDYY5YYFAASAEASQTY3C6CPATWVB4DOJR5DF5C4`](https://stellar.expert/explorer/testnet/contract/CBQGWXWHABS76OTY2YDYY5YYFAASAEASQTY3C6CPATWVB4DOJR5DF5C4) |
| Chest, homes in Canada | [`CBTLPLG4I77YG2JYVI2UR2ZQMICIXDUVQ4LONVZWBTZASOYBD2GVDMHJ`](https://stellar.expert/explorer/testnet/contract/CBTLPLG4I77YG2JYVI2UR2ZQMICIXDUVQ4LONVZWBTZASOYBD2GVDMHJ) |
| Chest, homes in 28 countries | [`CCPX5ILCBRPZF7TT4RMUWYZ6WDWEZWUMWWESF2ZJUETTZRXGUEJH4NZA`](https://stellar.expert/explorer/testnet/contract/CCPX5ILCBRPZF7TT4RMUWYZ6WDWEZWUMWWESF2ZJUETTZRXGUEJH4NZA) |
| Chest, fishing families | [`CA3OWAROLZZSLIDIM4EXEWL3JXVUDOOLAJGTATRWQPO4SW4ZJ6743IFB`](https://stellar.expert/explorer/testnet/contract/CA3OWAROLZZSLIDIM4EXEWL3JXVUDOOLAJGTATRWQPO4SW4ZJ6743IFB) |

**Does it pay the right homes?** We read the first 16 payments of the present version. All 16 went to a home inside the area of a signed warning in force. We call 13 right, 3 debatable and none wrong. That is our own judgement, on only three warnings. Earlier versions made 37 payments, and 14 were wrong: we published them and changed the rules. [Each case, so that you can judge it](#does-it-pay-the-right-homes).

## How to run

Node 22 or newer. No key, wallet, account or environment variable. `npm start` opens the demo; the [live site](https://stormchest.vercel.app) is the same.

```sh
git clone https://github.com/fatmanur38/stormchest && cd stormchest
npm ci
npm start                # the site: place a home, see it paid, try to cheat
npm run judge:replay     # real alerts on the deployed contract code, offline, about a minute
npm run judge            # the same, then real testnet transactions, about 5 minutes
npm run verify:evidence  # asks Stellar about every payment we claim, and our contracts' code
npm test                 # all contract and JavaScript tests (the contracts need Rust)
```

[Every other command](docs/testing.md), from the attacks to the browser tests.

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

1. **Before the season**, donors fill a chest whose rules nobody can change, including us: which dangers count, how much a home gets, the limits, the closing date. The organiser enrols homes, and a chest can require a second person to confirm each one.
2. **A signed warning is published**, as already happens today. Anyone can carry it to Stellar. The contract checks the RSA-2048 signature and reads danger, area, time and severity from the signed text.
3. **Covered homes are paid** a fixed amount. Anyone can ask for it. Our own program asks for our three standing chests.
4. **After closing**, donors take back what is left.

For example, two donors give 60 and 40. One home is paid 10. A neighbour who joined after the rain began is refused. The other 90 go back as 54 and 36. The [judge demo](https://stormchest.vercel.app/judge/) shows this in 25 seconds, on a real alert. The live trial on our site uses a practice chest, which also pays a home that joins during an alert, so that you can see a payment today.

**Whose signature?** Canada's government signs its own alerts. For the other 28 countries, alert-hub.org signs what the national weather service entered, with one shared key. [What you trust in each case](docs/limitations.md#whose-signature-it-is).

## Does it pay the right homes?

There are two questions, and only the first has an exact answer.

**Was the home inside the area of a signed warning in force?** Yes, for the first 16 payments of the present version. The contract checks it, and we calculated it again from the published areas.

**Was it right to pay?** That is a judgement, and it is ours. No meteorologist has checked it.

| Warning | Homes paid | Our reading |
|---|---|---|
| Canada, 30 December: winter storm | 1 | Right. Paid almost 21 hours before the storm was due |
| Paraguay, 29 December: storms, heavy rain and gusts | 12 | Right. Paid about three hours before the warning's own start |
| Solomon Islands, 29 December: heavy rain, warning number three | 3 | Debatable. It may be the same rain as warning number two, which came before these homes were confirmed |

Three warnings are too few to call it reliable. The [evidence page](https://stormchest.vercel.app/evidence/) links the original warning behind each payment, so you can read it and disagree.

Earlier versions made 37 payments, and [14 were wrong](docs/evidence.md#what-each-version-got-wrong). We published them, changed the rules and replayed [445 recorded messages](docs/replay-all.md): the 8 wrong payments of version 3 became 0, and no right one was lost. We wrote the rules after seeing those mistakes, so this shows a fix, not a promise.

## Why donors would trust it

Early money does more good: in a [randomised trial](https://www.nber.org/papers/w34414), cash within days of a flood did more good than the same cash later.

Large agencies already [agree funding in advance and release it at a threshold](https://www.ifrc.org/happening-now/emergencies/anticipatory-pillar-dref). That works because everybody trusts the institution. A small group has no such institution behind it:

| A donor asks | Usual answer | With a chest |
|---|---|---|
| Who says there is a disaster? | The organiser | The signature on the official alert |
| Can the organiser take the money? | Trust us | There is no function to withdraw it, and a second person can be required to confirm each home. [Two together still could](docs/limitations.md#what-it-does-not-do) |
| What if nothing happens? | It goes to the general fund | You take back your share of what is left |
| Can I check? | Read the annual report | Every payment names the alert behind it |

## What is new

In the disaster and insurance projects we compared, a person, a worker or an oracle reports what happened, and the chain relies on that report. Here the contract checks the publisher's own signature on a public warning, so nobody we run or pay says what happened. Anyone can carry the message, and one changed byte breaks it. Checking a signature in a contract is not new, and neither is paying on a disaster. We have not found the two together elsewhere, though our search was limited. [The comparison](docs/competitive-analysis.md) also says where others are stronger.

**Why Stellar.** A contract can do the whole RSA check and read an alert of up to about 120 KB in one transaction. Half of our recordings allowed a fee of at most <!--medianRecordingFeeAtMostXlm-->0.053<!----> XLM. A chest can hold USDC as easily as XLM.

**Other groups, same contract.** Our chest for fishing families also pays for danger at sea, which never pays a home on land, and pays nothing for heavy rain alone. A cooperative could fill a chest from its own members, because the contract does not ask who gives. Nobody has asked us for either yet.

**Others can build on it.** Any contract can ask one question, without asking us: is this alert genuine, in force and not withdrawn?

```rust
let alert = AlertsClient::new(&e, &alerts).active(&id, &info); // its dangers, area and signers, or an error
```

The alert must have been recorded first, by anyone, and the caller checks who signed it. [Our example](docs/build-on-stormchest.md) moves a loan's due date by thirty days this way.

## Would it fit the first region?

**One season, as an example:** 5,000 dollars wait for 50 homes at 100 each. Would Belize's warnings trigger it? We found 12 severe ones for heavy rain or thunderstorms since June 2026. [Six would have paid a home](docs/market-fit.md#the-first-region-we-would-try-belize) in at least one of six towns we tried. We do not know yet how a hurricane will be coded there.

**Start without raising any money.** `npm run example -- 17.5 -88.19` asks Stellar whether a severe signed warning that it knows covers a place now. If your country signs no warning that we can read, a chest there would never pay, and it is better to learn that first.

[Run your own chest](docs/run-a-chest.md) walks through a season on testnet. [Market fit](docs/market-fit.md) separates what we know from what we only believe.

## How the code is checked

- **GitHub asks Stellar too.** On 31 December its own schedule [checked every payment we claim](https://github.com/fatmanur38/stormchest/actions/runs/52983279040): 53 confirmed, none wrong, and all four contracts run this source. It is set to repeat every day, but GitHub may start it late.
- **No way out.** No function withdraws money, stops a chest or changes a rule. [A test](test/no-way-out.test.js) fails if one is ever added.
- **The code on testnet is this source.** CI rebuilds it on every push and [compares every byte](docs/testing.md#rebuilding-the-contracts).
- **The tests notice faults.** We broke the contracts in 583 ways, and [the tests caught 571](docs/testing.md#do-the-tests-notice-a-broken-contract). The same page says what the other 12 are.
- **Forged signatures are refused.** The check gives the right answer in all [257 public cases of Project Wycheproof](docs/testing.md#signatures-that-others-have-forged).
- **Reviews lead to fixes.** AI reviewers found four ways our relayer could miss a payment. We found none that was lost, and [fixed all four](docs/evidence.md#what-the-relayer-could-have-missed).
- **Each attack names its rule and its test** in [SECURITY.md](SECURITY.md#attacks-and-the-tests-that-hold-them). There has been no outside audit.

Start with `pay` in [contracts/chest](contracts/chest/src/lib.rs). [AGENTS.md](AGENTS.md) maps the folders and commands. The [architecture](docs/architecture.md) shows how they fit together. [Addresses and hashes](docs/deployment.md).

## What it does not do yet

- **Cash.** We have no agreement with a real cash-out service, and do not know of one that serves Belize.
- **Damage.** It pays on a warning, so a paid home may stay dry. That is the price of paying early.
- **Honest lists.** The organiser and the second person could invent homes together. In our own chests we are both. In [one chest](docs/testing.md#a-chest-whose-keys-are-not-ours) two friends hold the keys, and its homes are invented too.
- **Repeats and mistakes.** A warning renewed after the first has run out can pay again. Nobody can stop a chest, so its limits and closing date bound the loss.
- **Late gifts.** If you give after a chest has paid homes, you share that cost and get back less than you gave.
- **Most countries.** The United States and Turkey, among others, publish no warning we can use.
- **Real use.** It has no audit, legal review, endorsement, user or customer. The next step is [one season with one small organiser](docs/templates/pilot-evaluation.md).

[All limitations](docs/limitations.md).

## More

[Contract reference](docs/contract-reference.md) · [Privacy and enrolment](docs/privacy-and-enrollment.md) · [What a donor sees](https://stormchest.vercel.app/give/) · [What was made for the hackathon, and with which tools](docs/hackathon-work.md) · [Our own review](docs/technical-audit.md) · [Contributing](CONTRIBUTING.md)

Made for Stellar Hacks: Full Orbit. Not an official warning service: for your safety, follow your local authorities. Alert files belong to their publishers and are included only as test data. Map by OpenFreeMap, © OpenMapTiles, data from OpenStreetMap. Town names by GeoNames, CC BY 4.0.
