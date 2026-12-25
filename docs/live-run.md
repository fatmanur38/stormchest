# Live run

Written by `npm run evidence` from [runs/log.jsonl](../runs/log.jsonl). The alerts are real; the homes, donors and money are invented.

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-25T22:41:55.753Z |
| Alert blocks accepted by the contract | 93 |
| Withdrawals recorded | 0 |
| Homes paid by the standing chests | 0 |
| Median time from the agency's own timestamp to Stellar, 1 alerts sent during the run | 11.9 min |
| Of that, our part (file read to ledger) | 0.7 min |
| Median cost of recording an alert | 0.033 XLM at most, before the unused part is refunded |

Sources: Canada 72, py 5, mg 5, pa 3, ly 3, pk 2, cr 1, bz 1, ng 1.

## What went wrong or was left out

| What | Why | Times |
|---|---|---|
| left out | mild, over, or without an area | 262 |
| left out | withdraws nothing recorded | 28 |
| left out | Test, Public | 16 |
| left out | update without a block in force | 4 |
| will try again | failed on ledger | 3 |

## Payments

No enrolled home has been under a severe alert since it was enrolled.

## Latest alerts

| Alert | Agency sent | On Stellar | Transaction |
|---|---|---|---|
| wind, Moderate | 2026-12-25T20:48 | 2026-12-25T22:37 | [cac1217d](https://stellar.expert/explorer/testnet/tx/cac1217dd95739f8d42fddfbf7eba0487e405a544c5734465a2274579525f7d2) |
| blizzard, Moderate | 2026-12-25T20:48 | 2026-12-25T22:37 | [2c7e987e](https://stellar.expert/explorer/testnet/tx/2c7e987ecff4855d981fac32f7e3e7b444a3be4db88fdec61252c0f7f99526d3) |
| blizzard, Severe | 2026-12-25T20:49 | 2026-12-25T22:37 | [9e0b0fb6](https://stellar.expert/explorer/testnet/tx/9e0b0fb655a781744f2026c9083a352918113cb16f5a67003d6a9151a638883f) |
| storm surge, Moderate | 2026-12-25T21:12 | 2026-12-25T22:38 | [d8b31c15](https://stellar.expert/explorer/testnet/tx/d8b31c1556fefb11be14ee432894d26ea63d1d3b213b7753973b8427485f0a66) |
| wind, Moderate | 2026-12-25T21:23 | 2026-12-25T22:38 | [b4e75809](https://stellar.expert/explorer/testnet/tx/b4e758096d3f460aafb88de5562007e5e0c141943c3f55aee270915ac3fe6898) |
| wind, Moderate | 2026-12-25T21:25 | 2026-12-25T22:38 | [07b28a01](https://stellar.expert/explorer/testnet/tx/07b28a011964df671ff2d010542da57894847c225ef74c2bff2c6723d2461ad5) |
| snow squall, Moderate | 2026-12-25T21:26 | 2026-12-25T22:38 | [9070102c](https://stellar.expert/explorer/testnet/tx/9070102c5430ae376d083ad448807248e0deb403282c61e8010a7c3eef5ffda4) |
| snow squall, Moderate | 2026-12-25T21:51 | 2026-12-25T22:38 | [f0b4d669](https://stellar.expert/explorer/testnet/tx/f0b4d6695918fcc33632c5fc417f2a9d3d1027fb407037dfb2a312bcd9a2b57d) |
| snow squall, Minor | 2026-12-25T21:51 | 2026-12-25T22:38 | [1acc048f](https://stellar.expert/explorer/testnet/tx/1acc048f12304e3102a3c26734eccfe66f6bbc17b65d8be238814967dc6b6d02) |
| storm surge, Minor | 2026-12-25T21:59 | 2026-12-25T22:39 | [c12c4ae6](https://stellar.expert/explorer/testnet/tx/c12c4ae6a759371155cba471d5b7c7382239a3b6eef0a03408c58c464f3d89f1) |
| rainfall, Moderate | 2026-12-25T22:02 | 2026-12-25T22:39 | [f1048033](https://stellar.expert/explorer/testnet/tx/f1048033c1528a16c8631d6804a8a858b5b8bd395c9667487008f803159284c5) |
| rainfall, Minor | 2026-12-25T22:02 | 2026-12-25T22:39 | [898377d7](https://stellar.expert/explorer/testnet/tx/898377d710039ec8dedc3ce06788353b39e7df256bc3e88fa79b1381e592384b) |
| wind, Minor | 2026-12-25T22:03 | 2026-12-25T22:39 | [de0ed5b4](https://stellar.expert/explorer/testnet/tx/de0ed5b4e79c3ec6e7f48cedd3f6730dfde73ca349e9770482919374a3cf2484) |
| wind, Moderate | 2026-12-25T22:04 | 2026-12-25T22:39 | [46906c8a](https://stellar.expert/explorer/testnet/tx/46906c8a56a037c569f3514d26519eb350f9aa6a07c06a10c43497200538b276) |
| wind, Minor | 2026-12-25T22:04 | 2026-12-25T22:39 | [f176f789](https://stellar.expert/explorer/testnet/tx/f176f7896cadf599871f762c934a9317dfd7a30ddf47d4a77faeec7de2907fb5) |
| rainfall, Minor | 2026-12-25T22:04 | 2026-12-25T22:40 | [a8643ae4](https://stellar.expert/explorer/testnet/tx/a8643ae4e65754c20efb9194a850d2c0814bb55e3cc8a6c4b2205ae3bafc50be) |
| rainfall, Moderate | 2026-12-25T22:04 | 2026-12-25T22:40 | [2c501887](https://stellar.expert/explorer/testnet/tx/2c501887b67cc81d951f9b76ee8926a632a00acd8198e199bc87475f95e35b7f) |
| wind, Moderate | 2026-12-25T22:05 | 2026-12-25T22:41 | [335da769](https://stellar.expert/explorer/testnet/tx/335da769bb92ecb49404dfb1a7be595bf66fc090117721036a0bcf6de42a1169) |
| wind, Minor | 2026-12-25T22:05 | 2026-12-25T22:41 | [e56b121f](https://stellar.expert/explorer/testnet/tx/e56b121fe6092326652c7b2f27ca516312334595f61f46132e78dd0f5545115b) |
| blowing snow, Moderate | 2026-12-25T22:08 | 2026-12-25T22:41 | [5048e5b3](https://stellar.expert/explorer/testnet/tx/5048e5b329032fb346c85c61c3e5cb2413aee2b921356bd13acf1dec07bf3e37) |
| winter storm, Severe | 2026-12-25T22:08 | 2026-12-25T22:41 | [367374b1](https://stellar.expert/explorer/testnet/tx/367374b18769bcd883c633adc8b85cadaf04895f1f09aac807788f53dd6acb56) |
| winter storm, Severe | 2026-12-25T22:15 | 2026-12-25T22:41 | [a81c96bb](https://stellar.expert/explorer/testnet/tx/a81c96bb70030a7bc37b7421859b5061b66e4ea2fc2a9b7c039324b8a18925ad) |
| wind, Moderate | 2026-12-25T22:16 | 2026-12-25T22:41 | [46199898](https://stellar.expert/explorer/testnet/tx/461998983f1cbf33ba9fbd43abf560aff0ca689a6994d04b1309329f35c7ac51) |
| wind, Moderate | 2026-12-25T22:18 | 2026-12-25T22:41 | [bd172b20](https://stellar.expert/explorer/testnet/tx/bd172b20f3acd60519ff3518934770d42afbc115c5b63c9bc99c808b406f749c) |
| snow squall, Severe | 2026-12-25T22:29 | 2026-12-25T22:41 | [8093d039](https://stellar.expert/explorer/testnet/tx/8093d03956e440c737ef6389e2459ce1b331b139059b5168bc948fd461b0bb01) |
