import calm from '../art/calm.webp?url';
import paid from '../art/paid.webp?url';
import { CALM, SCENES, STORM } from './scenes.js';

/** One live model stands behind a whole page. Scrolling moves the camera from section to section; each section asks the model for a state and the model gets there in its own time. */

/** Seconds for a full move, and what has to happen first. */
const MOVES = {
  dark: [1.1], rain: [0.8, (s) => s.dark > 0.5], lid: [1.1, (s, w) => (!w.tuck || s.tuck > 0.4) && (!w.dark || s.dark > 0.85)], fill: [1.5, (s, w) => s.lid > 0.45 || !w.lid],
  pins: [1.3], letter: [1.2, (s, w) => !w.dark || s.dark > 0.55], seal: [0.65, (s) => s.letter > 0.97], tuck: [0.9, (s) => s.seal > 0.97], pay: [1.7, (s) => s.lid > 0.6 || s.pay > 0], lit: [0.6, (s, w) => !w.pay || s.pay > 0.62], take: [1.6, (s) => s.lid > 0.6], back: [2, (s) => s.lid > 0.6 || s.back > 0],
};
/** The lid does not shut while coins are still leaving the chest. */
const leaving = (s, w) => (w.pay && s.pay > 0 && s.pay < 0.6) || (w.back && s.back > 0 && s.back < 0.6);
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

