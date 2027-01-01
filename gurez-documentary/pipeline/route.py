import json,heapq,math
G='/tmp/claude-0/s/781056688881/scratchpad/geo/'; adj={}
S=json.load(open(G+'segment.geojson')); pen={'trunk':1,'primary':1,'secondary':1,'tertiary':1,'unclassified':1.2,'residential':1.5,'unknown':1.6,'track':2,'service':2.5}
K=lambda p:(round(p[0],4),round(p[1],4))
def d(a,b): return math.hypot((a[0]-b[0])*.824,a[1]-b[1])*111.2
for f in S['features']:
    c=f['properties']['class']
    if c not in pen: continue
    P=[K(p) for p in f['geometry']['coordinates']]
    for a,b in zip(P,P[1:]):
        if a!=b: w=d(a,b)*pen[c]; adj.setdefault(a,[]).append((b,w)); adj.setdefault(b,[]).append((a,w))
near=lambda p:min(adj,key=lambda q:d(p,q))
def path(a,b):
    a,b=near(a),near(b); D={a:0};pv={};h=[(0,a)]
    while h:
        x,u=heapq.heappop(h)
        if u==b: break
        if x>D[u]: continue
        for v,w in adj[u]:
            if x+w<D.get(v,9e9): D[v]=x+w;pv[v]=u;heapq.heappush(h,(x+w,v))
    if b not in D: return None
    p=[b]
    while p[-1]!=a: p.append(pv[p[-1]])
    return p[::-1]
V=(75.11389,34.53889);DA=(74.8294,34.6334);BA=(74.6431,34.4188)
r={}
for n,a,b in [('bandipora_dawar',BA,DA),('dawar_village',DA,V)]:
    p=path(a,b); print(n,p and len(p), p and round(sum(d(x,y) for x,y in zip(p,p[1:])),1),'km', p and (p[0],p[-1],round(d(p[-1],b),2)))
    r[n]=p
json.dump(r,open('/home/user/Dhruv/gurez-documentary/public/geo/route.json','w'))
