# For judges

[Watch the film](https://youtu.be/FarChL5isgM), 2 minutes, with a voice and captions. The first half is an acted story and says so; the second half is a live run on testnet.

**In 30 seconds.** Official disaster alerts are already signed when they are published. Stormchest is a donation chest on Stellar that checks that signature itself. The money leaves only when a genuine alert, about a danger the donors chose, covers a home that two people vouched for before the disaster began. What no alert has used goes back to the donors. No admin or committee can release, stop or redirect a payment. What you do trust is the holder of the publisher's key and, for the list of homes, those two people.

[445 recorded messages, replayed on the old and the new contracts](replay-all.md): 8 wrong payments became 0, and no right one was lost · [A standard chest and 50 homes at once](standard.md) · [14 attacks that failed on the ledger, and 30 donors who got their share back](attacks.md)

## How to run

1. Open the [Judge demo](https://stormchest.vercel.app/judge/) and choose **Start the replay**. The first story is the whole product in 25 seconds: two donors fill one standard chest a week before the rain, one neighbour is paid, the other is refused, and the 90 that are left go back as 54 and 36. Nothing needs the network or today's weather.
2. Open [Evidence](https://stormchest.vercel.app/evidence/), then **Follow it** beside a payment. You see the first gift, the enrolment, the original alert, the signature check, the payment and the closing date, each with its own link.
3. Choose [Try it live](https://stormchest.vercel.app/#try). A home under an alert in force right now is paid on testnet. Then try to cheat with the seven buttons. Two of them ask a standard chest, which refuses your late home and a home only the organiser vouched for.
4. To give from a wallet of your own, open [a standing chest](https://stormchest.vercel.app/chest/) and choose Varial or Albedo. It is test money, and the page gets you some.
5. See [what an organiser sends to donors](https://stormchest.vercel.app/give/): one page in plain words, with a QR code.

From a terminal, with Node 22:

```sh
npm ci
npm run judge:replay     # the core: the same replay and 14 invented cases, offline, about a minute
npm run judge            # the core, then the live check on testnet, at most 5 minutes more
npm run judge:all        # everything in this list, after the JavaScript tests
npm run judge:live       # the live check alone
npm run attacks          # 14 attacks and 30 donors on testnet, about 3 minutes
npm run replay:all       # 445 recorded messages on versions 3 and 4, offline, about a minute
npm run verify:evidence  # asks Stellar whether each payment we claim really happened, and which code runs
```

The judge commands write `reports/judge-results.md` and `.json`. The core and the live part are reported apart, so one can never cover for the other:

| Live part | Meaning | Exit code |
|---|---|---|
| `LIVE_PASSED` | Everything was shown on testnet | 0 |
| `LIVE_SKIPPED` | No suitable alert is in force today, or only the core was asked for | 0 |
| `LIVE_UNAVAILABLE` | Testnet or the publishers did not answer, or not in time | 3 |
| `FAILED` | Something answered, and answered wrongly. Also when the core fails | 1 |

## Questions a donor would ask

| | Answer | Proof |
|---|---|---|
| Was the money there before the alert? | Yes for every payment we claim. The contract does not demand it: it demands that the **home** was enrolled before. The time of each gift is public | `npm run verify:evidence` compares both times |
| Who signed the alert? | alert-hub.org for 28 countries, the government for Canada. They are [not equally strong](limitations.md#whose-signature-it-is) | The recording transaction |
| Why this home and not its neighbour? | The neighbour was enrolled after the rain had begun | First story, refusal 111 |
| Where did the rest go? | To the donors, in proportion to their gifts | First story, 54 and 36 |
| Can the organiser invent homes? | Not alone. A second person must confirm each home, and one account can stand for one home only. Two who work together still could, up to the daily limit. In our standing chests we hold both keys, because the homes are invented. [Two friends hold the keys of another](testing.md#a-chest-whose-keys-are-not-ours) | Story “The organiser cannot do it alone”, refusals 120 and 121 |
| Can I check without you? | Yes. [One button](https://stormchest.vercel.app/check/) lets your own browser ask Stellar about every payment and about the code. Any RPC server will do. The contract code builds to the same bytes, and GitHub signs that it did | [Rebuilding](testing.md#rebuilding-the-contracts) |

## Standard and practice chests

A **standard chest** refuses homes enrolled after the disaster began. The replay and our three standing chests are standard. A **practice chest** pays them too, and says so in its public rules. The live demo needs one, because your home is enrolled while the alert is already out. The Paraguay payment in our video comes from such a chest.

## Four kinds of evidence

| | Alerts and signatures | Contract code | Homes, donors, money | Clock and network |
|---|---|---|---|---|
| **Live Testnet** | Real | Deployed | Invented, test money | Real testnet |
| **Historical Replay** | Real | The deployed bytes, run offline | Invented | Set to the hour of the alert |
| **Synthetic Scenario** | Invented, signed with a key made on the spot | The deployed bytes, run offline | Invented | Invented |
| **Tests** | Real, plus a few forged for attacks and the public cases of Project Wycheproof | Built from source | Invented | Invented |

Every screen and report says which kind it is.

## Every claim and its proof

By the four criteria. The last column is what you can run or open yourself.

| | We claim | Proof | Check it |
|---|---|---|---|
| **Working product** | Every payment we list happened, for the alert, the home and the amount we say | [53 payments, asked again on Stellar's history server](verified.json) | [One button in your browser](https://stormchest.vercel.app/check/), or `npm run verify:evidence`. GitHub runs it too, [on a schedule since 31 December](https://github.com/fatmanur38/stormchest/actions/workflows/verify.yml) |
| | A home is paid, cheating is refused and donors get the rest, in XLM and test USDC | [Live run](live-run.md), [evidence](evidence.md) | `npm run judge`, `npm run judge:usdc`, [the site](https://stormchest.vercel.app/#try) |
| | A paid home can send its money on to an anchor, by the standard of Stellar's cash-out services. Tried with a test anchor that pays nobody | [The run, and what it does not show](evidence.md#from-the-chest-to-an-anchor) | `npm run cashout`, or `npm run cashout -- --check` |
| | It has paid before the storm, on a government's own signature | [Makkovik, 30 December](https://stellar.expert/explorer/testnet/tx/1e7b68a455387723aac500a0eed0198b52826aa1a35142c3ded70c23fff16051) | Follow it on the [evidence page](https://stormchest.vercel.app/evidence/) |
| **Innovation** | The contract checks the RSA-2048 signature of an official alert and reads danger, area, time and severity from the signed text | [Architecture](architecture.md), [contracts/alerts/src](../contracts/alerts/src), [257 cases by others](testing.md#signatures-that-others-have-forged) | `npm run judge:replay` |
| | A past disaster can be repeated in a browser, on the deployed bytes | `lib/ledger.js`, `ledger/` | [Judge demo](https://stormchest.vercel.app/judge/), works offline |
| | Another contract can use the same alerts and needs nothing from us. Ours is a small example that holds a date, no money | [Build on it](build-on-stormchest.md) | `npm run demo:grace` |
| **Market fit** | Two organisations told us how they work and what would stop them. One named a price it would consider. Nobody has paid | [Interviews](interviews.md) | Our word: they agreed to be quoted without their names |
| | An association could follow one season step by step, on testnet | [Run your own chest](run-a-chest.md) | [Open a chest](https://stormchest.vercel.app/chest/#new) |
| | Thirteen friends gave test money from their own phones | [Their transactions](testing.md#the-first-people-who-did-not-build-it) | That they were friends is our word |
| | Two other friends opened, confirmed and funded a chest without our keys, following steps we wrote | [What each did](testing.md#a-chest-whose-keys-are-not-ours) | [Their chest](https://stormchest.vercel.app/chest/?id=CC5CW2TTPXBYL5BKWMKTEZEJABVJW2AKBTYV4P25YS4YM4FYGFKI35ST). Who they are is our word |
| **Code quality** | Nobody can withdraw, stop a chest or change its rules or code | `test/no-way-out.test.js` fails if such a function is ever added | [The functions, read from the code on Stellar](https://stormchest.vercel.app/check/) |
| | The code on testnet is this source | [Rebuilding](testing.md#rebuilding-the-contracts) | CI compares every byte on each push |
| | The tests notice a broken contract | [571 of 583 deliberate faults](testing.md#do-the-tests-notice-a-broken-contract) | `npm test` |

## What we got wrong

Our first version paid six homes automatically within a day. All six were mistakes of design: a warning for small boats paid a home on land, a fog warning paid because it was marked severe, and four homes in Libya were enrolled after the rain had begun. Version 2 reads the danger from the signed code, traces updates back to the first message and pays once per linked alert chain. Version 3 came after we attacked version 2 ourselves, with AI reviewers told to be hostile. They found that an organiser could enrol accounts of their own, and that an update which had already expired did not end the alert before it. Both are fixed, and each has its own story in the replay. Version 2 paid two invented fishing families off Belize on a renewed warning: the earlier one had begun before they joined, but the new message did not name it, so the contract saw a new disaster. On 28 December version 3 paid three homes on land for a marine warning from Iran that carried a code we read as snow, and five homes in Ecuador twice for one forecast: [what happened](evidence.md#the-third-version). [Version 4](evidence.md#the-fourth-version) refuses all eight. What is [still open](limitations.md#what-it-does-not-do): a warning renewed after the first has run out pays again. The first version, its transactions and its log are [still here](evidence.md#the-first-version). The replay shows each case both ways.

## What to know before scoring

- Homes, donors and money are invented. Nobody has received real help through this.
- 28 of the 29 countries share one signing key, held by alert-hub.org. Only Canada signs with a government key. [More](limitations.md#whose-signature-it-is).
- There is no audit, no endorsement by any agency or aid group, and no paying customer.
- The standing chests pay only for disasters that begin after their homes were confirmed, on 29 December 2026. In version 3 the first to meet the rules was heavy rain in the Solomon Islands, which paid [Gizo](https://stellar.expert/explorer/testnet/tx/1ca983d93a8f4a126eb309903f2fbbf18ec14b916f82a5ce32b9fc616cef71ee), [Auki](https://stellar.expert/explorer/testnet/tx/150e71df7df0ca7af1eb0c2cec5cb55d8d9d33cbca95a6392d1454e9e5914a6d) and [Noro](https://stellar.expert/explorer/testnet/tx/9034c4290122268eaf0cd135cb77e4fcc1a475dae13b3f1bf04f7c0f9502e842) [on its own](evidence.md#the-third-version). The first under a government's own key was Canada's wind warning of 28 December, which paid [Channel-Port aux Basques](https://stellar.expert/explorer/testnet/tx/882e349b25c250217f29b4c7d75051588b64014d4df98cf95535437217e12412). Version 4 has paid 16 homes on its own since, [the last one in Makkovik, Canada](https://stellar.expert/explorer/testnet/tx/1e7b68a455387723aac500a0eed0198b52826aa1a35142c3ded70c23fff16051), almost 21 hours before the storm was due. We call 13 of them right and 3 debatable: [why](evidence.md#the-fourth-version). The live demo pays a home of your own at any time an alert is in force.
- Stellar resets testnet now and then. [verified.json](verified.json) keeps what its history server said about each payment, with the date, and [deployment.md](deployment.md#after-a-testnet-reset) says how to set everything up again.
