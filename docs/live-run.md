# Live run

Written by `npm run evidence` from the logs in [runs/](../runs). The alerts are real. The homes, donors and money are invented, on Stellar testnet. The same numbers are in [evidence.json](evidence.json).

| | |
|---|---|
| First and last line | 2026-12-25T22:25:39.464Z to 2026-12-26T11:15:26.819Z |
| Countries we can read, with a signature the contract checks | 28 |
| Countries whose alerts arrived during the run | 10 |
| Countries with an automatic payment | 3 |
| Alert messages accepted | 176, holding 195 blocks |
| Separate disasters among them, counted since version 2 | 24 |
| Withdrawals recorded | 0 |
| Invented homes enrolled now | 182 |
| Automatic payments | 6, together 30 test XLM |
| From the agency's own timestamp to Stellar, median of 103 alerts sent during the run | 1.9 min |
| Of that, from our program reading the file to the ledger | 3 s |
| From the agency's timestamp to a payment, median | 70 s |
| Fee to record an alert, median | 0.029 XLM at most, before the unused part is refunded |

A message can hold several blocks, for several areas or languages. They are not separate disasters.

## Payments

| Version | Home | Alert | Agency sent | Recorded | Paid | Transaction |
|---|---|---|---|---|---|---|
| 1 | Amman, Jordan | ضباب | 2026-12-26 10:54 | 2026-12-26 10:55 | 2026-12-26 10:55 | [6f06327f](https://stellar.expert/explorer/testnet/tx/6f06327f403a85e1205af350764a5c059811b9fec4d69ccef124f5f8f6f959ab) |
| 1 | Derna, Libya | امطار غزيرة  على مناطق الشمال الشرقى مع اجواء باردة | 2026-12-26 08:12 | 2026-12-26 08:13 | 2026-12-26 08:14 | [2e560132](https://stellar.expert/explorer/testnet/tx/2e56013257f5868e203e62834b3c1179294364ef3e7d803f16135bf4dc23ee4f) |
| 1 | Misrata, Libya | امطار غزيرة  على مناطق الشمال الشرقى مع اجواء باردة | 2026-12-26 08:12 | 2026-12-26 08:13 | 2026-12-26 08:14 | [f6563e48](https://stellar.expert/explorer/testnet/tx/f6563e48006a829f8e59623f3114dc5176bc8d8fb11f512d6283e3de7238a93e) |
| 1 | Benghazi, Libya | امطار غزيرة  على مناطق الشمال الشرقى مع اجواء باردة | 2026-12-26 08:12 | 2026-12-26 08:13 | 2026-12-26 08:13 | [8200975d](https://stellar.expert/explorer/testnet/tx/8200975decd30b1a0cff5d485dccb25176d1104ee5e431d2c50922bf38b888d3) |
| 1 | Tripoli, Libya | امطار غزيرة  على مناطق الشمال الشرقى مع اجواء باردة | 2026-12-26 08:12 | 2026-12-26 08:13 | 2026-12-26 08:13 | [f6415c1c](https://stellar.expert/explorer/testnet/tx/f6415c1c616449632d66740753892eed16a3bf7da12127de97a533df18166a7a) |
| 1 | Belize City, Belize | SMALL CRAFT WARNING | 2026-12-25 23:31 | 2026-12-26 11:14 | 2026-12-25 23:32 | [4d414ab5](https://stellar.expert/explorer/testnet/tx/4d414ab5cbd03cec2bed1aad7679d03c28d2bb78be8b5b3ecff8eaff5ec239e6) |

Version 1 did not look at the hazard or at when the disaster began. Version 2 refuses the alerts it paid on up to 26 December: Belize warned small boats, Jordan warned of fog without a hazard code, and in Libya the rain had begun before the homes were enrolled. `npm run judge:replay` shows all three with the original messages.

## Homes under a severe alert that were not paid

| Chest | Homes | Alert | Hazard | Why |
|---|---|---|---|---|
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
| left out | mild, over, or without an area | 486 |
| left out | withdraws nothing recorded | 56 |
| feed unreachable | fetch failed | 48 |
| left out | Test, Public | 32 |
| left out | update without a block in force | 6 |
| will try again | failed on ledger | 3 |

## Latest alerts

| Alert | Hazard | Country | Agency sent | On Stellar | Transaction |
|---|---|---|---|---|---|
| coastal flooding, Moderate | Flood | Canada | 2026-12-26 01:11 | 2026-12-26 11:15 | [f3aed219](https://stellar.expert/explorer/testnet/tx/f3aed219f5fa1e9528fd07af42cf09d6a10e31a8164395a064153ae48a2a4f2d) |
| high water level, Moderate | Flood | Canada | 2026-12-26 00:52 | 2026-12-26 11:15 | [4ce2a1ef](https://stellar.expert/explorer/testnet/tx/4ce2a1efb0135ce8997746502aecc64acffa54d6e98762505689605b80b925b8) |
| coastal flooding, Moderate | Flood | Canada | 2026-12-26 00:49 | 2026-12-26 11:15 | [20256f2b](https://stellar.expert/explorer/testnet/tx/20256f2be108590f1f8ed0bc004e335f6724474b00ae076bb5f58bc1700fd7c8) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 00:38 | 2026-12-26 11:15 | [843c9902](https://stellar.expert/explorer/testnet/tx/843c9902bb322fd33f586b0a70e745c3e4648ba8d3c405941957b38b58a572cb) |
| snow squall, Moderate | Snow or ice | Canada | 2026-12-26 00:36 | 2026-12-26 11:15 | [9f9dd8f1](https://stellar.expert/explorer/testnet/tx/9f9dd8f1cd991ceac7efde9d827720dfce171fbe1411cbe6b1465f9ed125e478) |
| coastal flooding, Severe | Flood | Canada | 2026-12-26 00:35 | 2026-12-26 11:15 | [ecbe24f3](https://stellar.expert/explorer/testnet/tx/ecbe24f3765bcedfe8cddbb209bbc8feccdc7a4c93e1c34764e77da9e73e6cee) |
| coastal flooding, Severe | Flood | Canada | 2026-12-26 00:31 | 2026-12-26 11:14 | [df7e5fa8](https://stellar.expert/explorer/testnet/tx/df7e5fa8789143b7b20c9cc07c01a671a935a7fb533514341b0b6f7ebde3ef3c) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 00:26 | 2026-12-26 11:14 | [62504b7a](https://stellar.expert/explorer/testnet/tx/62504b7aa5f2497f4e93a03066ab85584cf7e95abd136d56a8fc06d464596670) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 00:24 | 2026-12-26 11:14 | [f2e80ac1](https://stellar.expert/explorer/testnet/tx/f2e80ac11afee16dc175822cf7b727b2e1766d5dcc5558bd7270051038862cc8) |
| wind, Moderate | Strong wind | Canada | 2026-12-26 00:00 | 2026-12-26 11:14 | [885a7152](https://stellar.expert/explorer/testnet/tx/885a715219b1f552c6975d018a0769ea5cb9f2da1dfae1f14eca6d50a0326139) |
| wind, Moderate | Strong wind | Canada | 2026-12-25 23:59 | 2026-12-26 11:14 | [e6c2ae20](https://stellar.expert/explorer/testnet/tx/e6c2ae20c8054ef5267d29f9ae1de2aa8bac6bfd52f34326c9e08f8811e7446f) |
| wind, Severe | Strong wind, Danger at sea | Belize | 2026-12-25 23:31 | 2026-12-26 11:14 | [2af6015a](https://stellar.expert/explorer/testnet/tx/2af6015aed3444515a11bfe9a814b8ac2722fc4600a39b6bd98e53a8cdfc5d87) |
| Lluvia, granizo y tormentas electricas tormenta eléctrica, Severe | Storm or tornado | Paraguay | 2026-12-25 19:56 | 2026-12-26 11:14 | [2354910c](https://stellar.expert/explorer/testnet/tx/2354910c33343bd64f69b696805a04a4ac011371ad326d8fcd7addcf3ee3f1fa) |
| Lluvia, granizo y tormentas electricas tormenta eléctrica, Moderate | Storm or tornado | Paraguay | 2026-12-25 19:55 | 2026-12-26 11:14 | [3363c3dd](https://stellar.expert/explorer/testnet/tx/3363c3ddc3dbbd713fb04134237d07192f3d84f01ab757c584874ccddfdaabf0) |
| Heat Stress, Moderate | Extreme heat | Nigeria | 2026-12-25 19:51 | 2026-12-26 11:14 | [293fdb38](https://stellar.expert/explorer/testnet/tx/293fdb3805018f9934d9ebac94394675316cb6c44e8c33ab07bcb298619af432) |
| CONDICIONES VENTOSAS, Severe | Strong wind | Panama | 2026-12-25 18:04 | 2026-12-26 11:14 | [dc260316](https://stellar.expert/explorer/testnet/tx/dc2603169cad5efc0906113d04d0e125f0b8cc6c34be5d6b59b6911d3da5671f) |
| Vientos fuertes, Severe | Strong wind | Costa Rica | 2026-12-25 15:33 | 2026-12-26 11:14 | [b38ceee2](https://stellar.expert/explorer/testnet/tx/b38ceee26d1d5d41bd0f16b474e4f262b6ccec2a7b51cd7904b1047b639acf24) |
| Press Release, Moderate | Heavy rain | Pakistan | 2026-12-25 12:18 | 2026-12-26 11:14 | [6d1ef772](https://stellar.expert/explorer/testnet/tx/6d1ef77270c3fb6f3559ba346659d2f11039f8b9b0c8cf9eaba67b4abd9ee512) |
| High seas, Severe | Danger at sea | Madagascar | 2026-12-25 12:11 | 2026-12-26 11:13 | [fa34b3bc](https://stellar.expert/explorer/testnet/tx/fa34b3bc8679f84b3c37777e0650f01831ebb46b03a624272f5fa2766b1a5eb3) |
| Strong wind, Moderate | Heavy rain | Madagascar | 2026-12-25 12:10 | 2026-12-26 11:13 | [2a09a641](https://stellar.expert/explorer/testnet/tx/2a09a6414d16ac6d2b955bb5b86f3264e660c53f52a0d5320af06ef61f8f576a) |
| أمطار, Moderate | Heavy rain | Libya | 2026-12-25 06:11 | 2026-12-26 11:13 | [842e913e](https://stellar.expert/explorer/testnet/tx/842e913efae8392ad62fe17f5ed5d8064d0470a59e7d8c7b0b477012105f370c) |
| أمطار, Severe | Heavy rain | Libya | 2026-12-25 05:55 | 2026-12-26 11:13 | [7659d9bd](https://stellar.expert/explorer/testnet/tx/7659d9bdcfe527e5cd8c474ae47fef5563649088a10c5ccfb27282407aae2491) |
| Strong wind, Moderate | Heavy rain | Madagascar | 2026-12-24 12:28 | 2026-12-26 11:13 | [71671de1](https://stellar.expert/explorer/testnet/tx/71671de1751b1d981471d297b7ec95d6cecc525c9fbd0c626967d6506bd2ca16) |
| High seas, Severe | Danger at sea | Madagascar | 2026-12-24 12:15 | 2026-12-26 11:13 | [375ded94](https://stellar.expert/explorer/testnet/tx/375ded94ff0d74b97c63d2e21b94cc7776ecdf41bcb4408f7fe3cda67b1fd30a) |
| أمطار, Severe | Heavy rain | Libya | 2026-12-24 09:03 | 2026-12-26 11:13 | [9aa41db8](https://stellar.expert/explorer/testnet/tx/9aa41db860a4b72a601d2c03827c0bfe8a2571408eb9d3485a608f34c0e6f86a) |
