import paid from '../art/paid.webp?url';

/** The first screen and the five stops share one live model. Scrolling moves the camera; each stop asks the model for a state and the model gets there in its own time. */

/** What each stop shows. What is left out is 0. */
const CALM = { fill: 1 };
const STORM = { fill: 1, dark: 1, rain: 1, lid: 1, pay: 1, lit: 1 };
const STOPS = [
  null,
  { fill: 1, lid: 1 },
  { fill: 1, pins: 1 },
  { fill: 1, pins: 1, dark: 1, rain: 1, letter: 1, seal: 1 },
  { fill: 1, dark: 1, rain: 1, lid: 1, letter: 1, seal: 1, tuck: 1, pay: 1, lit: 1 },
  { fill: 1, take: 1, lid: 1, pay: 1, lit: 1, back: 1, letter: 1, seal: 1, tuck: 1 },
];
/** Seconds for a full move, and what has to happen first. */
const MOVES = {
  dark: [1.1], rain: [0.8, (s) => s.dark > 0.5], lid: [1.1, (s, w) => (!w.tuck || s.tuck > 0.4) && (!w.dark || s.dark > 0.85)], fill: [1.5, (s, w) => s.lid > 0.45 || !w.lid],
  pins: [1.3], letter: [1.2, (s) => s.dark > 0.55 || s.tuck > 0], seal: [0.65, (s) => s.letter > 0.97], tuck: [0.9, (s) => s.seal > 0.97], pay: [1.7, (s) => s.lid > 0.6], lit: [0.6, (s) => s.pay > 0.62], take: [1.6, (s) => s.lid > 0.6], back: [2, (s) => s.lid > 0.6],
};
/** Camera: angles, the width it sees, what it looks at, and where that sits on the screen. */
const WIDE = [
  { az: -7, el: 11, wide: 8.2, tall: 4.3, at: [0, 0.95, 0], x: 0.18, y: 0.07 },
  { az: -24, el: 15, wide: 4.5, tall: 2.5, at: [1.15, 0.52, 0.45], x: 0.2, y: 0.07 },
  { az: 20, el: 19, wide: 5.4, tall: 2.9, at: [-0.75, 0.5, -0.05], x: 0.2, y: 0.05 },
  { az: 5, el: 6, wide: 5.2, tall: 3.1, at: [0.05, 1.18, 0.2], x: 0.2, y: 0.03 },
  { az: 15, el: 11, wide: 4.5, tall: 2.5, at: [0.12, 0.52, 0.5], x: 0.19, y: 0.06 },
  { az: -9, el: 25, wide: 5, tall: 2.7, at: [0.5, 0.36, 0.6], x: 0.2, y: 0.05 },
];
const TALL = [
  { az: -9, el: 13, wide: 5.1, tall: 7, at: [0, 1.0, 0], x: 0, y: 0.25 },
  { az: -20, el: 17, wide: 2.5, tall: 3.6, at: [1.18, 0.5, 0.5], x: 0, y: 0.21 },
  { az: 18, el: 21, wide: 3.5, tall: 4.4, at: [-0.8, 0.5, 0], x: 0, y: 0.21 },
  { az: 4, el: 7, wide: 2.9, tall: 4.6, at: [0.1, 1.15, 0.2], x: 0, y: 0.2 },
  { az: 16, el: 13, wide: 3.1, tall: 4, at: [0.2, 0.5, 0.5], x: 0, y: 0.21 },
  { az: -8, el: 28, wide: 3.1, tall: 4.2, at: [0.65, 0.3, 0.7], x: 0, y: 0.21 },
];
const mix = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * k * (k * (6 * k - 15) + 10);
const between = (a, b, k) => ({ az: mix(a.az, b.az, k), el: mix(a.el, b.el, k), wide: mix(a.wide, b.wide, k), tall: mix(a.tall, b.tall, k), x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), at: a.at.map((v, i) => mix(v, b.at[i], k)) });

/** Drawing without a graphics card would freeze the page, so such a browser keeps the pictures. */
function drawsFast() {
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|software|basic render/i.test(name);
}

