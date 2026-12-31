/** Small movements of the page itself. Everything is visible without them. */
const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Lets blocks rise in, one after another, the first time they are seen. */
export function arrivals(root = document) {
  if (STILL || !window.IntersectionObserver) return;
  const look = new IntersectionObserver((list) => {
    list.filter((e) => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty('--order', i); e.target.dataset.rise = 'in'; look.unobserve(e.target); });
  }, { rootMargin: '0px 0px -12% 0px' });
  for (const e of root.querySelectorAll('[data-rise]')) { if (e.getBoundingClientRect().top > innerHeight * 0.88) { e.dataset.rise = 'wait'; look.observe(e); } else e.dataset.rise = 'in'; }
}

/** Runs once when an element is well in view. */
export function onSight(element, run, share = 0.6) {
  if (!element) return;
  const look = new IntersectionObserver(([e]) => { if (e.isIntersecting) { look.disconnect(); run(); } }, { threshold: share });
  look.observe(element);
}

/** Plays the Canadian payment again: 129 seconds in under five. `tell(n)` hears each of the three moments. */
export function clock(root, tell = () => {}) {
  if (STILL || !root) return;
  const seconds = root.querySelector('.seconds');
  const marks = [...root.querySelectorAll('li')];
  const at = [0, 119, 129];
  root.style.setProperty('--run', 0);
  marks.forEach((m, i) => { if (i) m.dataset.wait = ''; });
  tell(0);
  onSight(root, () => {
    let from;
    const tick = (ms) => {
      from ??= ms;
      const s = Math.min(129, (ms - from) / 37);
      root.style.setProperty('--run', s / 129);
      seconds.textContent = Math.floor(s);
      marks.forEach((m, i) => { if (s >= at[i] && 'wait' in m.dataset) { delete m.dataset.wait; tell(i); } });
      if (s < 129) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 0.8);
}

/** Counts a number up to its value. */
export function count(element, value) {
  if (STILL || !(value > 0) || element.dataset.done) { element.textContent = value; return; }
  element.dataset.done = '';
  element.textContent = 0;
  onSight(element, () => {
    let from;
    const tick = (ms) => { from ??= ms; const k = Math.min(1, (ms - from) / 1100); element.textContent = Math.round(value * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, 0.1);
}
