# Live run

Written by `npm run evidence` from the logs in [runs/](../runs). The alerts are real. The homes, donors and money are invented, on Stellar testnet. The same numbers are in [evidence.json](evidence.json).

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-27T08:10:56.689Z |
| Countries we can read, with a signature the contract checks | 28 |
| Countries whose alerts arrived during the run | 11 |
| Countries with an automatic payment | 4 |
| Alert messages accepted | 248, holding 274 blocks |
| Separate disasters among them, counted since version 2 | 54 |
| Withdrawals and early endings recorded | 25 |
| Invented homes enrolled now | 370 |
| Automatic payments | 11 to 11 invented homes, for 5 alerts, together 55 test XLM |
| From the agency's own timestamp to Stellar, median of 170 alerts sent during the run | 1.9 min |
| Of that, from our program reading the file to the ledger | 3 s |
| From the record on Stellar to a payment, median | 10 s |
| From the agency's timestamp to a payment, median | 47 s |
| Fee to record an alert, median | 0.035 XLM at most, before the unused part is refunded. The largest: 0.32 XLM |
| Alert blocks since version 2, by danger and severity | 133, of which 24 severe or worse, and 17 of those about a danger to homes on land |

A message can hold several blocks, for several areas or languages. They are not separate disasters.

## Payments

