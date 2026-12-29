# Architecture

```mermaid
flowchart LR
  P[Weather service] -->|signed alert file| F[Public feed]
  F --> R[Relayer, or anyone]
  R -->|record| A[Alerts contract]
  D[Donors] -->|donate| C[Chest contract]
  O[Organiser] -->|enrol homes| C
  W[Second person] -->|confirm homes| C
  X[Anyone] -->|pay| C
  C -->|active?| A
  C -->|fixed amount| H[Enrolled home]
  C -->|take_back after closing| D
  A -.->|active?| G[Other products, such as the example loan]
```

There is no server of ours in the path. The site is static and talks to Stellar's public RPC. The relayer is a convenience with no special right.

## Checking an alert

Alerts use the Common Alerting Protocol (CAP), an XML standard. Publishers sign the file with an RSA key.

```mermaid
sequenceDiagram
  participant R as Relayer or browser
  participant A as Alerts contract
  R->>R: put the XML in canonical form, remove the signature block
  R->>A: record(document, signatures, info)
  A->>A: SHA-256 of the document
  A->>A: rebuild the signed block around that hash
  A->>A: RSA-2048 check against a key fixed at deployment
  A->>A: read status, scope, time, severity, danger and area from the document
  A->>A: link it to earlier messages it refers to
  A-->>R: id, or a refusal number
```

The relayer prepares the text, but cannot change it: one changed byte breaks the hash. The keys and the exact XML around the hash are constructor arguments, so nobody can add a key later.

**Danger.** The alert's signed event code (OASIS `OET:v1.2` or Canada's `CAP-CP:Event:0.4`) maps to one of 18 dangers. The table is generated from [hazards.json](../hazards.json). A code the table does not know, or no code at all, means "unknown", and unknown never pays. The words "small craft" in the signed title add danger at sea. That rule can only refuse more, never pay more.

**Disasters.** Publishers send updates for days. A linked update names earlier messages in its signed text. The contract follows those references to one disaster id and remembers the earliest time. A home is paid at most once per disaster id, and must have been enrolled before that time. A fresh warning that names no earlier one gets a new id, and can pay again. An update that has expired or names no area cannot pay, but it still ends the alerts it names and keeps the chain of messages together.

## Life of a chest

```mermaid
stateDiagram-v2
  [*] --> Open: constructor fixes every rule
  Open --> Open: donate, enrol, pay
  Open --> Closed: the closing time passes
  Closed --> Closed: take_back, one donor at a time
  Closed --> Empty: the last donor takes the rest
```

## Will this home be paid?

```mermaid
flowchart TD
  A[pay is called] --> B{In force and not withdrawn?}
  B -->|no| R1[6 or 10]
  B -->|yes| C{Signed by the keys the chest asks for?}
  C -->|no| R2[107]
  C -->|yes| D{Every danger named is one the chest covers?}
  D -->|unknown| R3[117]
  D -->|other| R4[116]
  D -->|yes| E{Severe, urgent and certain enough?}
  E -->|no| R5[109]
  E -->|yes| F{Enrolled before the disaster began?}
  F -->|no| R6[111]
  F -->|yes| F2{Confirmed by the second person, if the chest has one?}
  F2 -->|no| R10[120]
  F2 -->|yes| G{Not yet paid for this alert chain, payments left, waited long enough?}
  G -->|no| R7[118, 112 or 113]
  G -->|yes| G2{A warning it was paid for still running, for the same danger?}
  G2 -->|yes| R11[123]
  G2 -->|no| H{Inside the alert area, and in the country that sent it?}
  H -->|no| R8[110 or 122]
  H -->|yes| I{Within the daily limit?}
  I -->|no| R9[114]
  I -->|yes| P[Fixed amount goes to the home]
```

## Withdrawals

```mermaid
flowchart LR
  A[Alert] -->|homes paid| P[Paid stays paid]
  A --> W[Agency sends Cancel or Update]
  W --> S{Same sender, same key?}
  S -->|yes| X[Alert is retired, no more payments]
  S -->|no| N[Ignored]
  X -->|somebody submits the old alert again| X
```

A payment is final. A family that acted on an official warning should not have to return the money because the storm turned.

## Refunds

Each donor's share is `given × what the chest holds ÷ donations not yet returned`, rounded down. The remainder stays for the donors after, so the last one empties the chest.

```mermaid
flowchart LR
  D[donated] --> E[= paid + returned + held by the chest]
```

This holds after every call and is checked with random sequences in `contracts/chest/src/test_money.rs`. Tokens sent straight to the contract, outside `donate`, are shared among the donors.

## Building on it

```mermaid
flowchart LR
  Y[Your contract] -->|active id, info| A[Alerts contract]
  A -->|Alert: danger, area, severity, times| Y
  Y --> Z[Pause a loan, release wages, open a shelter fund]
```

See [build-on-stormchest.md](build-on-stormchest.md).

## The offline ledger

`wasm/ledger.wasm` is Stellar's contract host (`soroban-env-host` 28.0.2) compiled to WebAssembly from [ledger/](../ledger). It runs the exact contract bytes that are on testnet, with testnet's resource limits and a clock we can set. Differences from the network: a single source account signs each call, there are no fees and no consensus.

## Where things are

| Folder | |
|---|---|
| `contracts/` | `alerts`, `chest`, `grace` (example loan) and `shared` |
| `lib/` | Client code for Node and the browser, replay and simulation |
| `relayer/` | Carries alerts, asks chests to pay |
| `web/` | Static site, built with Vite, no framework |
| `scripts/` | Judge check, evidence, deployment, consistency checks |
| `fixtures/`, `test/published/` | Real alerts. Only `fixtures/made-up/` is invented |
| `runs/`, `deployments/` | Logs and addresses, earlier versions included |
| `ledger/`, `wasm/` | The offline ledger and the deployed bytes |
