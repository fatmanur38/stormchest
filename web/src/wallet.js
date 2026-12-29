// A visitor's own wallet. It keeps its key to itself: this page hands it a transaction and gets it back signed.
// Varial is a browser extension. Albedo opens in a window of its own, so it also works on a phone.
import { NETWORK } from '../../lib/chain.js';

const plain = (text) => Object.assign(new Error(text), { plain: true });
const REFUSED = 'The wallet did not sign, so nothing was sent.';

const BLOCKED = 'This browser blocked the Albedo window.';

/** Albedo never answers when its window is blocked or closed, so the window is watched while it is asked. */
async function inWindow(ask) {
  const { open } = window;
  let opened;
  let blocked = false;
  window.open = (...a) => {
    opened = open.apply(window, a);
    // The library would wait for a window that does not exist. An error here makes it give up at once.
    if (!opened) { blocked = true; throw new Error('blocked'); }
    return opened;
  };
  const answer = ask().catch((e) => { throw blocked ? Object.assign(new Error(BLOCKED), { blocked }) : e; });
  // The library opens its window after a promise or two, not at once.
  const watch = new Promise((_, no) => {
    const every = setInterval(() => {
      // After a real answer the library closes the window itself, so the answer gets a moment to win.
      if (opened?.closed) { clearInterval(every); setTimeout(no, 1500, plain('The Albedo window was closed, so nothing was sent.')); }
    }, 500);
    answer.catch(() => {}).finally(() => { clearInterval(every); window.open = open; });
  });
  try { return await Promise.race([answer, watch]); } finally { window.open = open; }
}

/** A blocked window gets one more try, straight from a fresh tap, which most browsers allow. */
async function asked(ready, label, ask) {
  await ready(label);
  try { return await inWindow(ask); } catch (e) { if (!e.blocked) throw e; }
  await ready(label, `${BLOCKED} Tap “${label}” to try again. If the browser asks, allow pop-ups for this page.`);
  try { return await inWindow(ask); } catch (e) {
    throw e.blocked ? plain(`${BLOCKED} Allow pop-ups for this page in the browser’s settings and try again, or open the page in another browser. Nothing was sent.`) : e;
  }
}

const library = () => import('@albedo-link/intent');
/** Fetches Albedo's small library before it is needed: a browser may block a window that opens long after the tap. */
export const warm = () => { library().catch(() => { /* the tap will try again */ }); };

const WALLETS = {
  async varial() {
    const { getNetwork, isConnected, requestAccess, signTransaction } = await import('@stellar/varial-sdk');
    // The extension answers through the page, so silence means that it is not there.
    const there = await Promise.race([isConnected(), new Promise((ok) => setTimeout(ok, 3000))]);
    if (!there?.isConnected) throw plain('This browser has no Varial extension. Install it from varialwallet.com, or use Albedo.');
    const { address, error } = await requestAccess();
    if (error || !address) throw plain('Varial did not share an address. Unlock it and allow this page.');
    const testnet = async () => { if ((await getNetwork()).networkPassphrase !== NETWORK) throw plain('Varial is set to another network. Choose Testnet in it, then try again. This page never uses real money.'); };
    await testnet();
    return {
      name: 'Varial', address,
      sign: async (xdr) => {
        await testnet();
        const r = await signTransaction(xdr, { networkPassphrase: NETWORK, address });
        if (r.error || !r.signedTxXdr) throw plain(REFUSED);
        return r.signedTxXdr;
      },
    };
  },
  async albedo(ready) {
    const { default: albedo } = await library();
    const { pubkey } = await asked(ready, 'Open Albedo', () => albedo.publicKey({}).catch(() => { throw plain('Albedo did not share an address.'); }));
    return {
      name: 'Albedo', address: pubkey,
      sign: async (xdr) => {
        return (await asked(ready, 'Sign in Albedo', () => albedo.tx({ xdr, pubkey, network: 'testnet' }).catch(() => { throw plain(REFUSED); }))).signed_envelope_xdr;
      },
    };
  },
};

/**
 * Asks for the visitor's address. What comes back stands in for a key pair in lib/chain.js.
 * A browser opens a window only right after a click, so `ready` waits for one when the last is too old, or when
 * it is given a reason. `tell` hears what is being waited for.
 */
export async function connect(kind, ready, tell) {
  const { name, address, sign } = await WALLETS[kind](ready);
  return { name, publicKey: () => address, signTransaction: async (xdr) => {
    tell(`Waiting for you to sign in ${name}`);
    const signed = await sign(xdr);
    tell('Signed. Waiting for Stellar to record it');
    return signed;
  } };
}
