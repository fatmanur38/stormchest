# Privacy and enrolment

Everything on Stellar is public and stays public. A list of homes that receive aid can put people in danger, so a chest should hold as little about them as it can.

## What the ledger holds for each home

| Stored | Not stored |
|---|---|
| A random 32-byte number | Name, phone, family size |
| A position rounded to a grid of about one kilometre, or coarser if the chest says so | Street address or exact position |
| The country, as a number | |
| The account that receives the money | Any document or photo |
| When it was enrolled and what it was paid | Why it was chosen |

The contract refuses an exact position (refusal 119), so an organiser cannot store a front door by mistake.

## What still leaks

- A one-kilometre square may hold a single family in the countryside. [An organisation we asked](interviews.md) would not publish that. The form for a new chest offers about 5 and 10 km, and a village centre can stand for its homes. The coarser the grid, the more often a home at the edge of a warning is counted on the wrong side.
- The receiving account is public. Everything it ever does can be followed, and it links two chests that pay the same account. Use a fresh account for each season.
- An `enrolled` event shows when a home joined. Enrol in batches.
- Whoever knows that an account belongs to a family knows what it received.

## Who decides which homes are in

The organiser proposes, and in a chest with a second person that person confirms. The contract cannot know who lives where, and we do not claim that it does. What it does guarantee: the organiser cannot withdraw, cannot change an amount, cannot stop a payment and cannot add a home after a disaster began and have it paid, as long as the agency's messages [name each other](limitations.md#what-it-does-not-do).

A dishonest organiser could enrol homes that do not exist, name accounts of their own, and collect at the next storm. Four things make this harder:

1. A second person must confirm each home, if the chest was opened that way. An account can belong to one home only, and not to the organiser or the second person. Someone with many accounts gets around that last rule, but not around the second person.
1. Every enrolment is public, with its time and rough position, so a community can count its own homes.
2. Limits per home and per day are fixed before the first donation.
3. Donors can ask for an organiser account that needs several signers. Stellar accounts support this without any change to the contract.

## A process we would use in a pilot

1. The community and the organiser agree on who is eligible, in public.
2. Each family gets an account and a random number. The organiser keeps the link between name and number off the chain, encrypted, and deletes it after the season.
3. A second person, from the community and not from the association, confirms each home on the ledger.
4. Families confirm with a small test payment that the account is theirs.
5. The list closes before the season starts.

A real programme also needs consent in the family's language, a way to complain and a check against local data law. None of this has been tried yet.

## Writing homes down without a connection

The page of a chest opens again without a connection, and its organiser can note homes there. A note is not an enrolment:

| State | Meaning |
|---|---|
| Written down | Only in this browser |
| Waiting for a connection | The organiser asked to send it, and nobody answered |
| Sent, no answer yet | A signed transaction may still land. It is not sent again before its time is over |
| Enrolled on the ledger | The home counts from the ledger's time, never from the note's |
| Refused | With the contract's reason |

- Nothing is sent when the connection returns. The organiser asks for it, and the chest's rules are read again first.
- The home's random number is made with the note, and a chest takes a number once. Sending twice cannot enrol it twice. It cannot tell that two numbers are one family.
- The browser keeps the town's name and its centre, rounded to a kilometre, in its own storage until the note is removed. No names and no exact position. The centre of a town can lie outside a warning that covers its edge, or inside one that spares it.
- The saved page holds only this site's files. It shows no balance, home or alert while it is offline, because it does not know them.

## Our data

All homes in this repository are invented. The towns are real, the homes, accounts and payments are not. The site sets no cookies and has no analytics. Test keys it makes stay in the tab. Homes noted by an organiser stay in that browser until they are removed.
