# Contributing

You need Node 22. For the contracts also Rust and the [Stellar CLI](https://developers.stellar.org/docs/tools/cli).

```sh
npm ci
npm start                 # the site
npm run lint              # ESLint's recommended rules
npm run test:js
npm run test:contracts
npm run judge:replay
```

Before a pull request: `cargo fmt --all`, `cargo clippy --workspace --all-targets -- -D warnings`, `npm run lint`, `npm run build && npm run check`. CI runs these and the browser tests.

- **Dangers.** Edit [hazards.json](hazards.json), then run `node scripts/hazards.js`. The contract table and the site come from that file. A code without a clear meaning stays out, because unknown never pays.
- **Contracts.** Do not add an admin, an upgrade function or a way around a check for tests. A changed contract needs a new deployment, `wasm/` and `deployment.json`.
- **Real alerts as test data.** `scripts/fixture.py` saves one. Keep the publisher's text exactly as it came.
- **Numbers in documents** come from `npm run evidence`. Do not type them in.
- **Public feeds and testnet** are shared. Do not poll faster than the relayer does.
- **Words.** Plain English, and never a claim that a check does not support.
