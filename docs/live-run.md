# Live run

Written by `npm run evidence` from the logs in [runs/](../runs). The alerts are real. The homes, donors and money are invented, on Stellar testnet. The same numbers are in [evidence.json](evidence.json).

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-26T20:39:42.167Z |
| Countries we can read, with a signature the contract checks | 28 |
| Countries whose alerts arrived during the run | 10 |
| Countries with an automatic payment | 3 |
| Alert messages accepted | 216, holding 240 blocks |
| Separate disasters among them, counted since version 2 | 48 |
| Withdrawals and early endings recorded | 25 |
| Invented homes enrolled now | 370 |
| Automatic payments | 8 to 8 invented homes, for 4 alerts, together 40 test XLM |
| From the agency's own timestamp to Stellar, median of 136 alerts sent during the run | 1.9 min |
| Of that, from our program reading the file to the ledger | 3 s |
| From the record on Stellar to a payment, median | 8 s |
| From the agency's timestamp to a payment, median | 63 s |
| Fee to record an alert, median | 0.034 XLM at most, before the unused part is refunded. The largest: 0.32 XLM |
| Alert blocks since version 2, by danger and severity | 99, of which 22 severe or worse, and 15 of those about a danger to homes on land |

A message can hold several blocks, for several areas or languages. They are not separate disasters.

## Payments

| Version | Home | Alert | Agency sent | Recorded | Paid | Transaction |
|---|---|---|---|---|---|---|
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
| left out | mild, over, or without an area | 785 |
| left out | withdraws nothing recorded | 84 |
| left out | Test, Public | 60 |
| feed unreachable | fetch failed | 57 |
| left out | update without a block in force | 11 |
| needed after all | what it retires is now on Stellar | 9 |
| will try again | failed on ledger | 3 |
| feed unreachable | HTTP 500 | 1 |

## Latest alerts