| Version | Home | Alert | Agency sent | Recorded | Paid | Transaction |
|---|---|---|---|---|---|---|
| 3 | Noro, Solomon Islands | HEAVY RAIN ALERT NUMBER ONE:ORANGE ALERT | 2026-12-26 22:06 | 2026-12-26 22:06 | 2026-12-26 22:07 | [9034c429](https://stellar.expert/explorer/testnet/tx/9034c4290122268eaf0cd135cb77e4fcc1a475dae13b3f1bf04f7c0f9502e842) |
| 3 | Auki, Solomon Islands | HEAVY RAIN ALERT NUMBER ONE:ORANGE ALERT | 2026-12-26 22:06 | 2026-12-26 22:06 | 2026-12-26 22:07 | [150e71df](https://stellar.expert/explorer/testnet/tx/150e71df7df0ca7af1eb0c2cec5cb55d8d9d33cbca95a6392d1454e9e5914a6d) |
| 3 | Gizo, Solomon Islands | HEAVY RAIN ALERT NUMBER ONE:ORANGE ALERT | 2026-12-26 22:06 | 2026-12-26 22:06 | 2026-12-26 22:06 | [1ca983d9](https://stellar.expert/explorer/testnet/tx/1ca983d93a8f4a126eb309903f2fbbf18ec14b916f82a5ce32b9fc616cef71ee) |
| 2 | San Pedro, Belize, Belize | SMALL CRAFT WARNING | 2026-12-26 12:39 | 2026-12-26 12:39 | 2026-12-26 12:39 | [8b8f277e](https://stellar.expert/explorer/testnet/tx/8b8f277e660ad8fa741aea7eaf9e571860b497abb83699eed9eb9f19a3f0ad6b) |
| 2 | Belize City, Belize | SMALL CRAFT WARNING | 2026-12-26 12:39 | 2026-12-26 12:39 | 2026-12-26 12:39 | [bb4a1b59](https://stellar.expert/explorer/testnet/tx/bb4a1b59f67bd723f8b172f73db245c866e5d8c0e64cb521c872a299a4eae864) |
| 1 | Amman, Jordan | ضباب | 2026-12-26 10:54 | 2026-12-26 10:55 | 2026-12-26 10:55 | [6f06327f](https://stellar.expert/explorer/testnet/tx/6f06327f403a85e1205af350764a5c059811b9fec4d69ccef124f5f8f6f959ab) |
| 1 | Derna, Libya | امطار غزيرة  على مناطق الشمال الشرقى مع اجواء باردة | 2026-12-26 08:12 | 2026-12-26 08:13 | 2026-12-26 08:14 | [2e560132](https://stellar.expert/explorer/testnet/tx/2e56013257f5868e203e62834b3c1179294364ef3e7d803f16135bf4dc23ee4f) |
| 1 | Misrata, Libya | امطار غزيرة  على مناطق الشمال الشرقى مع اجواء باردة | 2026-12-26 08:12 | 2026-12-26 08:13 | 2026-12-26 08:14 | [f6563e48](https://stellar.expert/explorer/testnet/tx/f6563e48006a829f8e59623f3114dc5176bc8d8fb11f512d6283e3de7238a93e) |
| 1 | Benghazi, Libya | امطار غزيرة  على مناطق الشمال الشرقى مع اجواء باردة | 2026-12-26 08:12 | 2026-12-26 08:13 | 2026-12-26 08:13 | [8200975d](https://stellar.expert/explorer/testnet/tx/8200975decd30b1a0cff5d485dccb25176d1104ee5e431d2c50922bf38b888d3) |
| 1 | Tripoli, Libya | امطار غزيرة  على مناطق الشمال الشرقى مع اجواء باردة | 2026-12-26 08:12 | 2026-12-26 08:13 | 2026-12-26 08:13 | [f6415c1c](https://stellar.expert/explorer/testnet/tx/f6415c1c616449632d66740753892eed16a3bf7da12127de97a533df18166a7a) |
| 1 | Belize City, Belize | SMALL CRAFT WARNING | 2026-12-25 23:31 | 2026-12-25 23:32 | 2026-12-25 23:32 | [4d414ab5](https://stellar.expert/explorer/testnet/tx/4d414ab5cbd03cec2bed1aad7679d03c28d2bb78be8b5b3ecff8eaff5ec239e6) |

Version 1 did not look at the hazard or at when the disaster began. Versions 2 and 3 refuse the alerts it paid on: Belize warned small boats, Jordan warned of fog without a hazard code, and in Libya the rain had begun before the homes were enrolled. `npm run judge:replay` shows all three with the original messages. Version 2 paid two fishing families for a warning to small boats, which is what that chest is for.

## Homes under a severe alert that were not paid

| Chest | Homes | Alert | Hazard | Why |
|---|---|---|---|---|
| fishers | Gizo | Heavy Rain | Heavy rain | the alert is about a danger this chest does not pay for |
| fishers | Gizo | Heavy Rain | Heavy rain | the alert is about a danger this chest does not pay for |
| homes-world | Gizo and 2 more | Heavy Rain | Heavy rain | the alert is milder than the chest’s rule |
| homes-canada | Sandspit | coastal flooding | Flood | the home was enrolled after the disaster began |
| fishers | Tripoli and 3 more | أمطار | Heavy rain | the alert is about a danger this chest does not pay for |
| homes-world | Tripoli and 3 more | أمطار | Heavy rain | the home was enrolled after the disaster began |
| fishers | Taolagnaro | High seas | Danger at sea | the home was enrolled after the disaster began |
| homes-world | Tôlanaro | High seas | Danger at sea | the alert is about a danger this chest does not pay for |
| homes-canada | Coral Harbour | blizzard | Snow or ice | the home was enrolled after the disaster began |
| homes-world | Amman and 1 more | ضباب |  | the alert names no danger the contract knows |
| fishers | Taolagnaro | High seas | Danger at sea | the home was enrolled after the disaster began |
| homes-world | Tôlanaro | High seas | Danger at sea | the alert is about a danger this chest does not pay for |
| homes-world | Asuncion and 10 more | Lluvia, granizo y tormentas electricas tormenta eléctrica | Storm or tornado | the home was enrolled after the disaster began |
| fishers | Colon | CONDICIONES VENTOSAS | Strong wind | the home was enrolled after the disaster began |
| homes-world | Panama City and 3 more | CONDICIONES VENTOSAS | Strong wind | the home was enrolled after the disaster began |
| homes-world | San Jose and 3 more | Vientos fuertes | Strong wind | the home was enrolled after the disaster began |
| fishers | Benghazi and 2 more | أمطار | Heavy rain | the alert is about a danger this chest does not pay for |
| homes-world | Benghazi and 2 more | أمطار | Heavy rain | the alert is milder than the chest’s rule |
| homes-world | Bocas del Toro | Viento y oleajes en el Caribe | Danger at sea | the alert is about a danger this chest does not pay for |
| fishers | Taolagnaro | High seas | Danger at sea | the home was enrolled after the disaster began |
| homes-world | Tôlanaro | High seas | Danger at sea | the alert is about a danger this chest does not pay for |
| homes-world | Belize City | wind | Strong wind, Danger at sea | the alert is about a danger this chest does not pay for |
| homes-world | Amman | ضباب |  | the alert names no danger the contract knows |
| fishers | Taolagnaro | High seas | Danger at sea | the home was enrolled after the disaster began |
| homes-canada | Churchill | blizzard | Snow or ice | the home was enrolled after the disaster began |
| fishers | Belize City and 1 more | wind | Strong wind, Danger at sea | the home was enrolled after the disaster began |
| homes-world | Belize City | wind | Strong wind, Danger at sea | the alert is about a danger this chest does not pay for |
| homes-world | Asuncion and 7 more | Lluvia, granizo y tormentas electricas tormenta eléctrica | Storm or tornado | the home was enrolled after the disaster began |
| fishers | Colon | CONDICIONES VENTOSAS | Strong wind | the home was enrolled after the disaster began |
| homes-world | Panama City and 1 more | CONDICIONES VENTOSAS | Strong wind | the home was enrolled after the disaster began |
| homes-world | San Jose and 1 more | Vientos fuertes | Strong wind | the home was enrolled after the disaster began |
| fishers | Benghazi and 2 more | أمطار | Heavy rain | the alert is about a danger this chest does not pay for |
| homes-world | Benghazi and 2 more | أمطار | Heavy rain | the alert is milder than the chest’s rule |
| fishers | Taolagnaro | High seas | Danger at sea | the home was enrolled after the disaster began |

## What went wrong or was left out

| What | Why | Times |
|---|---|---|
| left out | mild, over, or without an area | 789 |
| left out | withdraws nothing recorded | 84 |
| left out | Test, Public | 68 |
| feed unreachable | fetch failed | 57 |
| left out | update without a block in force | 11 |
| needed after all | what it retires is now on Stellar | 9 |
| will try again | failed on ledger | 3 |
| too large | over 120,000 bytes | 3 |
| feed unreachable | HTTP 500 | 1 |

## Latest alerts

| Alert | Hazard | Country | Agency sent | On Stellar | Transaction |
|---|---|---|---|---|---|
| wind, Minor | Strong wind | Canada | 2026-12-27 08:09 | 2026-12-27 08:10 | [db99cd5f](https://stellar.expert/explorer/testnet/tx/db99cd5f93ea6012f3d2ec28daf4f1a2c2bfc272a26a50f9b850a1add2f890c1) |
| wind, Moderate | Strong wind | Canada | 2026-12-27 08:09 | 2026-12-27 08:10 | [1d96051c](https://stellar.expert/explorer/testnet/tx/1d96051cd4781d2cb61406bafe01382baafff0047cf35a623b145c7aa12099f6) |
| weather, Moderate |  | Canada | 2026-12-27 08:01 | 2026-12-27 08:03 | [3c6d96d3](https://stellar.expert/explorer/testnet/tx/3c6d96d3897231707c68d5f27371bf91fbb52ec867fb60b97270b891d463ac05) |
| weather, Moderate |  | Canada | 2026-12-27 07:44 | 2026-12-27 07:46 | [872eb39f](https://stellar.expert/explorer/testnet/tx/872eb39f424db7543a4fcbc4a133095584498f07465c8e5c6dad13e008a3306e) |
| Strong wind, Moderate | Heavy rain | Madagascar | 2026-12-27 07:41 | 2026-12-27 07:42 | [93f2f9a2](https://stellar.expert/explorer/testnet/tx/93f2f9a216244963c3bdf77cd67885c7764e0cd7eaecc4f73c4682bb874b7a70) |
| wind, Moderate | Strong wind | Canada | 2026-12-27 07:33 | 2026-12-27 07:34 | [41ccd414](https://stellar.expert/explorer/testnet/tx/41ccd414beb1b40e11b5bbaf4f74fd6366a714d7d83814713a273783f3589a8a) |
| wind, Moderate | Strong wind | Canada | 2026-12-27 07:09 | 2026-12-27 07:10 | [44a61905](https://stellar.expert/explorer/testnet/tx/44a61905b08134606f034ecfbc02d21b246071bea6eb02db801f5dcc81d73a19) |
| weather, Moderate |  | Canada | 2026-12-27 02:00 | 2026-12-27 02:02 | [95fcdf10](https://stellar.expert/explorer/testnet/tx/95fcdf1052a1e8c503bdbe6d244fe7f4b123e65a0a2b236b48aeea7ee8c8c350) |
| weather, Moderate |  | Canada | 2026-12-27 01:19 | 2026-12-27 01:21 | [bb5ab359](https://stellar.expert/explorer/testnet/tx/bb5ab359d5533a426a08a80071bf0770e4ba14139c08bbf2492ee95fdd21fc1a) |
| wind, Moderate | Strong wind | Canada | 2026-12-27 01:04 | 2026-12-27 01:05 | [2ba11dd4](https://stellar.expert/explorer/testnet/tx/2ba11dd47a6283d434e1a0fb1693c224bd1f1266bbdcf1b332afff8e57f03347) |
| high water level, Minor | Flood | Canada | 2026-12-27 00:56 | 2026-12-27 00:57 | [91f892b6](https://stellar.expert/explorer/testnet/tx/91f892b699c250d9b607424ae6ee8de681c0b90d7ced3802f05ef554a5e01a55) |
| coastal flooding, Minor | Flood | Canada | 2026-12-27 00:55 | 2026-12-27 00:56 | [e921a5c2](https://stellar.expert/explorer/testnet/tx/e921a5c29c20adfc6d1c7591923a08ff3ffca426c4be42c9dcdada9baaa07c45) |
| coastal flooding, Minor | Flood | Canada | 2026-12-27 00:54 | 2026-12-27 00:56 | [055ab82e](https://stellar.expert/explorer/testnet/tx/055ab82e4cef063cb57d7d082a51cb129f5d50b3441381524af64599e281bef3) |
| wind, Moderate | Strong wind | Canada | 2026-12-27 00:50 | 2026-12-27 00:51 | [24c10fdd](https://stellar.expert/explorer/testnet/tx/24c10fdd97de760c94ecf21e5e89ada925b3a70ec81c9aeed790026fe337edad) |
| snow squall, Minor | Snow or ice | Canada | 2026-12-27 00:37 | 2026-12-27 00:38 | [4c2543b2](https://stellar.expert/explorer/testnet/tx/4c2543b259971c42b24648542661cf4fe0047cacc5422ed2b86d256f643db084) |
| snow squall, Minor | Snow or ice | Canada | 2026-12-27 00:19 | 2026-12-27 00:20 | [c5740204](https://stellar.expert/explorer/testnet/tx/c574020468fe399aba7f8ec4443eab0b718010362af04113ca9ce16184afc28a) |
| snow squall, Minor | Snow or ice | Canada | 2026-12-27 00:15 | 2026-12-27 00:17 | [5a15c80d](https://stellar.expert/explorer/testnet/tx/5a15c80d95a199442016cc886951dc0c211de57a04041c260f625bf157f01d9b) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-27 00:15 | 2026-12-27 00:17 | [ed4481fa](https://stellar.expert/explorer/testnet/tx/ed4481fa8d10564309a1abf1f03be6b0f3d4765678b1bcdc6d4fc227bd69bf23) |
| coastal flooding, Moderate | Flood | Canada | 2026-12-26 23:58 | 2026-12-27 00:00 | [f9ebc4ef](https://stellar.expert/explorer/testnet/tx/f9ebc4efa65e5c6dcdd5e0fad3d3bc8f544878226fe2279dfc5290765fc5cc7a) |
| high seas, Moderate | Danger at sea | Belize | 2026-12-26 23:35 | 2026-12-26 23:36 | [1a10273f](https://stellar.expert/explorer/testnet/tx/1a10273f827c8fd39efcb99f80c58c76f127cd8cc15332c2ea79f9e1c9d2b103) |
| blowing snow, Minor | Snow or ice | Canada | 2026-12-26 23:14 | 2026-12-26 23:15 | [23554f7f](https://stellar.expert/explorer/testnet/tx/23554f7fe39d45eeace9e3cd72d15908137875016b71e900ddaf97e899f735f7) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 23:10 | 2026-12-26 23:11 | [de6aa6f3](https://stellar.expert/explorer/testnet/tx/de6aa6f3a56e34eeb97f1849d025159a3b26669d83e8e357b7ffd94e70c1f4ea) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 23:08 | 2026-12-26 23:10 | [48b07926](https://stellar.expert/explorer/testnet/tx/48b07926d43f55044a11269b0dc30f4a1e01b6537bc2410cccd0f7f265416aa5) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 23:08 | 2026-12-26 23:09 | [6c72c77e](https://stellar.expert/explorer/testnet/tx/6c72c77e0f31826fa6b48466d287640f1425e949702846d68d00a1560f6b7b86) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 23:07 | 2026-12-26 23:09 | [68dd51dd](https://stellar.expert/explorer/testnet/tx/68dd51ddd07439611e393c556feeaefc0b94ca7a399c3569359157c95900c1e7) |
