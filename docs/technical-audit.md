# Technical audit of version 1, and what became of it

Our own review of the state on 26 December 2026, before version 2. It is not an outside audit.

| Found | Kind | Now |
|---|---|---|
| A chest ignored the kind of danger. A small craft warning paid a home on land | Wrong payment | Signed event codes, 18 dangers, unknown refused |
| Updates of one disaster could pay again, and homes enrolled mid-disaster could be paid | Wrong payment | Disaster ids and the first message's time |
| Both contracts used the numbers 1 to 10 for different refusals | Confusing | 1, 101 and 201 series |
| Refund rounding could leave dust | Accounting | The last donor empties the chest, random sequences tested |
| Home positions were exact | Privacy | Grid enforced by the contract |
| Donations, payments and refunds had no public totals | Transparency | `books` |
| The judge check depended on testnet and today's weather | Reliability | Offline replay on the deployed bytes, separate exit code for "unreachable" |
| A failing feed slowed the relayer, and nothing showed its state | Reliability | Back-off per feed, health command |
| Only XLM was tried | Market fit | Circle's test USDC, end to end |
| Numbers in documents were typed by hand | Honesty | Generated and checked in CI |
| No browser tests, no lint, no pinned compiler | Quality | Added, see [testing](testing.md) |
| The site had one page and no view of a chest's books | Product | Judge, chests and evidence pages |

## Still open

Shared key for 27 countries, no key renewal, no proof that a home is real, positions public to about a kilometre, a lookup table that depends on publishers' codes, and a renewed warning that names no earlier one, which counts as a new disaster once the paid warning has run out. Closed since: a renewal cannot pay while the paid warning still runs, an alert pays only homes in its own country, donors can use a wallet, and the site is tested in three browser engines. [Limitations](limitations.md) explains each.
