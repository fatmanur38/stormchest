// Finding a chest's homes, and paying all that are due. Both work the same on testnet and on the offline ledger.
import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';

const HORIZON = 'https://horizon-testnet.stellar.org';
/** One call may pay this many. Stellar's limits, measured with the deployed code, allow about twice as many. */
export const GROUP = 20;

/**
 * The home numbers an organiser ever sent to `chest`, from the account's own history. The RPC server forgets
 * events after about a week; this history stays. The chest has the last word: a number it does not know is no home.
 * `all` is false when the pages ran out before the history did. An organiser that is a contract has no such history.
 */
export async function enrolledBy(organiser, chest, { get = fetch, pages = 10 } = {}) {
  const ids = new Set();
  if (!S.StrKey.isValidEd25519PublicKey(organiser)) return { ids: [], all: false };
  let cursor = '';
  for (let i = 0; i < pages; i++) {
    const r = await get(`${HORIZON}/accounts/${organiser}/operations?order=desc&limit=200${cursor && `&cursor=${cursor}`}`);
    if (!r.ok) throw new Error(`Stellar’s history server: HTTP ${r.status}`);
    const list = (await r.json())._embedded.records;
    for (const o of list) {
      if (o.type !== 'invoke_host_function' || !o.transaction_successful || o.parameters?.length !== 5) continue;
      const [to, what, home] = o.parameters.map((p) => S.scValToNative(S.xdr.ScVal.fromXDR(p.value, 'base64')));
      if (to === chest && what === 'enrol') ids.add(Buffer.from(home).toString('hex'));
    }
    if (list.length < 200) return { ids: [...ids], all: true };
    cursor = list.at(-1).paging_token;
  }
  return { ids: [...ids], all: false };
}

/** Nothing more can be paid today, whichever home asks: the daily limit, or an empty chest. */
const EMPTY = [114, 310];
/**
 * Pays every home that is due, in groups. The contract pays a whole group or nobody, so a group it refuses is
 * halved until the home it objects to stands alone. A refusal is found in the dry run and costs nothing.
 *
 * `homes(alert)` says who is due for it, asked again before each alert. `pay(alert, ids)` answers with { hash }.
 * A broken connection ends the round as `lost`; what was paid before stays in `paid`.
 */
export async function payAll(alerts, homes, pay, told = () => {}) {
  const paid = [];
  const hashes = [];
  const refused = new Map();
  const done = (rest) => ({ paid, hashes, refused: [...refused].filter(([id]) => !paid.includes(id)).map(([id, code]) => ({ id, code })), ...rest });
  try {
    for (const alert of alerts) {
      const due = await homes(alert);
      const groups = [];
      for (let i = 0; i < due.length; i += GROUP) groups.push(due.slice(i, i + GROUP));
      while (groups.length) {
        const ids = groups.shift();
        try {
          hashes.push((await pay(alert, ids)).hash);
          paid.push(...ids);
          told(paid.length);
        } catch (e) {
          if (!e.code) throw e;
          if (ids.length > 1) groups.unshift(ids.slice(0, ids.length >> 1), ids.slice(ids.length >> 1));
          else {
            refused.set(ids[0], e.code);
            if (EMPTY.includes(e.code)) { for (const id of groups.flat()) refused.set(id, e.code); return done(); }
          }
        }
      }
    }
  } catch (e) { return done({ lost: e }); }
  return done();
}
