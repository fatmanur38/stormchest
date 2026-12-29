# Live run

Written by `npm run evidence` from the logs in [runs/](../runs). The alerts are real. The homes, donors and money are invented, on Stellar testnet. The same numbers are in [evidence.json](evidence.json).

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-29T18:31:32.837Z |
| Countries we can read, with a signature the contract checks | 29 |
| Countries whose alerts arrived during the run | 15 |
| Countries with an automatic payment | 9 |
| Alert messages accepted | 488, holding 525 blocks |
| Separate disasters among them, counted since version 2 | 118 |
| Withdrawals and early endings recorded | 86 |
| Invented homes enrolled now | 380 |
| Automatic payments | 37 to 29 invented homes, for 13 alerts, together 185 test XLM |
| From the agency's own timestamp to Stellar, median of 426 alerts sent during the run | 1.9 min |
| Of that, from our program reading the file to the ledger | 5 s |
| From the record on Stellar to a payment, median | 15 s |
| From the agency's timestamp to a payment, median | 76 s |
| Fee to record an alert, median | 0.05 XLM at most, before the unused part is refunded. The largest: 0.338 XLM |
| Alert blocks since version 2, by danger and severity | 384, of which 53 severe or worse, and 46 of those about a danger to homes on land |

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

Version 1 did not look at the hazard or at when the disaster began. The versions after it refuse the alerts it paid on: Belize warned small boats, Jordan warned of fog without a hazard code, and in Libya the rain had begun before the homes were enrolled. `npm run judge:replay` shows all three with the original messages. Version 2 paid two fishing families for a warning to small boats, which is what that chest is for. Version 3 made eight wrong payments on 28 December: three for a marine warning filed under a code for snow, and five for a forecast the homes had already been paid for. Version 4 refuses all eight, see [every recorded message, replayed](replay-all.md).

## Homes under a severe alert that were not paid

| Chest | Homes | Alert | Hazard | Why |
|---|---|---|---|---|
| homes-canada | Saguenay and 2 more | winter storm | Snow or ice | the alert is milder than the chest’s rule |
| homes-canada | Channel-Port aux Basques | wind | Strong wind | the home was enrolled after the disaster began |
| homes-canada | Saguenay and 2 more | winter storm | Snow or ice | the alert is milder than the chest’s rule |
| homes-canada | Channel-Port aux Basques | wind | Strong wind | the home was enrolled after the disaster began |
| homes-canada | Saguenay and 2 more | winter storm | Snow or ice | the alert is milder than the chest’s rule |
| homes-canada | Channel-Port aux Basques | wind | Strong wind | the home was enrolled after the disaster began |
| fishers | Manama and 1 more | افزایش سرعت وزش باد، بارش باران و افزایش ارتفاع امواج دریا | Snow or ice, Danger at sea | the alert is about a danger this chest does not pay for |
| homes-world | Manama and 2 more | افزایش سرعت وزش باد، بارش باران و افزایش ارتفاع امواج دریا | Snow or ice, Danger at sea | the alert is about a danger this chest does not pay for |
| fishers | Manta | lluvia tormenta eléctrica | Heavy rain | the alert is about a danger this chest does not pay for |
| homes-world | Guayaquil and 3 more | lluvia tormenta eléctrica | Heavy rain | the home was enrolled after the disaster began |
| fishers | Esmeraldas | lluvia tormenta eléctrica | Heavy rain | the alert is about a danger this chest does not pay for |
| homes-world | Esmeraldas | lluvia tormenta eléctrica | Heavy rain | the home was enrolled after the disaster began |
| homes-world | Puerto Ayora | lluvia tormenta eléctrica | Heavy rain | the home was enrolled after the disaster began |
| fishers | Esmeraldas and 1 more | lluvia tormenta eléctrica | Heavy rain | the alert is about a danger this chest does not pay for |
| homes-world | Quito and 10 more | lluvia tormenta eléctrica | Heavy rain | the home was enrolled after the disaster began |
| homes-world | Tabriz and 1 more | بارش شدید برف، در نواحی گرمسیر بارش شدید باران با رعد و برق، وزش باد شدید موقت و پدیده مه | Snow or ice | the home was enrolled after the disaster began |
| homes-canada | Saguenay and 2 more | winter storm | Snow or ice | the alert is milder than the chest’s rule |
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

