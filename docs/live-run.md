# Live run

Written by `npm run evidence` from the logs in [runs/](../runs). The alerts are real. The homes, donors and money are invented, on Stellar testnet. The same numbers are in [evidence.json](evidence.json).

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-30T22:00:12.171Z |
| Countries we can read, with a signature the contract checks | 29 |
| Countries whose alerts arrived during the run | 15 |
| Countries with an automatic payment | 10 |
| Alert messages accepted | 649, holding 698 blocks |
| Separate disasters among them, counted since version 2 | 146 |
| Withdrawals and early endings recorded | 162 |
| Invented homes enrolled now | 380 |
| Automatic payments | 53 to 45 invented homes, for 16 alerts, together 265 test XLM |
| From the agency's own timestamp to Stellar, median of 599 alerts sent during the run | 1.9 min |
| Of that, from our program reading the file to the ledger | 5 s |
| From the record on Stellar to a payment, median | 15 s |
| From the agency's timestamp to a payment, median | 76 s |
| Fee to record an alert, median | 0.053 XLM at most, before the unused part is refunded. The largest: 0.338 XLM |
| Alert blocks since version 2, by danger and severity | 557, of which 73 severe or worse, and 66 of those about a danger to homes on land |

A message can hold several blocks, for several areas or languages. They are not separate disasters.

## Payments

