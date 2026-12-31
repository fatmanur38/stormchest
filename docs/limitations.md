# Limitations

## Whose signature it is

| Alerts from | Signed with | What you trust |
|---|---|---|
| Canada | The government's key (`*.weather.gc.ca`), and a second by the distributor, Pelmorex | The government of Canada |
| 28 countries, from Paraguay to Vanuatu | One key, held by alert-hub.org | That alert-hub signs only what the national service entered |

We looked at 115 countries. In 86 of them the alerts we sampled carried no signature. That was a hand count: the samples are not in this repository, so take it as our word. The United States signs only some tsunami messages, with an older method. Those countries cannot be used yet.

On 29 December 2026 we went through the feeds listed by [alert-hub.org](https://alert-hub-sources.s3.amazonaws.com/json) and the [World Meteorological Organization](https://severeweather.wmo.int/v2/json/sources.json), 263 together, and opened up to two of the newest messages of each one that answered. That added Mozambique. Zambia, Ghana, Guinea-Bissau and the Maldives carry a signature we can check too, but the messages we opened, sent between 2021 and 2025, name no hazard code, so a chest would never pay on them. We do not count those four.

If alert-hub's key were stolen, a thief could write alerts for the 28 countries. Per-home limits, the daily limit and the closing date bound the loss of each chest.

## What it does not do

- **It pays on a warning, not on damage.** A warned home may stay dry, and a flooded one may never be warned. Insurers call this basis risk. A withdrawn alert does not take a payment back.
- **The danger is as good as the publisher's code.** We studied 754 alert blocks, which are not in this repository. 732 carried a code the contract knows; the rest never pay. Publishers also make mistakes: we saw wind coded as snow. On 28 December 2026 a marine warning coded that way [paid three homes on land](evidence.md#the-third-version). Version 4 also looks for words for the sea in the title, but it knows only twelve. Bahrain's Arabic warnings of "strong winds and high waves" are filed as wind and are not recognised; all we found were rated moderate, so a chest that asks for severe refuses them. A chest opened for moderate alerts would pay on them. One severe alert for a whole province covers homes that will never feel it.
- **It trusts two people about homes.** The organiser cannot withdraw, but says which account each home is paid to. So an organiser alone could once enrol accounts of their own and collect at the next storm. Now a chest can name a second person who must confirm each home, and our standing chests do. If the two work together, or if one person holds both keys, the contract cannot tell. **In our three standing chests we hold both keys**: their homes are invented, and they show the rule, not independent control. Two friends [hold the keys of another chest](testing.md#a-chest-whose-keys-are-not-ours), with invented homes and test money. They know each other, so that is no proof of independent control either. The daily limit then only slows the loss. In a chest opened without a second person, donors trust the organiser with all of it. See [privacy and enrolment](privacy-and-enrollment.md).
- **Nobody can stop a chest.** If it pays wrongly, it goes on until its limits or its closing date, and donors cannot leave before that. The contract sets no longest time, so look at the closing date before you give. Our form allows at most a year.
- **It does not demand early money.** A chest that was opened and enrolled in time, but filled only after the alert, still pays while the alert is in force. We test this and say it, because "fund before disaster" is what a chest is for and not what the contract enforces. Every gift has a public time.
- **A gift joins everything that is left.** Later gifts are not kept apart: they pay for the same disasters as earlier ones, and what is left is shared by amount, not by date. Whoever gives after a payment therefore bears part of it. The chest page says what share of a gift would come back today.
- **A short chest is not fair.** It pays in the order the calls arrive. When money or the daily limit runs out, the other homes wait or get nothing. The chest page shows for how many homes the money is enough.
- **The rough position can be wrong at the border.** A home is stored to about a kilometre, so one at the edge of an area may be counted on the wrong side.
- **Only the newest 40 references of an update are followed.** The longest history among our saved alerts is 13. An older message beyond them would stay in force until it runs out. The relayer writes it down when it meets one.
- **A missing link in a chain starts a new disaster.** Say a third message names only the second, and the second was never recorded, or was recorded later. The contract then takes the third for a new disaster. Once the first warning has run out and the waiting time has passed, a paid home can be paid again, and a home that joined late can be paid. Recording the third message again after the second repairs it. A security review by an AI agent found this in our own tests. It has not happened: all 250 recorded updates where it could show named their whole history, and the relayer records messages in the order they were sent.
- **A renewal without a link can pay again, once the paid warning has run out.** While it runs, a home gets nothing more for the same danger, whatever the messages say about each other. Afterwards a fresh message counts as a new disaster. In the Solomon Islands a second heavy rain warning came 27 hours after the first had ended, and [version 3 paid it](evidence.md#the-third-version). On 29 December a third one came 24 hours after the second had ended, and [version 4 paid it too](evidence.md#the-fourth-version). The payments per home, the daily limit and the closing date bound the cost.
- **A second real disaster of the same kind can be missed.** If a new flood begins while the first flood warning still runs, the home is not paid for it. When a home was paid for two dangers at once, both count as running until the later warning ends. We chose this side of the mistake: a donor's money is not paid twice for one storm.
- **A neighbouring country's warning never pays.** The country is the number in the signed identifier of the message. A home close to a border depends on its own weather service.
- **Keys do not renew themselves.** When an agency changes its key, a new alerts contract and new chests are needed. Canada's government certificate runs to May 2027 and the distributor's to January 2027. [What to do then](deployment.md#when-an-agency-changes-its-key).
- **Our program does not ask twice after "still running".** If a home is refused because a warning it was paid for still runs (123), the relayer lets that message go, even if it outlasts the first one. We chose that, because it is usually the same storm. The contract would pay after the first warning ends, and anyone can ask it to.
- **At most 20 blocks of one message are carried**, the most severe first, and the log says how many were left out. None of our 445 recorded messages had more than one rated moderate or higher.
- **An alert must reach the chain.** If nobody carries it, nobody is paid. If our main program stops, the reserve may take hours, and a short warning can run out unpaid. Anyone can carry it by hand. The same goes for a withdrawal: a payment made before it arrives is final. Feeds and Stellar's public server can be down. A file over about 120 KB does not fit in one transaction; in our Canadian sample that was 4 of 100.
- **The daily limit is per calendar day, in UTC.** Two days' worth can leave within seconds around midnight.
- **Areas.** An area that crosses the 180th meridian would be read on the wrong side of the globe. None of the 29 countries needs one today. Only polygons count. An alert that gives a circle, or names a district only by its code, has no area here and is refused.
- **Storage must be paid for.** Homes and donations are stored for 120 days after they were last touched. After that anyone can restore them for a fee. The money is not affected.
- **A home cannot be removed or moved to another account.** If a family leaves or loses its key, the entry stays until the chest closes. A replacement would be a new home.
- **An account must be able to hold the token.** A home that cannot hold USDC yet is not paid. The call fails, nothing is lost, and it can be repeated.

## What is not proven

- No audit. The contracts have tests and a [list of attacks considered](../SECURITY.md), not an outside review.
- **No legal review.** Holding donations and paying people abroad is regulated, and payments to some countries on our list, such as Iran, may be restricted by sanctions. We have not examined this.
- The first 16 payments of version 4 came from only three warnings. That is too few to call it reliable.
- No agency or aid group has endorsed it. No organiser, donor or beneficiary has used it. There is no customer.
- Testnet only. Stellar resets testnet from time to time, and then these addresses stop working. The replay does not depend on them.
- Browser tests run in the engines of Chrome, Firefox and Safari. Thirteen friends gave test money from their own phones, Android and iPhone. We have not tested phones in a systematic way, and nobody has tried a screen reader.
- A home can be written down offline, but only on the page of a chest opened in the same tab, because this demo keeps the organiser's test key there. A real organiser would need a wallet.
- A donor can give from Varial or Albedo on testnet. Real donations were made with [Varial](https://stellar.expert/explorer/testnet/tx/6ec216b8ed7ab75286dbbd61f528685304842811b3f5d9f79918a0ce6e4988bc) and [Albedo](https://stellar.expert/explorer/testnet/tx/2e465956d97f1c242dc0fd44d06ca27093dff7a9fb3a856f865033cbf5b1c9a2). Opening a chest and enrolling homes still uses throwaway accounts.
