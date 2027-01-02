// Builds src/data/maps.json for the Bastogne film: Natural Earth land + country borders (world-atlas 50m/10m),
// projected equirectangularly to 1920x1080 views. front: the Western Front, Dec 1944. ardennes: the Bulge sector.
import fs from 'node:fs';
import { feature, mesh } from 'topojson-client';
const rd = (f) => JSON.parse(fs.readFileSync(new URL(`../node_modules/world-atlas/${f}`, import.meta.url)));
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
const linesOf = (g) => (g.type === 'LineString' ? [g.coordinates] : g.coordinates);
const mk = (rings, lon0, lon1, lat0, lat1, close = true, W = 1920, H = 1080) => {
  const px = (lon) => ((lon - lon0) / (lon1 - lon0)) * W, py = (lat) => ((lat1 - lat) / (lat1 - lat0)) * H;
  let d = '';
  for (const ring of rings) {
    if (ring.length < 2) continue;
    if (!ring.some(([lo, la]) => lo > lon0 - 2 && lo < lon1 + 2 && la > lat0 - 2 && la < lat1 + 2)) continue;
    const pts = []; let last = null;
    for (const [lo, la] of ring) {
      const x = Math.max(-60, Math.min(W + 60, px(lo))), y = Math.max(-60, Math.min(H + 60, py(la)));
      if (last && Math.abs(x - last[0]) < 1.0 && Math.abs(y - last[1]) < 1.0) continue;
      pts.push([x, y]); last = [x, y];
    }
    if (pts.length < 2) continue;
    d += 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + (close ? 'Z' : '');
  }
  return d;
};
const out = {};
for (const [k, f, lon0, lon1, lat0, lat1] of [['front', '50m', 1.0, 10.6, 48.3, 51.77], ['ardennes', '10m', 4.45, 6.75, 49.6, 50.43]]) {
  const t = rd(`countries-${f}.json`);
  const land = feature(rd(`land-${f}.json`), rd(`land-${f}.json`).objects.land);
  const lp = (land.features ?? [land]).flatMap((x) => polysOf(x.geometry)).flat();
  const b = mesh(t, t.objects.countries, (a, c) => a !== c);
  out[k] = { lon0, lon1, lat0, lat1, d: mk(lp, lon0, lon1, lat0, lat1), b: mk(linesOf(b), lon0, lon1, lat0, lat1, false) };
}
fs.writeFileSync(new URL('../src/data/maps.json', import.meta.url), JSON.stringify(out));
console.log('maps written', Object.keys(out).map((k) => `${k}:${out[k].d.length}/${out[k].b.length}`).join(' '));
