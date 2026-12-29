# Live run

Written by `npm run evidence` from the logs in [runs/](../runs). The alerts are real. The homes, donors and money are invented, on Stellar testnet. The same numbers are in [evidence.json](evidence.json).

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-29T10:57:23.586Z |
| Countries we can read, with a signature the contract checks | 28 |
| Countries whose alerts arrived during the run | 15 |
| Countries with an automatic payment | 9 |
| Alert messages accepted | 432, holding 461 blocks |
| Separate disasters among them, counted since version 2 | 108 |
| Withdrawals and early endings recorded | 74 |
| Invented homes enrolled now | 370 |
| Automatic payments | 37 to 29 invented homes, for 13 alerts, together 185 test XLM |
| From the agency's own timestamp to Stellar, median of 357 alerts sent during the run | 1.9 min |
| Of that, from our program reading the file to the ledger | 5 s |
| From the record on Stellar to a payment, median | 15 s |
| From the agency's timestamp to a payment, median | 76 s |
| Fee to record an alert, median | 0.045 XLM at most, before the unused part is refunded. The largest: 0.32 XLM |
| Alert blocks since version 2, by danger and severity | 320, of which 49 severe or worse, and 42 of those about a danger to homes on land |

A message can hold several blocks, for several areas or languages. They are not separate disasters.

## Payments

