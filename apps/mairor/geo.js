/* Two ways to show where places are: a dot drawing made from our own data (works everywhere, no outside service),
   and a street map (MapLibre + OpenFreeMap) for the directions that want one. The street map falls back to the dots. */
const COS = Math.cos(13.75 * Math.PI / 180);
export const lat = la => 13 + la / 1e5, lon = lo => 100 + lo / 1e5;

export function frameAround(la, lo, metres) {
  const dLa = metres / 1.1057, dLo = metres / (1.1132 * COS);
  return { la0: la - dLa, la1: la + dLa, lo0: lo - dLo, lo1: lo + dLo };
}
export function frameOf(pts, pad = 0.06) {
  let la0 = Infinity, la1 = -Infinity, lo0 = Infinity, lo1 = -Infinity;
  for (const p of pts) { if (p.la == null) continue; la0 = Math.min(la0, p.la); la1 = Math.max(la1, p.la); lo0 = Math.min(lo0, p.lo); lo1 = Math.max(lo1, p.lo); }
  const a = (la1 - la0) * pad || 200, o = (lo1 - lo0) * pad || 200;
  return { la0: la0 - a, la1: la1 + a, lo0: lo0 - o, lo1: lo1 + o };
}
/* the part of the map a box of w x h really shows when a frame is fitted into it (the frame plus the side margins) */
export function shown(f, w, h) {
  if (!w || !h) return f;
  const P = project(f, w, h), dLo = w / (COS * P.k), dLa = h / P.k, cLo = (f.lo0 + f.lo1) / 2, cLa = (f.la0 + f.la1) / 2;
  return { la0: cLa - dLa / 2, la1: cLa + dLa / 2, lo0: cLo - dLo / 2, lo1: cLo + dLo / 2 };
}
/* fit a frame into a box without stretching; returns x(lo), y(la) */
export function project(f, w, h) {
  const fw = (f.lo1 - f.lo0) * COS, fh = f.la1 - f.la0, k = Math.min(w / fw, h / fh);
  const ox = (w - fw * k) / 2, oy = (h - fh * k) / 2;
  return { x: lo => ox + (lo - f.lo0) * COS * k, y: la => oy + (f.la1 - la) * k, k };
}
/* opt: {frame, dot:'#rgba', size, marks:[{la,lo,color,r,ring}]} */
export function drawDots(canvas, pts, opt) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return null;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const c = canvas.getContext('2d'), P = project(opt.frame, w, h);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  c.fillStyle = opt.dot;
  const r = opt.size || 1.1;
  for (const p of pts) {
    const x = P.x(p.lo), y = P.y(p.la);
    if (x < -2 || y < -2 || x > w + 2 || y > h + 2) continue;
    c.globalAlpha = (p.g != null && p.g > 1 ? 0.5 : 1) * (opt.alpha || 0.9);
    c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
  }
  c.globalAlpha = 1;
  for (const m of opt.marks || []) {
    if (m.la == null) continue;
    const x = P.x(m.lo), y = P.y(m.la);
    if (m.ring) { c.strokeStyle = m.color; c.lineWidth = m.ring; c.beginPath(); c.arc(x, y, m.r, 0, 6.2832); c.stroke(); }
    else { c.fillStyle = m.color; c.beginPath(); c.arc(x, y, m.r, 0, 6.2832); c.fill(); }
  }
  return P;
}

