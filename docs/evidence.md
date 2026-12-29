# Evidence

[live-run.md](live-run.md) and [evidence.json](evidence.json) are written by `npm run evidence` from the relayer's logs. `npm run evidence:check` fails in CI when they, or the numbers in the README, say anything else than the logs.

## What each number means

| Number | Counted as |
|---|---|
| Messages accepted | Different alert ids that the contract recorded, all versions |
| Blocks accepted | A message may hold several blocks for languages or areas. Not separate alerts |
| Disasters | Different disaster ids the contract assigned, since version 2 |
| Homes enrolled | Invented homes in the standing chests of version 3 |
| Payments | Made by the relayer's request, without a person pressing a button. One per transaction and home |
| Alerts that paid | Different alert ids among those payments. One alert can pay several homes |
| Medians | The middle value, or the mean of the two middle ones. Publisher to ledger, ledger to payment and publisher to payment are separate lists |
| Fee | The most a transaction allowed itself to spend. What was really charged is in [verified.json](verified.json) |
| Publisher to ledger | From the time written in the alert to the ledger's closing time |

Times rest on the publisher's clock. Alerts already out when the relayer started are not in the speed figures.

## Checking by script

`npm run verify:evidence` reads Stellar's history server and changes nothing. A payment counts as confirmed only when the transaction succeeded, called `pay` on the right chest for this alert and this home, moved exactly the stated amount from the chest to the home's account, and the chest's first gift came before the alert. If Stellar no longer knows a transaction it says "could not be checked". Exit codes: 0 all confirmed, 1 one is wrong, 3 something could not be checked.

## Checking by hand

1. Open a payment on stellar.expert from [live-run.md](live-run.md). The call names the alert id and the homes.
2. The alert id is the SHA-256 of the signed text. Download the source file, or read the document from the recording transaction, and hash it.
3. `npm run judge` compares the code on testnet with `wasm/`, byte for byte, and looks up every payment in the evidence file.

## Full checks on testnet

26 December 2026, by `npm run judge:live` (19 checks) and `npm run judge:usdc` (21 checks), with version 3:

