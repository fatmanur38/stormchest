// A visitor's own wallet. It keeps its key to itself: this page hands it a transaction and gets it back signed.
// Varial is a browser extension. Albedo opens in a window of its own, so it also works on a phone.
import { NETWORK } from '../../lib/chain.js';

const plain = (text) => Object.assign(new Error(text), { plain: true });
const REFUSED = 'The wallet did not sign, so nothing was sent.';

/** Albedo never answers when its window is closed, so the window is watched while it is asked. */
async function inWindow(ask) {
  const { open } = window;
  let opened;
  window.open = (...a) => (opened = open.apply(window, a));
  const answer = ask();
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
    const { default: albedo } = await import('@albedo-link/intent');
    await ready('Open Albedo');
    const { pubkey } = await inWindow(() => albedo.publicKey({}).catch(() => { throw plain('Albedo did not share an address.'); }));
    return {
      name: 'Albedo', address: pubkey,
      sign: async (xdr) => {
        await ready('Sign in Albedo');
        return (await inWindow(() => albedo.tx({ xdr, pubkey, network: 'testnet' }).catch(() => { throw plain(REFUSED); }))).signed_envelope_xdr;
      },
    };
  },
};

/**
 * Asks for the visitor's address. What comes back stands in for a key pair in lib/chain.js.
 * A browser opens a window only right after a click, so `ready` waits for one when the last is too old.
 */
export async function connect(kind, ready) {
  const { name, address, sign } = await WALLETS[kind](ready);
  return { name, publicKey: () => address, signTransaction: sign };
}
