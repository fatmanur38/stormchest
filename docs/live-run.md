# Live run

Written by `npm run evidence` from [runs/log.jsonl](../runs/log.jsonl). The alerts are real; the homes, donors and money are invented.

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-25T23:32:45.687Z |
| Alert blocks accepted by the contract | 105 |
| Withdrawals recorded | 0 |
| Homes paid by the standing chests | 1 |
| Median time from the agency's own timestamp to Stellar, 13 alerts sent during the run | 1.8 min |
| Of that, from our program reading the file to the ledger | 1 s |
| Median cost of recording an alert | 0.032 XLM at most, before the unused part is refunded |

Sources: Canada 83, py 5, mg 5, pa 3, ly 3, pk 2, bz 2, cr 1, ng 1.

## What went wrong or was left out

| What | Why | Times |
|---|---|---|
| left out | mild, over, or without an area | 263 |
| left out | withdraws nothing recorded | 28 |
| left out | Test, Public | 16 |
| left out | update without a block in force | 4 |
| will try again | failed on ledger | 3 |

## Payments

| Home | Alert | Agency sent | Paid | Transaction |
|---|---|---|---|---|
| Belize City | wind | 2026-12-25T23:31 | 2026-12-25T23:32 | [4d414ab5](https://stellar.expert/explorer/testnet/tx/4d414ab5cbd03cec2bed1aad7679d03c28d2bb78be8b5b3ecff8eaff5ec239e6) |

## Latest alerts

| Alert | Agency sent | On Stellar | Transaction |
|---|---|---|---|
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
| snow squall, Minor | 2026-12-25T22:50 | 2026-12-25T22:52 | [6eb1822e](https://stellar.expert/explorer/testnet/tx/6eb1822ed3709374326a03b359c040894ffe1ec002d1e6c8fe47b1b09ae98e28) |
| snow squall, Moderate | 2026-12-25T22:56 | 2026-12-25T22:58 | [3418f732](https://stellar.expert/explorer/testnet/tx/3418f732ee1a570768c12f8536bf8f8693d7fbb7db90d22adc1dc9a47f37ae09) |
| snow squall, Severe | 2026-12-25T22:58 | 2026-12-25T23:00 | [065124ed](https://stellar.expert/explorer/testnet/tx/065124ed0f2c094d3f2fcbf0136450ef0c04c19efad0f58315c2165e32f2b9ec) |
| blowing snow, Moderate | 2026-12-25T23:12 | 2026-12-25T23:14 | [c5a4222f](https://stellar.expert/explorer/testnet/tx/c5a4222f921e889242d9e240cc3654f4203d1e787d2f23d7375dec27cada0362) |
| wind, Minor | 2026-12-25T23:17 | 2026-12-25T23:19 | [f7fea82e](https://stellar.expert/explorer/testnet/tx/f7fea82e1afc6eb8dbb0ebc40d217e865dbab15e3d8796697706f8c93601f32d) |
| rainfall, Minor | 2026-12-25T23:18 | 2026-12-25T23:19 | [b142622e](https://stellar.expert/explorer/testnet/tx/b142622e4cb6eb99aefb00097c4bd5c4da5a1f624b6e3a4ca262f2072cd392fa) |
| freezing rain, Severe | 2026-12-25T23:20 | 2026-12-25T23:21 | [c31a88cb](https://stellar.expert/explorer/testnet/tx/c31a88cb2dde02691850c9d6eb4beb69b77ea9eb9527122b51e824fb48e8fdee) |
| snow squall, Minor | 2026-12-25T23:26 | 2026-12-25T23:28 | [61fa1990](https://stellar.expert/explorer/testnet/tx/61fa1990fcee0332bc53e1e6b203c5999a05001801cc9e8ec93dc667921d612b) |
| rainfall, Minor | 2026-12-25T23:27 | 2026-12-25T23:29 | [6f5506bd](https://stellar.expert/explorer/testnet/tx/6f5506bdf33869c3e1269e383b1a5f6ec9ff2cfba68afe99f6c47699923bbbf8) |
| rainfall, Moderate | 2026-12-25T23:30 | 2026-12-25T23:31 | [c46914bd](https://stellar.expert/explorer/testnet/tx/c46914bde5e95cc496c18e20b2ec8e883a2eb9b9c629ad0a8522f81c9a19d81f) |
| rainfall, Minor | 2026-12-25T23:30 | 2026-12-25T23:31 | [a36067a3](https://stellar.expert/explorer/testnet/tx/a36067a3739b1a2e88c704d857f883df1e95c00bc929dd5a64a1356ae423d35f) |
| wind, Severe | 2026-12-25T23:31 | 2026-12-25T23:32 | [1a8fbc9b](https://stellar.expert/explorer/testnet/tx/1a8fbc9b212070d6e066ebcf8acb20d806222186550336f1962cc50e3465f329) |