| Version | Home | Alert | Agency sent | Recorded | Paid | Transaction |
|---|---|---|---|---|---|---|
| 4 | Makkovik, Canada | orange warning - winter storm - in effect | 2026-12-30 09:06 | 2026-12-30 09:08 | 2026-12-30 09:09 | [1e7b68a4](https://stellar.expert/explorer/testnet/tx/1e7b68a455387723aac500a0eed0198b52826aa1a35142c3ded70c23fff16051) |
| 4 | Tomás Romero Pereira, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:41 | [53d3eaa8](https://stellar.expert/explorer/testnet/tx/53d3eaa80654396c1e8280c0ce4cd542fef63623446ded86d2c07b9ed6a809bb) |
| 4 | San Isidro de Curuguaty, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:41 | [6fe74ce4](https://stellar.expert/explorer/testnet/tx/6fe74ce44a17f7e3d2b3315625748a5446f28ce8409b5713db66be13842a065a) |
| 4 | Salto del Guairá, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:41 | [61ce1c7a](https://stellar.expert/explorer/testnet/tx/61ce1c7a596cf07a0e665e0abe6759f476d2027d8c6cb6da05483df200f65c1b) |
| 4 | Caazapa, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:41 | [682c632d](https://stellar.expert/explorer/testnet/tx/682c632de0c5fa787833c7dac509944ee9e87aad7543fb86fd9fe60703829deb) |
| 4 | Villarrica, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:41 | [ebc3afb5](https://stellar.expert/explorer/testnet/tx/ebc3afb548f404bc64036a791aa614fbf194f652d72853ddf5f836d6eb256336) |
| 4 | San Pedro, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:41 | [0bee6679](https://stellar.expert/explorer/testnet/tx/0bee66794ea9f1c3562138870c9f0b359cca4815e2171ddfd2390bb876134d7b) |
| 4 | Filadelfia, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:41 | [b904db5f](https://stellar.expert/explorer/testnet/tx/b904db5ff340ba5c5fb725c37402d9ccd0e2efae664cc7bcef813482df41e0bc) |
| 4 | Pilar, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:41 | [2920c47f](https://stellar.expert/explorer/testnet/tx/2920c47f8a13e8abccc41c723529f02b0f358f1ad069996185b57cfb3c263d85) |
| 4 | Concepcion, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:41 | [3feca8e6](https://stellar.expert/explorer/testnet/tx/3feca8e6fc179f8709ac99ca92966e9e434a337d706115cdb915f78599e08cf8) |
| 4 | Encarnacion, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:40 | [2a8389e2](https://stellar.expert/explorer/testnet/tx/2a8389e25ad0a48495c891d197d75100030026b8ce34746c7372d015d65a90db) |
| 4 | Ciudad del Este, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:40 | [693ded2d](https://stellar.expert/explorer/testnet/tx/693ded2d16cee5e9043c86ebe47c75fc3642f7b9f08fa830e2eb5d9080cadacb) |
| 4 | Asuncion, Paraguay | Sistemas de tormentas | 2026-12-29 23:39 | 2026-12-29 23:40 | 2026-12-29 23:40 | [65d8ffc9](https://stellar.expert/explorer/testnet/tx/65d8ffc9b822951184741ab1fff0e38dba18eab316a375efcc0f11498c920812) |
| 4 | Noro, Solomon Islands | HEAVY RAIN WARNING NUMBER THREE:ORANGE ALERT | 2026-12-29 20:31 | 2026-12-29 20:32 | 2026-12-29 20:32 | [a9a5e8b8](https://stellar.expert/explorer/testnet/tx/a9a5e8b844d9661517152905b4470548f360b286a786d28fdaede947be506593) |
| 4 | Auki, Solomon Islands | HEAVY RAIN WARNING NUMBER THREE:ORANGE ALERT | 2026-12-29 20:31 | 2026-12-29 20:32 | 2026-12-29 20:32 | [f463d8ac](https://stellar.expert/explorer/testnet/tx/f463d8aca5a98363811c7bfb2420cf798660e5158306c19c5e779a060e2b3bfc) |
| 4 | Gizo, Solomon Islands | HEAVY RAIN WARNING NUMBER THREE:ORANGE ALERT | 2026-12-29 20:31 | 2026-12-29 20:32 | 2026-12-29 20:32 | [f0583d45](https://stellar.expert/explorer/testnet/tx/f0583d458b739cee6c4d618b0d9620d6d748fe6265de8303d2cf37b6829aa0f2) |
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

Version 1 did not look at the hazard or at when the disaster began. The versions after it refuse the alerts it paid on: Belize warned small boats, Jordan warned of fog without a hazard code, and in Libya the rain had begun before the homes were enrolled. `npm run judge:replay` shows all three with the original messages. Version 2 paid two fishing families for a warning to small boats, which is what that chest is for. Version 3 made eight wrong payments on 28 December: three for a marine warning filed under a code for snow, and five for a forecast the homes had already been paid for. Version 4 refuses all eight, see [the recorded messages, replayed](replay-all.md).

## Homes under a severe alert that were not paid

| Chest | Homes | Alert | Hazard | Why |
|---|---|---|---|---|
| fishers | Gizo | Heavy Rain | Heavy rain | the alert is about a danger this chest does not pay for |
| fishers | Gizo | Heavy Rain | Heavy rain | the alert is about a danger this chest does not pay for |
| homes-canada | Channel-Port aux Basques | wind | Strong wind | the home was enrolled after the disaster began |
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

## What went wrong or was left out

| What | Why | Times |
|---|---|---|
| left out | mild, over, or without an area | 1229 |
| left out | Test, Public | 133 |
| left out | withdraws nothing recorded | 111 |
| feed unreachable | fetch failed | 61 |
| already paid | this home already has its payment for this alert chain | 38 |
| needed after all | what it retires is now on Stellar | 13 |
| left out | update without a block in force | 11 |
| too large | over 120,000 bytes | 11 |
| payment waiting | this home was paid too recently | 8 |
| will try again | failed on ledger | 3 |
| payment refused | the alert has expired | 3 |
| payment refused | a warning this home was already paid for is still running | 3 |
| feed unreachable | HTTP 500 | 1 |

## Latest alerts

| Alert | Hazard | Country | Agency sent | On Stellar | Transaction |
|---|---|---|---|---|---|
| wind, Minor | Strong wind | Canada | 2026-12-30 21:40 | 2026-12-30 21:42 | [a8db7672](https://stellar.expert/explorer/testnet/tx/a8db7672ed896d66b9b8ab329168ccd8d1a9973f822e43034b3ba1218f21cc7b) |
| wind, Minor | Strong wind | Canada | 2026-12-30 21:40 | 2026-12-30 21:42 | [618c04ca](https://stellar.expert/explorer/testnet/tx/618c04cab22c78ba0cd761af2ebc09f1a1b52904c95a6f5daa320b026eb7acf1) |
| wind, Minor | Strong wind | Canada | 2026-12-30 21:40 | 2026-12-30 21:41 | [fde62cb8](https://stellar.expert/explorer/testnet/tx/fde62cb868dc2d404c61b339da46114ce871d601e4ccf8bb0dcd271d2c167e32) |
| coastal flooding, Minor | Flood | Canada | 2026-12-30 21:19 | 2026-12-30 21:21 | [5cf26016](https://stellar.expert/explorer/testnet/tx/5cf26016e1617b45e2a4dc0af545bbbaec3d3672be98c0c2f3154593987a5e72) |
| fog, Moderate |  | Canada | 2026-12-30 21:17 | 2026-12-30 21:19 | [e06db7ec](https://stellar.expert/explorer/testnet/tx/e06db7ecc64323a67517e23457a900746e0cfdadb38b6ff9edbfedd8c8089e1e) |
| blowing snow, Moderate | Snow or ice | Canada | 2026-12-30 21:16 | 2026-12-30 21:18 | [5f628ccc](https://stellar.expert/explorer/testnet/tx/5f628ccc3f6d98007b82ca75d3cd6cba55440f74649cad4c6572ed8f58464799) |
| snowfall, Moderate | Snow or ice | Canada | 2026-12-30 21:02 | 2026-12-30 21:05 | [d5b75c72](https://stellar.expert/explorer/testnet/tx/d5b75c721702aee7b9163b231e5bf7fba7328e211ac74ed6275c01efbdf526e4) |
| snowfall, Moderate | Snow or ice | Canada | 2026-12-30 20:58 | 2026-12-30 20:59 | [bfe0c3f1](https://stellar.expert/explorer/testnet/tx/bfe0c3f11ff3827f26a2463f3047807495ae4eb7b76d95afd722f35de35d1c9c) |
| wind, Moderate | Strong wind | Canada | 2026-12-30 20:25 | 2026-12-30 20:27 | [0b1edadf](https://stellar.expert/explorer/testnet/tx/0b1edadf57d4121db81f72adc3293b5c83be7a99b1fffa302a495182fcc01fca) |
| blizzard, Moderate | Snow or ice | Canada | 2026-12-30 20:25 | 2026-12-30 20:27 | [c6dc70bd](https://stellar.expert/explorer/testnet/tx/c6dc70bd0406efed1b43bb5d5beee4297461e7aa02fe76ef012b6d0a4e250213) |
| snowfall, Moderate | Snow or ice | Canada | 2026-12-30 19:53 | 2026-12-30 19:57 | [1b10c12e](https://stellar.expert/explorer/testnet/tx/1b10c12eef053bbbfc01046aff88c099403984173b467f826ccd233a63c21c78) |
| wind, Moderate | Strong wind | Canada | 2026-12-30 19:51 | 2026-12-30 19:53 | [b637b4c6](https://stellar.expert/explorer/testnet/tx/b637b4c6b905fd494defe00680f1cb13a560dec1781bc44b2caef57032b432c9) |
| wind, Moderate | Strong wind | Canada | 2026-12-30 19:50 | 2026-12-30 19:53 | [c1ce1902](https://stellar.expert/explorer/testnet/tx/c1ce1902a496917766535f7ff9fde5ade28342be0fdfcb05bafbe4e8c01c9a7a) |
| wind, Moderate | Strong wind | Canada | 2026-12-30 19:49 | 2026-12-30 19:52 | [ed851d76](https://stellar.expert/explorer/testnet/tx/ed851d76e51a53699f841ec6e4b9bacece6718f832199cf0813c231548d13f15) |
| wind, Minor | Strong wind | Canada | 2026-12-30 19:49 | 2026-12-30 19:52 | [2a49c11b](https://stellar.expert/explorer/testnet/tx/2a49c11b1f87ae0db35c12df12030185a7b900c636a8ced49f8e92a08b89203c) |
| wind, Moderate | Strong wind | Canada | 2026-12-30 19:49 | 2026-12-30 19:52 | [4c9dd97c](https://stellar.expert/explorer/testnet/tx/4c9dd97cf93eb2cf4bc7438dbb222f985a08912652358e3cd1dc949e5431605f) |
| snowfall, Moderate | Snow or ice | Canada | 2026-12-30 19:49 | 2026-12-30 19:50 | [87376c2a](https://stellar.expert/explorer/testnet/tx/87376c2aeacf41ae2d56f2a99661fb29893becaa9b4df51713cba0225a6dc8e7) |
| weather, Moderate |  | Canada | 2026-12-30 19:46 | 2026-12-30 19:49 | [21b992c7](https://stellar.expert/explorer/testnet/tx/21b992c7dc6aaf27ca9f25477e5f333208d5cf62401d897c94e6e8268895cabe) |
| blowing snow, Moderate | Snow or ice | Canada | 2026-12-30 19:45 | 2026-12-30 19:48 | [8dd0ab84](https://stellar.expert/explorer/testnet/tx/8dd0ab84e83f4420565c4366b2bcfaacfbce67312cec61845a4ba32ece1b5447) |
| winter storm, Severe | Snow or ice | Canada | 2026-12-30 19:44 | 2026-12-30 19:47 | [3b29f1e4](https://stellar.expert/explorer/testnet/tx/3b29f1e4f21148187523ee7bc72ae5fadc29d3ad73a586f18fbbe67f165d0d99) |
| winter storm, Moderate | Snow or ice | Canada | 2026-12-30 19:44 | 2026-12-30 19:46 | [d6358242](https://stellar.expert/explorer/testnet/tx/d6358242fb102d573aeb5c68588a5bf5bb5eddc71d410e43d9f108d6cbcf3602) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-30 19:42 | 2026-12-30 19:45 | [bda30856](https://stellar.expert/explorer/testnet/tx/bda308569873d9d2760d6a80a75d1aef2eceb93972da48654256eaf3698a5068) |
| snowfall, Minor | Snow or ice | Canada | 2026-12-30 19:21 | 2026-12-30 19:22 | [fb465e90](https://stellar.expert/explorer/testnet/tx/fb465e908a133df9fd8717847b1cf2e16ad478cfbbccfdbb4b47856b8f3b793b) |
| wind, Moderate | Strong wind | Canada | 2026-12-30 19:19 | 2026-12-30 19:22 | [c531ed67](https://stellar.expert/explorer/testnet/tx/c531ed675ec15ec8b118cfbc3c2011ae8cf86fde5c5994c5e817960970020eea) |
| rainfall, Moderate | Heavy rain | Canada | 2026-12-30 19:19 | 2026-12-30 19:21 | [541d432d](https://stellar.expert/explorer/testnet/tx/541d432d7c16e65c8a970d785e988f5a286953230fc9087bf7ce7459138bc0a0) |
