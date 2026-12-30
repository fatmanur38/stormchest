# Security

Testnet software with test money. **It has not been audited.** Do not put real funds in it.

Report a problem through GitHub's private vulnerability reporting on this repository, or an issue if it can be public. Please do not test against accounts that are not yours.

## What the contracts promise

1. Money leaves a chest in two ways only: the fixed amount to an enrolled home under a matching alert, or a donor's share after closing.
2. In a chest with a second person, no home is paid that this person has not confirmed.
3. Nobody can change a rule, a key or the code after creation. There is no admin and no pause.
4. A home is paid once per linked alert chain, and not at all if it was enrolled after the disaster began. Both hold as far as the messages on Stellar are linked: [one missing link](docs/limitations.md#what-it-does-not-do) starts a new disaster. A practice chest allows late enrolment. While a warning it was paid for still runs, a home gets nothing more for the same danger, linked or not.
5. An alert counts only if a key fixed at deployment signed exactly that text.

## Attacks we considered

Fourteen of them were signed and sent to testnet, where [each one failed](docs/attacks.md).

| Attack | What stops it | Shown by |
|---|---|---|
| Change a word or a coordinate | The hash no longer matches the signature | Replay, live check |
| Send a drill or a test | Only `Actual` and `Public` messages count | Replay |
| Send an old alert again | Expiry is checked when recording and when paying; alerts older than 30 days are refused | Replay |
| Send a withdrawn alert again | Withdrawals are remembered for 60 days. Not stopped for a warning that is valid longer than that: it would count again until somebody records its withdrawal once more. None of our 445 recorded messages is valid for more than 7 days | Replay |
| Record with fewer signatures, to weaken an alert | Signatures add up and are never removed; a chest names the keys it needs | Replay |
| Withdraw another agency's alert | Only the same sender with the same key can | Contract tests |
| Use an update to collect twice | Linked updates share an incident id. Not stopped if an update names only the message before it and that one was not recorded first, once the paid warning has run out and the waiting time has passed. All 250 recorded updates where it could happen named their whole history | Replay |
| Enrol a home once the alert is out | The earliest message of the disaster decides. Not stopped if the agency renews the warning without naming the old one | Replay |
| Collect again on a renewal that names no earlier message | Refused while the paid warning runs. Not stopped after it has run out | Replay, contract tests |
| Use another country's warning whose area crosses the border | The country in the signed identifier must be the home's | Replay, contract tests |
| Use a warning about something else | Every danger named must be covered, unknown is refused. Twelve words for the sea in the title count as danger at sea, whatever the code. Others do not: Bahrain's Arabic warnings of "strong winds and high waves" are filed as wind and are not recognised. All we found were rated moderate, so a chest that asks for severe refuses them. Not stopped if the publisher files the warning under another danger and the title does not say so | Replay, simulation |
| Invent homes and collect as the organiser | A second person must confirm each home, and an account counts once. Not stopped if the two work together | Replay, live demo |
| Let an alert outlive its own ending | An update retires what it names, even when it has expired or has no area | Replay, contract tests |
| Drain a chest through many homes | Daily limit, payment limit and waiting time | Contract tests |
| Take another donor's share, or gain by rounding | Paid to the donor only, rounded down, the last donor empties the chest | Random sequences in contract tests |
| Hide a false field in a comment or an attribute | The signed text is in canonical form, which has no comments and escapes `<`, so a tag found in it is a real tag. Only a processing instruction could still hide one, and the publisher itself would have to sign it | Contract tests |
| Break the reader with a strange file | Missing or malformed fields and open polygons are refused | 30,000 damaged copies of a real alert in contract tests |

## Attacks and the tests that hold them

The last column links to transactions we signed and sent although a wallet would have dropped them. Stellar marks each as failed.

| Attack | Refused because | Test | Failed on testnet |
|---|---|---|---|
| Change one byte of an alert | The signature no longer fits | `any_changed_byte_is_refused` | [84bcff58](https://stellar.expert/explorer/testnet/tx/84bcff58e68f96d22f32dd126703c71d6c4a7d44833d23ecef887df43a093020) |
| Sign with another key, or not at all | Only keys fixed at deployment count | `wrong_key_no_signature_and_unknown_issuer_are_refused` | [c214f52e](https://stellar.expert/explorer/testnet/tx/c214f52e7937415bbdc211a750b04dd9643c5cdb6fc95ec0e15163fed1679202) |
| Send a genuine drill | Only real, public messages count | `test_message_with_a_genuine_signature_is_refused` | [8c45b120](https://stellar.expert/explorer/testnet/tx/8c45b120feae3425309701253481aa4e2ff96bf30c3d11f22eb5d7d1ea7c7a70) |
| Bring back a withdrawn alert | Withdrawals are remembered | `an_old_alert_cannot_outlive_its_withdrawal` | [32dccf33](https://stellar.expert/explorer/testnet/tx/32dccf334cc9fe5b39cbba8b96e83096cadf467caeecf14c85a55e536571c432) |
| Withdraw somebody else's alert | Same sender and same key only | `only_the_same_sender_with_the_same_key_can_withdraw_an_alert` | In the tests only |
| Collect again on an update | Linked updates share an incident | `updates_of_one_disaster_pay_a_home_once` | Asked twice on one alert: [78a6ef6b](https://stellar.expert/explorer/testnet/tx/78a6ef6bb3a74768aa8653bc5c28357bac58ecbd027c4b36e2ae3d33c592897f) |
| Join after the warning | The first message's time decides | `a_home_enrolled_after_the_disaster_began_is_not_paid` | [1d59929e](https://stellar.expert/explorer/testnet/tx/1d59929ec409b8ff8e05543a12d4b140dacba0890b0b3beddefc45dafbfd48ca) |
| Invent a home as the organiser | A second person must confirm it | `a_home_counts_only_from_the_moment_the_witness_confirms_it` | [a76690ca](https://stellar.expert/explorer/testnet/tx/a76690ca26c5c712d3ca649f36442e3142ebd3346886c5d3975965be6c4ba848) |
| Use a boat warning for a house | Every danger named must be on the list, and some words for the sea in the title count too | `irans_marine_warning_pays_nobody_on_land_and_nobody_abroad` | Another danger: [bede234e](https://stellar.expert/explorer/testnet/tx/bede234eb42aa7b490b936e06f5a31034d98ae928c3bffc23415e71ea4576977) |
| Collect again on a renewal that names no earlier message | The paid warning still runs | `an_unlinked_renewal_pays_nothing_while_the_paid_warning_runs` | In the tests only |
| Use a neighbouring country's warning | The country in the signed identifier must be the home's | `a_neighbouring_countrys_warning_does_not_pay` | [de31933c](https://stellar.expert/explorer/testnet/tx/de31933c9e0e1a52ac925de1ee5757285b555e160b4fa62ab3bd54301c412089) |
| Gain by rounding a refund | Random sequences must balance | `books_balance_whatever_happens` | In the tests only |

## What we accept

- A stolen publisher key can create false alerts. The limits of each chest bound the loss.
- The organiser and the second person together are trusted to enrol real homes. A chest can be opened without a second person, and then says so. In our standing chests we hold both keys. See [privacy and enrolment](docs/privacy-and-enrollment.md).
- Anyone can submit an alert, so anyone can pay for storing many genuine ones. They cost the sender, not the chest.

## Keys

No key is in the repository or in the site. The site makes throwaway testnet accounts. Keys of chests opened there stay in the browser tab's session storage, so that a reload does not lose them, and are gone when the tab closes. Notes on homes written down offline hold no key. The site never asks for a secret key or a recovery phrase. A connected wallet signs by itself; the page sends what comes back only if it is exactly the transaction it asked for. `npm run check` fails when a Stellar secret key appears in the built site or in the repository's text files.
