# Live run

Written by `npm run evidence` from the logs in [runs/](../runs). The alerts are real. The homes, donors and money are invented, on Stellar testnet. The same numbers are in [evidence.json](evidence.json).

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-26T13:54:24.816Z |
| Countries we can read, with a signature the contract checks | 28 |
| Countries whose alerts arrived during the run | 10 |
| Countries with an automatic payment | 3 |
| Alert messages accepted | 202, holding 224 blocks |
| Separate disasters among them, counted since version 2 | 44 |
| Withdrawals recorded | 0 |
| Invented homes enrolled now | 182 |
| Automatic payments | 8 to 8 invented homes, for 4 alerts, together 40 test XLM |
| From the agency's own timestamp to Stellar, median of 122 alerts sent during the run | 1.9 min |
| Of that, from our program reading the file to the ledger | 3 s |
| From the record on Stellar to a payment, median | 8 s |
| From the agency's timestamp to a payment, median | 63 s |
| Fee to record an alert, median | 0.032 XLM at most, before the unused part is refunded |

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

Version 1 did not look at the hazard or at when the disaster began. Version 2 refuses the alerts it paid on up to 26 December: Belize warned small boats, Jordan warned of fog without a hazard code, and in Libya the rain had begun before the homes were enrolled. `npm run judge:replay` shows all three with the original messages.

## Homes under a severe alert that were not paid

| Chest | Homes | Alert | Hazard | Why |
|---|---|---|---|---|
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
| left out | mild, over, or without an area | 526 |
| left out | withdraws nothing recorded | 56 |
| feed unreachable | fetch failed | 52 |
| left out | Test, Public | 39 |
| left out | update without a block in force | 11 |
| will try again | failed on ledger | 3 |

## Latest alerts

