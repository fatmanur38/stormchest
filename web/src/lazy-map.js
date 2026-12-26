// The map is a third of the first page's code, and nobody needs it before scrolling to it.
// Until it is there, this keeps the last word of each kind and passes it on once.
export function lazyMap(node, onPick, onMissing) {
  let map;
  const kept = new Map();
  const tell = (name) => (...args) => { if (map) map[name](...args); else if (map === undefined) kept.set(name, args); };
  let asked;
  const load = () => (asked ??= import('./map.js').then(({ createMap }) => {
    map = createMap(node, onPick) ?? null;
    if (!map) onMissing();
    else for (const name of ['show', 'homes', 'home']) if (kept.has(name)) map[name](...kept.get(name));
  }).catch((e) => { console.error(e); map = null; onMissing(); }));
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '150% 0px' });
  near.observe(node);
  // Or once the page has settled, so that a jump down finds it ready.
  const settled = () => setTimeout(load, 4000);
  if (document.readyState === 'complete') settled(); else addEventListener('load', settled, { once: true });
  const { show, homes, home, paid } = Object.fromEntries(['show', 'homes', 'home', 'paid'].map((n) => [n, tell(n)]));
  return { show, homes, home, paid, clear: () => { kept.delete('home'); map?.clear(); } };
}
