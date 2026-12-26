import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';

maplibregl.setWorkerUrl(workerUrl);

const token = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const HOUSE = '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M5 22 22 6l17 16v17H5z" fill="currentColor" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M18 39V28h8v11" fill="#fff"/></svg><span></span>';
// The camera's perspective draws the globe about a fifth smaller than its true width.
const PERSPECTIVE = 0.33;
const STILL = matchMedia('(prefers-reduced-motion: reduce)');

/** Our own colours on OpenFreeMap's tiles: only land, sea, borders and names. */
function style() {
  const [land, sea, border, name] = ['--map-land', '--map-sea', '--map-border', '--map-name'].map(token);
  const label = (id, kind, minzoom, size, font = 'Noto Sans Regular', extra = []) => ({
    id, type: 'symbol', source: 'tiles', 'source-layer': 'place', minzoom, filter: ['all', ['==', ['get', 'class'], kind], ...extra],
    layout: { 'text-field': ['coalesce', ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']], 'text-font': [font], 'text-size': size, 'text-max-width': 7 },
    paint: { 'text-color': name, 'text-halo-color': land, 'text-halo-width': 1.4 },
  });
  return {
    version: 8,
    projection: { type: 'globe' },
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: { tiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': land } },
      { id: 'sea', type: 'fill', source: 'tiles', 'source-layer': 'water', filter: ['!=', ['get', 'brunnel'], 'tunnel'], paint: { 'fill-color': sea } },
      { id: 'roads', type: 'line', source: 'tiles', 'source-layer': 'transportation', minzoom: 6, filter: ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], true, false], paint: { 'line-color': '#fff', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 0.6, 12, 3] } },
      { id: 'borders', type: 'line', source: 'tiles', 'source-layer': 'boundary', filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': border, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.5, 6, 1.4] } },
      label('towns', 'town', 7, 12), label('cities', 'city', 4, 13),
      label('countries', 'country', 2, ['interpolate', ['linear'], ['zoom'], 2, 11, 6, 17], 'Noto Sans Bold'),
    ],
  };
}

/** Draws alerts and one home. Returns null when the browser cannot show a map. */
export function createMap(node, enrolled, onPick) {
  let map;
  const touch = matchMedia('(pointer: coarse)').matches;
  // Zoom at which the whole globe fits its frame.
  const view = () => {
    const across = Math.min(node.clientWidth, node.clientHeight) * 0.94;
    return { zoom: Math.log2((Math.PI * across * Math.cos(12 * Math.PI / 180)) / 512) + PERSPECTIVE };
  };
  try {
    map = new maplibregl.Map({
      container: node, style: style(), center: [-70, 12], zoom: view().zoom, minZoom: -1, maxZoom: 12, attributionControl: false, dragRotate: false, pitchWithRotate: false,
      // The map covers the first screen, so it must never swallow the page's own scrolling.
      scrollZoom: false, cooperativeGestures: touch, canvasContextAttributes: { antialias: true },
    });
  } catch { return null; }
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');

  // The globe turns slowly until somebody touches it.
  let turning = !STILL.matches;
  let seen = true;
  let last = 0;
  const turn = (now) => {
    if (!turning) return;
    const step = Math.min(now - last, 100);
    last = now;
    if (seen && !document.hidden) { const c = map.getCenter(); map.jumpTo({ center: [c.lng + step * 0.0025, c.lat] }); }
    requestAnimationFrame(turn);
  };
  const stop = () => { turning = false; };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(node);
  for (const kind of ['pointerdown', 'keydown']) node.addEventListener(kind, stop, { capture: true });
  map.on('click', (e) => { const p = e.lngLat.wrap(); onPick([p.lat, p.lng]); });

  let placed = false;
  map.on('resize', () => { if (!placed) map.jumpTo(view()); });
  const ready = new Promise((done) => { map.once('style.load', done); });
  // The globe appears with its first piece of land, not after the last one.
  const drawn = new Promise((done) => { map.on('sourcedata', (e) => { if (e.sourceId === 'tiles' && e.tile) done(); }); setTimeout(done, 3000); });
  drawn.then(() => {
    node.dataset.ready = '';
    if (node.clientWidth < 700 || node.clientHeight < 500) node.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
    requestAnimationFrame((t) => { last = t; turn(t); });
  });

  let marker;
  return {
    async show(alerts) {
      await ready;
      const data = { type: 'FeatureCollection', features: [...alerts].sort((a, b) => a.severity - b.severity).map((a) => ({
        type: 'Feature', properties: { severity: a.severity }, geometry: { type: 'MultiPolygon', coordinates: a.rings.map((r) => [r.map(([lat, lon]) => [lon, lat])]) },
      })) };
      if (map.getSource('alerts')) { map.getSource('alerts').setData(data); return; }
      const color = ['match', ['get', 'severity'], 4, token('--alert-extreme'), 3, token('--alert-severe'), token('--alert-moderate')];
      map.addSource('alerts', { type: 'geojson', data });
      map.addSource('homes', { type: 'geojson', data: { type: 'FeatureCollection', features: enrolled.map((h) => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [h.lon, h.lat] } })) } });
      map.addLayer({ id: 'alert-fill', type: 'fill', source: 'alerts', paint: { 'fill-color': color, 'fill-opacity': 0.72 } }, 'borders');
      map.addLayer({ id: 'alert-line', type: 'line', source: 'alerts', paint: { 'line-color': color, 'line-width': 1.6 } }, 'borders');
      map.addLayer({ id: 'homes', type: 'circle', source: 'homes', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 1.5, 3, 3, 6, 5], 'circle-color': token('--home'), 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 1, 0.5, 5, 1.5] } });
    },
    home([lat, lon], rings) {
      stop();
      placed = true;
      if (!marker) {
        const el = document.createElement('div');
        el.className = 'marker';
        el.innerHTML = HOUSE;
        marker = new maplibregl.Marker({ element: el, anchor: 'bottom', subpixelPositioning: true });
      }
      marker.getElement().classList.remove('paid');
      marker.setLngLat([lon, lat]).addTo(map);
      if (!rings) return;
      const box = new maplibregl.LngLatBounds();
      rings.flat().forEach(([a, b]) => box.extend([b, a]));
      map.fitBounds(box, { padding: Math.min(70, node.clientHeight / 8), maxZoom: 8, duration: STILL.matches ? 0 : 1800, curve: 1.3 });
    },
    /** Shows on the map that the home received the money. */
    paid(text) {
      marker?.getElement().classList.add('paid');
      if (marker) marker.getElement().querySelector('span').textContent = text;
    },
    clear() {
      marker?.remove();
      placed = false;
      map.easeTo({ ...view(), duration: STILL.matches ? 0 : 1200 });
    },
  };
}
