# What was built for the hackathon

Everything in this repository was made during Stellar Hacks: Full Orbit. The first commit is from 26 December 2026, 01:15 Istanbul time. Nothing was carried over from an earlier product.

| Made here | |
|---|---|
| Contracts | RSA and XML checks, alert records, disaster ids, chest, example loan |
| Offline ledger | Stellar's contract host built for WebAssembly, with a small interface |
| Client, relayer, judge check, evidence tools | `lib/`, `relayer/`, `scripts/` |
| Site and model | `web/`, one 3D set modelled in Blender from `art/` and drawn live with three.js |

| Made by others | |
|---|---|
| `soroban-sdk`, `soroban-env-host`, Stellar JavaScript SDK | Stellar Development Foundation |
| MapLibre, OpenFreeMap, OpenMapTiles, OpenStreetMap | The map |
| `uqr`, MIT. Signature cases of Project Wycheproof, Apache-2.0 | QR codes on the donor page, tests |
| Mona Sans, GeoNames towns, Poly Haven textures | Font, place names, wood and plaster |
| CAP and its event codes | OASIS, Public Safety Canada |
| Alert files in `fixtures/` and `test/published/` | Their publishers, included as test data only |

## Built with an AI assistant

Code, texts and pictures were made with Claude, under the direction of the author. The checks in this repository exist so that nobody has to take that on trust.

## In four versions

Version 1 was deployed on 25 December and paid six invented homes on its own. Looking at those payments showed that all six were mistakes. Version 2, deployed on 26 December, reads the danger, follows updates and pays once per linked alert chain. Version 3, deployed the same evening, adds the second person and lets an expired update end an older alert. Version 4, deployed on 29 December, compares countries, knows the sea in more languages and pays nothing twice while a paid warning runs. [Evidence](evidence.md#the-first-version) has all four.
