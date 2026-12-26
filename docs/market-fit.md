# Market fit

What is known, what we believe, and what nobody has confirmed yet are kept apart here. We have interviewed no user and have no partner or customer.

## Known

- Early money works. OCHA, FAO and WFP's review reports that [a dollar spent before a shock can avoid up to seven dollars of loss](https://www.wfp.org/publications/2025-saving-lives-time-and-money-evidence-anticipatory-action), depending on place and hazard. A [randomised trial in Nepal and Bangladesh](https://www.nber.org/papers/w34414) found that cash within days of a flood did more good than the same cash weeks later.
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

An association abroad that collects for the region its members come from, or a cooperative that collects from its own members. One region, one season, some dozens of homes.

| | Our answer | State |
|---|---|---|
| Who pays for it? | The association, from its running costs, never from the donations | Belief |
| Who enrols the homes? | The association, and a second person from the place who confirms each home | The contract can demand it, whether people would do it is belief |
| How does a family get cash? | In a chest that holds USDC, through [MoneyGram Ramps](https://developers.stellar.org/docs/tools/ramps/moneygram): the family's wallet sends the USDC, and a shop pays out cash against an ID. See the first corridor below | Exists, not tested by us |
| Who bears a false or unlucky alert? | The donors, up to the limits they agreed to. A paid family keeps the money | Fixed in the contract |
| Where does it work? | Canada and 27 countries whose signed alerts we have tested. Nowhere else, including Turkey | Known |

## The first corridor we would try: Ecuador

Ecuador is one of our 27 countries, and Stellar's foundation names it among [the countries that use MoneyGram's cash service on Stellar most](https://stellar.org/blog/foundation-news/three-years-with-moneygram). So the path for a family there would be:

1. The association opens a chest in USDC. The family gets an account that can hold USDC, in a wallet that offers MoneyGram.
2. An alert covers the home, and the chest pays.
3. The family asks its wallet for a cash withdrawal, and collects it at a shop with an ID.

What we do not know: the fee for a small amount, whether shops stay open in the disaster itself, and how many families have an ID that is accepted. A family without a phone needs somebody they trust. We have paid test USDC on testnet, and never cashed anything out.

## How it could earn

Our hypothesis is a fixed fee per season for running a chest: enrolment, reminders, keeping the relayer alive and a report for donors. The contracts take no cut, so a donation is never reduced on its way. The alerts contract is free to call.

A rough size of the cost side, measured on testnet: recording an alert cost at most about 0.03 XLM in our run. We have no measured number for what an organiser would pay, and will not guess one.

## What could be wrong

| Belief | How we would find out | We would stop if |
|---|---|---|
| Donors give more, or sooner, when the money comes back if unused | Offer the same appeal with and without refunds | No difference |
| Organisers accept rules they cannot change | [Interviews](templates/interview-guide.md) with ten small organisers | Most insist on an override |
| Alerts are a fair trigger | Compare a season of alerts with reported damage in one region | Families see most payments as arbitrary |
| Families can receive and spend it | A pilot with a local cash-out partner | Cash-out costs more than the fee we could charge |

The next step is one season with one small organiser, using the [pilot plan](templates/pilot-evaluation.md).
