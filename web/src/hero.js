/** The picture on the first screen: a storm comes, the chest opens, a home is paid. */
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export function hero(root, button) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [chest, home, coin] = ['.chest', '.h2', '.coin'].map((s) => root.querySelector(s));
  const set = (state) => { root.dataset.sky = state; };
  let turn = 0;

  async function toss(n) {
    const [a, b, base] = [chest, home, root.querySelector('.stage')].map((e) => e.getBoundingClientRect());
    const from = [a.left + a.width * 0.38 - base.left, a.top + a.height * 0.5 - base.top];
    const to = [b.left + b.width * 0.45 - base.left, b.top + b.height * 0.45 - base.top];
    await Promise.all([...Array(n)].map(async (_, i) => {
      await wait(i * 170);
      const c = coin.cloneNode();
      coin.after(c);
      const at = (t, s, r) => ({ opacity: 1, transform: `translate(${from[0] + (to[0] - from[0]) * t}px, ${from[1] + (to[1] - from[1]) * t - Math.sin(Math.PI * t) * base.height * 0.42}px) translate(-50%, -50%) scale(${s}) rotate(${r}deg)` });
      await c.animate([at(0, 0.5, 0), at(0.25, 1, -90), at(0.5, 1, -180), at(0.75, 1, -270), at(1, 0.6, -360)], { duration: 950, easing: 'cubic-bezier(.45,.1,.6,1)' }).finished.catch(() => {});
      c.remove();
    }));
  }
  async function storm() {
    const me = ++turn;
    const ok = () => me === turn;
    button.textContent = 'Clear the sky';
    set('storm');
    if (still) { set('paid'); return; }
    await wait(1100); if (!ok()) return;
    set('open');
    await wait(420); if (!ok()) return;
    await toss(3); if (!ok()) return;
    set('paid');
  }
  function calm() { turn++; button.textContent = 'Send a storm'; set('calm'); }
  let touched = false;
  button.onclick = () => { touched = true; if (root.dataset.sky === 'calm') storm(); else calm(); };
  set('calm');
  if (still) return;
  setTimeout(() => { if (!touched && scrollY < 200) storm(); }, 2600);
  setInterval(() => { if (document.hidden || root.dataset.sky !== 'calm') return; root.dataset.blink = ''; setTimeout(() => { delete root.dataset.blink; }, 150); }, 3700);
}