| Step | XLM | Circle's test USDC |
|---|---|---|
| Donor buys USDC on Stellar's exchange | | [517110c6](https://stellar.expert/explorer/testnet/tx/517110c6119c352b8d544ead99460a879a1c52b633f927001a2b162af3ace817) |
| A home under a real alert is paid 10, from a practice chest | [be716774](https://stellar.expert/explorer/testnet/tx/be716774300bd8b1a0225af295f5408b397904aabb3169709afb27612dbba80d) | [9890cfa3](https://stellar.expert/explorer/testnet/tx/9890cfa3057afdc48700b4cde68fa80f604f8b5ec890e71910fc978cb86c8854) |
| The donor takes back the other 90 | [61736e6e](https://stellar.expert/explorer/testnet/tx/61736e6e9ab9477dd19b04c9b0b9748f46f3b7f97f08f39e88173536bae58daf) | [7939f8cd](https://stellar.expert/explorer/testnet/tx/7939f8cd0c0c7e6cb43855c3ff2a8a6f60f938470ba49c40e1af2546f9e4aeca) |

A gift of 25 test XLM from a real Albedo wallet to a standing chest: [2e465956](https://stellar.expert/explorer/testnet/tx/2e465956d97f1c242dc0fd44d06ca27093dff7a9fb3a856f865033cbf5b1c9a2). And 10 from a real Varial wallet: [6ec216b8](https://stellar.expert/explorer/testnet/tx/6ec216b8ed7ab75286dbbd61f528685304842811b3f5d9f79918a0ce6e4988bc).

## The first version

Version 1 ran from 25 December 2026, 22:25 UTC to 26 December. It paid six invented homes on its own, the first [47 seconds](https://stellar.expert/explorer/testnet/tx/4d414ab5cbd03cec2bed1aad7679d03c28d2bb78be8b5b3ecff8eaff5ec239e6) after the publisher's timestamp. The plumbing worked. The judgement did not:

| Paid | Why it was wrong | What the versions after it do |
|---|---|---|
| Belize City | A warning for small boats | Reads "danger at sea" and refuses a chest for homes (116) |
| Amman | Fog marked severe, with no danger code | Refuses what it cannot classify (117) |
| Tripoli, Benghazi, Misrata, Derna | The rain began before the homes were enrolled | Follows the updates to the first message (111) |

The old contracts still stand at the addresses in [deployments/v1.json](../deployments/v1.json), and their log is [runs/v1.jsonl](../runs/v1.jsonl). `npm run judge:replay` runs these alerts against today's contracts.

## The second version

Version 2 ran on 26 December 2026. It made two automatic payments: a real warning to small boats off Belize paid two invented fishing families. Its chests for homes on land paid nobody.

The contract followed its rules, but we would not call those two payments right. At 11:14 UTC the same chest had refused both homes, because they were enrolled after the warning of 25 December, 23:31, had begun. At 12:39 the weather service renewed that warning as a fresh message that did not name the old one. The contract took it for a new disaster and paid. A person would have called it the same rough sea. Version 3 would do the same, see [limitations](limitations.md#what-it-does-not-do).

We then attacked it ourselves, with AI reviewers told to be hostile, and two things were found:

| Found | What could happen | What version 3 does |
|---|---|---|
| The organiser names the account of each home | An organiser enrols accounts of their own and collects at the next storm | A second person must confirm each home (120), and an account counts once (121) |
| An update that had already expired was refused, and with it the news that the older alert was over | Canada ended a snow alert for Fort Severn at 09:10 UTC. In our contract it stayed in force until 18:20. It was too mild for our chests, so nobody was paid wrongly | The update is accepted as an ending |

Its addresses are in [deployments/v2.json](../deployments/v2.json) and its log is [runs/v2.jsonl](../runs/v2.jsonl). The replay shows both cases.

## The third version

Version 3 has run since 26 December 2026. All its payments are in [live-run.md](live-run.md). The first three are the first automatic payments that we would call right:

| 26 December 2026, UTC | |
|---|---|
| 18:09 to 18:10 | The second key confirms the invented homes in Gizo, Auki and Noro |
| 22:03:47 | The Solomon Islands Met Service sends "Heavy rain alert number one", severe, but marked "Past" and "Unlikely". The chest refuses it as too mild (109) |
| 22:06:33 | It sends the alert again, now "Expected" and "Likely" |
| 22:06:55, 22:07:00, 22:07:05 | The chest pays 5 test XLM to [Gizo](https://stellar.expert/explorer/testnet/tx/1ca983d93a8f4a126eb309903f2fbbf18ec14b916f82a5ce32b9fc616cef71ee), [Auki](https://stellar.expert/explorer/testnet/tx/150e71df7df0ca7af1eb0c2cec5cb55d8d9d33cbca95a6392d1454e9e5914a6d) and [Noro](https://stellar.expert/explorer/testnet/tx/9034c4290122268eaf0cd135cb77e4fcc1a475dae13b3f1bf04f7c0f9502e842) |

We looked for the mistakes of the earlier versions. The danger is rain, and the homes are on land. They lie in the warned area and were confirmed four hours before. It is not an old warning renewed: the last heavy rain warning in the same feed was cancelled on 20 December. Whether it then flooded in those towns we do not know. The chest pays on a warning, not on damage.

That evening, from 19:51 UTC, we enrolled 75 more invented homes in Canada, many of them in places where blizzard and winter storm warnings are common. We did it so that a genuine warning is likelier to meet an enrolled home while the hackathon lasts. It does not loosen a rule: each home counts only from its confirmation, and a warning that began earlier does not pay it. The number of payments therefore says that the chain works, and nothing about how often a real chest would pay.

What came after, until 28 December, 23:04 UTC:

| UTC | Alert | Paid |
|---|---|---|
| 27 December, 11:25 | Iran, heavy snow, and heavy rain in the warmer regions | Tabriz, Hoveyzeh |
| 27 December, 22:39 to 22:40 | Ecuador, heavy rain, two messages | 11 homes on the mainland, one in Galápagos |
| 28 December, 07:39 | Iran, a marine warning | Three homes on land. **Wrong**, see below |
| 28 December, 08:08 | Solomon Islands, heavy rain number two, sent 27 hours after number one ran out | Gizo, Auki, Noro again |
| 28 December, 19:22 | Canada, wind, orange | [Channel-Port aux Basques](https://stellar.expert/explorer/testnet/tx/882e349b25c250217f29b4c7d75051588b64014d4df98cf95535437217e12412) |
| 28 December, 22:47 to 23:03 | Ecuador, the same forecast in two further messages that did not name the first | Esmeraldas, Quevedo, Guayaquil, Huaquillas and Manta again. A [known limit](limitations.md#what-it-does-not-do): an unlinked message pays again once the 24 hours between payments are over |

The Canadian warning was yellow at 09:10 and again at 14:34, and the chest waited. At 19:20:49 it turned orange. At 19:22:21 the contract checked the government's signature, and at 19:22:26 the home was paid.

The payments of 28 December, 07:39, were wrong. Iran's weather service sent a marine warning, yellow level, number 99: wind of 20 to 28 knots and waves of 1 to 2 metres. It was marked severe and carried the code `OET-182`, which our table reads as snow or ice. The title says "marine" in Persian, and the contract looks only for "small craft" in English. So the chest for homes paid [Bandar Abbas](https://stellar.expert/explorer/testnet/tx/e6b34878bc655037ff0f0704735041097e36032ce6e809f39d6df8a91f3a3617), [Manama](https://stellar.expert/explorer/testnet/tx/51904a9849ed92cc88dfe31e2c391431ed62366b6477fc57404942eee407ad71) and [Madīnat ash Shamāl](https://stellar.expert/explorer/testnet/tx/9c0d7b18520933f436799d93100128db394fc4ae13c70118f8a92e3d4a843dbf). The last two are in Bahrain and Qatar, not in Iran. The chest for fishing families refused the same message (116), because snow is not on its list. The next version should compare the country number in the alert's id with the home's country, and know the words for a marine warning in more languages.
