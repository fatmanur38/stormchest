# Run your own chest

For an association or a cooperative that collects for one region. It follows one season, from the rules to the refunds. Everything here is on Stellar **testnet** with test money. Do not collect real donations with it: there is no audit and no legal review.

## The season we have in mind

These numbers come from [an association on the coast of Belize](interviews.md). They are its own estimates, and it is neither a partner nor a customer.

| | |
|---|---|
| Homes | 50, in two coastal communities |
| A payment | 100 dollars a home, once |
| Money that waits | At most 5,000 dollars |
| First money today | 2 to 4 days after the disaster |
| Payments, books and donor reports today | 22 to 34 staff hours for a campaign of 10,000 dollars |
| A price it would consider | 100 to 250 dollars a season, fixed |

For a first try use 5 homes and 10 test XLM each. Let the site make the second person too, as a test account, and it takes no wallet and no money.

## Before you start

- **Does your country sign its alerts?** The contract can read Canada and 28 countries. [The list](https://stormchest.vercel.app/give/). Nowhere else will a chest ever pay.
- **Does your weather service use the right words?** A chest for homes pays for dangers such as floods, storms and cyclones, not for warnings to small boats. Look at past alerts of your country first. Belize began to add danger codes to its warnings around June 2026. In its public archive we found 12 severe warnings since then for heavy rain or thunderstorms. We played them on our contract's code with six Belizean towns: six of the 12 would have paid a home in at least one of them. That is our own check, made once on 30 December 2026. We have not seen a hurricane or a flood there with a code, and the tropical storm warnings of 2024 had none.
- **Who is the second person?** Someone from the place, not from the association. That person confirms every home. If the two work together they can invent homes, and the contract cannot tell.
- **Do the families agree?** Rough positions and payments are public for good. [What the ledger shows](privacy-and-enrollment.md).

## 1. Fix the rules

Open [the form](https://stormchest.vercel.app/chest/#new). Nobody can change a rule afterwards, so read the summary beside it. For the season above:

| Field | Choose | Why |
|---|---|---|
| Where are the homes? | One of the 28 countries, or Canada | Decides whose signature counts |
| Dangers | Only those you save for, for example hurricane, storm and flood | "Homes on land" ticks thunderstorms and heavy rain too. With one payment per home, one in June could use up the money meant for a hurricane |
| Pays per home | 100, in USDC | The test version of a stable currency |
| At most per day | 5,000 | One storm can cover all 50 homes on one day. At this height the limit protects nothing; a lower one slows a fraud but makes some families wait a day |
| Closes in | 90 days | Donors can take back what is left after that |
| Payments per home | 1 | A warning renewed after it ran out could otherwise pay twice |
| Late homes | Refuse | The safe choice. A practice chest is only for trying things out |
| Who confirms homes | Someone else, by address | Otherwise you hold both keys, as we do in our own chests |
| How exactly homes are stored | 5 km for villages, 10 km for lone houses | Coarser hides a family better and is wrong more often at the edge of a warning |

The page then shows the chest's address. It holds the rules, the books and every payment. **The page for donors** on it opens a shorter one to send: what happens in each case in plain words, and a QR code to print. [Ours, as an example](https://stormchest.vercel.app/give/).

**The organiser's key is a test key that lives in that browser tab.** Close the tab and nobody can enrol another home. Homes already enrolled are still paid, and donors still get back what is left. To keep a key, [open the chest from a terminal](#with-a-key-you-keep).

## 2. Enrol the homes

1. Agree in public who is eligible.
2. On the chest's page type a town under **Add a home in this town**, choose it from the list and press **Enrol a home there**. The site makes a test account for each home. It cannot take a family's own account yet; the terminal can.
3. Without a connection, write homes down under **For the organiser** and send them later. A home counts from the moment the ledger stores it, not from the note.
4. The second person opens the same page, connects the wallet whose address you named and ticks the homes they know, up to 30 at a time, and confirms them. The list shows a rough place and the account of each home. Nothing is ticked beforehand. Before that a home is not paid.
5. Finish before the season. A home confirmed after a disaster began is refused.

## 3. Collect

Send donors [their page](https://stormchest.vercel.app/give/), or print it for a wall or a meeting. From there they reach the chest and give from Varial or Albedo. The page tells them what share they would get back today. For a USDC chest a donor's wallet must already hold test USDC.

They do not have to trust you with the money: you have no way to withdraw it. They do have to trust you and the second person with the list of homes.

## 4. When a warning comes

Our relayer carries the alerts of all 29 countries to Stellar, so your chest finds them there. It asks for payment **only for our three standing chests**. For yours, one of these:

- Anyone opens the page and presses **Pay every home the rules allow** once. It pays all that are due, up to 20 in one transaction, and says why the others got nothing. It works from any device and needs no key of yours.
- You [run a copy of the relayer](deployment.md#the-relayer) with your chest and its homes listed in `deployment.json`, in the same form as ours. Then nobody has to press anything.

If a home is not paid, choose it under **For a home**. The page goes through each rule and names the one that failed.

## 5. After the season

- Each donor connects the wallet and presses **Take my donation back**. It returns their share of what is left. It does not happen by itself. The contract lets anyone ask for it, and the money can only go to the donor; on our site each donor asks for their own.
- **Save as a spreadsheet** exports the money movements with their transactions. Stellar's public server keeps about a week, so save it every few days.
- For the next season open a new chest. A chest cannot be extended, and donors decide again.

Then compare with [the pilot plan](templates/pilot-evaluation.md): what to measure and when to stop.

## With a key you keep

The site's functions work from Node 22 too. This opens the same chest with a key in a file of your own, enrols one home and gives its address:

```js
// my-chest.mjs, in the root of this repository. Run it with: node my-chest.mjs
import crypto from 'node:crypto';
import fs from 'node:fs';
import { Keypair } from '@stellar/stellar-sdk';
import deployment from './deployment.json' with { type: 'json' };
import { USDC, account, trustUsdc } from './lib/chain.js';
import { COUNTRIES } from './lib/countries.js';
import { FOR_HOMES } from './lib/hazards.js';
import { enrol, openChest } from './lib/stormchest.js';

fs.mkdirSync('.keys', { recursive: true }); // Git ignores this folder. Back it up yourself.
const file = '.keys/my-organiser';
if (!fs.existsSync(file)) fs.writeFileSync(file, (await account()).secret(), { mode: 0o600 });
const organiser = Keypair.fromSecret(fs.readFileSync(file, 'utf8'));

const unit = 10_000_000; // Amounts have seven decimals.
const { value: chest } = await openChest(organiser, deployment.code.chest.sha256, {
  name: 'Two coastal communities', signers: 1, hazards: FOR_HOMES, token: USDC, alerts: deployment.alerts,
  witness: process.argv[2], // The second person's address, G…
  amount: 100 * unit, dailyLimit: 5000 * unit, payments: 1, urgency: 2, grid: 5000,
  closes: Math.floor(Date.now() / 1000) + 90 * 86400,
});

// A family's own account. It must accept the chest's token before it can be paid.
const family = await account();
await trustUsdc(family);
await enrol(organiser, chest, crypto.randomBytes(32), [17.5, -88.19, COUNTRIES.BZ], family.publicKey(), undefined, 5000);
console.log(`https://stormchest.vercel.app/chest/?id=${chest}`);
```

Keep the random number of each home beside the family's name, off the chain. Without the second person's address the chest opens without one, and donors see that.

## What is still missing

- A wallet for the organiser on the site.
- Payments in cash. A home can [send its USDC on to an anchor](evidence.md#from-the-chest-to-an-anchor), tried on testnet. You would need a real anchor that pays out where the families live.
- A relayer that serves every chest by itself.
- An audit, a legal review, and one real association that has tried this. [All limitations](limitations.md).
