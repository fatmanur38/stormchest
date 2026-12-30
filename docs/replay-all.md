# Recorded messages, replayed

Written by `npm run replay:all -- --save`. It takes about a minute, needs no network, and runs in CI on every push.

Our programs put **445 real messages** on Stellar between 2026-12-25 and 2026-12-29. Here all of them are played again in the same order and at the same moments, on the compiled code of version 3 and of version 4, against the 380 invented homes of the standing chests. The homes are enrolled on 1 November, so that no message is too early. The signatures are checked again. The last of them reached Stellar on 2026-12-29 at 10:57 UTC. Those that came later are not here, among them the three warnings version 4 has paid on so far, which [we read by hand](evidence.md#the-fourth-version).

| | Version 3 | Version 4 |
|---|---|---|
| Payments | 76 | 68 |
| Right | 64 | 64 |
| Debatable | 4 | 4 |
| **Wrong** | **8** | **0** |
| For another country's warning | 2 | 0 |
| While a warning the home was already paid for still ran | 5 | 0 |

The last two rows are counted from the messages. Right, debatable and wrong are our own opinion after reading each title. No meteorologist has checked it. The 8 wrong payments are the ones version 3 really made on testnet on 28 December. We wrote the new rules after seeing them, so this table shows that the rules fix those cases without losing a right payment. It does not show how often the rules will err on messages nobody has seen yet.

## Does the contract read what the message says?

The contract reads the signed XML with a small parser of its own. In this run the program also reads every message with an ordinary XML parser and compares danger, severity, urgency, certainty, both times, the country and every corner of every area. All 461 blocks that were in force when they arrived were read alike.

## Payments by message

| Message | From | Danger as read by version 4 | Chest | Version 3 | Version 4 | Our opinion |
|---|---|---|---|---|---|---|
| [Temperaturas elevadas](https://cap-sources.s3.amazonaws.com/py-dmh-es/2026-12-22-03-01-28.xml) | Paraguay | Extreme heat | homes-world | 7 | 7 | right |
| [Temperaturas elevadas](https://cap-sources.s3.amazonaws.com/py-dmh-es/2026-12-22-03-03-49.xml) | Paraguay | Extreme heat | homes-world | 1 | 1 | right |
| [Heavy swell](https://cap-sources.s3.amazonaws.com/mg-meteo-en/2026-12-23-11-52-22.xml) | Madagascar | Danger at sea | fishers | 1 | 1 | right |
| [امطار غزيرة  متوقعة على مناطق الشمال الشرقى](https://cap-sources.s3.amazonaws.com/ly-nmc-ar/2026-12-25-05-55-17.xml) | Libya | Heavy rain | homes-world | 3 | 3 | right |
| [Patrón ventoso este fin de semana por la influencia del empuje frío #9](https://cap-sources.s3.amazonaws.com/cr-imn-es/2026-12-25-15-33-06.xml) | Costa Rica | Strong wind | homes-world | 4 | 4 | right |
| [orange warning - blizzard - in effect](http://capcp2.naad-adna.pelmorex.com/2026-12-25/2026_12_25T16_41_38_00_00Iurn_oid_2.49.0.1.124.3266472541.2026.xml) | Canada | Snow or ice | homes-canada | 1 | 1 | right |
| [SMALL CRAFT WARNING](https://cap-sources.s3.amazonaws.com/bz-nms-en/2026-12-25-17-34-24.xml) | Belize | Strong wind, Danger at sea | fishers | 2 | 2 | right |
| [CONDICIONES VENTOSAS](https://cap-sources.s3.amazonaws.com/pa-imhpa-es/2026-12-25-18-04-19.xml) | Panama | Strong wind | homes-world | 4 | 4 | right |
| [CONDICIONES VENTOSAS](https://cap-sources.s3.amazonaws.com/pa-imhpa-es/2026-12-25-18-04-19.xml) | Panama | Strong wind | fishers | 1 | 1 | right |
| [orange warning - snow squall - in effect](http://capcp2.naad-adna.pelmorex.com/2026-12-25/2026_12_25T18_14_34_00_00Iurn_oid_2.49.0.1.124.3274866264.2026.xml) | Canada | Snow or ice | homes-canada | 1 | 1 | right |
| [orange warning - rainfall - in effect](http://capcp2.naad-adna.pelmorex.com/2026-12-25/2026_12_25T19_24_03_00_00Iurn_oid_2.49.0.1.124.1651930146.2026.xml) | Canada | Heavy rain | homes-canada | 1 | 1 | right |
| [orange warning - freezing rain - in effect](http://capcp2.naad-adna.pelmorex.com/2026-12-25/2026_12_25T19_56_16_00_00Iurn_oid_2.49.0.1.124.3164365754.2026.xml) | Canada | Snow or ice | homes-canada | 1 | 1 | right |
| [Sistemas de tormentas](https://cap-sources.s3.amazonaws.com/py-dmh-es/2026-12-25-19-56-33.xml) | Paraguay | Storm or tornado | homes-world | 11 | 11 | right |
| [orange warning - blizzard - in effect](http://capcp2.naad-adna.pelmorex.com/2026-12-25/2026_12_25T20_22_12_00_00Iurn_oid_2.49.0.1.124.3271076683.2026.xml) | Canada | Snow or ice | homes-canada | 5 | 5 | right |
| [orange warning - blizzard - in effect](http://capcp2.naad-adna.pelmorex.com/2026-12-25/2026_12_25T20_23_50_00_00Iurn_oid_2.49.0.1.124.1650806164.2026.xml) | Canada | Snow or ice | homes-canada | 1 | 1 | right |
| [orange warning - winter storm - in effect](http://capcp2.naad-adna.pelmorex.com/2026-12-25/2026_12_25T22_08_58_00_00Iurn_oid_2.49.0.1.124.2358751630.2026.xml) | Canada | Snow or ice | homes-canada | 1 | 1 | right |
| [orange warning - coastal flooding - in effect](http://capcp2.naad-adna.pelmorex.com/2026-12-26/2026_12_26T00_31_53_00_00Iurn_oid_2.49.0.1.124.0802373114.2026.xml) | Canada | Flood | homes-canada | 1 | 1 | right |
| [امطار غزيرة  على مناطق الشمال الشرقى مع اجواء باردة](https://cap-sources.s3.amazonaws.com/ly-nmc-ar/2026-12-26-08-12-50.xml) | Libya | Heavy rain | homes-world | 1 | 1 | right |
| [HEAVY RAIN ALERT NUMBER ONE:ORANGE ALERT](https://cap-sources.s3.amazonaws.com/sb-met-en/2026-12-26-22-06-33.xml) | Solomon Islands | Heavy rain | homes-world | 3 | 3 | right |
| [هشدار هواشناسی-سطح نارنجی شماره 81 یکشنبه 1405/10/06](https://cap-sources.s3.amazonaws.com/ir-irimo-fa/2026-12-27-11-24-21.xml) | Iran | Snow or ice | homes-world | 1 | 1 | right |
| [هشدار هواشناسی-سطح نارنجی شماره 81 یکشنبه 1405/10/06](https://cap-sources.s3.amazonaws.com/ir-irimo-fa/2026-12-27-11-24-21.xml) | Iran | Snow or ice | homes-world | 1 | 1 | debatable. The message says heavy snow, and heavy rain in the warm regions. Hoveyzeh is warm, so the danger was real but the code names the other one |
| [LLUVIAS Y TORMENTAS ELÉCTRICAS](https://cap-sources.s3.amazonaws.com/ec-inamhi-es/2026-12-27-22-37-36.xml) | Ecuador | Heavy rain | homes-world | 11 | 11 | right |
| [LLUVIAS Y TORMENTAS ELÉCTRICAS](https://cap-sources.s3.amazonaws.com/ec-inamhi-es/2026-12-27-22-39-04.xml) | Ecuador | Heavy rain | homes-world | 1 | 1 | right |
| [هشدار هواشناسی دریایی-سطح زرد شماره 99 دوشنبه مورخ 1405/10/07(پیرو هشدار هواشناسی دریایی-سطح زرد شماره 98)](https://cap-sources.s3.amazonaws.com/ir-irimo-fa/2026-12-28-07-38-24.xml) | Iran | Snow or ice, Danger at sea | homes-world | 3 | 0 | wrong. A marine warning, filed under a code we read as snow. Two of the homes are in Bahrain and Qatar |
| [HEAVY RAIN WARNING NUMBER TWO:ORANGE ALERT](https://cap-sources.s3.amazonaws.com/sb-met-en/2026-12-28-08-07-48.xml) | Solomon Islands | Heavy rain | homes-world | 3 | 3 | debatable. A second warning two days after the first, which had run out. It may be the same rain |
| [orange warning - Wreckhouse wind - in effect](http://capcp2.naad-adna.pelmorex.com/2026-12-28/2026_12_28T19_20_49_00_00Iurn_oid_2.49.0.1.124.1572987571.2026.xml) | Canada | Strong wind | homes-canada | 1 | 1 | right |
| [LLUVIAS Y TORMENTAS ELÉCTRICAS](https://cap-sources.s3.amazonaws.com/ec-inamhi-es/2026-12-27-22-40-03.xml) | Ecuador | Heavy rain | homes-world | 1 | 0 | wrong. The same forecast in another message without a link, paid while the first still ran |
| [LLUVIAS Y TORMENTAS ELÉCTRICAS](https://cap-sources.s3.amazonaws.com/ec-inamhi-es/2026-12-27-22-43-40.xml) | Ecuador | Heavy rain | homes-world | 4 | 0 | wrong. The same forecast in another message without a link, paid while the first still ran |

## Refusals of a home under a severe warning

| Reason | Version 3 | Version 4 |
|---|---|---|
| the alert has expired | 8 | 4 |
| the alert is milder than the chest’s rule | 25 | 25 |
| the alert is about a danger this chest does not pay for | 37 | 40 |
| the alert names no danger the contract knows | 2 | 2 |
| this home was already paid for this alert chain | 20 | 20 |
| a warning this home was already paid for is still running | 0 | 9 |

The messages are in [fixtures/recorded.jsonl.gz](../fixtures/recorded.jsonl.gz), one per line, with the address each came from and when it reached Stellar. The runner is [scripts/replay-all.js](../scripts/replay-all.js).
