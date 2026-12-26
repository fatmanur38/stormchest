/** The five-step picture. It plays once when it comes into view, then follows the visitor. */
export function story(root) {
  const buttons = [...root.querySelectorAll('button')];
  const go = (n) => {
    root.dataset.stage = n;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === n)));
  };
  let timer;
  const stop = () => clearInterval(timer);
  buttons.forEach((b, i) => { b.onclick = () => { stop(); go(i + 1); }; });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { go(4); return; }
  go(1);
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    let n = 1;
    timer = setInterval(() => { go(++n); if (n === 5) stop(); }, 2600);
  }, { threshold: 0.6 });
  seen.observe(root.querySelector('svg'));
}
