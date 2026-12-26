# Live run

Written by `npm run evidence` from [runs/log.jsonl](../runs/log.jsonl). The alerts are real; the homes, donors and money are invented.

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-26T08:29:46.037Z |
| Alert blocks accepted by the contract | 186 |
| Withdrawals recorded | 0 |
| Homes paid by the standing chests | 5 |
| Median time from the agency's own timestamp to Stellar, 94 alerts sent during the run | 1.9 min |
| Of that, from our program reading the file to the ledger | 3 s |
| Median cost of recording an alert | 0.029 XLM at most, before the unused part is refunded |

Sources: Canada 162, py 5, mg 5, ly 5, pa 3, pk 2, bz 2, cr 1, ng 1.

## What went wrong or was left out

| What | Why | Times |
|---|---|---|
| left out | mild, over, or without an area | 275 |
| left out | withdraws nothing recorded | 28 |
| left out | Test, Public | 20 |
| left out | update without a block in force | 5 |
| will try again | failed on ledger | 3 |
| feed unreachable | fetch failed | 3 |

## Payments

| Home | Alert | Agency sent | Paid | Transaction |
|---|---|---|---|---|
| Belize City | wind | 2026-12-25T23:31 | 2026-12-25T23:32 | [4d414ab5](https://stellar.expert/explorer/testnet/tx/4d414ab5cbd03cec2bed1aad7679d03c28d2bb78be8b5b3ecff8eaff5ec239e6) |
| Tripoli | أمطار | 2026-12-26T08:12 | 2026-12-26T08:13 | [f6415c1c](https://stellar.expert/explorer/testnet/tx/f6415c1c616449632d66740753892eed16a3bf7da12127de97a533df18166a7a) |
| Benghazi | أمطار | 2026-12-26T08:12 | 2026-12-26T08:13 | [8200975d](https://stellar.expert/explorer/testnet/tx/8200975decd30b1a0cff5d485dccb25176d1104ee5e431d2c50922bf38b888d3) |
| Misrata | أمطار | 2026-12-26T08:12 | 2026-12-26T08:14 | [f6563e48](https://stellar.expert/explorer/testnet/tx/f6563e48006a829f8e59623f3114dc5176bc8d8fb11f512d6283e3de7238a93e) |
| Derna | أمطار | 2026-12-26T08:12 | 2026-12-26T08:14 | [2e560132](https://stellar.expert/explorer/testnet/tx/2e56013257f5868e203e62834b3c1179294364ef3e7d803f16135bf4dc23ee4f) |

## Latest alerts

| Alert | Agency sent | On Stellar | Transaction |
|---|---|---|---|
| rainfall, Moderate | 2026-12-26T03:13 | 2026-12-26T03:15 | [4aaea026](https://stellar.expert/explorer/testnet/tx/4aaea0267b503efe11862f536b5e39c957c4c96401997a177ee621811ee9f2e8) |
| rainfall, Minor | 2026-12-26T03:13 | 2026-12-26T03:15 | [23d21cf8](https://stellar.expert/explorer/testnet/tx/23d21cf8f3c0f721eeed69eb4d6481807fd65914710cd7cf2e95077c94103c06) |
| snow squall, Moderate | 2026-12-26T03:14 | 2026-12-26T03:16 | [014c2475](https://stellar.expert/explorer/testnet/tx/014c2475e668f3e198e11ebe4a50175c46cb17e1f7d4587bde18e24b9fb8d763) |
| blizzard, Moderate | 2026-12-26T03:14 | 2026-12-26T03:16 | [4900b304](https://stellar.expert/explorer/testnet/tx/4900b30482a785907828177fb644bb9ed68675bcbe6129db9bc4432411a246bb) |
| blizzard, Severe | 2026-12-26T03:15 | 2026-12-26T03:16 | [ffc8eac0](https://stellar.expert/explorer/testnet/tx/ffc8eac0675d8e503aae5825ca0bb13f6cb95874659fab9f91e443efebda2455) |
| wind, Moderate | 2026-12-26T03:15 | 2026-12-26T03:17 | [3f392643](https://stellar.expert/explorer/testnet/tx/3f392643ab7a22bfafe67453665659cd32d47b719fd3ca1b60a33a6916f3b301) |
| wind, Moderate | 2026-12-26T03:16 | 2026-12-26T03:17 | [05d507e4](https://stellar.expert/explorer/testnet/tx/05d507e4f5d74cc07ca5e7939fe7422781951b41f8a9d3a7bee9b8e731a5c800) |
| storm surge, Moderate | 2026-12-26T03:22 | 2026-12-26T03:24 | [2788783d](https://stellar.expert/explorer/testnet/tx/2788783da9130176a1dfa9cab436baad21efd5ba648f3955f953668d5c581b12) |
| blowing snow, Moderate | 2026-12-26T03:45 | 2026-12-26T03:46 | [08a780f7](https://stellar.expert/explorer/testnet/tx/08a780f7d0e083b6f1c7b20f7ee27a45918323daf2156fc63df20cf45cab2a04) |
| blowing snow, Moderate | 2026-12-26T03:48 | 2026-12-26T03:49 | [a970c12f](https://stellar.expert/explorer/testnet/tx/a970c12f55a3489a471de7994560c1cbb99c58d1ea020241baf4141d3521b8f7) |
| rainfall, Moderate | 2026-12-26T05:21 | 2026-12-26T05:23 | [d2ad1562](https://stellar.expert/explorer/testnet/tx/d2ad1562290d0bb19312217778d1358ea3dc7a1d66bbb837501fc1b5b4230c1e) |
| rainfall, Moderate | 2026-12-26T05:22 | 2026-12-26T05:24 | [e6156110](https://stellar.expert/explorer/testnet/tx/e61561105c3bb6b1ce2f4b4c45df84103df0601fc6cb1b32ae05b7ad45a7bf9b) |
| wind, Minor | 2026-12-26T06:02 | 2026-12-26T06:03 | [e2e58c6a](https://stellar.expert/explorer/testnet/tx/e2e58c6af912a8f34a9f7076f0dfcfae3e630e1fcb5835b464cc3e396612a42a) |
| wind, Moderate | 2026-12-26T06:13 | 2026-12-26T06:15 | [cfe8cfaa](https://stellar.expert/explorer/testnet/tx/cfe8cfaa033b61081e68784a9850895aa4307b214c121f6b8ab1983c53ac2a65) |
| wind, Moderate | 2026-12-26T06:16 | 2026-12-26T06:18 | [899afdbf](https://stellar.expert/explorer/testnet/tx/899afdbf92f466803c9f0fa0e69f7e135ab951063da29cc57d2dd214146f4c1c) |
| wind, Minor | 2026-12-26T06:16 | 2026-12-26T06:18 | [710a618f](https://stellar.expert/explorer/testnet/tx/710a618f7a558d7ba3c6cb3ab99154c37cb609d36479c27fb599fc5cfc675700) |
| storm surge, Minor | 2026-12-26T06:19 | 2026-12-26T06:20 | [10ce6d8b](https://stellar.expert/explorer/testnet/tx/10ce6d8ba954518a91daa984ee1fc5dbd12e8292ac73451f7362692b7042d8b3) |
| storm surge, Minor | 2026-12-26T06:19 | 2026-12-26T06:20 | [29863292](https://stellar.expert/explorer/testnet/tx/2986329254333b10cec8d71f4c87b99a2fb11e9bffd27a650019c6b92efa7b39) |
| rainfall, Minor | 2026-12-26T06:45 | 2026-12-26T06:47 | [8fd458bd](https://stellar.expert/explorer/testnet/tx/8fd458bd126f42ee494ce551d636cf862ca5e5bca3f6457902491eac19a327c6) |
| rainfall, Minor | 2026-12-26T07:16 | 2026-12-26T07:17 | [43f83ce1](https://stellar.expert/explorer/testnet/tx/43f83ce16fb49517944c35926165d7f360f697ce9499b114e9e8b8140266f229) |
| wind, Minor | 2026-12-26T07:22 | 2026-12-26T07:23 | [0393c499](https://stellar.expert/explorer/testnet/tx/0393c49988dae574151920477c4f9fa203d1edc661eaf736db408321ada302bb) |
| rainfall, Minor | 2026-12-26T07:34 | 2026-12-26T07:36 | [9038ebba](https://stellar.expert/explorer/testnet/tx/9038ebbaa6bf6ffce4f1045bb852ac71d8a4bdf40e8548d5fa0039577b33fe61) |
| أمطار, Severe | 2026-12-26T08:12 | 2026-12-26T08:13 | [eda11ada](https://stellar.expert/explorer/testnet/tx/eda11ada11601476fcd919955a254408d231ddf0f94607dafa36758ddb2bb65d) |
| اجواء باردة وأمطار, Moderate | 2026-12-26T08:23 | 2026-12-26T08:24 | [4b22f4e4](https://stellar.expert/explorer/testnet/tx/4b22f4e47b6708dcdbc119002899113c6f8372bb675a2e14cd214bef1da2d952) |
| rainfall, Minor | 2026-12-26T08:28 | 2026-12-26T08:29 | [81141c53](https://stellar.expert/explorer/testnet/tx/81141c53e2fc9365eecce881fb3132927dbc7864092f7fa0b1171c03c81573fc) |
