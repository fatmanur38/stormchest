# Deployment

Stellar testnet, version 4, 29 December 2026. [deployment.json](../deployment.json) is the source the site, the relayer and the checks read. It holds the code hashes, the creating transactions and every enrolled home.

| | |
|---|---|
| Alerts | [`CBQGWXWHABS76OTY2YDYY5YYFAASAEASQTY3C6CPATWVB4DOJR5DF5C4`](https://stellar.expert/explorer/testnet/contract/CBQGWXWHABS76OTY2YDYY5YYFAASAEASQTY3C6CPATWVB4DOJR5DF5C4) |
| Chest, homes in Canada, 150 homes | [`CBTLPLG4I77YG2JYVI2UR2ZQMICIXDUVQ4LONVZWBTZASOYBD2GVDMHJ`](https://stellar.expert/explorer/testnet/contract/CBTLPLG4I77YG2JYVI2UR2ZQMICIXDUVQ4LONVZWBTZASOYBD2GVDMHJ) |
| Chest, homes in 28 countries, 194 homes | [`CCPX5ILCBRPZF7TT4RMUWYZ6WDWEZWUMWWESF2ZJUETTZRXGUEJH4NZA`](https://stellar.expert/explorer/testnet/contract/CCPX5ILCBRPZF7TT4RMUWYZ6WDWEZWUMWWESF2ZJUETTZRXGUEJH4NZA) |
| Chest, fishing families, 36 homes | [`CA3OWAROLZZSLIDIM4EXEWL3JXVUDOOLAJGTATRWQPO4SW4ZJ6743IFB`](https://stellar.expert/explorer/testnet/contract/CA3OWAROLZZSLIDIM4EXEWL3JXVUDOOLAJGTATRWQPO4SW4ZJ6743IFB) |
| Alerts code, SHA-256 | `bc14400caac4ba24e72b0e3522541fe2a55acec0142e12662d67be52b273ce87` |
| Chest code, SHA-256 | `4447415e631e36bdfedb8c799b4341df5def5f0dcf804316ead8ae1ddc4468b9` |

The second chest is called “Homes in 27 countries” on Stellar. Its rules never named the countries, only the key, so homes in Mozambique could join it on 29 December. A name cannot be changed there.

Versions 1, 2 and 3 are in [deployments/](../deployments). Contracts here are never upgraded. A change means new addresses, and the old ones keep their promise to whoever used them.

## Deploying your own

```sh
rm deployment.json            # keep a copy: this forgets the present addresses
node scripts/deploy.js        # makes testnet accounts, deploys, opens the chests, enrols the homes
```

It takes about half an hour, can be started again after a break, and keeps its testnet keys in `.keys/`, which Git ignores. After it, set `runs/` aside, because the evidence belongs to a deployment. The third version's log is `runs/v3.jsonl`, the present one `runs/log.jsonl`.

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
| Render, a free web service, `npm run relay:serve` | Every minute | https://stormchest-relayer.onrender.com says how it is doing. A free service stops when nobody visits it, so it asks its own address every ten minutes until 1 April 2027, the day after our chests close. After that it sleeps between visits, unless `STAY_AWAKE_UNTIL` is moved. Its state is lost when Render restarts it, and it then reads the chain again |
| GitHub, [relay.yml](../.github/workflows/relay.yml) | Meant for every ten minutes | GitHub starts it late, often by hours. It is the reserve, and it wakes the one on Render. Its state passes from run to run, and the log of each run is a file on the run's page. GitHub stops the schedule after 60 days without a commit |

The times in [evidence](evidence.md) come from a copy that looks every minute.

The relayer makes a testnet account when it has something to send and no account, or uses `STORMCHEST_RELAYER`. It keeps its state in `runs/state.json`: files seen, payments it still owes an answer, and withdrawals to carry. A payment is written down before it is sent. After a crash or a lost answer the relayer looks the transaction up and sends again only when the old one can no longer land. A refusal by a chest is final; a lost connection, an empty chest and a daily limit are not. Servers that answer 429 are left alone for as long as they ask. A failing feed is left alone for longer each time. If three of its files in a row do not answer, the rest wait for the next round, so that it does not hold up the others for long. Files are read only from the feed's own publisher, without following redirects, and up to 8 MB. Several relayers can run at once: the contract refuses the second payment.

| State | |
|---|---|
| Healthy | Working, and an alert it carried is in force |
| Waiting for eligible alerts | Working, no alert it carried is in force |
| Degraded | Some feeds do not answer |
| Feeds unavailable, RPC unavailable | Nothing can be done until they answer |
| Stopped | No round for ten minutes |

## Before mainnet

An outside audit, wallets for the organiser and the second person, a legal review of holding donations, keys that several people hold for the organiser, a relayer run by at least two parties, and a plan for the day an agency changes its key. None of it is done.
