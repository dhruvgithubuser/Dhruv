from ov import *
B=(74.3,34.2,75.4,34.95)
out={}
for t,cols in [('theme=divisions/type=division',['names','subtype','class','geometry','population']),('theme=base/type=water',['names','subtype','class','geometry']),('theme=transportation/type=segment',['names','subtype','class','geometry'])]:
    try:
        r=q(t,B,cols)
    except Exception as e: print(t,e); continue
    fs_=[]
    for x in r:
        g=x.pop('geometry'); n=(x.get('names') or {}); x['name']=n.get('primary'); x['common']=dict(n['common']) if n.get('common') else None; x.pop('names',None)
        fs_.append({'type':'Feature','properties':x,'geometry':json.loads(shapely.to_geojson(wkb.loads(g)))})
    json.dump({'type':'FeatureCollection','features':fs_},open(t.split('=')[-1]+'.geojson','w')); print(t,len(r),flush=True)