| Alert | Hazard | Country | Agency sent | On Stellar | Transaction |
|---|---|---|---|---|---|
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 20:37 | 2026-12-26 20:39 | [86482b19](https://stellar.expert/explorer/testnet/tx/86482b1900910923d6307e3849589e62996038486782e507a3334c398de4ce48) |
| snow squall, Minor | Snow or ice | Canada | 2026-12-26 20:32 | 2026-12-26 20:34 | [b8d8f55d](https://stellar.expert/explorer/testnet/tx/b8d8f55dc24d3309c69ce986fa7f8421f1ac3841183fb2c8f53629092b79d44b) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 20:32 | 2026-12-26 20:34 | [54b67449](https://stellar.expert/explorer/testnet/tx/54b67449268ed91c6a1ac2eef779850de3f65a9bb26b4a640cecb54e42fd7b91) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 20:31 | 2026-12-26 20:32 | [5d63b7af](https://stellar.expert/explorer/testnet/tx/5d63b7af4497198872cfe7b826f2ca2f778e5d1b821d8d7178fd57ea14d686fb) |
| snow squall, Minor | Snow or ice | Canada | 2026-12-26 20:31 | 2026-12-26 20:32 | [e8cb592a](https://stellar.expert/explorer/testnet/tx/e8cb592a6e2559e77d20e9bd826942963182e9eaa852b8012b5406b6e76aef93) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 20:31 | 2026-12-26 20:32 | [375ef34b](https://stellar.expert/explorer/testnet/tx/375ef34bc2bac6a3954172588e0f20429d47d7e81465fc9342e9930055dc89d0) |
| winter storm, Moderate | Snow or ice | Canada | 2026-12-26 20:00 | 2026-12-26 20:02 | [602a98ad](https://stellar.expert/explorer/testnet/tx/602a98ade19cdb47d73dc57e2465d663aa813ebab5a85044e52898c7a643b4c3) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 19:19 | 2026-12-26 19:20 | [361d6d15](https://stellar.expert/explorer/testnet/tx/361d6d15e276dd8a622c01cc5ef42f38909708083f5faf9801f7427c78fe7cec) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 19:16 | 2026-12-26 19:18 | [455615cf](https://stellar.expert/explorer/testnet/tx/455615cf1c174b3117b13630138891fd34d0d1cdb0ce67ecb7940a8883919e20) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 19:14 | 2026-12-26 19:15 | [f6343159](https://stellar.expert/explorer/testnet/tx/f634315950ac5ba89254d53f09712b6d0cd51865de6c2b0825bc021d2665bd8b) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 19:14 | 2026-12-26 19:15 | [cadf22f2](https://stellar.expert/explorer/testnet/tx/cadf22f213a26e0477d611857f4284f8dc73fcdc717a672c6a02187f95a6af79) |
| coastal flooding, Moderate | Flood | Canada | 2026-12-26 18:28 | 2026-12-26 18:30 | [40d8dfeb](https://stellar.expert/explorer/testnet/tx/40d8dfeb6370012f7958e0ee01b7e205635ea6fb527ca899a89a54f16e0cf823) |
| high seas, Moderate | Danger at sea | Belize | 2026-12-26 17:56 | 2026-12-26 18:15 | [8f22f2dd](https://stellar.expert/explorer/testnet/tx/8f22f2ddeb22cc4da0efb2bd17953627d5f6587193d5d839993fd44bfcd9ba77) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 16:27 | 2026-12-26 18:15 | [c789c370](https://stellar.expert/explorer/testnet/tx/c789c370078f40cfabf53f754ba4c6d0fc0e61b760953731977e30ddb2007408) |
| blizzard, Severe | Snow or ice | Canada | 2026-12-26 14:39 | 2026-12-26 18:14 | [59132384](https://stellar.expert/explorer/testnet/tx/5913238414289a5f448ad9a6bfbbd777a4d44b02673416618afbbbf3a35e8428) |
| blowing snow, Moderate | Snow or ice | Canada | 2026-12-26 11:55 | 2026-12-26 18:14 | [c715e4b1](https://stellar.expert/explorer/testnet/tx/c715e4b1ae687c984e2e20a2da14138bb7b7a7bd82c0f3db3ab4ecad25cc0fc3) |
| coastal flooding, Moderate | Flood | Canada | 2026-12-26 11:51 | 2026-12-26 18:14 | [bb463586](https://stellar.expert/explorer/testnet/tx/bb463586a105674d58469db0141375a71001c9a0bdd473cd9ee1abd86854ef53) |
| high water level, Moderate | Flood | Canada | 2026-12-26 11:45 | 2026-12-26 18:14 | [eba0dcb7](https://stellar.expert/explorer/testnet/tx/eba0dcb738809ece81866acd1de6d95994f2fa9c08390b701b48b026e518a4e2) |
| coastal flooding, Moderate | Flood | Canada | 2026-12-26 11:44 | 2026-12-26 18:14 | [70e7155e](https://stellar.expert/explorer/testnet/tx/70e7155ef01f1bb3b40d625f2ef3a59e68b1fc55804f8d24f8e5ccbcbacdeb88) |
| coastal flooding, Severe | Flood | Canada | 2026-12-26 11:39 | 2026-12-26 18:14 | [cfd6aafb](https://stellar.expert/explorer/testnet/tx/cfd6aafb614bbbe9337eb02c0007aae79627f08c56fafa790f53aec93cbaf281) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:33 | 2026-12-26 18:14 | [3e44f410](https://stellar.expert/explorer/testnet/tx/3e44f4101515ad79e39b1ff087c386677e45b63deba956eb715afd3e3bbf8bd3) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:30 | 2026-12-26 18:14 | [c09ecae3](https://stellar.expert/explorer/testnet/tx/c09ecae3f5ef4c178b7246f49758a273b44979a99fde396eaa9d1dbc527db84a) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:28 | 2026-12-26 18:14 | [1c5b2a64](https://stellar.expert/explorer/testnet/tx/1c5b2a64d112e18b4ad3fbb10f4f61e663f3cc60d21e840d2ef5223fbb92377f) |
| storm surge, Moderate | Flood | Canada | 2026-12-26 11:25 | 2026-12-26 18:14 | [128be71a](https://stellar.expert/explorer/testnet/tx/128be71aa909c31e360f85e9b3380b3b2582384506727bb7d23a830750a2b464) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:22 | 2026-12-26 18:14 | [2db3188e](https://stellar.expert/explorer/testnet/tx/2db3188e429da97361425ba527ef9ad12ce5cfe608d59dc3a2131e55a68b1878) |