| Alert | Hazard | Country | Agency sent | On Stellar | Transaction |
|---|---|---|---|---|---|
| blizzard, Minor | Snow or ice | Canada | 2026-12-26 12:50 | 2026-12-26 12:52 | [91b96148](https://stellar.expert/explorer/testnet/tx/91b9614846a3ef081e297f3028421f41bfc5fa02e9f58cb147d4262e232127e0) |
| blizzard, Severe | Snow or ice | Canada | 2026-12-26 12:50 | 2026-12-26 12:52 | [859571b2](https://stellar.expert/explorer/testnet/tx/859571b21df7dc0a17fcbf0809f68e0967ad375aa0244ab8003977282afeca57) |
| blizzard, Minor | Snow or ice | Canada | 2026-12-26 12:47 | 2026-12-26 12:48 | [94c4e718](https://stellar.expert/explorer/testnet/tx/94c4e718c5b514f0b0fc2307752c1acbcf471b1741583761f1360f3837d25dbe) |
| wind, Severe | Strong wind, Danger at sea | Belize | 2026-12-26 12:39 | 2026-12-26 12:39 | [a3332852](https://stellar.expert/explorer/testnet/tx/a333285204751d4f0f4d0089f966280cbc2786f64d17acafba0b3825b3be67db) |
| blowing snow, Moderate | Snow or ice | Canada | 2026-12-26 11:55 | 2026-12-26 11:56 | [ffa4ba71](https://stellar.expert/explorer/testnet/tx/ffa4ba718b7ef46b81dc9a71b816048e8fa485b19e0e2c7482b58f08c5f64013) |
| coastal flooding, Moderate | Flood | Canada | 2026-12-26 11:51 | 2026-12-26 11:53 | [441d0412](https://stellar.expert/explorer/testnet/tx/441d0412324d165cbb57b344f19f711250ce0265d6b511d3a445c30983868f34) |
| high water level, Moderate | Flood | Canada | 2026-12-26 11:45 | 2026-12-26 11:47 | [c1c03b4e](https://stellar.expert/explorer/testnet/tx/c1c03b4e55e6a3cde07ec801caea654d2931998c03c5f2bc63fd5e4e45425ab7) |
| coastal flooding, Moderate | Flood | Canada | 2026-12-26 11:44 | 2026-12-26 11:46 | [3be5e3c5](https://stellar.expert/explorer/testnet/tx/3be5e3c5fd24f3dc5020e8ea5e9dd591d29261a03d3d04634994683d8f624689) |
| coastal flooding, Severe | Flood | Canada | 2026-12-26 11:39 | 2026-12-26 11:41 | [73b848a9](https://stellar.expert/explorer/testnet/tx/73b848a96eb8643c5c624f7396ec6cd64b1e4eb19612e8728087d1cb15881455) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:33 | 2026-12-26 11:35 | [85adc42a](https://stellar.expert/explorer/testnet/tx/85adc42aadf9987db33e3aad517e53fa9e6ba36eb47497b94a40c5e1e9f55e3d) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:30 | 2026-12-26 11:32 | [1423f889](https://stellar.expert/explorer/testnet/tx/1423f8898604ef9cc4ceb2c46ae4c82ba7543ab05a2e963b590714537cfb2dde) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:28 | 2026-12-26 11:29 | [ca19a01e](https://stellar.expert/explorer/testnet/tx/ca19a01e6c939d24cc4c080dd99abccfef302d958f476868be2d596824615d64) |
| storm surge, Moderate | Flood | Canada | 2026-12-26 11:25 | 2026-12-26 11:27 | [c7e2eb48](https://stellar.expert/explorer/testnet/tx/c7e2eb4817a47c4dc042f19d32f5b30c9e4bd48cee74db106acd9bf4ea255107) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:22 | 2026-12-26 11:24 | [0000160c](https://stellar.expert/explorer/testnet/tx/0000160c0139c078d6ec89a819f3b40b989fbc65d1cdcdf45fb4db3360a50809) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:22 | 2026-12-26 11:24 | [bad7d5b6](https://stellar.expert/explorer/testnet/tx/bad7d5b6c3c9b1290f1920ff9062730ce2347604ef827d9a2289019f88064fac) |
| wind, Minor | Strong wind | Canada | 2026-12-26 11:19 | 2026-12-26 11:22 | [6a8293a6](https://stellar.expert/explorer/testnet/tx/6a8293a6dffb1dd6efa1706ad46f6d8f1aa7f532d52c567ff9646ff6a10c58de) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:19 | 2026-12-26 11:22 | [4e5c6a92](https://stellar.expert/explorer/testnet/tx/4e5c6a9206127647d2f835de849c07887a2e908af502a79fbd50de99428b84cf) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:19 | 2026-12-26 11:20 | [d5ea4915](https://stellar.expert/explorer/testnet/tx/d5ea4915190c10e774389b51afdace9099125e260eef8ec7006d93b302162270) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 11:14 | 2026-12-26 11:18 | [9149d51d](https://stellar.expert/explorer/testnet/tx/9149d51db81834f7aa34ca8c82ba3c82e6f380f810757d543c9d4008d10ea844) |
| ضباب, Severe |  | Jordan | 2026-12-26 10:54 | 2026-12-26 11:18 | [a6a5a24f](https://stellar.expert/explorer/testnet/tx/a6a5a24f482ae934043a5191ec661529b81b51bf47b196ac58689e3c9437f92b) |
| Strong wind, Moderate | Heavy rain | Madagascar | 2026-12-26 10:48 | 2026-12-26 11:18 | [287b98a0](https://stellar.expert/explorer/testnet/tx/287b98a0dc3317b5709f66dc3ed85703b385aa17503afb995e898b839cbcdf60) |
| غبار, Moderate |  | Jordan | 2026-12-26 10:48 | 2026-12-26 11:18 | [10b0f317](https://stellar.expert/explorer/testnet/tx/10b0f3173aec83ffc35c41a153fab32eed4177accfb9197706ac3f1d1c2b5616) |
| storm surge, Moderate | Flood | Canada | 2026-12-26 09:47 | 2026-12-26 11:18 | [c6663669](https://stellar.expert/explorer/testnet/tx/c666366979c2178085449bf5d37800608f9f2f3182ce45975d673c8871891178) |
| blizzard, Severe | Snow or ice | Canada | 2026-12-26 09:37 | 2026-12-26 11:18 | [25124bb6](https://stellar.expert/explorer/testnet/tx/25124bb674230c1ea5fbc1c672bb34eb19a2896827f3df9a38bd1558d4b04681) |
| blizzard, Moderate | Snow or ice | Canada | 2026-12-26 09:35 | 2026-12-26 11:18 | [cee38708](https://stellar.expert/explorer/testnet/tx/cee38708a5e1b81944e9a862aba78f400b4d49b2d414f9d6c4366b7713f9794b) |
