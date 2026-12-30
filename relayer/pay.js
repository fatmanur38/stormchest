// Payments the relayer still owes an answer. A job is written down before anything is sent and is
// removed only when Stellar has answered, so a broken connection or a crash never loses a payment
// and never makes one twice. The chest decides who is paid; nothing here is a decision about that.
import { NOT_YET, REASONS } from '../lib/stormchest.js';
import { rest } from './plan.js';

export const jobKey = (chest, home, incident) => `${chest} ${home} ${incident}`;

/**
 * `state` is kept on disk by `save`. It holds `jobs` and `paid`, both by chest, home and disaster.
 * `send(job, note)` asks the chest and resolves to { hash, at, fee }. `look(hash)` resolves to
 * { status, at, now }, as Stellar tells it. `log(line)` writes one line of the record.
 */
export function payments({ state, save, send, look, log, now = Date.now, random = Math.random }) {
  state.jobs ??= {};
  state.paid ??= {};
  const about = ({ chest, contract, home, town, alert, info, event, hazards, sent, tries }) => ({ chest, contract, home, town, alert, info, event, hazards, sent, tries });
  const close = (key, job) => {
    for (const i of job.incidents) state.paid[jobKey(job.contract, job.home, i)] = now();
    delete state.jobs[key];
  };
  const receipt = (key, job, r) => {
    close(key, job);
    log({ what: 'paid', ...about(job), amount: job.amount, token: job.token, hash: r.hash, fee: r.fee ?? job.fee, onChain: new Date(r.at * 1000).toISOString() });
  };
  const later = (job, kind, why) => {
    Object.assign(job, { kind, next: now() + rest(job.tries, 30, random) * 1000 });
    log({ what: 'payment waiting', ...about(job), kind, why });
  };

  async function settle(key, job) {
    job.tries++;
    // Something was signed earlier. First find out what became of it.
    if (job.hash) {
      const found = await look(job.hash);
      if (found.status === 'SUCCESS') return receipt(key, job, { hash: job.hash, at: found.at });
      if (found.status !== 'FAILED' && found.now <= job.until) return later(job, 'pending', `waiting to hear of ${job.hash}`);
      // It failed, or its time is over and it can no longer land.
      Object.assign(job, { hash: undefined, until: undefined });
    }
    if (job.newer) Object.assign(job, { others: [] }, job.newer, { newer: undefined });
    try {
      const r = await send(job, async ({ hash, until }) => { Object.assign(job, { hash, until }); await save(); });
      return receipt(key, job, r);
    } catch (e) {
      if (e.code === 118) { close(key, job); return log({ what: 'already paid', ...about(job), code: 118, why: 'this home already has its payment for this alert chain' }); }
      if (NOT_YET.includes(e.code)) return later(job, e.code === 310 ? 'chest empty' : 'not yet', REASONS[e.code]);
      if (e.code) {
        log({ what: 'payment refused', ...about(job), code: e.code, why: REASONS[e.code] ?? `error ${e.code}` });
        // Another block of the same message may name a danger the chest does pay for.
        const [next, ...others] = job.others ?? [];
        if (next) Object.assign(job, next, { others, tries: 0, next: 0, kind: undefined, hash: undefined, until: undefined });
        else delete state.jobs[key];
        return;
      }
      // `busy` and `poor` were turned away before entering the ledger, `failed` left no trace but its fee.
      if (['busy', 'poor', 'failed'].includes(e.kind)) Object.assign(job, { hash: undefined, until: undefined });
      later(job, { poor: 'relayer has no XLM', unknown: 'unknown' }[e.kind] ?? 'unreachable', e.message.slice(0, 200));
    }
  }

  return {
    /** Notes homes to ask for. A home already noted, or already paid, is left as it is. */
    add(chest, homes, alert) {
      for (const h of homes) {
        const key = jobKey(chest.id, h.id, alert.incidents[0]);
        const job = state.jobs[key];
        // An update retires the alert this job was about, so the job goes on with the update.
        // A message can have several blocks. The first is asked for, the others wait in case it is refused.
        if (job) {
          const last = job.newer ?? job;
          if (last.alert !== alert.alert) job.newer = alert;
          else if (last.info !== alert.info && !last.others?.some((o) => o.info === alert.info)) last.others = [...(last.others ?? []), alert];
        }
        if (job || alert.incidents.some((i) => state.paid[jobKey(chest.id, h.id, i)])) continue;
        state.jobs[key] = { chest: chest.key, contract: chest.id, home: h.id, town: h.town, amount: '5', token: 'XLM', ...alert, tries: 0, next: 0 };
      }
    },
    /** Works through the jobs that are due, one after another. */
    async work() {
      for (const [key, job] of Object.entries(state.jobs)) {
        if (job.next > now()) continue;
        // After a refusal the job may go on at once with the next block of the message.
        do {
          try { await settle(key, job); } catch (e) { later(job, 'unreachable', e.message.slice(0, 200)); }
          await save();
        } while (state.jobs[key] === job && !job.next);
      }
    },
    get waiting() { return Object.values(state.jobs); },
  };
}

/** Earlier versions kept paid homes without their chest. */
export function moved(paid, chests) {
  const chestOf = Object.fromEntries(Object.values(chests).flatMap((c) => c.homes.map((h) => [h.id, c.id])));
  return Object.fromEntries(Object.entries(paid).map(([k, t]) => (k.split(' ').length === 2 ? [`${chestOf[k.split(' ')[0]]} ${k}`, t] : [k, t])));
}
