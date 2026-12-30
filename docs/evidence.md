# Evidence

[live-run.md](live-run.md) and [evidence.json](evidence.json) are written by `npm run evidence` from the relayer's logs. `npm run evidence:check` fails in CI when they, or the numbers in the README, say anything else than the logs.

## What each number means

| Number | Counted as |
|---|---|
| Messages accepted | Different alert ids that the contract recorded, all versions |
| Blocks accepted | A message may hold several blocks for languages or areas. Not separate alerts |
| Disasters | Different disaster ids the contract assigned, since version 2 |
| Homes enrolled | Invented homes in the standing chests of version 4 |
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

29 December 2026, by `npm run judge:live` (19 checks) and `npm run judge:usdc` (21 checks), with version 4:

| Step | XLM | Circle's test USDC |
|---|---|---|
| Donor buys USDC on Stellar's exchange | | [4ce31ef9](https://stellar.expert/explorer/testnet/tx/4ce31ef91f371fdc8f436317503854e4d7039c7c4c6ca5a40b5dbfc3f986c3c2) |
| A home under a real alert is paid 10, from a practice chest | [172df9c1](https://stellar.expert/explorer/testnet/tx/172df9c1b22ec2b377d543aabf4846592ba577d3cc2f49883248830e5fec2382) | [65136f5a](https://stellar.expert/explorer/testnet/tx/65136f5af4453b7242582cc88aecc8edc4c95e168b2681a7806528a8a702ec74) |
| Two strangers ask for one payment at the same moment, and the second fails | [e28752db](https://stellar.expert/explorer/testnet/tx/e28752db583aa5aef39a7e196b1213f7229ebef0389f30d9bdddb3b06f4c6183) | [297be8c5](https://stellar.expert/explorer/testnet/tx/297be8c5ddab8ccbb06466b7d75630f862744a6b404d8cc9c201a7f431f2158a) |
| The donor takes back the other 90 | [b33df4d5](https://stellar.expert/explorer/testnet/tx/b33df4d514aabc75b4503b6316b9faa2c5ce1220a3eedf4b5017a955324e656a) | [066104e6](https://stellar.expert/explorer/testnet/tx/066104e68eea2a81270dddcad8e2f2d0d127fdf240de68bcec559eb3b64d1216) |

The same checks on 26 December with version 3:

| Step | XLM | Circle's test USDC |
|---|---|---|
| Donor buys USDC on Stellar's exchange | | [517110c6](https://stellar.expert/explorer/testnet/tx/517110c6119c352b8d544ead99460a879a1c52b633f927001a2b162af3ace817) |
| A home under a real alert is paid 10, from a practice chest | [be716774](https://stellar.expert/explorer/testnet/tx/be716774300bd8b1a0225af295f5408b397904aabb3169709afb27612dbba80d) | [9890cfa3](https://stellar.expert/explorer/testnet/tx/9890cfa3057afdc48700b4cde68fa80f604f8b5ec890e71910fc978cb86c8854) |
| The donor takes back the other 90 | [61736e6e](https://stellar.expert/explorer/testnet/tx/61736e6e9ab9477dd19b04c9b0b9748f46f3b7f97f08f39e88173536bae58daf) | [7939f8cd](https://stellar.expert/explorer/testnet/tx/7939f8cd0c0c7e6cb43855c3ff2a8a6f60f938470ba49c40e1af2546f9e4aeca) |

A gift of 25 test XLM from a real Albedo wallet to a standing chest: [2e465956](https://stellar.expert/explorer/testnet/tx/2e465956d97f1c242dc0fd44d06ca27093dff7a9fb3a856f865033cbf5b1c9a2). And 10 from a real Varial wallet: [6ec216b8](https://stellar.expert/explorer/testnet/tx/6ec216b8ed7ab75286dbbd61f528685304842811b3f5d9f79918a0ce6e4988bc).

## From the chest to an anchor

A family needs money it can spend. On Stellar that is the work of an anchor: a business that takes the USDC and pays out in the local currency, in cash or to a bank. On 30 December 2026 we went that way once, on testnet:

| UTC | |
|---|---|
| 19:46:07 | A thunderstorm warning for Paraguay is in force, and a practice chest [pays an invented home 10 test USDC](https://stellar.expert/explorer/testnet/tx/cfa271e83f1af21ea8a7adc80c421d5e4f1986aea4db9299111a22cae5eed522) |
| after that | The home signs in at the anchor with its own account (SEP-10) and opens a withdrawal (SEP-24). An invented name goes into the anchor's own page, so neither the chest nor our code learns who the family is |
| | The home's account [sends the 10 test USDC to the anchor](https://stellar.expert/explorer/testnet/tx/7c3f386edbc85184904e8d898cb5df1d3b4b2cc89f98017f79b6e7cbbeab51d4) |
| 19:46:33 | The anchor calls the withdrawal completed: 9 dollars would go out, after its fee of 1 |

**What it shows:** a paid home can use an anchor that follows these standards, without a change to the contracts. [MoneyGram's own test server](https://extstellar.moneygram.com/.well-known/stellar.toml) publishes the same two, SEP-10 and SEP-24.

**What it does not show:** that a family gets cash. The anchor is [the public test anchor](https://testanchor.stellar.org) of Stellar's foundation and pays nobody. Its page asks for a bank account, not for a shop. A script filled it in, not a person. We have no agreement with a real anchor, have not tried MoneyGram, and do not know what a real one would charge a family or whether one serves Belize. We also tried the older standard, SEP-6: that withdrawal had not finished after minutes, and we gave it up.

`npm run cashout` does it again while a severe warning is in force, and `npm run cashout -- --check` asks Stellar about the two transactions. The record is [cashout.json](cashout.json).

## What the relayer could have missed

On 30 December 2026 AI reviewers that a friend had set to judge this project read the relayer and said it could lose a payment without a word. They were right, and we could repeat it in four ways:

| It could happen that | Now |
|---|---|
| Only the first four blocks of a message were carried, even if the fifth was the most severe | Up to 20, the most severe first, and the log says what was left out |
| A home was refused for the first block of a message, such as wind, and never asked for the second, such as flood | The next block is asked for |
| One block that Stellar could not run held up the blocks after it, and was taken for a lost connection | The others go on. After five tries it is given up, and the log says so |
| A message that failed once was read again only if the feed still named it | It is kept on disk and fetched by its own address |

We found no payment that was lost this way: none of our 445 recorded messages had more than one block rated moderate or higher, and a chest pays only for severe ones. The contracts were not touched. Tests: `test/pay.test.js`, `test/relayer.test.js` and one on the deployed contract code in `test/rules.test.js`.

## What each version got wrong

| Version | Automatic payments | Wrong |
|---|---|---|
| 1, 25 December | 6 | All six. A boat warning paid a home on land, fog counted as severe, and four homes had joined after the rain began |
| 2, 26 December | 2 | By its rules none. We would not call them right: the warning renewed one that had begun before the homes joined |
| 3, 26 to 29 December | 29 | Eight. A marine warning filed under a code for snow paid three homes, two of them abroad. Five homes were paid twice for one forecast |
| 4, now | 16 until 30 December | None known. Of the first 16, three are debatable: [the same rain, or a new one?](#the-fourth-version) |

The old contracts, their transactions and their logs stay public. Right and wrong are our own reading; no meteorologist has checked it.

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

The contract followed its rules, but we would not call those two payments right. At 11:14 UTC the same chest had refused both homes, because they were enrolled after the warning of 25 December, 23:31, had begun. At 12:39 the weather service renewed that warning as a fresh message that did not name the old one. The contract took it for a new disaster and paid. A person would have called it the same rough sea. Version 3 would have done the same. Version 4 refuses it as long as the paid warning runs, see [limitations](limitations.md#what-it-does-not-do).

We then attacked it ourselves, with AI reviewers told to be hostile, and two things were found:

| Found | What could happen | What version 3 does |
|---|---|---|
| The organiser names the account of each home | An organiser enrols accounts of their own and collects at the next storm | A second person must confirm each home (120), and an account counts once (121) |
| An update that had already expired was refused, and with it the news that the older alert was over | Canada ended a snow alert for Fort Severn at 09:10 UTC. In our contract it stayed in force until 18:20. It was too mild for our chests, so nobody was paid wrongly | The update is accepted as an ending |

Its addresses are in [deployments/v2.json](../deployments/v2.json) and its log is [runs/v2.jsonl](../runs/v2.jsonl). The replay shows both cases.

## The third version

Version 3 ran from 26 to 29 December 2026. Its addresses are in [deployments/v3.json](../deployments/v3.json) and its log is [runs/v3.jsonl](../runs/v3.jsonl). All its payments are in [live-run.md](live-run.md). The first three are the first automatic payments that we would call right:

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
| 28 December, 22:47 to 23:03 | Ecuador, the same forecast in two further messages that did not name the first | Esmeraldas, Quevedo, Guayaquil, Huaquillas and Manta again. **Wrong**: an unlinked message paid again once the 24 hours between payments were over |

The Canadian warning was yellow at 09:10 and again at 14:34, and the chest waited. At 19:20:49 it turned orange. At 19:22:21 the contract checked the government's signature, and at 19:22:26 the home was paid.

The payments of 28 December, 07:39, were wrong. Iran's weather service sent a marine warning, yellow level, number 99: wind of 20 to 28 knots and waves of 1 to 2 metres. It was marked severe and carried the code `OET-182`, which our table reads as snow or ice. The title says "marine" in Persian, and the contract looks only for "small craft" in English. So the chest for homes paid [Bandar Abbas](https://stellar.expert/explorer/testnet/tx/e6b34878bc655037ff0f0704735041097e36032ce6e809f39d6df8a91f3a3617), [Manama](https://stellar.expert/explorer/testnet/tx/51904a9849ed92cc88dfe31e2c391431ed62366b6477fc57404942eee407ad71) and [Madīnat ash Shamāl](https://stellar.expert/explorer/testnet/tx/9c0d7b18520933f436799d93100128db394fc4ae13c70118f8a92e3d4a843dbf). The last two are in Bahrain and Qatar, not in Iran. The chest for fishing families refused the same message (116), because snow is not on its list. Version 4 compares the country and knows the words.

## The fourth version

Version 4 runs since 29 December 2026. Three rules are new, each made after a mistake of version 3:

| Mistake of version 3 | New rule | Refusal |
|---|---|---|
| A marine warning under a code for snow paid homes on land | Words for the sea in the signed title or event count as danger at sea, in the languages of the publishers we read | 116 |
| It paid two homes in other countries, which the drawn area touched | The country number in the signed identifier must be the home's. A standard chest does not take a home without a country | 122, 124 |
| One forecast in unlinked messages paid five homes twice | While a warning a home was paid for still runs, the same danger pays nothing more | 123 |

`npm run replay:all` plays the 445 messages recorded until 29 December, 10:57 UTC, on both versions. Later ones, among them the three warnings below, are not in it. Version 3 makes 76 payments, 8 of them wrong. Version 4 makes 68, none of them wrong in our reading, and no right one is lost: [the table](replay-all.md). `npm run judge:replay` shows the messages from Iran and Ecuador one by one.

370 of its homes are the same invented ones, enrolled again on new contracts, and ten in Mozambique joined later that day. They were all confirmed on 29 December, so a warning that had begun before does not pay them. The payments it has made since are in [live-run.md](live-run.md#payments).

Its first 16 automatic payments, until 30 December, 12:25 UTC. We read each warning and calculated separately, from its published area, that every paid home lies inside it:

| UTC | Warning | Paid | Our reading |
|---|---|---|---|
| 29 December, 20:32 | Solomon Islands, "Heavy rain warning number three", orange | Gizo, Auki, Noro | **Debatable.** Number two had run out 24 hours before and is not named. It may be the same rain, and number two came before these homes were confirmed |
| 29 December, 23:40 to 23:41 | Paraguay, storm systems, orange: 50 to 100 mm of rain and gusts around 90 km/h, from 03:00 | 12 homes, [Asunción](https://stellar.expert/explorer/testnet/tx/65d8ffc9b822951184741ab1fff0e38dba18eab316a375efcc0f11498c920812) first | Right. Paid about three hours before the warning's own start |
| 30 December, 09:09 | Canada, winter storm, orange, signed by the government, from 06:00 on 31 December | [Makkovik](https://stellar.expert/explorer/testnet/tx/1e7b68a455387723aac500a0eed0198b52826aa1a35142c3ded70c23fff16051) | Right. Paid 129 seconds after the warning and almost 21 hours before its start. Milder statements about the weather there had been out since the day before, and paid nothing |

At 20:34 on 29 December the Solomon Islands sent the same warning again as "number five", without naming number three. The chest refused all three homes (123). Version 3 had no such rule: when it met the same kind of repeat in Ecuador, it paid five homes twice.

Whether a storm then came to these places we do not know. The chest pays on a warning, not on damage.
