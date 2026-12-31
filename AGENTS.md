# For whoever works on this code, person or program

[README](README.md) says what Stormchest is. This page says how to run it and what not to break.

## Run it

Node 22 or newer. On Node 20 the tests stop with "Could not find test/*.test.js". No key, account or environment variable is needed.

| Command | Takes about | Needs | Sends to testnet |
|---|---|---|---|
| `npm ci` | 10 seconds | The npm registry | No |
| `npm start` | A few seconds | A browser | Only what you click in the live trial |
| `npm run judge:replay` | A minute | Nothing | No |
| `npm run test:js` | Seconds | Nothing | No |
| `npm run lint` | Seconds | Nothing | No |
| `npm run example -- 17.5 -88.19` | Seconds | Testnet | No, it only reads. "No severe alert" is a normal answer |
| `npm run verify:evidence` | A minute | Testnet | No, it only reads |
| `npm run judge` | 5 minutes | Testnet | Yes, from new accounts with test money |
| `npm run test:contracts` | Minutes, the first time | Rust | No |

A check that fails ends with an exit code other than 0. [All commands](docs/testing.md).

## Where things are

| Folder | What it does |
|---|---|
| [contracts/alerts](contracts/alerts/src) | Checks signatures and reads alerts |
| [contracts/chest](contracts/chest/src) | Holds the money. Start with `pay` in `lib.rs` |
| [contracts/grace](contracts/grace/src) | Our example of another product on the same alerts |
| [lib](lib) | The client for Node and the browser |
| [relayer](relayer) | Carries alerts to Stellar and asks for payments |
| [web](web) | The site |
| [scripts](scripts) | The judge's runs, evidence, attacks |
| [wasm](wasm), [deployment.json](deployment.json) | The deployed code and its addresses |

## What not to break

- **Do not edit `contracts/*/src` outside the tests, not even a `///` comment.** Such comments end up in the compiled file, and CI compares it with the deployed one, byte by byte. A real change needs a new deployment.
- No admin, no upgrade function, no way for anybody to withdraw, and no way around a check for tests.
- Numbers in the documents come from `npm run evidence`. Do not type them in.
- Never commit a key or a real home.
- Do not ask the public feeds or testnet more often than the relayer does.

[CONTRIBUTING.md](CONTRIBUTING.md) has the checks to run before a pull request.
