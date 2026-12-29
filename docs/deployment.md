# Deployment

Stellar testnet, version 3, 26 December 2026. [deployment.json](../deployment.json) is the source the site, the relayer and the checks read. It holds the code hashes, the creating transactions and every enrolled home.

| | |
|---|---|
| Alerts | [`CDWSNHMVH5OKOMEAPNQQV27GZVQI2YNIJPKKYOTB6DWSS2SM5TNRQRUP`](https://stellar.expert/explorer/testnet/contract/CDWSNHMVH5OKOMEAPNQQV27GZVQI2YNIJPKKYOTB6DWSS2SM5TNRQRUP) |
| Chest, homes in Canada, 150 homes | [`CAIN2TVCHPA4Z6HQCVXRDUS2UTUBG25XPLDEKIG7CCCR7K3G62STJK5U`](https://stellar.expert/explorer/testnet/contract/CAIN2TVCHPA4Z6HQCVXRDUS2UTUBG25XPLDEKIG7CCCR7K3G62STJK5U) |
| Chest, homes in 27 countries, 184 homes | [`CC4EKF4AOF2WERUPAP2ZGQKPFPAJIX2HXAFW34T3B3A3VZKJR63A54UY`](https://stellar.expert/explorer/testnet/contract/CC4EKF4AOF2WERUPAP2ZGQKPFPAJIX2HXAFW34T3B3A3VZKJR63A54UY) |
| Chest, fishing families, 36 homes | [`CANN3GTYX7OI3YC5D5YM5EOGIW6GECCW67VCFWJL7PMBDDDT7S6XO6FY`](https://stellar.expert/explorer/testnet/contract/CANN3GTYX7OI3YC5D5YM5EOGIW6GECCW67VCFWJL7PMBDDDT7S6XO6FY) |
| Alerts code, SHA-256 | `deae5d40703959883488169395df3135c9f9d534eda339087b5874f871d1f798` |
| Chest code, SHA-256 | `67212605f2b0859c4a3ecc1780deffee5efc3431ec5837a769024ea74f94dcbe` |

Versions 1 and 2 are in [deployments/](../deployments). Contracts here are never upgraded. A change means new addresses, and the old ones keep their promise to whoever used them.

## Deploying your own

```sh
rm deployment.json            # keep a copy: this forgets the present addresses
node scripts/deploy.js        # makes testnet accounts, deploys, opens the chests, enrols the homes
```

It takes about half an hour, can be started again after a break, and keeps its testnet keys in `.keys/`, which Git ignores. After it, set `runs/` aside, because the evidence belongs to a deployment.

## After a testnet reset

Stellar wipes testnet from time to time, and every address above stops working. The replay does not depend on them. To set everything up again: follow the two commands above, then `npm run relay` and `npm run evidence`. What the old payments looked like stays in [verified.json](verified.json), written by `npm run verify:evidence -- --save` from Stellar's own history server.

## When an agency changes its key

Keys are fixed at deployment, so a new key needs a new alerts contract. Canada's distributor certificate ends in January 2027 and the government's in May 2027. The contract does not read those dates: an alert signed with a retired key would still count, and one signed with a new key would not.

1. Add the new key and its signature block to `issuers.json`, beside the old one, and test it on a published alert as in `fixtures/`.
2. Deploy a second alerts contract and open new chests on it. Old chests keep the rules their donors agreed to.
3. Ask donors of an old chest to wait for its closing date and give to the new one. Nobody can move the money for them.

## The site

It runs at https://stormchest.vercel.app, on Vercel, from [vercel.json](../vercel.json). It is static, so any host will do:

```sh
npm ci && npm run build       # dist/
```

Vercel publishes every change on `main` by itself. All paths are relative, so a subfolder works. The host must serve `.wasm` files; no headers are required. There is no secret in the build and `npm run check` looks for one.

## The relayer

```sh
npm run relay                 # every minute
npm run relay:once            # one round, for cron or CI
npm run relay:serve           # every minute, with a page that says how it is doing
npm run relay:health          # exit code 0 when working, 1 when it needs attention
```

Two copies run without anybody's own computer. Neither holds a secret.

| Where | How often | Good to know |
|---|---|---|
| Render, a free web service, `npm run relay:serve` | Every minute | https://stormchest-relayer.onrender.com says how it is doing. A free service stops when nobody visits it, so it asks its own address every ten minutes until 15 January 2027. After that it sleeps between visits, unless `STAY_AWAKE_UNTIL` is moved. Its state is lost when Render restarts it, and it then reads the chain again |
| GitHub, [relay.yml](../.github/workflows/relay.yml) | Meant for every ten minutes | GitHub starts it late, often by hours. It is the reserve, and it wakes the one on Render. Its state passes from run to run, and the log of each run is a file on the run's page. GitHub stops the schedule after 60 days without a commit |

The times in [evidence](evidence.md) come from a copy that looks every minute.

The relayer makes a testnet account when it has something to send and no account, or uses `STORMCHEST_RELAYER`. It keeps its state in `runs/state.json`: files seen, payments it still owes an answer, and withdrawals to carry. A payment is written down before it is sent. After a crash or a lost answer the relayer looks the transaction up and sends again only when the old one can no longer land. A refusal by a chest is final; a lost connection, an empty chest and a daily limit are not. Servers that answer 429 are left alone for as long as they ask. A failing feed is left alone for longer each time and does not hold up the others. Several relayers can run at once: the contract refuses the second payment.

| State | |
|---|---|
| Healthy | Working, and an alert it carried is in force |
| Waiting for eligible alerts | Working, no alert it carried is in force |
| Degraded | Some feeds do not answer |
| Feeds unavailable, RPC unavailable | Nothing can be done until they answer |
| Stopped | No round for ten minutes |

## Before mainnet

An outside audit, wallets for the organiser and the second person, a legal review of holding donations, keys that several people hold for the organiser, a relayer run by at least two parties, and a plan for the day an agency changes its key. None of it is done.
