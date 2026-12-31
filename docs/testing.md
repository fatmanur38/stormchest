# Testing

| Command | What it covers | Needs |
|---|---|---|
| `npm run test:contracts` | Signatures, [257 cases of Project Wycheproof](#signatures-that-others-have-forged), parsing, forged and hostile messages, rules, limits, refunds, random sequences of donations and refunds, 30,000 damaged copies of a real alert for the reader | Rust |
| `npm run test:js` | Reader, hazard table, every replay three times over, the rules of a chest as a table, the relayer with a connection that breaks before and after a payment, limits and stale answers of publishers, how the evidence is counted, notes sent after a lost connection, that the site's explanation of a refusal equals the contract's answer, that one press pays every home that is due, and that no contract offers a function to withdraw, stop or change anything | Node 22 |
| `npm run coverage` | The same JavaScript tests, with the share of lines each file has reached: 92% of `lib/` and `relayer/` on 26 December 2026. What is missing is mostly code that talks to testnet, which the live checks run. For the contracts, CI measures it in the `contracts` job: 93 to 98% of the lines of the alerts and chest contracts on 26 December 2026 | Node 22 |
| `npm run judge:all` | The JavaScript tests, the replay, the live check and the check of every claimed payment, one after the other | Testnet, a publisher |
| `npm run replay:all` | The 445 messages recorded until 29 December, 10:57 UTC, in order, on the code of versions 3 and 4, against the 380 invented homes. It also compares the contract's reader with an ordinary XML parser on every block. [Result](replay-all.md) | Node 22, about a minute |
| `npm run judge:replay` | 13 stories on real alerts and 14 invented cases on the deployed bytes | Node 22 |
| `npm run proof` | One standard chest from gift to refund, and 50 homes at once, offline. [Result](standard.md) | Node 22 |
| `npm run test:e2e` | The built site in Chromium with every outside address blocked: replay, simulation, forms, search, keyboard only, no Stellar, no map, homes written down with the browser offline, 7 screen widths from 360 to 1920, automatic WCAG 2.2 AA rules | Node 22, `npx playwright install chromium` |
| `npm run check` | Links in the documents, deployed hashes, unfilled pages, secret keys in the built site or the repository | A build |
| `npm run evidence:check` | Documents and README agree with the logs | Node 22 |
| `npm run verify:evidence` | Each claimed payment on Stellar's history server: network, chest, function, alert, home, amount, and that the chest was funded first. Also that the four contracts run the code in `wasm/`. `verify.yml` does the same on GitHub: its daily schedule first ran by itself on 31 December 2026, and GitHub may start it late. [A page](https://stormchest.vercel.app/check/) does it in your browser | Testnet |
| `npm run judge:live` | The deployed code, a payment asked for by two strangers at once, refusals and a refund, with fresh accounts | Testnet, a publisher |
| `npm run attacks` | 14 attacks sent to testnet although the dry run refuses them, and 30 donors who give and take back. `-- --check` asks Stellar again about the transactions of [the saved run](attacks.md) | Testnet, an alert in force |
| `npm run cashout` | A home paid under a real alert sends its test USDC on to a test anchor. `-- --fill` fills in the anchor's page, `-- --check` asks Stellar about the recorded run | Testnet, the test anchor and a severe alert in force |
| `npm run test:e2e:live` | A payment, seven attempts to cheat and a refund through the site, and opening a chest in XLM and USDC, and a home written down offline and enrolled once when the connection is back, and a donation from a wallet: a stand-in for the Varial extension, which refuses, answers from the wrong network or returns another transaction | Testnet, an alert in force |

CI runs everything that is repeatable on each push. The checks that depend on testnet are started by hand, on our own computers so far. The workflow `live.yml` can run them on GitHub, but has not been used yet. This way a quiet day or a slow server is never mistaken for broken code.

To use the Chrome you already have: `CHANNEL=chrome npm run test:e2e`.

## Other browsers

`npx playwright install firefox webkit`, then `npx playwright test --project=firefox --project=webkit`. WebKit is the engine of Safari, not Safari itself. On 26 December 2026, with version 3, all 17 tests passed in WebKit and 16 in Firefox. The offline test is skipped in Firefox, because Playwright's offline switch stops that browser before its service worker can answer. With the server switched off instead, the page opened and kept its notes in Firefox too; that was checked once by a script, not by the suite.

## Rebuilding the contracts

`rust-toolchain.toml` pins the compiler. These hashes should match `deployment.json`:

```sh
stellar contract build --out-dir built --meta source_repo=github:fatmanur38/stormchest
shasum -a 256 built/*.wasm
```

They matched on macOS on 29 December 2026 with Stellar CLI 28.0.0 and Rust 1.98.1. CI builds them again on Linux with the same versions on every push and fails if a byte differs.

Each file names this repository inside itself, as [SEP-55](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0055.md) asks. On `main`, GitHub signs a statement that its own computers built these bytes from this source. To check a contract without trusting us, take its code from the network and ask GitHub about it:

```sh
stellar contract fetch --id <contract> --network testnet --out-file chest.wasm
gh attestation verify chest.wasm --repo fatmanur38/stormchest
```

## Signatures that others have forged

[Project Wycheproof](https://github.com/C2SP/wycheproof) collects signatures made to fool careless code: wrong padding, missing or extra bytes, another hash. On 29 December 2026 we ran its 257 cases for RSA-2048 with SHA-256 through our check. It accepted the 7 valid ones and refused the other 250: 248 because the signature is wrong, 2 because it has another length and is refused before the arithmetic. One of the 250 is a sloppy old form that Wycheproof leaves to each program; we refuse it too. No contract code changed for it.

`scripts/wycheproof.py` made the file in `fixtures/wycheproof/`, which names its source and commit. This covers known mistakes in checking a signature. It is not an audit.

## Do the tests notice a broken contract?

On 29 December 2026 we let [cargo-mutants](https://mutants.rs) break the contracts on purpose, one small change at a time: a `<` turned into `<=`, a check removed, a sum turned into a product. Then the contract tests ran against each broken copy.

| | |
|---|---|
| Changes that still compile | 583 |
| Noticed by the tests | 571, one of them because the program never ended |
| Not noticed | 12 |

The first run missed 60. That is how we found that nothing tested the last second of a deadline, the day a daily limit resets, or a home exactly on the border of an area. We wrote tests for them, and 48 of the 60 are now noticed. No contract code changed.

Of the 12 left, ten change nothing a caller could see, such as `|` to `^` on bits that never overlap. The other two weaken a check for an even RSA modulus, which no real key has. The generated table of hazard codes was left out, because its own script checks it.

```sh
cargo install cargo-mutants
cargo mutants --test-workspace=true --exclude contracts/shared/src/hazard_codes.rs   # about two hours on a laptop
```

## A real wallet

On 26 December 2026 a new Albedo account, made for the test, connected to the fishing families' chest, was filled by the test faucet and [gave 25 test XLM](https://stellar.expert/explorer/testnet/tx/2e465956d97f1c242dc0fd44d06ca27093dff7a9fb3a856f865033cbf5b1c9a2). Closing Albedo's window instead gave a clear answer on the page. It was done once by a script in Chrome on a laptop. It is not part of the suite, because Albedo is somebody else's site.

The same evening the author gave [10 test XLM](https://stellar.expert/explorer/testnet/tx/6ec216b8ed7ab75286dbbd61f528685304842811b3f5d9f79918a0ce6e4988bc) with the real Varial extension, on the public site, to the chest for homes in 27 countries.

### The first people who did not build it

On 29 December 2026 a friend of the author tried it on a phone, with a new Albedo account, and [gave 10 test XLM](https://stellar.expert/explorer/testnet/tx/1e0eac13e168bf62b0f0de293ac37b58c604c35b8774a5d46c6146f601653e92) to the chest for homes in 27 countries. They agreed to be mentioned without a name. This is not a user study, but they found what our own tests had missed:

| What happened | What we changed |
|---|---|
| In Safari the page said "Waiting for the wallet" and no window came | A blocked window is noticed and said, and a button opens it with a fresh tap. We think Safari had blocked it, but have not repeated this on an iPhone |
| In Chrome the window was blocked until they allowed pop-ups | The same, with a hint about what to allow if it is blocked again |
| On a second try the window opened in Safari and they made an account, but Albedo stayed on its own wallet page and we got no answer. They then gave [another 10](https://stellar.expert/explorer/testnet/tx/358d9859c17b50a5c9c89d820c15652a9756f4ea1dc4dfd6248d192f2f719224) from Chrome | Whoever comes back to our page without an answer can ask again, and the new account is kept. We do not know why Albedo stayed there |
| Waiting for test money and for the donation looked as if nothing happened | A ring turns, and the sentence follows each step |

Two live browser tests keep it that way: one blocks the window, one leaves it silent. We also went through the second case once with the real Albedo in WebKit, by a script.

The same evening, with both fixes live, a second friend opened the page in Safari on an iPhone, made a new Albedo account and [gave 10 test XLM](https://stellar.expert/explorer/testnet/tx/d8fdcb38a2d85e61f98a06d727545e5248a3ea7873405503813291f718cda490) without getting stuck. They agreed to be mentioned too.

Eight more friends followed that evening, four on Android phones and four on iPhones, and none reported a problem. Their gifts came from eight different accounts: [GB5E5HWP](https://stellar.expert/explorer/testnet/tx/458ff05b07a1b05ad2ae336c874ca8920f5ea82ea8a4e5200cdc252896953483), [GANVZPF5](https://stellar.expert/explorer/testnet/tx/680162f23cfe546b7da81050b60a01fb5a3edc0a55d5e206ebceb59073c6dd36), [GC5ALLD2](https://stellar.expert/explorer/testnet/tx/ad41c45d188cbcad29987910a31874db2227d99ffb4b96216c16644e54eb2820), [GABS5GLO](https://stellar.expert/explorer/testnet/tx/322e0abc01bbdba129d59bcc93a84e6a1b33da50fdeef2a34f129732f970ea2c), [GA4LLE3P](https://stellar.expert/explorer/testnet/tx/cd2580b17ac0e82109cc36adf63571a4e5f5ef1cf83afa74a5540f21c0f53216), [GCD52LG2](https://stellar.expert/explorer/testnet/tx/acbf389ebf1e708f275d8bd1d3b9ce12806cc522cc6575954e57a655dc8fc051), [GDQ3JNBD](https://stellar.expert/explorer/testnet/tx/e4c7b95b2cf7359eb11554dae87420ac9c673ed1e7310a5fabf30a40a0da75dd), [GATIOWZT](https://stellar.expert/explorer/testnet/tx/ebbc4d55b0133a411d33cda8c36f83a2ba0499afea5568b964f18ecdda101050).

Three more gave between that evening and the next morning, one from an Android phone and two from iPhones: [GAUNRGJI](https://stellar.expert/explorer/testnet/tx/bc2cff8e349216799cc5339407342ef902f48d3f9e24f4486793f9b9b21afb55), [GB3PFFHP](https://stellar.expert/explorer/testnet/tx/bd809a2c2a77571bf07fd30a571815495959a5cf34b3541209fd27a0eeb5dc39) and [GDGHM6LT](https://stellar.expert/explorer/testnet/tx/61463fe4485b69c558fec31b7f499e5aefd9f037dc033c44f121f86432d85f7c).

All thirteen are friends of the author, gave test money only, and agreed to be mentioned without a name. Stellar shows the accounts and the gifts; that they were thirteen people, and which phones they used, is what they told us.

### A chest whose keys are not ours

On 31 December 2026 two other friends of the author ran a chest themselves, on the public site. Neither had tried Stormchest before. One was the organiser, in Chrome. The other was the second person, in Safari, with their own Albedo wallet. The keys were made in their browsers, and we never had them.

| Time (UTC) | Who | What |
|---|---|---|
| Before 15:13 | Organiser | Opened [Farm valley homes](https://stormchest.vercel.app/chest/?id=CC5CW2TTPXBYL5BKWMKTEZEJABVJW2AKBTYV4P25YS4YM4FYGFKI35ST), 10 test XLM a home, and named the second person's wallet |
| 15:13 to 15:17 | Organiser | Enrolled five invented homes in Belize: [one](https://stellar.expert/explorer/testnet/tx/a1d1db78ffe52121a83afa77afa6a06fb389fb9bfc61a8ae61fa2cae70f2369a), [two](https://stellar.expert/explorer/testnet/tx/85c51fd4777c10745d8725fb997a0950c269a64ad5af19f7b2a61fe8b5709e3d), [three](https://stellar.expert/explorer/testnet/tx/c286df79308cef357e2d173c1434a11687416a98cdceaf0ecefd7eeab79903bb), [four](https://stellar.expert/explorer/testnet/tx/e4569a10044522affcf2bf841b65631b695d0ffd6f5399f1c8642ddcc18e013a), [five](https://stellar.expert/explorer/testnet/tx/5a9ea4d385b01f32b07ed1364a2819db191a6072cb5fb1ba29985a6d8dcdb284) |
| 15:21 | Second person | [Gave 10 test XLM](https://stellar.expert/explorer/testnet/tx/50d594cc54f93caba5f762777e3fce1d3df86b0884c09d5d5fa8c9e0501463fe) |
| 15:23 | Second person | [Confirmed all five homes](https://stellar.expert/explorer/testnet/tx/fc33e67892c96243a14703bf3fdd1ac9ff6b97785ece678989811e47043c81ea) in one transaction |

They had help: we sent messages, and later written steps with pictures. The organiser got stuck twice:

| What happened | What we changed |
|---|---|
| They did not find where to add homes | While a chest has no homes, that box comes first and holds the main button |
| After the first home the box kept its text. They replaced only part of it, and "Belmopan City" was refused without saying why | The box is empty after each home, suggests towns while you type, and names what it does not know |

The page also says now how many homes still wait for the second person.

What this does not show: the homes are invented, the money is test money, and the two know each other. The chest holds enough for one home and has paid nobody, because no warning has covered its homes since. The organiser's key lived in one browser tab. Both agreed to be mentioned without a name. Stellar shows the accounts and the transactions; who they are is our word.

## Not tested

Phones by our own tests (only by the friends above), tablets, screen readers, a person with a disability, heavy load, and a full season. Automatic accessibility rules find only part of the problems.

## Loading

Measured once on 26 December 2026 on an Apple M4 laptop, Chrome, 1280 × 800, a local server held to 10 Mbit/s and 40 ms. Other machines and networks will differ.

| Page | Largest picture or text shown after | Layout shift | JavaScript before the page runs | The same, compressed |
|---|---|---|---|---|
| First page | 476 ms | 0.001 | 1061 kB | 287 kB |
| judge/ | 184 ms | 0.001 | 919 kB | 213 kB |
| chest/ | 156 ms | 0.002 | 991 kB | 261 kB |
| evidence/ | 144 ms | 0.004 | 860 kB | 208 kB |

The first page used to need about 2020 kB, 539 kB compressed. The map (1010 kB) now loads when the visitor comes near it or four seconds after the page, and the live model (674 kB of code and a 3 MB file, fetched once for the whole site) after the words. Most of what is left is Stellar's SDK. The replay fetches about 0.8 MB more, compressed, when it starts.

Scrolling through the whole first page on the same laptop, on battery, ran at 45 to 60 frames a second in every section but the first at 1440 × 900, and at 55 to 60 in a 390 × 844 window. The first section ran at 28 at 1440 × 900 while the map was still loading. With the processor slowed four times the narrow window averaged 37, with one stop of about 1.5 seconds. That window is not a real phone. Without WebGL, or with a slow software one, the page shows pictures instead.
