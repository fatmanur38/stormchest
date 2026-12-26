# Implementation plan

Written before the work on version 2 and updated with the result.

| Step | Result | Where |
|---|---|---|
| 1. Danger filter, disaster ids, accounting in the contracts | Done, deployed | `contracts/` |
| 2. Replay and simulation on the deployed bytes | Done | `ledger/`, `lib/` |
| 3. One judge command with reports and exit codes | Done | `scripts/judge.js` |
| 4. Relayer: back-off, state, health | Done | `relayer/` |
| 5. Test USDC end to end | Done | `npm run judge:usdc` |
| 6. Judge, chest and evidence pages; map with states and reasons | Done | `web/` |
| 7. Browser tests, lint, consistency checks, CI | Done | `e2e/`, `.github/` |
| 8. Documents | Done | `docs/` |
| 9. Wallet connection | Left out. It cannot be tested here with a real extension, and the demo is better without one | |
| 10. Outside audit, interviews, pilot | Not started. They need other people | [Interview guide](templates/interview-guide.md), [pilot plan](templates/pilot-evaluation.md) |
