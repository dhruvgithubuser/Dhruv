// Builds src/data/maps.json: coastline paths (world-atlas, Natural Earth) projected equirectangularly to 1920x1080 views.
// safrica: southern Africa, 1878 (lon 14.6..38.4, lat -35.4..-22.0; 50m).
// zulu: Natal and the Zulu kingdom (lon 28.7..33.68, lat -30.0..-27.2; 10m).
import fs from 'node:fs';
import { feature } from 'topojson-client';

const load = (f) => { const topo = JSON.parse(fs.readFileSync(new URL(`../node_modules/world-atlas/${f}`, import.meta.url))); const land = feature(topo, topo.objects.land); const g = land.features ? land.features.map((x) => x.geometry) : [land.geometry]; return g.flatMap((x) => (x.type === 'Polygon' ? [x.coordinates] : x.coordinates)); };
const mk = (polys, lon0, lon1, lat0, lat1, W = 1920, H = 1080) => {
  const px = (lon) => ((lon - lon0) / (lon1 - lon0)) * W, py = (lat) => ((lat1 - lat) / (lat1 - lat0)) * H;
  let d = '';
  for (const poly of polys) for (const ring of poly) {
    if (ring.length < 3) continue;
    if (!ring.some(([lo, la]) => lo > lon0 - 3 && lo < lon1 + 3 && la > lat0 - 3 && la < lat1 + 3)) continue;
    const pts = []; let last = null;
    for (const [lo, la] of ring) {
      const x = Math.max(-40, Math.min(W + 40, px(lo))), y = Math.max(-40, Math.min(H + 40, py(la)));
      if (last && Math.abs(x - last[0]) < 1.2 && Math.abs(y - last[1]) < 1.2) continue;
      pts.push([x, y]); last = [x, y];
    }
    if (pts.length < 3) continue;
    d += 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + 'Z';
  }
  return d;
};
const p10 = load('land-10m.json'), p50 = load('land-50m.json');
const V = { safrica: [14.6, 38.4, -35.4, -22.0, p50], zulu: [28.7, 33.68, -30.0, -27.2, p10] };
const out = {};
for (const [k, [lon0, lon1, lat0, lat1, polys]] of Object.entries(V)) out[k] = { lon0, lon1, lat0, lat1, d: mk(polys, lon0, lon1, lat0, lat1) };
fs.writeFileSync(new URL('../src/data/maps.json', import.meta.url), JSON.stringify(out));
console.log('maps written', Object.keys(out).map((k) => `${k}:${out[k].d.length}`).join(' '));
