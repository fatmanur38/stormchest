# Live run

Written by `npm run evidence` from the logs in [runs/](../runs). The alerts are real. The homes, donors and money are invented, on Stellar testnet. The same numbers are in [evidence.json](evidence.json).

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-29T12:42:33.631Z |
| Countries we can read, with a signature the contract checks | 28 |
| Countries whose alerts arrived during the run | 15 |
| Countries with an automatic payment | 9 |
| Alert messages accepted | 434, holding 463 blocks |
| Separate disasters among them, counted since version 2 | 108 |
| Withdrawals and early endings recorded | 77 |
| Invented homes enrolled now | 370 |
| Automatic payments | 37 to 29 invented homes, for 13 alerts, together 185 test XLM |
| From the agency's own timestamp to Stellar, median of 359 alerts sent during the run | 1.9 min |
| Of that, from our program reading the file to the ledger | 5 s |
| From the record on Stellar to a payment, median | 15 s |
| From the agency's timestamp to a payment, median | 76 s |
| Fee to record an alert, median | 0.047 XLM at most, before the unused part is refunded. The largest: 0.338 XLM |
| Alert blocks since version 2, by danger and severity | 322, of which 49 severe or worse, and 42 of those about a danger to homes on land |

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
| fishers | Benghazi and 2 more | أمطار | Heavy rain | the alert is about a danger this chest does not pay for |
| homes-world | Benghazi and 2 more | أمطار | Heavy rain | the alert is milder than the chest’s rule |
| homes-world | Bocas del Toro | Viento y oleajes en el Caribe | Danger at sea | the alert is about a danger this chest does not pay for |
| fishers | Taolagnaro | High seas | Danger at sea | the home was enrolled after the disaster began |

## What went wrong or was left out

| What | Why | Times |
|---|---|---|
| left out | mild, over, or without an area | 1148 |
| left out | Test, Public | 115 |
| left out | withdraws nothing recorded | 111 |
| feed unreachable | fetch failed | 59 |
| already paid | this home already has its payment for this alert chain | 23 |
| left out | update without a block in force | 11 |
| needed after all | what it retires is now on Stellar | 10 |
| too large | over 120,000 bytes | 9 |
| payment waiting | this home was paid too recently | 8 |
| will try again | failed on ledger | 3 |
| payment refused | the alert has expired | 3 |
| feed unreachable | HTTP 500 | 1 |

## Latest alerts

