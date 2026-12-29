# Build on the alerts

The alerts contract stands alone. Your contract can ask it whether an official alert is genuine and in force, in one call and without paying us.

## Ask for an alert

```rust
use stormchest_shared::{at_home, covers, hazard, Alert, Place};

#[contractclient(name = "AlertsClient")]
pub trait AlertsInterface {
    fn active(e: Env, id: BytesN<32>, info: u32) -> Alert;
}

// Fails unless the alert is genuine, in force and not withdrawn by its issuer.
let alert = AlertsClient::new(&e, &alerts).active(&id, &info);
```

Then check what matters to you:

```rust
let right_danger = hazard::allows(hazard::FLOOD | hazard::STORM, alert.hazards);
let signed = alert.signers & 0b010 == 0b010; // the Government of Canada
let strong = alert.severity >= 3 && alert.certainty >= 3;
if right_danger && signed && strong && covers(&alert, &place) && at_home(&alert, &place) { /* yours */ }
```

`at_home` asks whether the place's own country sent the alert. Areas can reach over a border.

Remember each of `alert.incidents` once you have acted, or an update of the same disaster will count again. Some agencies renew a warning without naming the old one, so remember `alert.expires` and `alert.hazards` too.

## Signers

| Bit | Key |
|---|---|
| 1 | alert-hub.org, for 28 countries |
| 2 | Government of Canada |
| 4 | Pelmorex, Canada's distributor |

Always ask for a key. An alert with no required signer could come from any of them.

## Carry an alert yourself

```js
import { read } from './lib/cap.js';
import { record } from './lib/stormchest.js';

const file = Buffer.from(await (await fetch(url)).arrayBuffer());
const alert = read(file, issuers);
const { value: id, hash } = await record(anyFundedKey, deployment.alerts, alert.document, alert.signatures, 0);
```

## A complete example

[contracts/grace](../contracts/grace/src/lib.rs) is a loan in about 100 lines. When an alert covers the borrower's home, anyone can move the due date. The lender cannot stop it and one disaster counts once.

Watch it run on two real alerts from Madagascar: open the Judge demo and choose "Another product on the same alerts", or run `npm run demo:grace`. The loan is an example, not a product.

## Only reading

[examples/is-my-town-covered.js](../examples/is-my-town-covered.js) asks the contract which alerts in force cover a town. It needs no key and sends nothing: `npm run example`.

## Try your own rules offline

`lib/world.js` opens a private ledger with the deployed code and a clock you set. No network, no Rust.

```js
import { fixture, issuers, wasm } from './lib/files.js';
import { openWorld } from './lib/world.js';

const world = await openWorld(wasm, issuers, Date.parse('2026-12-20') / 1000);
```

`lib/replay.js` shows how to use it. The number format of `hazards` is the order of [hazards.json](../hazards.json).

## Before you rely on it

Read [limitations](limitations.md). The addresses are on testnet, nothing is audited, and an agency changing its key means a new alerts contract.
