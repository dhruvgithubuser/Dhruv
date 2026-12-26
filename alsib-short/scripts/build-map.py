"""Project real coastlines (Natural Earth via world-atlas 50m) and the real ALSIB / Northwest Staging Route airfields
onto an azimuthal-equidistant map centred on the Bering Strait. Writes src/data/alsib-map.json (SVG path strings in a
W x H canvas). Airfield coordinates are those listed in Wikipedia's "ALSIB" and "Northwest Staging Route" articles.
   python3 scripts/build-map.py"""
import json, math
NM = 'node_modules/world-atlas/'
W, H = 3000, 2200
LAT0, LON0 = 63.0, -172.0
def proj(lon, lat):
    p, l, p0, l0 = map(math.radians, (lat, lon, LAT0, LON0))
    c = math.acos(max(-1, min(1, math.sin(p0) * math.sin(p) + math.cos(p0) * math.cos(p) * math.cos(l - l0))))
    if c < 1e-9: return 0.0, 0.0, c
    k = c / math.sin(c)
    x = k * math.cos(p) * math.sin(l - l0)
    y = k * (math.cos(p0) * math.sin(p) - math.sin(p0) * math.cos(p) * math.cos(l - l0))
    return x, y, c
ROUTE = [  # (name, lon, lat, who) - US ferry leg then the five Soviet regiment legs
 ('Great Falls', -111.37, 47.48, 'us'), ('Edmonton', -113.5, 53.55, 'us'), ('Fort Nelson', -122.6, 58.8, 'us'), ('Whitehorse', -135.05, 60.72, 'us'),
 ('Fairbanks', -147.61, 64.84, 'hub'), ('Galena', -156.93, 64.74, 'su'), ('Nome', -165.45, 64.51, 'su'), ('St. Lawrence I.', -171.73, 63.77, 'su'),
 ('Uelkal', -179.28, 65.53, 'su'), ('Markovo', 170.42, 64.67, 'su'), ('Seymchan', 152.42, 62.92, 'su'), ('Oymyakon', 142.79, 63.46, 'su'),
 ('Yakutsk', 129.77, 62.09, 'su'), ('Olyokminsk', 120.43, 60.37, 'su'), ('Kirensk', 108.06, 57.77, 'su'), ('Krasnoyarsk', 92.9, 56.04, 'end'),
]
# fit the route (plus margin) into the canvas
pts = [proj(lo, la)[:2] for _, lo, la, _ in ROUTE]
xs, ys = [p[0] for p in pts], [p[1] for p in pts]
cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
S = min(W * 0.86 / (max(xs) - min(xs)), H * 0.70 / (max(ys) - min(ys)))
def to_px(lon, lat):
    x, y, c = proj(lon, lat)
    return W / 2 + (x - cx) * S, H / 2 - (y - cy) * S + 120, c
def decode(topo):
    tr = topo['transform']; sx, sy = tr['scale']; tx, ty = tr['translate']; arcs = []
    for a in topo['arcs']:
        x = y = 0; out = []
        for dx, dy in a: x += dx; y += dy; out.append((x * sx + tx, y * sy + ty))
        arcs.append(out)
    return arcs
def rings_of(geom, arcs):
    def ring(idx):
        pts = []
        for i in idx:
            a = arcs[i] if i >= 0 else arcs[~i][::-1]
            pts.extend(a if not pts else a[1:])
        return pts
    if geom['type'] == 'Polygon': return [ring(r) for r in geom['arcs']]
    if geom['type'] == 'MultiPolygon': return [ring(r) for poly in geom['arcs'] for r in poly]
    return []
def path(rings, maxc=1.45):
    d = []
    for r in rings:
        seg = []
        for lon, lat in r:
            x, y, c = to_px(lon, lat)
            if c > maxc or not (-1500 < x < W + 1500 and -1500 < y < H + 1500):
                if len(seg) > 2: d.append('M' + 'L'.join(f'{a:.0f},{b:.0f}' for a, b in seg) + 'Z')
                seg = []; continue
            if not seg or abs(seg[-1][0] - x) + abs(seg[-1][1] - y) > 2.5: seg.append((x, y))
        if len(seg) > 2: d.append('M' + 'L'.join(f'{a:.0f},{b:.0f}' for a, b in seg) + 'Z')
    return ''.join(d)
land = json.load(open(NM + 'land-50m.json')); la = decode(land)
landd = ''.join(path(rings_of(g, la)) for g in land['objects']['land']['geometries'])
cnt = json.load(open(NM + 'countries-50m.json')); ca = decode(cnt)
countries = {}
for g in cnt['objects']['countries']['geometries']:
    nm = g.get('properties', {}).get('name')
    if nm in ('United States of America', 'Canada', 'Russia'):
        countries[nm] = path(rings_of(g, ca))
route = [{'name': n, 'x': round(to_px(lo, la)[0]), 'y': round(to_px(lo, la)[1]), 'who': w} for n, lo, la, w in ROUTE]
labels = [{'t': t, 'x': round(to_px(lo, la)[0]), 'y': round(to_px(lo, la)[1])} for t, lo, la in
          [('UNITED STATES', -105, 44), ('CANADA', -118, 60), ('ALASKA', -153, 66.5), ('SIBERIA', 130, 66), ('SOVIET UNION', 112, 61.5), ('BERING STRAIT', -169.5, 66.6), ('PACIFIC OCEAN', -165, 52), ('ARCTIC OCEAN', -160, 74)]]
json.dump({'W': W, 'H': H, 'land': landd, 'countries': countries, 'route': route, 'labels': labels}, open('src/data/alsib-map.json', 'w'))
print('map ok', len(landd), {k: len(v) for k, v in countries.items()}, [(r['name'], r['x'], r['y']) for r in route])