const STYLE = 'https://tiles.openfreemap.org/styles/positron';
let ML = null;
async function lib() {
  if (ML) return ML;
  if (!document.getElementById('ml-css')) {
    const l = document.createElement('link'); l.id = 'ml-css'; l.rel = 'stylesheet'; l.href = new URL('./vendor/maplibre-gl.css' + new URL(import.meta.url).search, import.meta.url).href; document.head.appendChild(l);
  }
  ML = await import('./vendor/maplibre-gl.mjs' + new URL(import.meta.url).search);
  return ML;
}
/* colours of the base map follow the direction's palette */
function tint(map, pal) {
  for (const L of map.getStyle().layers) {
    const id = L.id, set = (k, v) => { try { map.setPaintProperty(id, k, v); } catch (e) { /* layer keeps its own colour */ } };
    if (L.type === 'background') set('background-color', pal.land);
    else if (L.type === 'fill') {
      if (/water/.test(id)) set('fill-color', pal.water);
      else if (/park|wood|grass|landcover|green/.test(id)) set('fill-color', pal.park);
      else if (/building/.test(id)) { set('fill-color', pal.build); set('fill-outline-color', pal.build); }
      else set('fill-color', pal.land2);
    } else if (L.type === 'line') {
      if (/water/.test(id)) set('line-color', pal.water);
      else if (/rail|transit/.test(id)) set('line-color', pal.rail);
      else if (/boundary|admin/.test(id)) set('line-color', pal.rail);
      else if (/casing/.test(id)) set('line-color', pal.land);
      else set('line-color', pal.road);
    } else if (L.type === 'symbol') { set('text-color', pal.text); set('text-halo-color', pal.land); set('icon-opacity', 0.5); }
  }
}
/* opt: {center:[la,lo], zoom, pal, pts:[{id,la,lo,kind}], pick:{la,lo}, station:{la,lo}, onPick(id), interactive, fit:[pts], locale:{maplibre text key: words}} */
export async function tileMap(el, opt) {
  let map = null, dead = false;
  const giveUp = () => { if (dead) return; dead = true; try { map && map.remove(); } catch (e) { /* already gone */ } el.classList.add('map-off'); opt.onFail && opt.onFail(); };
  if (window.MAIROR && window.MAIROR.tiles === false) { giveUp(); return null; }
  try {
    /* ask for the map style first: where the map service cannot be reached, the heavy map code is never loaded */
    const res = await fetch(STYLE, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error('style');
    const style = await res.json();
    style.transition = { duration: 0, delay: 0 };      /* the colours are swapped at load: no fade from the service's own colours */
    const m = await lib();
    if (dead) return null;
    map = new m.Map({ container: el, style, center: [lon(opt.center[1]), lat(opt.center[0])], zoom: opt.zoom || 11,
      attributionControl: { compact: true }, interactive: opt.interactive !== false, cooperativeGestures: !!opt.gentle, dragRotate: false, pitchWithRotate: false, fadeDuration: 0, ...(opt.locale ? { locale: opt.locale } : {}) });
    const timer = setTimeout(() => { if (!map.loaded()) giveUp(); }, 9000);
    map.on('error', e => { if (!map.isStyleLoaded()) { clearTimeout(timer); giveUp(); } });
    await new Promise(done => map.once('load', done));
    clearTimeout(timer);
    if (dead) return null;
    tint(map, opt.pal);
    const feat = (opt.pts || []).filter(p => p.la != null).map(p => ({ type: 'Feature', properties: { id: p.id, kind: p.kind || 0, name: p.name || '' }, geometry: { type: 'Point', coordinates: [lon(p.lo), lat(p.la)] } }));
    map.addSource('pts', { type: 'geojson', data: { type: 'FeatureCollection', features: feat } });
    map.addLayer({ id: 'pts-halo', type: 'circle', source: 'pts', filter: ['>=', ['get', 'kind'], 1], paint: { 'circle-radius': ['case', ['==', ['get', 'kind'], 2], 11, 7], 'circle-color': opt.pal.acc, 'circle-opacity': 0.18 } });
    map.addLayer({ id: 'pts', type: 'circle', source: 'pts', paint: { 'circle-radius': ['case', ['==', ['get', 'kind'], 2], 6, ['==', ['get', 'kind'], 1], 4, 2.5], 'circle-color': ['case', ['>=', ['get', 'kind'], 1], opt.pal.acc, opt.pal.dot], 'circle-stroke-width': ['case', ['>=', ['get', 'kind'], 1], 1.5, 0], 'circle-stroke-color': opt.pal.land } });
    if (opt.station && opt.pick) {
      map.addSource('walk', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[lon(opt.station.lo), lat(opt.station.la)], [lon(opt.pick.lo), lat(opt.pick.la)]] } } });
      map.addLayer({ id: 'walk', type: 'line', source: 'walk', paint: { 'line-color': opt.pal.ink, 'line-width': 2, 'line-dasharray': [1, 2] }, layout: { 'line-cap': 'round' } });
      const st = document.createElement('div'); st.className = 'mk mk-st';
      new m.Marker({ element: st }).setLngLat([lon(opt.station.lo), lat(opt.station.la)]).addTo(map);
    }
    if (opt.pick) { const mk = document.createElement('div'); mk.className = 'mk mk-pick'; new m.Marker({ element: mk }).setLngLat([lon(opt.pick.lo), lat(opt.pick.la)]).addTo(map); }
    if (opt.fit && opt.fit.length > 1) {
      const b = new m.LngLatBounds();
      for (const p of opt.fit) if (p.la != null) b.extend([lon(p.lo), lat(p.la)]);
      map.fitBounds(b, { padding: opt.pad || 48, maxZoom: 15.5, duration: 0 });
    }
    if (opt.onPick) {
      map.on('click', 'pts', e => opt.onPick(e.features[0].properties.id));
      map.on('mouseenter', 'pts', () => { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', 'pts', () => { map.getCanvas().style.cursor = ''; });
    }
    /* the credit line starts folded on small maps; the (i) button opens it, and the page footer carries the same credit */
    const credit = el.querySelector('.maplibregl-ctrl-attrib');
    if (credit && el.clientWidth < 560) { credit.classList.remove('maplibregl-compact-show'); credit.removeAttribute('open'); }
    map.once('idle', () => { el.dataset.idle = '1'; el.dataset.map = 'on'; });     /* shown once drawn in our colours */
    return { map, remove: () => { dead = true; try { map.remove(); } catch (e) { /* already gone */ } } };
  } catch (e) { giveUp(); return null; }
}
