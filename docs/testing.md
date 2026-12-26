# Testing

| Command | What it covers | Needs |
|---|---|---|
| `npm run test:contracts` | Signatures, parsing, forged and hostile messages, rules, limits, refunds, random sequences of donations and refunds | Rust |
| `npm run test:js` | Reader, hazard table, every replay three times over, the rules of a chest as a table, the relayer with a connection that breaks before and after a payment, limits and stale answers of publishers, how the evidence is counted, and that the site's explanation of a refusal equals the contract's answer | Node 22 |
| `npm run judge:replay` | 9 stories on real alerts and 13 invented cases on the deployed bytes | Node 22 |
| `npm run test:e2e` | The built site in Chromium with every outside address blocked: replay, simulation, forms, search, keyboard only, no Stellar, no map, 7 screen widths from 360 to 1920, automatic WCAG 2.2 AA rules | Node 22, `npx playwright install chromium` |
| `npm run check` | Links in the documents, deployed hashes, unfilled pages, secret keys in the built site or the repository | A build |
| `npm run evidence:check` | Documents and README agree with the logs | Node 22 |
| `npm run verify:evidence` | Each claimed payment on Stellar's history server: network, chest, function, alert, home, amount, and that the chest was funded first | Testnet |
| `npm run judge:live` | The deployed code, a payment asked for by two strangers at once, refusals and a refund, with fresh accounts | Testnet, a publisher |
| `npm run test:e2e:live` | A payment, five attempts to cheat and a refund through the site, and opening a chest in XLM and USDC | Testnet, an alert in force |

CI runs everything that is repeatable on each push. The checks that depend on testnet run by hand in `live.yml`, so that a quiet day or a slow server is never mistaken for broken code.

To use the Chrome you already have: `CHANNEL=chrome npm run test:e2e`.

## Rebuilding the contracts

`rust-toolchain.toml` pins the compiler. These hashes should match `deployment.json`:

```sh
stellar contract build --package stormchest-alerts
stellar contract build --package stormchest-chest
stellar contract build --package stormchest-grace
shasum -a 256 target/wasm32v1-none/release/*.wasm
```

They matched on macOS with Stellar CLI 28.0.0 and Rust 1.98.1 on 26 December 2026. Another operating system may give other bytes.

## Not tested

Safari, Firefox and real phones, screen readers, a person with a disability, heavy load, and a full season. Automatic accessibility rules find only part of the problems.

## Loading

Measured once on 26 December 2026 on an Apple M4 laptop, Chrome, 1280 × 800, a local server held to 10 Mbit/s and 40 ms. Other machines and networks will differ. Every page includes the live model, which loads after the words, weighs about 3 MB and is fetched once for the whole site. In four seconds the first page received the map and part of the model. The replay fetches about 0.8 MB more, compressed, when it starts.

| Page | Largest picture or text shown after | Layout shift | Received in 4 s |
|---|---|---|---|
| First page | 644 ms | 0.001 | 1584 kB |
| judge/ | 296 ms | 0.001 | 3166 kB |
| chest/ | 216 ms | 0.002 | 3214 kB |
| evidence/ | 188 ms | 0.004 | 3240 kB |

Scrolling through the whole first page on the same laptop, on battery, ran at 45 to 60 frames a second in every section but the first at 1440 × 900, and at 55 to 60 in a 390 × 844 window. The first section ran at 28 at 1440 × 900 while the map was still loading. With the processor slowed four times the narrow window averaged 37, with one stop of about 1.5 seconds. That window is not a real phone. Without WebGL, or with a slow software one, the page shows pictures instead.
