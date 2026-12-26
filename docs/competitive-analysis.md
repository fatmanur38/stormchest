# Comparison with other approaches

Read on 26 December 2026 from public repositories and pages. Projects change, so check them yourself. We list them because they work on nearby problems; we do not claim that each is an entry in the same hackathon. We copied no code or text from any of them.

## The question that separates them

Who says that a disaster is happening, and what can a donor check afterwards?

| | Who triggers the payment | What the chain checks | Unused money |
|---|---|---|---|
| **Stormchest** | The publisher's own signature on a public alert | The signature itself, then danger, area, time and severity from the signed text | Returns to donors after closing |
| [DryTrigger](https://github.com/josiasdev/drytrigger), drought insurance on Stellar | An authorised worker that reads two weather services | The worker's signature, freshness and how far the two sources differ | Insurance pool |
| [Sentinel](https://github.com/SentinelFi/core) and [Refract](https://github.com/refract-protocol/refract-contracts), parametric insurance on Stellar | An oracle contract fed with outside data | The oracle's report. Sentinel can ask for attestations from trusted providers | Insurance pool |
| [Standby](https://github.com/nightloom-dev/standby), a family credit line on Stellar | Two watchers it runs, which read two earthquake agencies | The watchers' signatures and that they agree | Stays with the family |
| [PLEDGE](https://github.com/Prashant-thakur77/pledge), an invoice register on Stellar | A signed invoice | An RSA-2048 signature inside the contract, as here. Its public demo signs with a test key | Not about donations |
| Signed bank emails, [No Fake Alert](https://github.com/Gbangbolaoluwagbemiga/no-fake-alert) and [We Regret](https://github.com/CoKeFish/stellar-hacks-full-orbit) | The sender's mail server | A zero-knowledge proof of the mail's signature | Returns to the payer, by their rules |
| Aid vouchers and grants on Stellar, such as [SovereignRail](https://github.com/JahanzaibMohsin9/SovereignRail) and [GrantProof](https://github.com/zainumq/grantproof-stellar) | The agency or organiser starts a programme | That a recipient is on the list, or that the list did not change | Returns to donors or the organiser |
| Offline payments, such as [NoSignal Pay](https://github.com/boothlord/nosignal-pay) | The buyer | The buyer's signed total | Returns to the buyer |
| [Stellar Disbursement Platform](https://stellar.org/sdp), used for aid at scale | A person at the organisation | Ordinary payments | Stays with the organisation |
| Anticipatory cash by [CERF](https://cerf.un.org/) and [IFRC](https://www.ifrc.org/happening-now/emergencies/anticipatory-pillar-dref) | A forecast threshold agreed in advance | Nothing, the institution is trusted | Stays in the fund |
| Weather insurance on other chains, such as the [Lemonade coalition](https://www.businesswire.com/news/home/20230328005342/en/5412644/Nearly-7000-Kenyan-Farmers-Protected-by-the-Lemonade-Crypto-Climate-Coalition) in Kenya | Oracle data and an index | The oracle's report | Belongs to the insurer |

So a contract that checks a public signature is not new, and neither is a payment triggered by a disaster. What we have not found elsewhere is the two together: a contract that checks the signature on an official public alert and reads the danger, the area and the time from the signed text. Our search was limited.

## Where others are stronger

- **Privacy.** SovereignRail proves that a household is on a list without showing which one. Our homes are rough public positions.
- **Reach.** The Disbursement Platform has real users, sign-up by text message and cash-out partners. We have none of that.
- **Losses without an alert.** An index such as rainfall can catch a slow drought that nobody issues an alert for. We pay only when a publisher speaks.
- **Coverage.** An oracle can read weather for any place on earth. We can read 28 countries.
- **Hiding what was signed.** The email proofs show that a message is genuine without publishing it. Our alerts are public anyway, but our homes are too.
- **Fit to damage.** Insurers tune an index for years. Severity in an alert is a forecaster's judgement.

## Where Stormchest differs

The fact that releases the money carries the signature of the body that made it, and the contract checks that signature. Nobody we operate or pay reports what happened: a relayer only carries the message, and anyone can run one. The cost is dependence on who holds the key: the government for Canada, alert-hub.org for the other 27. [Limitations](limitations.md) says what that means.

These approaches fit together. A chest could pay into an agency's voucher programme, and the Disbursement Platform could pay when the alerts contract confirms an alert.
