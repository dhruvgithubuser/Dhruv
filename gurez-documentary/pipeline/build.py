# NOTE: after this script, run pipeline/district.py. The 2011 district shapefile used here places the village outside
# Bandipora by 3.8 km, so the district outline is replaced with the Overture Maps county polygon, which contains it.
# Real geography -> compact assets for the film
import json,math,numpy as np,shapefile
from shapely.geometry import shape,box,mapping
from shapely.ops import unary_union
from scipy.ndimage import gaussian_filter
from PIL import Image
OUT='/home/user/Dhruv/gurez-documentary/public/geo/'
import os;os.makedirs(OUT,exist_ok=True)
rd=lambda g,n=4:[[ [round(x,n),round(y,n)] for x,y in (r.exterior.coords)] for r in (g.geoms if hasattr(g,'geoms') else [g]) if r.geom_type=='Polygon']
S=shapefile.Reader('datameet/States/Admin2.shp')
st={r.record[0]:shape(r.shape.__geo_interface__).buffer(0) for r in S.iterShapeRecords()}
states={}
for k,g in st.items():
    g=g.simplify(.02); 
    parts=[p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.area>.004]
    states[k]=sum([rd(p,3) for p in parts],[])
ind=unary_union([g.buffer(.002) for g in st.values()]).simplify(.01)
india=[r for p in ind.geoms if p.area>.01 for r in rd(p,3)]
jk=st['Jammu & Kashmir'].simplify(.004); la=st['Ladakh'].simplify(.008)
D=shapefile.Reader('datameet/Districts/Census_2011/2011_Dist.shp')
ds={r.record[0]:shape(r.shape.__geo_interface__).buffer(0) for r in D.iterShapeRecords() if r.record[1]=='Jammu & Kashmir'}
band=ds['Bandipore']; print('bandipora bounds',band.bounds)
dist={k:rd(g.simplify(.003)) for k,g in ds.items() if k not in('Data Not Available','Leh (ladakh)','Kargil')}
big=lambda g:[p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.area>.002]
json.dump(dict(india=india,states=states,jk=sum([rd(p) for p in big(jk)],[]),ladakh=sum([rd(p) for p in big(la)],[]),districts=dist),open(OUT+'admin.json','w'),separators=(',',':'))
# water+roads
W=json.load(open('water.geojson'));R=json.load(open('segment.geojson'))
riv=[];lakes=[]
for f in W['features']:
    g=shape(f['geometry']);c=f['properties']['class']
    if c in('river','stream') and 'Line' in g.geom_type:
        for l in (g.geoms if hasattr(g,'geoms') else [g]): riv.append(dict(c=c,n=f['properties']['name'],p=[[round(x,4),round(y,4)] for x,y in l.simplify(.0004).coords]))
    elif 'Polygon' in g.geom_type and g.area>3e-5: lakes+=rd(g.simplify(.0006))
roads=[]
for f in R['features']:
    c=f['properties']['class']
    if c in('trunk','primary','secondary','tertiary') : roads.append(dict(c=c,p=[[round(x,4),round(y,4)] for x,y in shape(f['geometry']).simplify(.0004).coords]))
json.dump(dict(rivers=riv,lakes=lakes,roads=roads),open(OUT+'lines.json','w'),separators=(',',':'))
print(len(riv),len(lakes),len(roads),{x['n'] for x in riv if x['c']=='river'})
