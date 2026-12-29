# Security

Testnet software with test money. **It has not been audited.** Do not put real funds in it.

Report a problem through GitHub's private vulnerability reporting on this repository, or an issue if it can be public. Please do not test against accounts that are not yours.

## What the contracts promise

1. Money leaves a chest in two ways only: the fixed amount to an enrolled home under a matching alert, or a donor's share after closing.
2. In a chest with a second person, no home is paid that this person has not confirmed.
3. Nobody can change a rule, a key or the code after creation. There is no admin and no pause.
4. A home is paid once per linked alert chain, and not at all if it was enrolled after the disaster began. A practice chest allows late enrolment. While a warning it was paid for still runs, a home gets nothing more for the same danger, linked or not.
5. An alert counts only if a key fixed at deployment signed exactly that text.

## Attacks we considered

Fourteen of them were signed and sent to testnet, where [each one failed](docs/attacks.md).

| Attack | What stops it | Shown by |
|---|---|---|
| Change a word or a coordinate | The hash no longer matches the signature | Replay, live check |
| Send a drill or a test | Only `Actual` and `Public` messages count | Replay |
| Send an old alert again | Expiry is checked when recording and when paying; alerts older than 30 days are refused | Replay |
| Send a withdrawn alert again | Withdrawals are remembered for 60 days | Replay |
| Record with fewer signatures, to weaken an alert | Signatures add up and are never removed; a chest names the keys it needs | Replay |
| Withdraw another agency's alert | Only the same sender with the same key can | Contract tests |
| Use an update to collect twice | Linked updates share an incident id | Replay |
| Enrol a home once the alert is out | The earliest message of the disaster decides. Not stopped if the agency renews the warning without naming the old one | Replay |
| Collect again on a renewal that names no earlier message | Refused while the paid warning runs. Not stopped after it has run out | Replay, contract tests |
| Use another country's warning whose area crosses the border | The country in the signed identifier must be the home's | Replay, contract tests |
| Use a warning about something else | Every danger named must be covered, unknown is refused. Words for the sea in the title count as danger at sea, whatever the code. Not stopped if the publisher files the warning under another danger and the title does not say so | Replay, simulation |
| Invent homes and collect as the organiser | A second person must confirm each home, and an account counts once. Not stopped if the two work together | Replay, live demo |
| Let an alert outlive its own ending | An update retires what it names, even when it has expired or has no area | Replay, contract tests |
| Drain a chest through many homes | Daily limit, payment limit and waiting time | Contract tests |
| Take another donor's share, or gain by rounding | Paid to the donor only, rounded down, the last donor empties the chest | Random sequences in contract tests |
| Hide a false field in a comment or an attribute | The signed text is in canonical form, which has no comments and escapes `<`, so a tag found in it is a real tag | Contract tests |
| Break the reader with a strange file | Missing or malformed fields and open polygons are refused | 30,000 damaged copies of a real alert in contract tests |

## What we accept

- A stolen publisher key can create false alerts. The limits of each chest bound the loss.
- The organiser and the second person together are trusted to enrol real homes. A chest can be opened without a second person, and then says so. In our standing chests we hold both keys. See [privacy and enrolment](docs/privacy-and-enrollment.md).
- Anyone can submit an alert, so anyone can pay for storing many genuine ones. They cost the sender, not the chest.

## Keys

No key is in the repository or in the site. The site makes throwaway testnet accounts. Keys of chests opened there stay in the browser tab's session storage, so that a reload does not lose them, and are gone when the tab closes. Notes on homes written down offline hold no key. The site never asks for a secret key or a recovery phrase. A connected wallet signs by itself; the page sends what comes back only if it is exactly the transaction it asked for. `npm run check` fails when a Stellar secret key appears in the built site or in the repository's text files.
