# Deployment

Stellar testnet, version 2, 26 December 2026. [deployment.json](../deployment.json) is the source the site, the relayer and the checks read. It holds the code hashes, the creating transactions and every enrolled home.

| | |
|---|---|
| Alerts | [`CBWRPHXSEXVALGSY5ZPYNXREUBGNICA7YTRLDDJTWUBNBCOT5GLZCEJN`](https://stellar.expert/explorer/testnet/contract/CBWRPHXSEXVALGSY5ZPYNXREUBGNICA7YTRLDDJTWUBNBCOT5GLZCEJN) |
| Chest, homes in Canada, 50 homes | [`CCIWGWGGYENZALRA4B5PUFM7HILZJ7BAP4CPU6H5NLUOEBKDBRBWOQCS`](https://stellar.expert/explorer/testnet/contract/CCIWGWGGYENZALRA4B5PUFM7HILZJ7BAP4CPU6H5NLUOEBKDBRBWOQCS) |
| Chest, homes in 27 countries, 96 homes | [`CDEVHCLGURZCOSIYGBRK6XHBAUVO64657HSIQXSRQGWWKEIR3F5SUMPV`](https://stellar.expert/explorer/testnet/contract/CDEVHCLGURZCOSIYGBRK6XHBAUVO64657HSIQXSRQGWWKEIR3F5SUMPV) |
| Chest, fishing families, 36 homes | [`CDTZCEXORHMTWZF2WPB7N5V76ZO45T4UUSV6AP3OOIKTE42XROQJYL5E`](https://stellar.expert/explorer/testnet/contract/CDTZCEXORHMTWZF2WPB7N5V76ZO45T4UUSV6AP3OOIKTE42XROQJYL5E) |
| Alerts code, SHA-256 | `e643739aa889b4855f17a042bed8e6f88d584e023189d45179b9539250b62194` |
| Chest code, SHA-256 | `7fa17d51975d7adff76fcba70bfd282fa76ce47b63cd41245b039d5ef0e784ba` |

Version 1 is in [deployments/v1.json](../deployments/v1.json). Contracts here are never upgraded. A change means new addresses, and the old ones keep their promise to whoever used them.

## Deploying your own

```sh
rm deployment.json            # keep a copy: this forgets the present addresses
node scripts/deploy.js        # makes testnet accounts, deploys, opens the chests, enrols the homes
```

It takes about ten minutes, can be started again after a break, and keeps its testnet keys in `.keys/`, which Git ignores. After it, set `runs/` aside, because the evidence belongs to a deployment.

## The site

Static files, any host:

```sh
npm ci && npm run build       # dist/
```

`.github/workflows/site.yml` publishes to GitHub Pages when started by hand. All paths are relative, so a subfolder works. The host must serve `.wasm` files; no headers are required. There is no secret in the build and `npm run check` looks for one.

## The relayer

```sh
npm run relay                 # every minute
npm run relay:once            # one round, for cron or CI
npm run relay:health          # exit code 0 when working, 1 when it needs attention
```

It makes a testnet account when it has none, or uses `STORMCHEST_RELAYER`. It keeps its state in `runs/state.json`, so a restart repeats nothing. A failing feed is left alone for longer each time and does not hold up the others. Several relayers can run at once: the contract refuses the second payment.

| State | |
|---|---|
| Healthy | Working, and an alert it carried is in force |
| Waiting for eligible alerts | Working, no alert it carried is in force |
| Degraded | Some feeds do not answer |
| Feeds unavailable, RPC unavailable | Nothing can be done until they answer |
| Stopped | No round for ten minutes |

## Before mainnet

An outside audit, a wallet connection, a legal review of holding donations, keys that several people hold for the organiser, a relayer run by at least two parties, and a plan for the day an agency changes its key. None of it is done.
