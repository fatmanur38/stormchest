# Evidence

[live-run.md](live-run.md) and [evidence.json](evidence.json) are written by `npm run evidence` from the relayer's logs. `npm run evidence:check` fails in CI when they, or the numbers in the README, say anything else than the logs.

## What each number means

| Number | Counted as |
|---|---|
| Messages accepted | Different alert ids that the contract recorded, both versions |
| Blocks accepted | A message may hold several blocks for languages or areas. Not separate alerts |
| Disasters | Different disaster ids the contract assigned, since version 2 |
| Homes enrolled | Invented homes in the standing chests of version 2 |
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

26 December 2026, by `npm run judge:usdc` and `npm run judge -- --live`:

| Step | XLM | Circle's test USDC |
|---|---|---|
| Donor buys USDC on Stellar's exchange | | [075f4801](https://stellar.expert/explorer/testnet/tx/075f48010e996ff968d3468938ab8f7a3efb6ce12378945d60d89204c80ddf8b) |
| A home under a real alert is paid 10 | [461bbe28](https://stellar.expert/explorer/testnet/tx/461bbe28a9f3051243ea92d9d91b4c7ed63f6e84bfce37891f2141a639249e37) | [e36569e7](https://stellar.expert/explorer/testnet/tx/e36569e7e844ea85c4f87c9f0a4acd8b3afbc349e9bf8e504f3bd384bd4e081a) |
| The donor takes back the other 90 | [b794cb19](https://stellar.expert/explorer/testnet/tx/b794cb199223a19e4aff5915a861354dc5264a3602921da23038e0be46c7d3d6) | [65c06fc7](https://stellar.expert/explorer/testnet/tx/65c06fc797a91d108b216c259f5d1ec4b876d48ca1d6f8460dc0bd4f938c06a8) |

## The first version

Version 1 ran from 25 December 2026, 22:25 UTC to 26 December. It paid six invented homes on its own, the first [47 seconds](https://stellar.expert/explorer/testnet/tx/4d414ab5cbd03cec2bed1aad7679d03c28d2bb78be8b5b3ecff8eaff5ec239e6) after the publisher's timestamp. The plumbing worked. The judgement did not:

| Paid | Why it was wrong | What version 2 does |
|---|---|---|
| Belize City | A warning for small boats | Reads "danger at sea" and refuses a chest for homes (116) |
| Amman | Fog marked severe, with no danger code | Refuses what it cannot classify (117) |
| Tripoli, Benghazi, Misrata, Derna | The rain began before the homes were enrolled | Follows the updates to the first message (111) |

The old contracts still stand at the addresses in [deployments/v1.json](../deployments/v1.json), and their log is [runs/v1.jsonl](../runs/v1.jsonl). `npm run judge:replay` runs these alerts against version 2.
