# Implementation plan

State on 26 December 2026. *Done* means that it was run and has a check. *Open* is not done. *Blocked* needs a person or a permission.

## Core

| Work | State | Check |
|---|---|---|
| Replay of real alerts on a standard chest, offline, same answers every time | Done | `npm run judge:replay` |
| Live check with separate answers for "no alert today", "no connection" and "wrong" | Done | `npm run judge:live` |
| One chest, two donors, a payment, a refusal, refunds of 54 and 36 | Done | First story of the Judge demo |
| Danger read from the signed code; unknown dangers never pay | Done, deployed | Table in `test/rules.test.js`, contract tests |
| Payment once per linked alert chain, through updates and withdrawals | Done, deployed | Contract tests, replay |
| Two strangers asking at once | Done on testnet | `npm run judge:live` |
| Books that add up after every step; refunds by whole units | Done, deployed | `contracts/chest/src/test_money.rs` |
| Money that arrives after the alert | Decided: allowed, and said openly | [Limitations](limitations.md#what-it-does-not-do) |
| Relayer that survives a broken connection and a restart without paying twice | Done | `test/pay.test.js`, `test/fetch.test.js` |
| A lost connection never shown as a refusal, or the other way round | Done | `e2e/offline.spec.js` |
| Evidence counted from the logs, and checked against Stellar | Done | `npm run evidence:check`, `npm run verify:evidence` |
| Contracts that build to the deployed bytes | Done, macOS and Linux | [Rebuilding](testing.md#rebuilding-the-contracts) |
| Secret scan of every commit, the logs and the built site | Done, nothing found | `npm run check` covers the current files on each push |
| Site under a subfolder, direct links and reload | Done on a local server | By script |

| Public site | Done: https://stormchest.vercel.app | A replay and a testnet payment run on it |
| Relayer that does not depend on one computer | Done, on a free host until 15 January 2027, with GitHub's schedule as reserve | [The relayer](deployment.md#the-relayer) |
| Public repository, cloned without an account | Done | `git clone` with no login, then `npm ci` and `npm run judge:replay` |

## Product

| Work | State | Check |
|---|---|---|
| Homes written down offline and enrolled later | Done | `test/drafts.test.js`, `npm run test:e2e`, `npm run test:e2e:live` |
| Views for organiser, donor and home on one chest | Done | Chest page |
| XLM and Circle's test USDC | Done | `npm run judge:usdc` |
| Loan on the same alerts, and a read-only example | Done, the loan runs only on the offline ledger | `npm run demo:grace`, `npm run example` |
| Map and model loaded when needed | Done | [Loading](testing.md#loading) |
| Chrome, Firefox and WebKit engines | Done | [Other browsers](testing.md#other-browsers) |
| Money as exact whole numbers, in the contracts and on the site | Done | `test/money.test.js` |
| What a chest needs to pay every home once, before and after it is opened | Done | Chest page, `test/money.test.js` |
| Wallet connection for donors | Done with Varial and Albedo. Organisers still use test accounts | [A real wallet](testing.md#a-real-wallet) |

## Needs other people

| Work | State |
|---|---|
| Interviews | Two done, [what they said](interviews.md) |
| A pilot | Blocked: needs a partner, an audit and a legal review. [Interview guide](templates/interview-guide.md), [in Turkish](templates/interview-guide-tr.md), [pilot plan](templates/pilot-evaluation.md) |
| Outside audit | Blocked |
| Screen reader and real phone | Blocked: needs a person |