export function stage(root, button) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 60rem), (orientation: landscape) and (max-height: 34rem)');
  const view = root.querySelector('.view');
  const canvas = root.querySelector('canvas');
  const tag = root.querySelector('.tag');
  const parts = [root.querySelector('.hero'), ...root.querySelectorAll('.stops > li')];
  const now = Object.fromEntries(Object.keys(MOVES).map((k) => [k, CALM[k] ?? 0]));
  const hand = { x: 0, y: 0, tx: 0, ty: 0 };
  let model; let stop = 0; let p = 0; let shown = -1; let touched = false; let sky = 'calm';
  let seen = true; let last = 0; let clock = 2; let frame = 0; let slow = 0; let dpr = 1; let tops = [];

  const paint = () => {
    root.dataset.stop = stop;
    root.dataset.sky = stop ? (STOPS[stop].lit ? 'paid' : 'calm') : sky;
    button.textContent = sky === 'calm' ? 'Send a storm' : 'Clear the sky';
    parts.forEach((e, i) => e.toggleAttribute('data-here', i === stop));
  };
  const setSky = (next) => { sky = next; paint(); };
  const wanted = () => {
    if (stop) return STOPS[stop];
    // On the way from the first screen to the first stop the chest is emptied, so that donors can fill it.
    if (p > 0.22 && sky === 'calm') return { lid: 1, fill: 0 };
    return sky === 'calm' ? CALM : STORM;
  };

  function where() {
    const y = scrollY + innerHeight * 0.02;
    let i = tops.findLastIndex((t) => t <= y);
    if (i < 0) i = 0;
    const next = tops[i + 1];
    p = next === undefined ? i : i + (y - tops[i]) / (next - tops[i]);
    const s = Math.min(parts.length - 1, Math.round(p));
    if (s !== stop) { if (!stop && s) sky = 'calm'; stop = s; paint(); }
  }
  function measure() {
    tops = parts.map((e) => e.getBoundingClientRect().top + scrollY);
    where();
  }
  function eye() {
    const set = wide.matches ? WIDE : TALL;
    const i = Math.min(set.length - 1, Math.floor(p));
    const k = Math.min(1, Math.max(0, (p - i - 0.14) / 0.72));
    const e = between(set[i], set[Math.min(set.length - 1, i + 1)], ease(k));
    e.az += hand.x * 5; e.el += hand.y * 2;
    return e;
  }
  /** Moves every part towards its wish; says whether anything still moves. */
  function advance(dt) {
    const want = wanted();
    let moving = false;
    for (const [name, [time, ready]] of Object.entries(MOVES)) {
      const to = want[name] ?? 0;
      if (now[name] === to) continue;
      moving = true;
      const back = to < now[name];
      if (!back && ready && !still && !ready(now, want)) continue;
      const step = still ? 2 : dt / (back ? time * 0.55 : time);
      now[name] = back ? Math.max(to, now[name] - step) : Math.min(to, now[name] + step);
    }
    return moving;
  }
  function draw(moving) {
    const w = view.clientWidth; const h = view.clientHeight;
    model.resize(w, h, dpr);
    model.draw(now, eye(), clock, moving);
    if (!stop) {
      const [x, y] = model.spot(-0.42, 0.98, 0.42);
      tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      if (sky === 'storm' && now.lit === 1) setSky('paid');
    }
  }
  function loop(ms) {
    if (!seen || document.hidden) { last = 0; frame = 0; return; }
    frame = requestAnimationFrame(loop);
    const dt = Math.min(0.05, last ? (ms - last) / 1000 : 0.016);
    // A screen that cannot keep up gets fewer pixels rather than fewer frames.
    if (last && ms - last < 200) { slow = slow * 0.95 + (ms - last) * 0.05; if (slow > 25 && dpr > 0.8) { dpr = Math.max(0.8, dpr - 0.25); slow = 16; } }
    last = ms; clock += dt;
    hand.x += (hand.tx - hand.x) * Math.min(1, dt * 4); hand.y += (hand.ty - hand.y) * Math.min(1, dt * 4);
    const moving = advance(dt);
    draw(moving || shown !== stop);
    shown = stop;
  }
  const wake = () => {
    if (!model || !seen) return;
    if (still) { advance(0); draw(true); } else if (!frame) frame = requestAnimationFrame(loop);
  };

  button.onclick = () => { touched = true; setSky(sky === 'calm' ? (still || !model ? 'paid' : 'storm') : 'calm'); wake(); };
  addEventListener('scroll', () => { where(); if (still) wake(); }, { passive: true });
  addEventListener('resize', () => { measure(); wake(); });
  addEventListener('load', measure);
  document.addEventListener('visibilitychange', wake);
  if (matchMedia('(hover: hover)').matches && !still) addEventListener('pointermove', (e) => { hand.tx = e.clientX / innerWidth - 0.5; hand.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(root);
  measure(); paint();

  // The words and a picture come first; the model follows when the page is quiet.
  const start = async () => {
    try {
      if (!drawsFast()) throw new Error('No graphics card');
      const { world } = await import('./world.js');
      const made = await world(canvas);
      dpr = Math.min(devicePixelRatio, wide.matches ? 1.75 : 2);
      made.resize(view.clientWidth, view.clientHeight, dpr);
      await made.compile();
      model = made; draw(true); draw(true);
      root.dataset.live = '';
      wake();
      if (!still) setTimeout(() => { if (!touched && stop === 0 && p < 0.2) { setSky('storm'); } }, 1400);
    } catch { root.dataset.flat = ''; const pic = root.querySelector('.paid'); pic.src = paid; pic.hidden = false; /* No WebGL, or a slow one: the pictures stay. */ }
  };
  const soon = () => (window.requestIdleCallback ?? ((f) => setTimeout(f, 200)))(start, { timeout: 1500 });
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
}
