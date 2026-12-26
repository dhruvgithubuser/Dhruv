// Builds src/data/maps.json: coastline paths (world-atlas) projected equirectangularly.
// ph: the Philippine Islands for a 1080x1920 frame (lon 115.8..127.5, lat 2.6..22.9; 50m detail).
// world: a 1080x360 strip from the Caribbean to the western Pacific (lon -110..165, lat -12..58; 110m), for the
// treaty's three cessions: Puerto Rico, Guam and the Philippines, and Spain.
import fs from 'node:fs';
import { feature } from 'topojson-client';

const load = (f) => { const topo = JSON.parse(fs.readFileSync(new URL(`../node_modules/world-atlas/${f}`, import.meta.url))); const land = feature(topo, topo.objects.land); const g = land.features ? land.features.map((x) => x.geometry) : [land.geometry]; return g.flatMap((x) => (x.type === 'Polygon' ? [x.coordinates] : x.coordinates)); };
const mk = (polys, lon0, lon1, lat0, lat1, W, H) => {
  const px = (lon) => ((lon - lon0) / (lon1 - lon0)) * W, py = (lat) => ((lat1 - lat) / (lat1 - lat0)) * H;
  let d = '';
  for (const poly of polys) for (const ring of poly) {
    if (ring.length < 3) continue;
    const un = []; let prev = null;
    for (const [lo0, la] of ring) { let lo = lo0; if (prev !== null) { while (lo - prev > 180) lo -= 360; while (lo - prev < -180) lo += 360; } un.push([lo, la]); prev = lo; }
    for (const off of [-360, 0, 360]) {
      if (!un.some(([lo, la]) => lo + off > lon0 - 3 && lo + off < lon1 + 3 && la > lat0 - 3 && la < lat1 + 3)) continue;
      d += 'M' + un.map(([lo, la]) => `${px(lo + off).toFixed(1)},${py(la).toFixed(1)}`).join('L') + 'Z';
    }
  }
  return d;
};
const p50 = load('land-50m.json'), p110 = load('land-110m.json');
fs.writeFileSync(new URL('../src/data/maps.json', import.meta.url), JSON.stringify({
  ph: { lon0: 115.8, lon1: 127.5, lat0: 2.6, lat1: 22.9, W: 1080, H: 1920, d: mk(p50, 115.8, 127.5, 2.6, 22.9, 1080, 1920) },
  world: { lon0: -110, lon1: 165, lat0: -12, lat1: 58, W: 1080, H: 360, d: mk(p110, -110, 165, -12, 58, 1080, 360) },
}));
console.log('maps written');
