# Attacks on testnet

2026-12-29, contracts version 4. Written by `npm run attacks -- --save`.

A wallet asks for a dry run first, so a refused call normally never reaches the ledger. Here we signed and sent every one anyway. Each link is a transaction that Stellar shows as failed, and the number is the contract's own, read from that transaction.

The alert is real and was in force: “افزایش سرعت وزش باد، بارش باران و افزایش ارتفاع امواج دریا” from Iran, sent 2026-12-28T07:38:24.000Z, [original file](https://cap-sources.s3.amazonaws.com/ir-irimo-fa/2026-12-28-07-38-24.xml), recorded by [f1eabe9f](https://stellar.expert/explorer/testnet/tx/f1eabe9f3e550e47b3c230c2580afddc1f091ddd8a371463ea14eea275e313e8). We made the attacks, the homes, the donors and the money ourselves.

| We tried to | The contract refused with | Failed transaction |
|---|---|---|
| Change one bit of a genuine alert | 1, the signature does not match the text | [84bcff58](https://stellar.expert/explorer/testnet/tx/84bcff58e68f96d22f32dd126703c71d6c4a7d44833d23ecef887df43a093020) |
| Sign a genuine text with a key of our own | 1, the signature does not match the text | [c214f52e](https://stellar.expert/explorer/testnet/tx/c214f52e7937415bbdc211a750b04dd9643c5cdb6fc95ec0e15163fed1679202) |
| Name a publisher the contract does not know | 2, the key is not on the list | [1531acee](https://stellar.expert/explorer/testnet/tx/1531acee1225b3c972a722317ae2683de0017333c9778da22230ea6d39fc42e2) |
| Send a genuine test message | 4, the message is a test or an exercise | [8c45b120](https://stellar.expert/explorer/testnet/tx/8c45b120feae3425309701253481aa4e2ff96bf30c3d11f22eb5d7d1ea7c7a70) |
| Send an alert that has run out | 6, the alert has expired | [0e88bfda](https://stellar.expert/explorer/testnet/tx/0e88bfdaf9c8e58f7629d73e0c2ce1c752220f86551bfdcca1abb599fdfb89be) |
| Ask on an alert its publisher has withdrawn | 10, the issuer withdrew or updated the alert | [32dccf33](https://stellar.expert/explorer/testnet/tx/32dccf334cc9fe5b39cbba8b96e83096cadf467caeecf14c85a55e536571c432) |
| Ask twice for the same home | 118, this home was already paid for this alert chain | [78a6ef6b](https://stellar.expert/explorer/testnet/tx/78a6ef6bb3a74768aa8653bc5c28357bac58ecbd027c4b36e2ae3d33c592897f) |
| Ask for a home outside the area | 110, the home is outside the alert area | [5fba7d2e](https://stellar.expert/explorer/testnet/tx/5fba7d2edf7d655ec9b143dd7ac2c695ef7169ccb72f84356214e79fe2ead1c2) |
| Ask for a home across the border | 122, the alert was sent by another country than the home’s | [de31933c](https://stellar.expert/explorer/testnet/tx/de31933c9e0e1a52ac925de1ee5757285b555e160b4fa62ab3bd54301c412089) |
| Ask for a home the second person never confirmed | 120, the second person has not confirmed this home | [a76690ca](https://stellar.expert/explorer/testnet/tx/a76690ca26c5c712d3ca649f36442e3142ebd3346886c5d3975965be6c4ba848) |
| Ask a standard chest for a home that joined after the alert | 111, the home was enrolled after the disaster began | [1d59929e](https://stellar.expert/explorer/testnet/tx/1d59929ec409b8ff8e05543a12d4b140dacba0890b0b3beddefc45dafbfd48ca) |
| Use the alert on a chest for other dangers | 116, the alert is about a danger this chest does not pay for | [bede234e](https://stellar.expert/explorer/testnet/tx/bede234eb42aa7b490b936e06f5a31034d98ae928c3bffc23415e71ea4576977) |
| Enrol a second home for an account that has one | 121, this account already belongs to a home, or to the people who run the chest | [1bebbff6](https://stellar.expert/explorer/testnet/tx/1bebbff6769f2639f8ea2e15de5375a633bda58fa56ba7ebf2563dfde52e9742) |
| Take a donation back before the chest closes | 103, the chest is still open | [05ba4ca8](https://stellar.expert/explorer/testnet/tx/05ba4ca8b6415c22dd99e49a6ab3b59d6a6ca3056c3dd307bf545c848a47dd33) |

After all of them the chest held exactly what it held before.

## Thirty donors at once

The same chest, [CDZK…KMH2](https://stellar.expert/explorer/testnet/contract/CDZKLIRKHA4OGD7HDHGXI7MRZXXC72E3ZJXRSW2XKQDYBZHK7TQOKMH2), was used by 30 donors in the meantime.

| | Test XLM |
|---|---|
| 30 gifts of different sizes | 190.9500435 |
| 5 homes paid in one call, asked for by a stranger, [eb612b1b](https://stellar.expert/explorer/testnet/tx/eb612b1b83ec93294d242369d6673a56a2067c5842d42df9e2d7613a4a633c55) | 25 |
| Taken back after closing by all 30, each in proportion | 165.9500435 |
| Left in the chest | 0 |

Each gift and each refund, with its transaction, is in [attacks.json](attacks.json).

## What this does not show

- It is our own attack on our own contract, not an audit. The [tests](testing.md) try many more.
- A renewal that names no earlier message needs two overlapping alerts, so refusal 123 is shown in the [replay](replay-all.md) and the tests, not here.
- What is not stopped is in [SECURITY.md](../SECURITY.md): two people who invent homes together, a stolen publisher key, a warning renewed after the first has run out.

## Check it

```sh
npm run attacks -- --check   # asks Stellar whether each of these transactions failed or succeeded as we say
npm run attacks              # does it all again with today's alerts, about 3 minutes
```
