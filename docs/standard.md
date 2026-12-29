# A standard chest, and 50 homes at once

**Offline replay of the version 4 contracts, 29 December 2026.** The signed warning is real. The ledger clock, accounts, homes and test XLM are local. No payment in this report has a public transaction hash.

Run with Node 22 after `npm ci`:

```sh
npm run proof
```

[Raw results for all six runs](standard.json) · [Runner](../scripts/standard.js) · [Signed rain alert](../fixtures/libya-rain/document.xml) · [Deployment](../deployment.json)

For a fresh read of deployed code, witness configuration and payment counts, run `npm run proof -- --check-testnet`. This optional RPC check submits no transactions.

The runner compares the three contract files with the SHA-256 values in the deployment record. The local ledger uses fresh contracts with their own settings. It does not reproduce network fees, inclusion times or independent human approvals.

## One standard chest

1. On 19 December two donors give 60 and 40 test XLM. The organiser enrols a home in Tripoli and a home in Sabha. A distinct witness key confirms them. Both keys are controlled by the test.
2. The signed Libyan rain update on 26 December links back to 24 December. A neighbour registered and confirmed on 25 December is already too late.
3. The Tripoli home receives 10. The contract refuses a marine warning (116), late enrolment (111), the out-of-area home (110), a second claim on the same alert (118) and an early refund (103). The chest still holds 90.
4. At closing the donors recover 54 and 36. The closing balance is zero. A separate example loan uses the same warning to extend its due date by 30 days.

The duplicate check uses incident IDs derived from signed references. A renewal without a link pays nothing while the paid warning runs, and can pay after it. To prevent any second payment in a chest, set **Payments per home** to 1 when opening it. This also excludes later, genuinely different events. The [rules test](../test/rules.test.js) exercises both settings. [Details and reference limits](limitations.md#what-it-does-not-do).

## Fifty homes at one location

Each round starts with a fresh ledger. Fifty distinct payees at the same covered Tripoli location are enrolled and confirmed before the first linked warning. Each is due 10 test XLM. The daily limit is 500 in both cases. The runner submits one contract call at a time in household order. It checks every balance, the payment count, the amount paid and the empty chest.

| Funding | Paid | Unfunded | Record alert | First payment | Last payment | All 50 attempts |
|---|---:|---:|---:|---:|---:|---:|
| 500 XLM | 50 | 0 | 57.00 ms | 5.21 ms | 246.69 ms | 246.70 ms |
| 300 XLM | 30 | 20 | 56.92 ms | 5.06 ms | 144.67 ms | 288.16 ms |

Medians of three runs per budget on macOS arm64, Node 22.23.5. Payment times start after recording the alert and exclude setup, enrolment and final balance checks. This measures local execution of 50 sequential requests. It cannot predict testnet throughput or time to cash in hand.

**Order matters.** With 300 XLM the first 30 homes received 10 each. Homes 31–50 received zero and returned insufficient funds (310). There was no proportional split between homes. The benchmark makes one pass and does not simulate a later top-up or retry.
