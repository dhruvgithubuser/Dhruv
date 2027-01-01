"""Replace the district outline in public/geo/admin.json with the Overture Maps polygon. python3 pipeline/district.py <bandipora.geojson geometry>"""
import json, sys
from shapely.geometry import shape, Point
g = shape(json.load(open(sys.argv[1]))).simplify(.0012)
gs = [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.area > .001]
assert any(p.contains(Point(75.11389, 34.53889)) for p in gs), 'village must fall inside the district'
a = json.load(open('public/geo/admin.json'))
a['districts'] = {'Bandipore': [[[round(x, 4), round(y, 4)] for x, y in p.exterior.coords] for p in gs]}
json.dump(a, open('public/geo/admin.json', 'w'), separators=(',', ':'))
