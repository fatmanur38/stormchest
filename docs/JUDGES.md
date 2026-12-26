# For judges

**In 30 seconds.** Weather services already sign their disaster alerts. Stormchest is a donation chest on Stellar that checks that signature itself. The money leaves only when a genuine alert, about a danger the donors chose, covers a home enrolled before the disaster began. If nothing happens, the donors take it back. No admin, oracle or committee can release, stop or redirect a payment.

## Two minutes

1. Open the site and choose **Judge demo**, then **Start the replay**. It takes about a minute. Eight real alerts run through the deployed contract code in your browser, at the hour they were sent. Nothing needs the network or today's weather.
2. On the same page, **make up a disaster** and see whether the contract answers as the rules say.
3. Choose **Try it live**. A home under an alert in force right now is paid on testnet. Then try to cheat with the five buttons.

From a terminal, with Node 22:

```sh
npm ci
npm run judge:replay   # the same replay and 13 simulations, offline, about 10 seconds
npm run judge          # the replay, then real testnet transactions, about 3 minutes
```

Both write `reports/judge-results.md` and `.json`. The exit code is 0 when everything passed, 1 when something failed and 3 when Stellar or a publisher could not be reached.

## Four kinds of evidence

| | Alerts and signatures | Contract code | Homes, donors, money | Clock and network |
|---|---|---|---|---|
| **Live** | Real | Deployed | Invented, test money | Real testnet |
| **Replay** | Real | The deployed bytes, run offline | Invented | Set to the hour of the alert |
| **Simulation** | Invented, signed with a key made on the spot | The deployed bytes, run offline | Invented | Invented |
| **Tests** | Real, plus a few forged for attacks | Built from source | Invented | Invented |

Every screen and report says which kind it is.

## The rubric

| Criterion | What to look at | How to check it |
|---|---|---|
| **Working product** | Verification, payment, refusals and refunds work on testnet in XLM and in Circle's test USDC | `npm run judge`, `npm run judge:usdc`, [live run](live-run.md), [evidence](evidence.md) |
| **Innovation** | The contract verifies RSA-2048 XML signatures of official alerts and reads time, area, severity and danger from the signed text itself. There is no oracle to trust with those facts | [architecture](architecture.md), `contracts/alerts/src` |
| | The replay runs the deployed bytes inside Stellar's own contract host, compiled to WebAssembly, so a past disaster can be repeated in a browser | `lib/ledger.js`, `ledger/`, the Judge demo |
| **Market fit** | Who would use it, who would pay, what is unproven | [market fit](market-fit.md), [comparison](competitive-analysis.md) |
| **Code quality** | Contract, JavaScript and browser tests, pinned compiler, rebuildable contract hashes, no admin functions | [testing](testing.md), `.github/workflows/test.yml` |

## What we got wrong

Our first version paid six homes automatically within a day. All six were mistakes of design: a warning for small boats paid a home on land, a fog warning paid because it was marked severe, and four homes in Libya were enrolled after the rain had begun. Version 2 reads the danger from the signed code, traces updates back to the first message and pays once per disaster. The first version, its transactions and its log are [still here](evidence.md#the-first-version). The replay shows each case both ways.

## What to know before scoring

- Homes, donors and money are invented. Nobody has received real help through this.
- 27 of the 28 countries share one signing key, held by alert-hub.org. Only Canada signs with a government key. [More](limitations.md#whose-signature-it-is).
- There is no audit, no endorsement by any agency or aid group, and no paying customer.
- The standing chests pay only for disasters that begin after 26 December 2026, 11:12 UTC. If none has yet, the live demo still pays a home of your own.
