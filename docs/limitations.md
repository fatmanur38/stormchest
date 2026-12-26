# Limitations

## Whose signature it is

| Alerts from | Signed with | What you trust |
|---|---|---|
| Canada | The government's key (`*.weather.gc.ca`), and a second by the distributor, Pelmorex | The government of Canada |
| 27 countries, from Paraguay to Vanuatu | One key, held by alert-hub.org | That alert-hub signs only what the national service entered |

We looked at 115 countries. In 86 of them the alerts we sampled carried no signature. The United States signs only some tsunami messages, with an older method. Those countries cannot be used yet.

If alert-hub's key were stolen, a thief could write alerts for the 27 countries. Per-home limits, the daily limit and the closing date bound the loss of each chest.

## What it does not do

- **It pays on a warning, not on damage.** A warned home may stay dry, and a flooded one may never be warned. Insurers call this basis risk. A withdrawn alert does not take a payment back.
- **The danger is as good as the publisher's code.** We studied 754 alert blocks. 732 carried a code the contract knows; the rest never pay. Publishers also make mistakes: we saw wind coded as snow. One severe alert for a whole province covers homes that will never feel it.
- **It trusts the organiser about homes.** The organiser cannot move money, but can enrol a home that does not exist. See [privacy and enrolment](privacy-and-enrollment.md).
- **It does not demand early money.** A chest that was opened and enrolled in time, but filled only after the alert, still pays while the alert is in force. We test this and say it, because "fund before disaster" is what a chest is for and not what the contract enforces. Every gift has a public time.
- **A gift joins everything that is left.** Later gifts are not kept apart: they pay for the same disasters as earlier ones, and what is left is shared by amount, not by date.
- **A short chest is not fair.** It pays in the order the calls arrive. When money or the daily limit runs out, the other homes wait or get nothing. The chest page shows for how many homes the money is enough.
- **The rough position can be wrong at the border.** A home is stored to about a kilometre, so one at the edge of an area may be counted on the wrong side.
- **Only the newest 40 references of an update are followed.** The longest history among our saved alerts is 13. An older message beyond them would stay in force until it runs out. The relayer writes it down when it meets one.
- **Two unlinked messages count as two disasters.** An agency that publishes in two languages as separate alerts can cause two payments, within the chest's limits.
- **Keys do not renew themselves.** When an agency changes its key, a new alerts contract and new chests are needed. Canada's government certificate runs to May 2027 and the distributor's to January 2027. [What to do then](deployment.md#when-an-agency-changes-its-key).
- **An alert must reach the chain.** If nobody carries it, nobody is paid. The same goes for a withdrawal: a payment made before it arrives is final. Feeds and Stellar's public server can be down. A file over about 120 KB does not fit in one transaction; in our Canadian sample that was 4 of 100.
- **Areas.** Only polygons count. An alert that gives a circle, or names a district only by its code, has no area here and is refused.
- **Storage must be paid for.** Homes and donations are stored for 120 days after they were last touched. After that anyone can restore them for a fee. The money is not affected.
- **An account must be able to hold the token.** A home that cannot hold USDC yet is not paid. The call fails, nothing is lost, and it can be repeated.

## What is not proven

- No audit. The contracts have tests and a [list of attacks considered](../SECURITY.md), not an outside review.
- No agency or aid group has endorsed it. No organiser, donor or beneficiary has used it. There is no customer.
- Testnet only. Stellar resets testnet from time to time, and then these addresses stop working. The replay does not depend on them.
- Browser tests run in the engines of Chrome, Firefox and Safari. Screen readers and real phones have not been tried by a person.
- A home can be written down offline, but only on the page of a chest opened in the same tab, because this demo keeps the organiser's test key there. A real organiser would need a wallet.
- There is no wallet connection. The site makes throwaway testnet accounts. A mainnet version would need one.
