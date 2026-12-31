# Market fit

What is known, what we believe, and what nobody has confirmed yet are kept apart here. We have [interviewed two organisations](interviews.md) that could run a chest. We have no user, partner or customer.

## Known

- Early money works. OCHA, FAO and WFP's review reports that [a dollar spent before a shock can avoid up to seven dollars of loss](https://www.wfp.org/publications/2025-saving-lives-time-and-money-evidence-anticipatory-action), depending on place and hazard. A [randomised trial in Nepal and Bangladesh](https://www.nber.org/papers/w34414) found that cash within days of a flood did more good than the same cash a month or more later.
- People abroad already pay for disasters at home. A [2025 model of monthly transfers](https://arxiv.org/abs/2512.16373) puts what migrants sent because of earthquakes, floods, storms and droughts at about 332 billion dollars from 2010 to 2019, 5.46% of all remittances. An [older study](https://www.nber.org/papers/w12794) found that in poorer countries transfers rise substantially after hurricanes. This is money between relatives, not gifts to a fund. It shows that the wish to help and the means exist, not that people would use a chest.
- Institutions already pay on triggers. The UN's emergency fund had [124.7 million dollars pre-arranged by November 2025](https://cerf.un.org/sites/default/files/resources/Overview%20of%20CERF%20support%20to%20Anticipatory%20Action%20November%202025_0.pdf). The Red Cross and Red Crescent [agree funding in advance and release it at a threshold](https://www.ifrc.org/happening-now/emergencies/anticipatory-pillar-dref).
- Machine-readable alerts are becoming the norm. The WMO [made the Common Alerting Protocol a recommended practice in 2023](https://wmo.int/resources/meteoworld/meteoworld-march-2025/common-alerting-protocol-milestones-of-early-warnings-all) and reports fast growth in Africa.
- Aid already moves on Stellar. UNHCR has sent [4.6 million dollars to about 2,500 households in Ukraine](https://stellar.org/blog/foundation-news/stellar-aid-assist-2-year-anniversary) with Stellar's tools.

## The gap we aim at

Those systems work because one trusted institution holds the money and declares the trigger. A diaspora group, a cooperative or a town that raises money from people who do not know each other has no such institution. Its donors must trust the organiser with three things: when to pay, whom to pay, and what happens to the rest. Stormchest takes away the first and the third. For the second it asks for two people instead of one, and makes their list public.

## Who

| | Need | What they would use |
|---|---|---|
| **First: small organisers** who raise money for one region | Donors who hesitate to send money that sits idle | A chest with refund rights |
| **Next: programmes inside aid agencies** | A trigger that auditors can check later | The alerts contract, with their own payout tool |
| **Later: lenders, insurers, employers** | A neutral trigger for a pause, a payout or paid leave | The alerts contract. [Example](build-on-stormchest.md) |

## The first customer

A small group that collects for one region: a local association, like the one we interviewed in Belize, or people who moved away from it. Or a cooperative that collects from its own members. One region, one season, some dozens of homes.

| | Our answer | State |
|---|---|---|
| Who pays for it? | The association, from its running costs, never from the donations | One organisation [would consider it](interviews.md#what-a-campaign-costs-by-belizes-estimate) |
| Who enrols the homes? | The association, and a second person from the place who confirms each home | The contract can demand it. Kayseri would have a committee approve the list, and Belize would work with village councils |
| How does a family get cash? | In a chest that holds USDC, through [MoneyGram Ramps](https://developers.stellar.org/docs/tools/ramps/moneygram): the family's wallet sends the USDC, and a shop pays out cash against an ID. See the first region below | Exists. We tried the same standard with [a test anchor](evidence.md#from-the-chest-to-an-anchor), not MoneyGram itself |
| Who bears a false or unlucky alert? | The donors, up to the limits they agreed to. A paid family keeps the money | Fixed in the contract |
| Where does it work? | Canada and 28 countries whose signed alerts we have tested. Nowhere else, including Turkey | Known |

## The first region we would try: Belize

One of the two organisations we [interviewed](interviews.md) works there, and Belize is one of the 28 countries that share a key: the contract checks its weather service's alerts today.

| | |
|---|---|
| Who | An association that would ask Belizeans abroad for money and works with village councils |
| What | One hurricane season, 50 homes in two coastal communities, 100 dollars a home |
| What it replaces | Money that reaches the first family after 2 to 4 days, by their estimate |

What we do not know: how Belize codes a hurricane or a flood. Belize began to add danger codes to its warnings around June 2026. In its public archive we found 12 severe warnings since then for heavy rain or thunderstorms. We played them on our contract's code with six Belizean towns: six of the 12 would have paid a home in at least one of them. That is our own check, made once on 30 December 2026. But its tropical storm warnings of 2024 carried no code, so a chest would have paid nothing then. We also do not know how a family there would turn USDC into cash. The path we know is [MoneyGram on Stellar](https://developers.stellar.org/docs/tools/ramps/moneygram): the family's wallet sends the USDC and a shop pays out against an ID. We found no confirmation that it works in Belize. Stellar's foundation names Ecuador, another of our countries, among [the places that use it most](https://stellar.org/blog/foundation-news/three-years-with-moneygram). We have sent a home's test USDC on to [a test anchor](evidence.md#from-the-chest-to-an-anchor), and never paid out real cash.

[Run your own chest](run-a-chest.md) goes through such a season step by step.

## Who pays, and how often

| | |
|---|---|
| Who | The organiser, from its running costs. Never the donors' gifts, and never the families |
| How often | Once a season, because a chest closes and the next season needs a new one |
| How much | 100 to 250 dollars is what one association would consider, if the savings can be measured |
| What that adds up to | 100 groups would be 10,000 to 25,000 dollars a season. This is arithmetic, not a forecast: we have no reliable count of such groups, and none has paid |

## How it could earn

Our hypothesis is a fixed fee per season for running a chest: enrolment, reminders, keeping the relayer alive and a report for donors. The contracts take no cut, so a donation is never reduced on its way. The alerts contract is free to call.

A rough size of the cost side, measured on testnet: half of the alerts were recorded for at most about 0.052 XLM, and large files cost more, up to a limit of about 0.338. One organisation said it would consider 100 to 250 dollars a season, against direct expenses it puts at 400 to 950 dollars for a campaign of 10,000. That is one opinion, not a sale.

## What a season costs on Stellar

For the example above, 50 homes and one season, from fees we measured on testnet. Mainnet fees may differ.

| | Count | Fee each, XLM | Together |
|---|---|---|---|
| Alerts recorded, if a chest carries its own region's alerts alone | 100, a guess | a limit of 0.052 for half of them, 0.338 for the largest | about 5 to 34 |
| Payments | 50 | 0.001 to 0.058 | up to 2.9 |
| Enrolments, one by one | 50 | 0.083 | 4.1 |
| Confirmations by the second person, thirty homes in one call | 2 | about 0.007 | 0.01 |
| Accounts for families who have none | up to 50 | A minimum balance, which stays theirs | not counted |
| **Together** | | | **about 9 to 41** |

The program that carries alerts runs on a free server today. One program serves any number of chests, and an alert recorded once can be used by all of them, so the cost for each chest falls with their number. What costs money is people: enrolling homes, answering donors, and support in the season.

## What could be wrong

| Belief | How we would find out | We would stop if |
|---|---|---|
| Donors give more, or sooner, when the money comes back if unused | Offer the same appeal with and without refunds | No difference |
| Organisers accept rules they cannot change | Interviews with ten small organisers. [Two done](interviews.md): both would open a new fund each season instead of asking for an override | Most insist on an override |
| Alerts are a fair trigger | Compare a season of alerts with reported damage in one region | Families see most payments as arbitrary |
| Families can receive and spend it | A pilot with a local cash-out partner | Cash-out costs more than the fee we could charge |

The next step is one season with one small organiser, using the [pilot plan](templates/pilot-evaluation.md).