| Alert | Hazard | Country | Agency sent | On Stellar | Transaction |
|---|---|---|---|---|---|
| wind, Moderate | Strong wind | Canada | 2026-12-29 12:31 | 2026-12-29 12:42 | [deff1c65](https://stellar.expert/explorer/testnet/tx/deff1c65f25e28646f54a46cd781b52d665639b503a4918d384af970a378e9e4) |
| wind, Minor | Strong wind | Canada | 2026-12-29 12:22 | 2026-12-29 12:42 | [aebe0b2b](https://stellar.expert/explorer/testnet/tx/aebe0b2b8269efc03a1dee8402b7dcba25579e383daa2098dd64d1d04cf10b72) |
| coastal flooding, Moderate | Flood | Canada | 2026-12-29 10:54 | 2026-12-29 12:42 | [5440c3bb](https://stellar.expert/explorer/testnet/tx/5440c3bbf74c34d423afc4f3a37e96368c404bdb70c892255992e28d9dc88ca2) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 10:48 | 2026-12-29 12:42 | [fd0f994d](https://stellar.expert/explorer/testnet/tx/fd0f994d6edf37a3d6eb9f33e0998e8e60f933c06565090d3a5d77d8d44cb1d0) |
| blizzard, Moderate | Snow or ice | Canada | 2026-12-29 10:35 | 2026-12-29 12:42 | [311dcfe4](https://stellar.expert/explorer/testnet/tx/311dcfe4502689d39a0d0904d3e85ad7e347b5f129364eb8e8dc1ea44dce5d11) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 10:34 | 2026-12-29 12:42 | [6aab707f](https://stellar.expert/explorer/testnet/tx/6aab707fffd56b18d02098b3380cad34832aecd18bc69e8db6941d9107bcfc29) |
| winter storm, Moderate | Snow or ice | Canada | 2026-12-29 10:24 | 2026-12-29 12:41 | [554f5315](https://stellar.expert/explorer/testnet/tx/554f53157a201b0ba3b480663d1117151115d9fdf1ee1f306695095eafc19d17) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 10:17 | 2026-12-29 12:41 | [aac950b8](https://stellar.expert/explorer/testnet/tx/aac950b8e37dc18f84ca42ccb228b34678385b82aa06e390804bd5a0011111ee) |
| snowfall, Moderate | Snow or ice | Canada | 2026-12-29 10:03 | 2026-12-29 12:41 | [96c31653](https://stellar.expert/explorer/testnet/tx/96c31653eb2c55ee615eaf53281adcdf103e00199f34a83ff72064c067708c11) |
| snowfall, Moderate | Snow or ice | Canada | 2026-12-29 10:00 | 2026-12-29 12:41 | [032485f8](https://stellar.expert/explorer/testnet/tx/032485f897ef8193af9570390933c7dbeca328a49f0b89622102caf241fe3ec1) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 09:58 | 2026-12-29 12:41 | [fb23b175](https://stellar.expert/explorer/testnet/tx/fb23b175eb14c48bb99080d25b1fddaf9d27430a2e5cc8f9b710b9c9a3f3d88d) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 09:57 | 2026-12-29 12:41 | [45fdeb40](https://stellar.expert/explorer/testnet/tx/45fdeb4046fe6f91c0c0cd8157fcd5f99742741844eb8db1b6f755d546d76e98) |
| winter storm, Moderate | Snow or ice | Canada | 2026-12-29 09:54 | 2026-12-29 12:41 | [9ee94bb1](https://stellar.expert/explorer/testnet/tx/9ee94bb180c33e711cb0ea19ba1bb385301270396dec93bf00593a21d12c3045) |
| winter storm, Severe | Snow or ice | Canada | 2026-12-29 09:52 | 2026-12-29 12:41 | [367f4202](https://stellar.expert/explorer/testnet/tx/367f4202304982f3338a8db71114ef342ef6118668293620f0727726ca653a8b) |
| freezing rain, Moderate | Snow or ice | Canada | 2026-12-29 09:49 | 2026-12-29 12:41 | [bef0f766](https://stellar.expert/explorer/testnet/tx/bef0f76679215c817fe7a697fa85ad18b11bb4a17ee53726a7991bf219de9d0f) |
| winter storm, Severe | Snow or ice | Canada | 2026-12-29 09:48 | 2026-12-29 12:41 | [5f44dcd7](https://stellar.expert/explorer/testnet/tx/5f44dcd7bb8b1b560f65b3d97399691dd0b8e535bf5f9814bdc9adea656cddd5) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 09:34 | 2026-12-29 12:41 | [42d1a896](https://stellar.expert/explorer/testnet/tx/42d1a8967f4fcdb24bfd5f2311932be0220539533d20791bf3db695a2f4c64b4) |
| freezing rain, Moderate | Snow or ice | Canada | 2026-12-29 09:24 | 2026-12-29 12:41 | [9484f98c](https://stellar.expert/explorer/testnet/tx/9484f98c799138ea1c7117cecca694dc3b35de0ea19427b1442f6aac6e3b3233) |
| snowfall, Moderate | Snow or ice | Canada | 2026-12-29 09:21 | 2026-12-29 12:40 | [a46e21ed](https://stellar.expert/explorer/testnet/tx/a46e21eddf39f70e754c2990511922dae2ae8b25cb38bcd6ad7212b656343f72) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 09:15 | 2026-12-29 12:40 | [15a92b36](https://stellar.expert/explorer/testnet/tx/15a92b365895bb542f4e278038830f6990f43ee5f0d07a5c2caecc5202ff02d9) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 09:14 | 2026-12-29 12:40 | [6b1a8f6c](https://stellar.expert/explorer/testnet/tx/6b1a8f6c4cf53bbf90b327b5efc5e50be772613ca32c885204bfbcbe978e3fa0) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 09:14 | 2026-12-29 12:40 | [1efd566c](https://stellar.expert/explorer/testnet/tx/1efd566c27e83e69f88b0f912efa4113981d4ca79d5c83c4b25dfbdd9e11cd01) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 09:07 | 2026-12-29 12:40 | [54843f65](https://stellar.expert/explorer/testnet/tx/54843f65b8286ffcafed62e5c6bda4962203bdc48f3bc66c011e0b6d6fac1b28) |
| wind, Moderate | Strong wind | Canada | 2026-12-29 09:06 | 2026-12-29 12:40 | [efb80c5a](https://stellar.expert/explorer/testnet/tx/efb80c5a09bf6446860311f656823cfee4e548f523f5d50b6ced95d7eeae98a7) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-29 09:06 | 2026-12-29 12:40 | [997902be](https://stellar.expert/explorer/testnet/tx/997902beeddb325f2fffb11c604a97e80f02cae53d12dd82f486f38749d7c172) |
