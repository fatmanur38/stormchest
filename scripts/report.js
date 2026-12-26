// Collects checks from every mode, prints them, and writes reports/judge-results.json and .md.
import fs from 'node:fs';

const LABEL = {
  setup: 'Setup',
  replay: 'Historical Replay: real signed alerts, their own time, standard chests, offline ledger',
  simulation: 'Synthetic Scenario: invented alerts, offline ledger',
  live: 'Live Testnet: real alerts, real transactions, a practice chest',
};
export const tx = (hash) => `https://stellar.expert/explorer/testnet/tx/${hash}`;

export function report() {
  const checks = [];
  const started = new Date();
  let mode;
  return {
    checks,
    begin(name) { mode = name; console.log(`\n${LABEL[name]}`); },
    check(ok, name, detail = '', links = []) {
      checks.push({ mode, ok: !!ok, name, detail, links, at: new Date().toISOString() });
      console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail && `\n      ${detail}`}${links.map((l) => `\n      ${l}`).join('')}`);
    },
    get failed() { return checks.filter((c) => !c.ok).length; },
    /** `state` is how the live part ended, `why` a sentence when it was not shown. */
    write(state, why = '') {
      const count = (m) => checks.filter((c) => c.mode === m).length;
      const live = checks.some((c) => !c.ok && c.mode === 'live') ? 'FAILED' : state;
      const core = !count('replay') ? 'NOT_RUN' : checks.some((c) => !c.ok && c.mode !== 'live') ? 'FAILED' : 'PASSED';
      const data = { network: 'testnet', started: started.toISOString(), finished: new Date().toISOString(), core, live, why, passed: checks.length - this.failed, failed: this.failed, ran: Object.keys(LABEL).filter(count), checks };
      const dir = new URL('../reports/', import.meta.url);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(new URL('judge-results.json', dir), `${JSON.stringify(data, null, 1)}\n`);
      fs.writeFileSync(new URL('judge-results.md', dir), `# Judge results\n\n${data.started} to ${data.finished}. ${data.passed} passed, ${data.failed} failed.\n\n| Part | Result |\n|---|---|\n| Core, offline | ${core} |\n| Live | ${live}${why && `. ${why}`} |\n${Object.keys(LABEL).filter(count).map((m) => `\n## ${LABEL[m]}\n\n${checks.filter((c) => c.mode === m).map((c) => `- ${c.ok ? 'PASS' : '**FAIL**'} ${c.name}${c.detail && `: ${c.detail.replace(/\n\s*/g, ' ')}`}${c.links.map((l, i) => ` [proof${i ? ` ${i + 1}` : ''}](${l})`).join('')}`).join('\n')}\n`).join('')}`);
      console.log(`\n${data.passed} passed, ${data.failed} failed.\nCore  ${core}\nLive  ${live}${why && `: ${why}`}\nWritten to reports/judge-results.md`);
    },
  };
}
