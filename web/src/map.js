import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';

maplibregl.setWorkerUrl(workerUrl);

const token = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const HOUSE = '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M4 17 17 5l13 12v13H4z" fill="currentColor" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 30v-8h6v8" fill="#fff"/></svg>';

/** Draws alerts and one home. Returns null when the browser cannot show a map. */
export function createMap(node, onPick) {
  let map;
  try {
    map = new maplibregl.Map({
      container: node, style: 'https://tiles.openfreemap.org/styles/positron', center: [-40, 30], zoom: 1.3, attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false,
    });
  } catch { return null; }
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
  map.on('click', (e) => { const p = e.lngLat.wrap(); onPick([p.lat, p.lng]); });
  const ready = new Promise((done) => { map.once('load', done); });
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
      map.addLayer({ id: 'alert-fill', type: 'fill', source: 'alerts', paint: { 'fill-color': color, 'fill-opacity': 0.32 } });
      map.addLayer({ id: 'alert-line', type: 'line', source: 'alerts', paint: { 'line-color': color, 'line-width': 1.4 } });
    },
    home([lat, lon], rings) {
      if (!marker) {
        const el = document.createElement('div');
        el.className = 'marker';
        el.innerHTML = HOUSE;
        marker = new maplibregl.Marker({ element: el, anchor: 'bottom' });
      }
      marker.setLngLat([lon, lat]).addTo(map);
      if (!rings) return;
      const box = new maplibregl.LngLatBounds();
      rings.flat().forEach(([a, b]) => box.extend([b, a]));
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      map.fitBounds(box, { padding: 60, maxZoom: 8, duration: still ? 0 : 900 });
    },
    clear() { marker?.remove(); },
  };
}