## What went wrong or was left out

| What | Why | Times |
|---|---|---|
| left out | mild, over, or without an area | 1161 |
| left out | Test, Public | 117 |
| left out | withdraws nothing recorded | 111 |
| feed unreachable | fetch failed | 59 |
| already paid | this home already has its payment for this alert chain | 23 |
| left out | update without a block in force | 11 |
| needed after all | what it retires is now on Stellar | 10 |
| too large | over 120,000 bytes | 10 |
| payment waiting | this home was paid too recently | 8 |
| will try again | failed on ledger | 3 |
| payment refused | the alert has expired | 3 |
| feed unreachable | HTTP 500 | 1 |

## Latest alerts

| Alert | Hazard | Country | Agency sent | On Stellar | Transaction |
|---|---|---|---|---|---|
| wind, Minor | Strong wind | Canada | 2026-12-29 18:29 | 2026-12-29 18:31 | [773ccbb2](https://stellar.expert/explorer/testnet/tx/773ccbb23d01f22b79e1db3b590ce27e5131e6b54d2ed01d58ab766d656ad803) |
| wind, Minor | Strong wind | Canada | 2026-12-29 18:12 | 2026-12-29 18:13 | [8e3955b9](https://stellar.expert/explorer/testnet/tx/8e3955b91d6e0587ee57c0f5b4ecc53edb7e2818e02c3278e4676e94ed1d0cee) |
| blizzard, Minor | Snow or ice | Canada | 2026-12-29 18:06 | 2026-12-29 18:08 | [b09260de](https://stellar.expert/explorer/testnet/tx/b09260de816f1ea405e0261ef18d77d4d5d6e647947a9f1c22daa9606c329427) |
| fog, Minor |  | Canada | 2026-12-29 18:04 | 2026-12-29 18:06 | [0f13af32](https://stellar.expert/explorer/testnet/tx/0f13af32f89ea9a142839e5c39bafb7f88d84e0333c9f051dee865fce2042c4c) |
| rainfall, Minor | Heavy rain | Canada | 2026-12-29 17:54 | 2026-12-29 17:56 | [0aaba2d3](https://stellar.expert/explorer/testnet/tx/0aaba2d3ca6857acf07a87bc355394231f77f1abb4c70cdf4d1a605b2923a0cb) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 17:54 | 2026-12-29 17:56 | [4080a844](https://stellar.expert/explorer/testnet/tx/4080a8445d0627ac22ed4e0e334e0f825ec3f3118014e430c920c6ffadf53d90) |
| wind, Minor | Strong wind | Canada | 2026-12-29 17:54 | 2026-12-29 17:55 | [f7da7566](https://stellar.expert/explorer/testnet/tx/f7da7566c155da9775c7d324853f0747d8661d3c00cd209aa447368de3de1884) |
| blowing snow, Moderate | Snow or ice | Canada | 2026-12-29 17:43 | 2026-12-29 17:45 | [be5ce1d8](https://stellar.expert/explorer/testnet/tx/be5ce1d880f430ce645fbf8f251995380086a901faaa89380ab35047ceb6d545) |
| wind, Minor | Strong wind | Canada | 2026-12-29 17:31 | 2026-12-29 17:33 | [f925d947](https://stellar.expert/explorer/testnet/tx/f925d947628771e13d439bc5081f56ce78df47962f221df7fb4069bfff0ad6de) |
| fog, Minor |  | Canada | 2026-12-29 17:15 | 2026-12-29 17:16 | [9484b0ef](https://stellar.expert/explorer/testnet/tx/9484b0ef94ed999b4391c155be5e1ab496f4e8d5115cafe906aabb19b2682d60) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 17:08 | 2026-12-29 17:10 | [0138427a](https://stellar.expert/explorer/testnet/tx/0138427a7804145465987004c25f19c0f2c996ebfeceda9018614bafc7cd1615) |
| high water level, Moderate | Flood | Canada | 2026-12-29 17:01 | 2026-12-29 17:03 | [c78f2746](https://stellar.expert/explorer/testnet/tx/c78f27462cf6f9441acb6fe7ce77d0e0f277af7d1ccdbbfaaffe6e41bd0725bf) |
| rainfall, Minor | Heavy rain | Canada | 2026-12-29 16:43 | 2026-12-29 16:45 | [5cd7742a](https://stellar.expert/explorer/testnet/tx/5cd7742ac48e2a44dac5b4f3b145c1b2d4caa4c960e65f1264987861ff037529) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 16:43 | 2026-12-29 16:45 | [66f43956](https://stellar.expert/explorer/testnet/tx/66f4395622aacf1fd7c6ee84f548dfbca1df33cf037189b5d69072b9b9be25ec) |
| wind, Minor | Strong wind | Canada | 2026-12-29 16:40 | 2026-12-29 16:41 | [6a84c403](https://stellar.expert/explorer/testnet/tx/6a84c4030a3527459e3222ad9900991830b4ec01709fa747095ff11e6e5f3b6f) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 16:40 | 2026-12-29 16:41 | [a16023da](https://stellar.expert/explorer/testnet/tx/a16023da6ad57aef3e1773df055918378d42cd46f982de74fe08a677f3b570c2) |
| wind, Minor | Strong wind | Canada | 2026-12-29 16:39 | 2026-12-29 16:41 | [95d8c918](https://stellar.expert/explorer/testnet/tx/95d8c9185d3d199a5c18df84f71f1ba001c71a9815aa6281fed1deff18ac0afc) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 16:39 | 2026-12-29 16:41 | [98e0e010](https://stellar.expert/explorer/testnet/tx/98e0e010fa17a3b704ee6b20ba69a010cb96d4b08926146f1228b978f27ae8bb) |
| winter storm, Moderate | Snow or ice | Canada | 2026-12-29 16:32 | 2026-12-29 16:34 | [09d69d05](https://stellar.expert/explorer/testnet/tx/09d69d05d2b7815d667cd403cdd61c4b517816edfd62700424e602edb2c8d1b2) |
| wind, Minor | Strong wind | Canada | 2026-12-29 16:29 | 2026-12-29 16:31 | [f6653c20](https://stellar.expert/explorer/testnet/tx/f6653c20c344e959139f313b473a922674ce3ca2384adcf4187d6ac6e904680d) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 16:29 | 2026-12-29 16:31 | [863f6980](https://stellar.expert/explorer/testnet/tx/863f6980f88bbf3d3838cee727c2a07089595836d9d0043d2f495b76932fd3c7) |
| winter storm, Severe | Snow or ice | Canada | 2026-12-29 16:29 | 2026-12-29 16:31 | [a1d8b200](https://stellar.expert/explorer/testnet/tx/a1d8b20049357b9806d814d1bfb7f85c4ef324a3e57667856da91601c8cc6db0) |
| winter storm, Moderate | Snow or ice | Canada | 2026-12-29 16:29 | 2026-12-29 16:30 | [7cd09d75](https://stellar.expert/explorer/testnet/tx/7cd09d754881ccd7518bf567aa5f0bf821cccb6c0389edfd8a18bb2e008301d2) |
| coastal flooding, Moderate | Flood | Canada | 2026-12-29 16:27 | 2026-12-29 16:29 | [54912a06](https://stellar.expert/explorer/testnet/tx/54912a06f359f245b734836f32fac3843b5bb6b6579c46916f20f6493774afea) |
| coastal flooding, Severe | Flood | Canada | 2026-12-29 16:27 | 2026-12-29 16:29 | [99c4516a](https://stellar.expert/explorer/testnet/tx/99c4516ac60e016f5add10e73270a968f45157b41053ad80bbca254aa6a2ac5c) |
