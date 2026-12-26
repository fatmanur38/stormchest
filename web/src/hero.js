/** The film on the first screen: a cloud darkens over a model village, the chest opens, one home is paid. */
import wide from '../art/storm-wide.mp4?url';
import tall from '../art/storm-tall.mp4?url';

export function hero(root, button) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const big = matchMedia('(min-width: 38rem)');
  const film = root.querySelector('video');
  const set = (state) => { root.dataset.sky = state; button.textContent = state === 'calm' ? 'Send a storm' : 'Clear the sky'; };
  const load = () => { film.src = big.matches ? wide : tall; };
  let touched = false;

  async function storm() {
    if (still) { set('paid'); return; }
    set('storm');
    film.currentTime = 0;
    // A browser that refuses to play still gets the last picture.
    try { await film.play(); } catch { if (root.dataset.sky === 'storm') set('paid'); }
  }
  film.onended = () => { if (root.dataset.sky === 'storm') set('paid'); };
  film.onerror = () => { if (root.dataset.sky === 'storm') set('paid'); };
  button.onclick = () => { touched = true; if (root.dataset.sky === 'calm') storm(); else { set('calm'); film.pause(); } };
  set('calm');
  if (still) return;
  load();
  big.addEventListener('change', () => { load(); set('calm'); });
  setTimeout(() => { if (!touched && scrollY < 200) storm(); }, 1800);
}
