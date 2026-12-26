# Privacy and enrolment

Everything on Stellar is public and stays public. A list of homes that receive aid can put people in danger, so a chest should hold as little about them as it can.

## What the ledger holds for each home

| Stored | Not stored |
|---|---|
| A random 32-byte number | Name, phone, family size |
| A position rounded to a grid of about one kilometre | Street address or exact position |
| The account that receives the money | Any document or photo |
| When it was enrolled and what it was paid | Why it was chosen |

The contract refuses an exact position (refusal 119), so an organiser cannot store a front door by mistake.

## What still leaks

- A one-kilometre square may hold a single house in the countryside. Use a coarser `grid`, or enrol the village centre.
- The receiving account is public. Everything it ever does can be followed, and it links two chests that pay the same account. Use a fresh account for each season.
- An `enrolled` event shows when a home joined. Enrol in batches.
- Whoever knows that an account belongs to a family knows what it received.

## Who decides which homes are in

The organiser. The contract cannot know who lives where, and we do not claim that it does. What it does guarantee: the organiser cannot take money, cannot change an amount, cannot stop a payment and cannot add a home after a disaster began and have it paid.

A dishonest organiser could enrol homes that do not exist. Three things make this harder:

1. Every enrolment is public, with its time and rough position, so a community can count its own homes.
2. Limits per home and per day are fixed before the first donation.
3. Donors can ask for an organiser account that needs several signers. Stellar accounts support this without any change to the contract.

## A process we would use in a pilot

1. The community and the organiser agree on who is eligible, in public.
2. Each family gets an account and a random number. The organiser keeps the link between name and number off the chain, encrypted, and deletes it after the season.
3. Two people from the community co-sign the enrolment.
4. Families confirm with a small test payment that the account is theirs.
5. The list closes before the season starts.

A real programme also needs consent in the family's language, a way to complain and a check against local data law. None of this has been tried yet.

## Our data

All homes in this repository are invented. The towns are real, the homes, accounts and payments are not. The site sets no cookies and has no analytics. Test keys it makes stay in the tab.
