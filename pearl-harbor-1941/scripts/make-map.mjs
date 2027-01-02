// Builds src/data/maps.json: coastline paths (world-atlas, Natural Earth) projected equirectangularly to 1920x1080 views.
// pacific: Japan to Hawaii (lon 128..215 east, i.e. across the antimeridian; lat 8..49; 50m).
// oahu: the island of Oahu (lon -158.48..-157.47, lat 21.22..21.75; 10m detail).
// usa: Washington, D.C. to Honolulu (lon -165..-65, lat 8..54; 110m).
import fs from 'node:fs';
import { feature } from 'topojson-client';

const load = (f) => { const topo = JSON.parse(fs.readFileSync(new URL(`../node_modules/world-atlas/${f}`, import.meta.url))); const land = feature(topo, topo.objects.land); const g = land.features ? land.features.map((x) => x.geometry) : [land.geometry]; return g.flatMap((x) => (x.type === 'Polygon' ? [x.coordinates] : x.coordinates)); };
const mk = (polys, lon0, lon1, lat0, lat1, W = 1920, H = 1080) => {
  const px = (lon) => ((lon - lon0) / (lon1 - lon0)) * W, py = (lat) => ((lat1 - lat) / (lat1 - lat0)) * H;
  let d = '';
  for (const poly of polys) for (const ring of poly) {
    if (ring.length < 3) continue;
    const un = []; let prev = null;
    for (const [lo0, la] of ring) { let lo = lo0; if (prev !== null) { while (lo - prev > 180) lo -= 360; while (lo - prev < -180) lo += 360; } un.push([lo, la]); prev = lo; }
    for (const off of [-360, 0, 360]) {
      if (!un.some(([lo, la]) => lo + off > lon0 - 2 && lo + off < lon1 + 2 && la > lat0 - 2 && la < lat1 + 2)) continue;
      d += 'M' + un.map(([lo, la]) => `${px(lo + off).toFixed(1)},${py(la).toFixed(1)}`).join('L') + 'Z';
    }
  }
  return d;
};
const p10 = load('land-10m.json'), p50 = load('land-50m.json'), p110 = load('land-110m.json');
const V = { pacific: [128, 215, 8, 49, p50], oahu: [-158.48, -157.47, 21.22, 21.75, p10], usa: [-165, -65, 8, 54, p110] };
const out = {};
for (const [k, [lon0, lon1, lat0, lat1, polys]] of Object.entries(V)) out[k] = { lon0, lon1, lat0, lat1, d: mk(polys, lon0, lon1, lat0, lat1) };
fs.writeFileSync(new URL('../src/data/maps.json', import.meta.url), JSON.stringify(out));
console.log('maps written', Object.keys(out).map((k) => `${k}:${out[k].d.length}`).join(' '));
