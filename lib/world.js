// A stage for replays and simulations: the offline ledger with the alerts contract, a test token and any chests a story needs.
import * as S from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';
import { v } from './chain.js';
import { openLedger } from './ledger.js';
import { ALL, FOR_HOMES } from './hazards.js';
import { REASONS, contracts } from './stormchest.js';

const ONE = 10000000;
const DAY = 86400;

/** `files` holds the bytes of wasm/: { ledger, alerts, chest, grace }. */
export async function openWorld(files, issuers, now) {
  const ledger = await openLedger(files.ledger, now);
  const does = contracts(ledger);
  const [owner, stranger] = [ledger.account(), ledger.account()];
  const code = Object.fromEntries(['alerts', 'chest', 'grace'].map((n) => [n, ledger.upload(owner, files[n])]));
  const token = ledger.token(owner, S.Asset.native());
  const alerts = (await does.createAlerts(owner, code.alerts, issuers)).value;
  const world = {
    ledger, does, alerts, owner,
    at: (t) => { ledger.now = Math.floor(t); },
    record: async ({ document, signatures }, info = 0) => Buffer.from((await does.record(stranger, alerts, document, signatures, info)).value),
    active: (id, info = 0) => does.active(alerts, id, info),
    /** A standard chest that pays 10 per home. `gifts` are in test XLM, one donor each. */
    async chest({ gifts = [100], witnessed = false, ...rules } = {}) {
      const witness = witnessed && ledger.account();
      const donors = gifts.map(() => ledger.account());
      const closes = ledger.now + 30 * DAY;
      const id = (await does.openChest(owner, code.chest, { name: 'Replay chest', token, alerts, signers: 1, hazards: FOR_HOMES, amount: 10 * ONE, dailyLimit: 100 * ONE, payments: 5, cooldown: 0, closes, ...(witness && { witness: witness.publicKey() }), ...rules })).value;
      for (const [i, donor] of donors.entries()) await does.donate(donor, id, gifts[i] * ONE);
      let homes = 0;
      return {
        id, donor: donors[0], closes,
        async home(place) {
          // An account must hold 1 XLM to exist, so a home's own money is what it holds beyond that.
          const [home, payee] = [Buffer.alloc(32, ++homes), ledger.account(BigInt(ONE))];
          await does.enrol(owner, id, home, place, payee.publicKey(), undefined, rules.grid);
          return { id: home, payee: payee.publicKey(), holds: async () => Number(await ledger.view(token, 'balance', [v.address(payee.publicKey())])) / ONE - 1 };
        },
        confirm: (home) => does.confirm(witness, id, [home.id]),
        /** Another home on an account that is already in use. */
        again: (place, account) => does.enrol(owner, id, Buffer.alloc(32, 99), place, account),
        pay: (alert, home, info = 0) => does.pay(stranger, id, alert, info, [home.id], { alerts }),
        takeBack: async (i = 0) => Number((await does.takeBack(donors[i], id)).value) / ONE,
        holds: async () => Number(await ledger.view(token, 'balance', [v.address(id)])) / ONE,
        rules: () => does.rules(id),
        books: () => does.books(id),
      };
    },
    async loan(place, { due, grace, hazards = ALL, signers = 1 }) {
      const { value: id } = await ledger.create(owner, code.grace, [v.struct({
        alerts: v.address(alerts), signers: v.u32(signers), hazards: v.u32(hazards), home: v.struct({ lat: v.i32(Math.round(place[0] * 1e5)), lon: v.i32(Math.round(place[1] * 1e5)), country: v.u32(place[2] ?? 0) }),
        due: v.u64(due), grace: v.u64(grace), extensions_left: v.u32(2),
      })]);
      return { due: async () => Number((await ledger.view(id, 'loan')).due), extend: async (alert, info = 0) => Number((await ledger.call(stranger, id, 'extend', [v.bytes(alert), v.u32(info)])).value) };
    },
  };
  return world;
}

/** Runs one check. `refusal` is the error number a contract must answer with; without it the call must succeed. */
export async function check(title, expected, action, refusal) {
  const started = performance.now();
  let got;
  let ok;
  try {
    const said = await action();
    [got, ok] = said?.ok === undefined ? [said || 'Accepted', !refusal] : [said.text, said.ok && !refusal];
  } catch (e) {
    if (!e.code) throw e;
    [got, ok] = [`Refused: ${REASONS[e.code]}`, e.code === refusal];
  }
  return { title, expected, got: String(got), ok, code: refusal ?? 0, ms: Math.round(performance.now() - started) };
}