| Version | Home | Alert | Agency sent | Recorded | Paid | Transaction |
|---|---|---|---|---|---|---|
| 3 | Manta, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:43 | 2026-12-27 22:45 | 2026-12-28 23:03 | [59a18d45](https://stellar.expert/explorer/testnet/tx/59a18d458337cf443fa081fe99e1e3e2622c6b7a175c9c6e3c6775dbeef29678) |
| 3 | Huaquillas, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:43 | 2026-12-27 22:45 | 2026-12-28 23:01 | [08e3fcc3](https://stellar.expert/explorer/testnet/tx/08e3fcc38e59ab9d64083b68a219204fefc67829053a6a4b3539fef25f1d657e) |
| 3 | Guayaquil, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:43 | 2026-12-27 22:45 | 2026-12-28 22:58 | [7256ca5d](https://stellar.expert/explorer/testnet/tx/7256ca5d537c05fa956d62c5d23d3bea69528b3c584bec431d9e79a9be6a8b67) |
| 3 | Quevedo, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:43 | 2026-12-27 22:45 | 2026-12-28 22:53 | [eb406399](https://stellar.expert/explorer/testnet/tx/eb40639968abd8d9f0124531e2bd5c810df13063e1a8a0f6d4ac5ac4416dc1cc) |
| 3 | Esmeraldas, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:40 | 2026-12-27 22:42 | 2026-12-28 22:47 | [4c1a194b](https://stellar.expert/explorer/testnet/tx/4c1a194bbe8a3554a6c3a3367f57b6f5d154e73812eb0d4b882976ad7c7bd33c) |
| 3 | Channel-Port aux Basques, Canada | orange warning - Wreckhouse wind - in effect | 2026-12-28 19:20 | 2026-12-28 19:22 | 2026-12-28 19:22 | [882e349b](https://stellar.expert/explorer/testnet/tx/882e349b25c250217f29b4c7d75051588b64014d4df98cf95535437217e12412) |
| 3 | Noro, Solomon Islands | HEAVY RAIN WARNING NUMBER TWO:ORANGE ALERT | 2026-12-28 08:07 | 2026-12-28 08:08 | 2026-12-28 08:08 | [28898ce2](https://stellar.expert/explorer/testnet/tx/28898ce2c9e84d90a6566c6228ebf8fabf18d933c464fa889be18352d14645ee) |
| 3 | Auki, Solomon Islands | HEAVY RAIN WARNING NUMBER TWO:ORANGE ALERT | 2026-12-28 08:07 | 2026-12-28 08:08 | 2026-12-28 08:08 | [2e557145](https://stellar.expert/explorer/testnet/tx/2e557145d60569392eec4786092caea427745e0b3c2e1b8d417505bed0f93c47) |
| 3 | Gizo, Solomon Islands | HEAVY RAIN WARNING NUMBER TWO:ORANGE ALERT | 2026-12-28 08:07 | 2026-12-28 08:08 | 2026-12-28 08:08 | [122a4830](https://stellar.expert/explorer/testnet/tx/122a4830b9e41103d6e4c1195b65a4536986453ebb76000f03c67db0a5323bd0) |
| 3 | Madīnat ash Shamāl, Qatar | هشدار هواشناسی دریایی-سطح زرد شماره 99 دوشنبه مورخ 1405/10/07(پیرو هشدار هواشناسی دریایی-سطح زرد شماره 98) | 2026-12-28 07:38 | 2026-12-28 07:39 | 2026-12-28 07:39 | [9c0d7b18](https://stellar.expert/explorer/testnet/tx/9c0d7b18520933f436799d93100128db394fc4ae13c70118f8a92e3d4a843dbf) |
| 3 | Bandar Abbas, Iran | هشدار هواشناسی دریایی-سطح زرد شماره 99 دوشنبه مورخ 1405/10/07(پیرو هشدار هواشناسی دریایی-سطح زرد شماره 98) | 2026-12-28 07:38 | 2026-12-28 07:39 | 2026-12-28 07:39 | [e6b34878](https://stellar.expert/explorer/testnet/tx/e6b34878bc655037ff0f0704735041097e36032ce6e809f39d6df8a91f3a3617) |
| 3 | Manama, Bahrain | هشدار هواشناسی دریایی-سطح زرد شماره 99 دوشنبه مورخ 1405/10/07(پیرو هشدار هواشناسی دریایی-سطح زرد شماره 98) | 2026-12-28 07:38 | 2026-12-28 07:39 | 2026-12-28 07:39 | [51904a98](https://stellar.expert/explorer/testnet/tx/51904a9849ed92cc88dfe31e2c391431ed62366b6477fc57404942eee407ad71) |
| 3 | Puerto Ayora, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:39 | 2026-12-27 22:40 | 2026-12-27 22:40 | [4e511b20](https://stellar.expert/explorer/testnet/tx/4e511b20dc93cab404aa7a5a534b2369844169089a1a715030d43986516958c0) |
| 3 | Huaquillas, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:40 | [e6a7b28e](https://stellar.expert/explorer/testnet/tx/e6a7b28e550a2348dadffc74dceb667661fd72d6e604ccf6ebb90fe227c8026f) |
| 3 | Quevedo, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:40 | [c83c6e0f](https://stellar.expert/explorer/testnet/tx/c83c6e0f2fe0369d1a02bc1096003528349a8e989ee580ba2f7fbc61714d75b3) |
| 3 | Puyo, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:39 | [3c45b7f3](https://stellar.expert/explorer/testnet/tx/3c45b7f3729964e5597ef4abc2c6e240a7635246cb9a46d432ec07bab4c38a85) |
| 3 | Manta, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:39 | [0a9added](https://stellar.expert/explorer/testnet/tx/0a9added8548d8900ced704a4d947b08234b2449d2427b41ea8d94b6e798acda) |
| 3 | Loja, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:39 | [f30d0f7e](https://stellar.expert/explorer/testnet/tx/f30d0f7ea281a4c71d40c47af4a9b73c6ae92166a329e2ff17714463e2683b15) |
| 3 | Macas, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:39 | [22978a96](https://stellar.expert/explorer/testnet/tx/22978a966e97659eb6841cb4aa638321773dec792da2ad1088565299b9cd5ccd) |
| 3 | Tena, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:39 | [e47c00e1](https://stellar.expert/explorer/testnet/tx/e47c00e1eff34969d13c52e768ae1ecd5e8d42c6ec75dd3ab895544bf5293e99) |
| 3 | Esmeraldas, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:39 | [307331be](https://stellar.expert/explorer/testnet/tx/307331bea09e1b16570b321f8bcb0bcee703238b55aa3c92ea685d2d2b935b86) |
| 3 | Cuenca, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:39 | [00491176](https://stellar.expert/explorer/testnet/tx/00491176822d2a8653c29f05a2cea9bf106cbc6cd89504f7f2a5969c7f4b0450) |
| 3 | Guayaquil, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:39 | [ca7aa935](https://stellar.expert/explorer/testnet/tx/ca7aa935dd80e85f15ec094e9bc99d82d4e17080dbe386e714c0675f6a55fefc) |
| 3 | Quito, Ecuador | LLUVIAS Y TORMENTAS ELÉCTRICAS | 2026-12-27 22:37 | 2026-12-27 22:39 | 2026-12-27 22:39 | [a11c0ae9](https://stellar.expert/explorer/testnet/tx/a11c0ae90806d81dd6dc599c6e0a11f8cf7bd5346152e191b869582b6f9f597d) |
| 3 | Hoveyzeh, Iran | هشدار هواشناسی-سطح نارنجی شماره 81 یکشنبه 1405/10/06 | 2026-12-27 11:24 | 2026-12-27 11:25 | 2026-12-27 11:25 | [19c3bd3a](https://stellar.expert/explorer/testnet/tx/19c3bd3a7faa58fa1855bae60253fa67a4c1eaa8e4508b2e38bb227eafeebe0c) |
| 3 | Tabriz, Iran | هشدار هواشناسی-سطح نارنجی شماره 81 یکشنبه 1405/10/06 | 2026-12-27 11:24 | 2026-12-27 11:25 | 2026-12-27 11:25 | [bf505366](https://stellar.expert/explorer/testnet/tx/bf505366998eceb208ee35044f9b709024ae777f81e7734bc1aa72e5c9f44e96) |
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
| homes-canada | Saguenay and 2 more | winter storm | Snow or ice | the alert is milder than the chest’s rule |
| fishers | Gizo | Heavy Rain | Heavy rain | the alert is about a danger this chest does not pay for |
| fishers | Gizo | Heavy Rain | Heavy rain | the alert is about a danger this chest does not pay for |
| fishers | Manama and 1 more | افزایش سرعت وزش باد، بارش باران و افزایش ارتفاع امواج دریا | Snow or ice | the alert is about a danger this chest does not pay for |
| fishers | Manta | lluvia tormenta eléctrica | Heavy rain | the alert is about a danger this chest does not pay for |
| fishers | Esmeraldas | lluvia tormenta eléctrica | Heavy rain | the alert is about a danger this chest does not pay for |
| fishers | Esmeraldas and 1 more | lluvia tormenta eléctrica | Heavy rain | the alert is about a danger this chest does not pay for |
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

## What went wrong or was left out

| What | Why | Times |
|---|---|---|
| left out | mild, over, or without an area | 887 |
| left out | Test, Public | 93 |
| left out | withdraws nothing recorded | 84 |
| feed unreachable | fetch failed | 59 |
| left out | update without a block in force | 11 |
| needed after all | what it retires is now on Stellar | 9 |
| too large | over 120,000 bytes | 8 |
| payment waiting | this home was paid too recently | 8 |
| will try again | failed on ledger | 3 |
| payment refused | the alert has expired | 3 |
| feed unreachable | HTTP 500 | 1 |

## Latest alerts

| Alert | Hazard | Country | Agency sent | On Stellar | Transaction |
|---|---|---|---|---|---|
| coastal flooding, Moderate | Flood | Canada | 2026-12-29 10:54 | 2026-12-29 10:57 | [e92f907c](https://stellar.expert/explorer/testnet/tx/e92f907c70aaf041e60d746db101b753539209e2e3b5aa71e32f01d66380c9e3) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 10:48 | 2026-12-29 10:49 | [0f2c2ab5](https://stellar.expert/explorer/testnet/tx/0f2c2ab5f930d046967d0e7c6bf78129d0bc8ffe0a885625397e777038952bb0) |
| blizzard, Moderate | Snow or ice | Canada | 2026-12-29 10:35 | 2026-12-29 10:37 | [ecbfe3df](https://stellar.expert/explorer/testnet/tx/ecbfe3dfb147dd7204702de2e7232015dd0ebab87c359dbbac322a6e5a3cef01) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 10:34 | 2026-12-29 10:37 | [2e163c15](https://stellar.expert/explorer/testnet/tx/2e163c15b195a348dee1d8a43bc82aafb9473936a93d161ad862147065c422d9) |
| winter storm, Moderate | Snow or ice | Canada | 2026-12-29 10:24 | 2026-12-29 10:26 | [924619a0](https://stellar.expert/explorer/testnet/tx/924619a0271286daeed5c895f9c199c18fb3354ea73c6baea1f2232ba6565dd2) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 10:17 | 2026-12-29 10:18 | [e91ccb59](https://stellar.expert/explorer/testnet/tx/e91ccb59b97acfb6df4912e250e9d7339990e08dde8202edbe19b05434e6d6fb) |
| snowfall, Moderate | Snow or ice | Canada | 2026-12-29 10:03 | 2026-12-29 10:05 | [b29874c0](https://stellar.expert/explorer/testnet/tx/b29874c01d550b0ba3ae7b0b73b97c239e403c14ee75db242d05a8d5bbcebded) |
| snowfall, Moderate | Snow or ice | Canada | 2026-12-29 10:00 | 2026-12-29 10:01 | [5a5e9cfe](https://stellar.expert/explorer/testnet/tx/5a5e9cfee4324b3629119feba8e6fc359486d0e47bdbe53d2ebd3c83141f3a70) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 09:58 | 2026-12-29 10:01 | [0439dfed](https://stellar.expert/explorer/testnet/tx/0439dfed3eb87195a38e503a9edf11837c5f401bbc6bdb42bd07f7b99329e266) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 09:57 | 2026-12-29 09:59 | [a92e7280](https://stellar.expert/explorer/testnet/tx/a92e72809b744500f176cfc1fd58a06640cfe2b57341652ecfb0d5a44f1721aa) |
| winter storm, Moderate | Snow or ice | Canada | 2026-12-29 09:54 | 2026-12-29 09:57 | [b3b683bf](https://stellar.expert/explorer/testnet/tx/b3b683bfbad1d3cee46a3c8b6282083f81cac05e59adee54af44104987e49765) |
| winter storm, Severe | Snow or ice | Canada | 2026-12-29 09:52 | 2026-12-29 09:55 | [0fd944e1](https://stellar.expert/explorer/testnet/tx/0fd944e1c29458eae05c8ace6dfed0856c9df750b59baa407bca87d8d1b3963b) |
| freezing rain, Moderate | Snow or ice | Canada | 2026-12-29 09:49 | 2026-12-29 09:52 | [2010bd23](https://stellar.expert/explorer/testnet/tx/2010bd23ae0e5ae11c8f44212248691d26df65b8841749490f6d5406c90ea1d5) |
| winter storm, Severe | Snow or ice | Canada | 2026-12-29 09:48 | 2026-12-29 09:51 | [2c1e0d4e](https://stellar.expert/explorer/testnet/tx/2c1e0d4ef60c12fb691115de119e8d3b5f75dbf27881306b4b37c981097ae467) |
| wind, Minor | Strong wind | Canada | 2026-12-29 09:34 | 2026-12-29 09:36 | [2944cdba](https://stellar.expert/explorer/testnet/tx/2944cdba4ca16accc10944c4c31c05e4af4e8aa60f0eb333950749780ce6e77b) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 09:34 | 2026-12-29 09:36 | [b6822a61](https://stellar.expert/explorer/testnet/tx/b6822a612e3302776e29fea3f4df60217319b0bcda0c82628801e652d21f0644) |
| freezing rain, Moderate | Snow or ice | Canada | 2026-12-29 09:24 | 2026-12-29 09:26 | [13744eab](https://stellar.expert/explorer/testnet/tx/13744eab2a1971e18dc83a8b6e9aab4643b27af92c2f933a2f1a6c5accdb1115) |
| snowfall, Moderate | Snow or ice | Canada | 2026-12-29 09:21 | 2026-12-29 09:24 | [fa293a03](https://stellar.expert/explorer/testnet/tx/fa293a03d39f3afbc0e5c493063bad24b792e93415deb14e8ceed97137d323df) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 09:15 | 2026-12-29 09:18 | [271643ee](https://stellar.expert/explorer/testnet/tx/271643eec7e6658d0b9c0f01b543d30c8132c2621e0d5f8fcc8e21fde41ae669) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 09:14 | 2026-12-29 09:17 | [d8ceb74a](https://stellar.expert/explorer/testnet/tx/d8ceb74a4d18938546068e3ea54839f1881cfbc102787632b3bddf7857dd4224) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 09:14 | 2026-12-29 09:16 | [9419218d](https://stellar.expert/explorer/testnet/tx/9419218d29bc327e01501e3a5fb242f401a391bdb06a72e2d3abe446fb808bd8) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 09:07 | 2026-12-29 09:09 | [db5ce5b7](https://stellar.expert/explorer/testnet/tx/db5ce5b75c295e47b597fbccfd7b4a8cd0a9cf31a70ad222dabf7b7a853ca533) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 09:06 | 2026-12-29 09:08 | [6400476f](https://stellar.expert/explorer/testnet/tx/6400476f9f08d8ab40b82418894202dcf3cf28de2faa335167d2efa3c613ca9c) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 09:06 | 2026-12-29 09:08 | [6c13ba4c](https://stellar.expert/explorer/testnet/tx/6c13ba4c5cd3ddddcd76e8e0a2657c4dcadb07dee2ac1a280d12c759e3422fa4) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 09:05 | 2026-12-29 09:07 | [6fbbc8fa](https://stellar.expert/explorer/testnet/tx/6fbbc8fa8042c12347e5510ec7db07d1de059b893143f13c1b3c83fbdcefb841) |
