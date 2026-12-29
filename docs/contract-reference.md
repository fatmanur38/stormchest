# Contract reference

Three contracts, all without an admin, an upgrade function or a pause. Times are Unix seconds, positions are 1e-5 degrees. Addresses are in [deployment.md](deployment.md).

## Alerts

| Function | Who | |
|---|---|---|
| `record(document, signatures, info) -> id` | Anyone | Checks every signature and stores block `info` of the message. Submitting again adds signatures and extends storage |
| `active(id, info) -> Alert` | Anyone | Returns an alert that is in force and not withdrawn. Fails otherwise |
| `issuers() -> Vec<Issuer>` | Anyone | The keys fixed at deployment |

`Alert`: `signers` (bit mask), `sender`, `reference`, `event`, `country` (ISO 3166 number from the identifier, 0 when it has none), `hazards` (bit mask), `incidents` (disaster ids), `began`, `sent`, `expires`, `severity`, `urgency`, `certainty` (0 unknown to 4 strongest), `areas`.

Limits: at most 10 minutes in the future, at most 30 days old, 40 references. A withdrawal and a disaster id are remembered for 60 days. An alert is stored for 7 days and can be submitted again.

| Refusal | |
|---|---|
| 1 | The signature does not match the text |
| 2 | The key is not on the list |
| 3 | The file is not readable |
| 4 | A test or an exercise |
| 5 | Not public |
| 6 | Expired, unless it retires an earlier alert |
| 7 | Dated in the future |
| 8 | No area, unless it retires an earlier alert |
| 9 | Never recorded |
| 10 | Withdrawn or updated by the issuer |

## Chest

`Rules` are the constructor's only argument and can never change.

| Rule | |
|---|---|
| `name` | At most 64 bytes |
| `organiser` | Enrols homes and names the account of each. Has no way to withdraw |
| `witness` | Optional second person, who must confirm each home. Not the organiser |
| `token` | Any Stellar asset contract, such as XLM or USDC |
| `alerts`, `signers`, `senders` | Which alerts contract, which keys must all have signed, and optionally which senders |
| `hazards` | Dangers the chest pays for. Every danger an alert names must be among them |
| `min_severity`, `min_urgency`, `min_certainty` | 0 to 4 |
| `amount`, `daily_limit` | In the token's smallest unit |
| `payments_per_home`, `cooldown` | Limits per home |
| `closes` | Payments stop and refunds start |
| `grid` | Homes must be stored on this grid. 1000 is about a kilometre |
| `practice` | Also pays homes enrolled after the disaster began. For demos, and visible to all |

| Function | Who | |
|---|---|---|
| `donate(donor, amount)` | The donor signs | Until closing |
| `enrol(home, place, payee)` | The organiser signs | `home` is a random number, never a name. `place` is `lat`, `lon` and `country`. An account can belong to one home of a chest |
| `confirm(homes)` | The witness signs | The homes count from this moment |
| `pay(alert_id, info, homes)` | Anyone | Pays all listed homes or none |
| `take_back(donor) -> amount` | Anyone | After closing. Can only pay the donor |
| `rules`, `books`, `home`, `donation` | Anyone | Read only |

`Books`: `donated`, `paid`, `returned`, `waiting`, `homes`, `payments`. `homes` counts those that can be paid. Events: `donated`, `enrolled`, `confirmed`, `paid`, `returned`.

| Refusal | | Refusal | |
|---|---|---|---|
| 101 | Impossible rules | 111 | Enrolled after the disaster began |
| 102 | Closed | 112 | All payments used |
| 103 | Still open | 113 | Paid too recently |
| 104 | Amount is not positive | 114 | Daily limit reached |
| 105 | Already enrolled | 115 | Nothing to take back |
| 106 | Not enrolled | 116 | Another danger |
| 107 | A required signature is missing | 117 | No danger the contract knows |
| 108 | Another sender | 118 | Already paid for this alert chain |
| 109 | Too mild | 119 | Position too exact |
| 110 | Outside the area | 120 | Not confirmed by the witness |
| | | 121 | The account belongs to another home, the organiser or the witness |
| | | 122 | The alert was sent by another country |
| | | 123 | A warning this home was paid for still runs, for the same danger |
| | | 124 | A home needs its country, except in a practice chest |

A refusal of the alerts contract passes through `pay` with its own number.

## Words with one meaning

| Word | |
|---|---|
| Alert | One signed message. It may hold several blocks, for languages or areas |
| Update | A later message that names an earlier one. It retires the earlier one, even when it has expired itself or names no area. It is then only an ending: `active` does not know it |
| Disaster | All messages linked by such references. One id, one start time |
| Claim | The note that a home was paid for a disaster. It blocks a second payment |
| Payment | One transfer of the fixed amount to one home |

A message names the ones it replaces, oldest first. The contract follows the newest 40 it names from the same sender. A cancellation that names nothing retires nothing. References in a message of type `Alert` are ignored.

The remainder of a refund is rounded down and stays for the donors after, so the last one empties the chest. Tokens sent to a chest without `donate` belong to nobody and are shared the same way. If they arrive after the last donor has left, they stay there.

The chest passes a refusal by the token through with the token's own number, and two of those (6 and 10) are also used by the alerts contract. `lib/stormchest.js` tells them apart by asking whether the alert is in force, and calls them 306, 310, 311 and 313.

The same storm published by one agency in two unlinked messages counts as two disasters, but the second pays nothing while the first warning runs (123). After that `cooldown`, `payments_per_home` and `daily_limit` bound what that can cost.

## Grace, an example loan

`extend(alert_id, info)` moves the due date when an alert covers the borrower's home. Refusals 201 to 205: not covered, already counted, none left, already due, another danger.
