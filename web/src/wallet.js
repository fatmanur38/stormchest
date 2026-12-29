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
    window.open = open;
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
  return Promise.race([answer, watch]);
}

/** Resolves when the visitor has been away from this page, is back, and an answer had time to arrive. */
const returned = (signal) => new Promise((ok) => {
  let away = document.hidden;
  const look = () => {
    if (document.hidden || !document.hasFocus()) away = true;
    else if (away) { away = false; setTimeout(() => { if (!signal.aborted && !document.hidden) ok(); }, 2500); }
  };
  document.addEventListener('visibilitychange', look, { signal });
  addEventListener('blur', look, { signal });
  addEventListener('focus', look, { signal });
});

/**
 * Asks in Albedo's window. A blocked window gets one more try, straight from a fresh tap, which most browsers allow.
 * Whoever comes back without an answer can ask again: after making an account, Albedo may stay on its own page.
 */
async function asked(ready, label, ask) {
  await ready(label);
  const answers = [];
  let blocked = false;
  for (;;) {
    const round = new AbortController();
    const one = inWindow(ask).then((value) => ({ value }));
    one.catch(() => { /* heard in the race, now or later */ });
    answers.push(one);
    const again = returned(round.signal).then(() => ready(label, `Albedo has not answered yet. Tap “${label}” to ask it again. An account you have just made is kept. Never send real money to it: this page uses only free test money.`, round.signal)).then(() => ({}));
    try {
      const r = await Promise.race([...answers, again]);
      if ('value' in r) return r.value;
    } catch (e) {
      if (!e.blocked) throw e;
      if (blocked) throw plain(`${BLOCKED} Allow pop-ups for this page in the browser’s settings and try again, or open the page in another browser. Nothing was sent.`);
      blocked = true;
      answers.length = 0;
      round.abort();
      await ready(label, `${BLOCKED} Tap “${label}” to try again. If the browser asks, allow pop-ups for this page.`);
    } finally { round.abort(); }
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
    const { pubkey } = await asked(ready, 'Open Albedo', () => albedo.publicKey({}).catch(() => { throw plain('Albedo did not share an address. If you have just made an account there, it is kept: tap “Connect Albedo” again and confirm.'); }));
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
