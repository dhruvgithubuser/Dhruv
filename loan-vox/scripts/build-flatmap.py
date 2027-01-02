"""Flat Vox-style map of the North Atlantic from Natural Earth (world-atlas land-50m), Mercator, as one SVG path.
   python3 scripts/build-flatmap.py  -> src/data/flatmap.json"""
import json, math
W, H = 2000, 1500
LON0, LON1, LAT0, LAT1 = -105.0, 15.0, 22.0, 66.0
def my(lat): return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
Y0, Y1 = my(LAT1), my(LAT0)
def P(lon, lat): return ((lon - LON0) / (LON1 - LON0) * W, (Y0 - my(max(-85, min(85, lat)))) / (Y0 - Y1) * H)
topo = json.load(open('node_modules/world-atlas/land-50m.json'))
sx, sy = topo['transform']['scale']; tx, ty = topo['transform']['translate']
arcs = []
for a in topo['arcs']:
    x = y = 0; pts = []
    for dx, dy in a: x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
    arcs.append(pts)
def ring(idx):
    pts = []
    for i in idx:
        a = arcs[i] if i >= 0 else arcs[~i][::-1]
        pts.extend(a if not pts else a[1:])
    return pts
d = []
for g in topo['objects']['land']['geometries']:
    polys = g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]
    for poly in polys:
        for r in poly:
            pts = ring(r)
            if not any(LON0 - 20 < lo < LON1 + 20 and LAT0 - 15 < la < LAT1 + 15 for lo, la in pts): continue
            seg = []; last = None
            for lo, la in pts:
                x, y = P(lo, la)
                if last and abs(last[0] - x) + abs(last[1] - y) < 2.2: continue
                seg.append(f'{x:.0f},{y:.0f}'); last = (x, y)
            if len(seg) > 2: d.append('M' + 'L'.join(seg) + 'Z')
places = {k: [round(c) for c in P(lo, la)] for k, (lo, la) in {'london': (-0.12, 51.5), 'washington': (-77.04, 38.9), 'ottawa': (-75.7, 45.42)}.items()}
json.dump({'W': W, 'H': H, 'land': ''.join(d), 'places': places}, open('src/data/flatmap.json', 'w'))
print('ok', len(''.join(d)), places)