/** `root` holds the sections. `button`, on the first page only, sends a storm. Returns ways for a page to move the model itself. */
export function stage(root, button) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 60rem), (orientation: landscape) and (max-height: 34rem)');
  const view = root.querySelector('.view');
  const canvas = root.querySelector('canvas');
  const tag = root.querySelector('.tag');
  const caption = root.querySelector('.caption');
  const first = [...root.querySelectorAll('[data-scene]')].find((e) => e.getClientRects().length).dataset.scene;
  const now = { ...Object.fromEntries(Object.keys(MOVES).map((k) => [k, SCENES[first].state[k] ?? 0])), no: 1 };
  const hand = { x: 0, y: 0, tx: 0, ty: 0 };
  /** What a page asked of a scene beyond its own state. */
  const asked = {};
  let parts = []; let spans = []; let ends = new Map(); let scene = first;
  let model; let p = 0; let q = 0; let shown; let touched = false; let sky = 'calm'; let at;
  let last = 0; let clock = 2; let frame = 0; let slow = 0; let dpr = 1;

  const paint = () => {
    const s = SCENES[scene];
    root.dataset.now = scene;
    root.dataset.paper = scene === 'hero' && sky !== 'calm' ? 'storm' : s.paper;
    root.dataset.sky = scene === 'hero' ? sky : (asked[scene]?.state ?? s.state)?.lit ? 'paid' : 'calm';
    root.toggleAttribute('data-off', !!s.off);
    if (button) button.textContent = sky === 'calm' ? 'Send a storm' : 'Clear the sky';
    for (const e of parts) e.toggleAttribute('data-here', e.dataset.scene === scene);
  };
  const setSky = (next) => { sky = next; paint(); };
  const wanted = () => {
    if (scene !== 'hero') return asked[scene]?.state ?? SCENES[scene].state ?? CALM;
    // On the way from the first screen to the first stop the chest is emptied, so that donors can fill it.
    if (p > 0.22 && sky === 'calm') return { lid: 1, fill: 0 };
    return sky === 'calm' ? CALM : STORM;
  };

  /** Where the page is: a whole number inside a section, and in between while the next one comes up. */
  function where() {
    if (!parts.length) return;
    const y = scrollY + innerHeight * 0.02;
    const i = Math.max(0, spans.findLastIndex(([top]) => top <= y));
    const [top, length] = spans[i];
    const next = spans[i + 1]?.[0];
    p = next === undefined ? i : i + Math.min(1, Math.max(0, 1 - (next - y) / Math.min(innerHeight, next - top)));
    q = length > innerHeight * 1.3 ? Math.min(1, Math.max(0, (y - top) / (length - innerHeight))) : 0;
    const here = parts[Math.min(parts.length - 1, Math.round(p))];
    const name = here.dataset.scene;
    // On an upright screen the model begins where the words end.
    if (!wide.matches) { const end = ends.get(here); if (end) root.style.setProperty('--words', `${Math.min(100, Math.max(36, ((end - scrollY) / innerHeight) * 100 + 1)).toFixed(1)}%`); else root.style.removeProperty('--words'); }
    if (name !== scene) { if (scene === 'hero') sky = 'calm'; scene = name; hush(); paint(); wake(); }
  }
  function measure() {
    parts = [...root.querySelectorAll('[data-scene]')].filter((e) => e.getClientRects().length);
    spans = parts.map((e) => { const r = e.getBoundingClientRect(); return [r.top + scrollY, r.height]; });
    ends = new Map(parts.map((e) => { const last = e.querySelector('.gap')?.previousElementSibling ?? [...e.querySelector('.words')?.children ?? []].findLast((c) => c.getClientRects().length); return [e, last && last.getBoundingClientRect().bottom + scrollY]; }));
    where();
  }
  /** The shot of the nth section. A section without one keeps the shot before it. A long one turns the table a little as it is read. */
  function shot(i, part) {
    let n = Math.min(i, parts.length - 1);
    while (n > 0 && SCENES[parts[n].dataset.scene].off) n--;
    const { scene: name } = parts[n].dataset;
    const s = asked[name]?.shot ?? SCENES[name];
    const e = s[wide.matches ? 'wide' : 'tall'] ?? s.wide;
    return { ...e, az: e.az + part * (n % 2 ? -16 : 16) };
  }
  function eye(dt) {
    const i = Math.min(parts.length - 1, Math.floor(p));
    const k = Math.min(1, Math.max(0, (p - i - 0.14) / 0.72));
    const to = between(shot(i, q), shot(i + 1, 0), ease(k));
    // The camera follows with a little weight.
    at = still || !at ? to : between(at, to, 1 - Math.exp(-dt * 10));
    return { ...at, az: at.az + hand.x * 5, el: at.el + hand.y * 2 };
  }
  /** Moves every part towards its wish; says whether anything still moves. */
  function advance(dt) {
    const want = wanted();
    let moving = now.no < 1;
    now.no = still ? 1 : Math.min(1, now.no + dt / 0.7);
    for (const [name, [time, ready]] of Object.entries(MOVES)) {
      const to = want[name] ?? 0;
      if (now[name] === to) continue;
      moving = true;
      const back = to < now[name];
      if (!still && (back ? name === 'lid' && leaving(now, want) : ready && !ready(now, want))) continue;
      const step = still ? 2 : dt / (back ? time * 0.55 : time);
      now[name] = back ? Math.max(to, now[name] - step) : Math.min(to, now[name] + step);
    }
    return moving;
  }
  function draw(moving, dt = 0) {
    model.resize(view.clientWidth, view.clientHeight, dpr);
    model.draw(now, eye(dt), clock, moving);
    if (scene === 'hero' && tag) {
      const [x, y] = model.spot(-0.42, 0.98, 0.42);
      tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      if (sky === 'storm' && now.lit === 1) setSky('paid');
    }
  }
  function loop(ms) {
    if (SCENES[scene].off || document.hidden) { last = 0; frame = 0; return; }
    frame = requestAnimationFrame(loop);
    const dt = Math.min(0.05, last ? (ms - last) / 1000 : 0.016);
    // A screen that cannot keep up gets fewer pixels rather than fewer frames.
    if (last && ms - last < 200) { slow = slow * 0.95 + (ms - last) * 0.05; if (slow > 25 && dpr > 0.8) { dpr = Math.max(0.8, dpr - 0.25); slow = 16; } }
    last = ms; clock += dt;
    hand.x += (hand.tx - hand.x) * Math.min(1, dt * 4); hand.y += (hand.ty - hand.y) * Math.min(1, dt * 4);
    const moving = advance(dt);
    draw(moving || shown !== scene, dt);
    shown = scene;
  }
  function wake() {
    if (!model || SCENES[scene].off) return;
    if (still) { advance(0); draw(true); } else if (!frame) frame = requestAnimationFrame(loop);
  }
  function hush() { if (caption) delete caption.dataset.kind; }

  if (button) button.onclick = () => { touched = true; setSky(sky === 'calm' ? (still || !model ? 'paid' : 'storm') : 'calm'); wake(); };
  addEventListener('scroll', () => { where(); if (still) wake(); }, { passive: true });
  addEventListener('resize', () => { measure(); wake(); });
  // Lists fill in and open up, so the sections move.
  new ResizeObserver(measure).observe(root);
  document.addEventListener('visibilitychange', wake);
  if (matchMedia('(hover: hover)').matches && !still) addEventListener('pointermove', (e) => { hand.tx = e.clientX / innerWidth - 0.5; hand.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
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
      if (button && !still) setTimeout(() => { if (!touched && scene === 'hero' && p < 0.2) setSky('storm'); }, 1400);
    } catch {
      // No WebGL, or a slow one: pictures of the same model.
      root.dataset.flat = '';
      for (const [name, src] of [['calm', calm], ['paid', paid]]) { const pic = root.querySelector(`.view .${name}`); pic.src = src; pic.hidden = false; }
    }
  };
  const soon = () => (window.requestIdleCallback ?? ((f) => setTimeout(f, 200)))(start, { timeout: 1500 });
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon);

  return {
    /** Asks a scene for another state, and for another shot if one is given. Without a state the scene shows its own again. */
    show(name, state, shot) { if (state) asked[name] = { state, shot }; else delete asked[name]; if (name === scene) paint(); wake(); },
    /** Words next to the model. A refusal also rattles the lid. */
    say(kind, text) { if (!text) { hush(); return; } if (caption) { caption.textContent = text; caption.dataset.kind = kind; } if (kind === 'refused') { now.no = 0; wake(); } },
  };
}
