"""Blender (bpy) cinematic cut. Every frame is computed from its time, with a per-shot speed curve (slow/fast ramps).
usage: scene.py OUTDIR PCT SAMPLES frame,frame,... | scene.py OUTDIR PCT SAMPLES start:end[:step]"""
import bpy,bmesh,sys,math,os,time,numpy as np
from mathutils import Vector,Matrix
FPS=24; OUT,PCT,SPP,FR=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
r=sc.render; r.engine='CYCLES'; r.resolution_x=1920; r.resolution_y=816; r.resolution_percentage=PCT; r.use_persistent_data=True
c=sc.cycles; c.device='CPU'; c.samples=SPP; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=int(os.environ.get('MB','3')); c.diffuse_bounces=min(2,c.max_bounces); c.glossy_bounces=1; c.transmission_bounces=2; c.light_sampling_threshold=.05; c.denoising_use_gpu=False; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='FAST'; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=3; c.use_adaptive_sampling=True; c.adaptive_threshold=.05
r.threads_mode='FIXED'; r.threads=int(os.environ.get('TH','4')); r.image_settings.file_format='PNG'
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
# ---- materials: every surface carries distance fog so depth reads without real volumetrics ----
FOG=[]
def mat(n,col,rough=.7,emit=0,ecol=None,metal=0,fog=True,bump=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; T=m.node_tree; N=T.nodes; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); o=next(x for x in N if x.type=='OUTPUT_MATERIAL')
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*(ecol or col),1); b.inputs['Emission Strength'].default_value=emit
    if bump:
        t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bump; t.inputs['Detail'].default_value=2; g=N.new('ShaderNodeNewGeometry'); T.links.new(g.outputs['Position'],t.inputs['Vector'])
        u=N.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.35; u.inputs['Distance'].default_value=.12; T.links.new(t.outputs[0],u.inputs['Height']); T.links.new(u.outputs[0],b.inputs['Normal'])
    if fog:
        cd=N.new('ShaderNodeCameraData'); d=N.new('ShaderNodeMath'); d.operation='MULTIPLY'; T.links.new(cd.outputs['View Distance'],d.inputs[0]); e=N.new('ShaderNodeMath'); e.operation='EXPONENT'; T.links.new(d.outputs[0],e.inputs[0])
        em=N.new('ShaderNodeEmission'); mx=N.new('ShaderNodeMixShader'); T.links.new(e.outputs[0],mx.inputs[0]); T.links.new(em.outputs[0],mx.inputs[1]); T.links.new(b.outputs[0],mx.inputs[2]); T.links.new(mx.outputs[0],o.inputs[0]); FOG.append((d,em))
    return m,b
def fog(den,col):
    for d,e in FOG: d.inputs[1].default_value=-den; e.inputs[0].default_value=(*col,1)
SNOW,_=mat('snow',(.86,.9,.96),.55,bump=3); ROCK,_=mat('rock',(.10,.12,.15),.9,bump=.06); FAR,_=mat('farsnow',(.8,.86,.95),.8,bump=.05)
def slopemix(m,b):
    T=m.node_tree;N=T.nodes; g=N.new('ShaderNodeNewGeometry'); x=N.new('ShaderNodeSeparateXYZ'); T.links.new(g.outputs['Normal'],x.inputs[0]); t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.09; t.inputs['Detail'].default_value=4; T.links.new(g.outputs['Position'],t.inputs['Vector'])
    a=N.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.45; T.links.new(t.outputs[0],a.inputs[0]); T.links.new(x.outputs[2],a.inputs[2]); c_=N.new('ShaderNodeValToRGB'); c_.color_ramp.elements[0].position=.86; c_.color_ramp.elements[1].position=.95; c_.color_ramp.elements[0].color=(.045,.055,.075,1); c_.color_ramp.elements[1].color=(.8,.86,.95,1); T.links.new(a.outputs[0],c_.inputs[0]); T.links.new(c_.outputs[0],b.inputs['Base Color'])
slopemix(FAR,_)
PAINT,_=mat('paint',(.55,.58,.62),.25,metal=.5); BLK,_=mat('black',(.015,.018,.022),.5); RIM,_=mat('rim',(.5,.52,.55),.3,metal=.9)
WIN,WINB=mat('win',(.04,.05,.07),.15,emit=1,ecol=(1,.40,.07)); TAIL,TAILB=mat('tail',(.4,.02,.02),.3,emit=1.5,ecol=(1,.05,.03)); HEAD,HEADB=mat('head',(.8,.8,.75),.2,emit=1,ecol=(1,.85,.6))
WOOD,_=mat('wood',(.16,.075,.04),.75); ROOF,_=mat('roof',(.03,.11,.09),.6); TRIM,_=mat('trim',(.6,.52,.42),.7); HWIN,HWINB=mat('hwin',(.05,.06,.08),.2,emit=2,ecol=(1,.44,.10)); PINE,_=mat('pine',(.018,.045,.04),.9)
FLAKE,FLB=mat('flake',(.9,.94,1),.9,emit=.35,ecol=(.75,.85,1),fog=False); COAT,_=mat('coat',(.75,.2,.03),.8); COAT2,_=mat('coat2',(.05,.13,.3),.8); SKIN,_=mat('dark',(.05,.05,.07),.9)
def obj(n,v,f,m,smooth=False):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(map(float,p)) for p in v],[],f); me.materials.append(m); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o)
    if smooth: me.shade_smooth()
    return o
def box(n,a,b,m,bev=0,top=None,seg=3): # top=(x0,x1,y0,y1) makes a frustum
    x0,y0,z0=a;x1,y1,z1=b; t=top or (x0,x1,y0,y1); v=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(t[0],t[2],z1),(t[1],t[2],z1),(t[1],t[3],z1),(t[0],t[3],z1)]
    o=obj(n,v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,bev>0)
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=seg; q.limit_method='NONE'
    return o
def cyl(n,p,rad,d,m,axis='Y',seg=40,bev=.03):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=rad,radius2=rad,depth=d); me=bpy.data.meshes.new(n); bm.to_mesh(me); me.materials.append(m); me.shade_smooth(); o=bpy.data.objects.new(n,me); o.location=p; o.rotation_euler=(math.pi/2,0,0) if axis=='Y' else (0,0,0); sc.collection.objects.link(o); q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=2; q.limit_method='ANGLE'; return o
rng=np.random.default_rng(5)
def noise2(x,y,s,seed): # value noise
    g=np.random.default_rng(seed).random((257,257)); X=x/s+100;Y=y/s+100; i=np.floor(X).astype(int);j=np.floor(Y).astype(int);u=X-i;v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);G=lambda a,b:g[a%257,b%257]
    return (G(i,j)*(1-u)+G(i+1,j)*u)*(1-v)+(G(i,j+1)*(1-u)+G(i+1,j+1)*u)*v
def grid(n,ext,fn,m,ox=0,oy=0):
    a=np.linspace(-1,1,n); X,Y=np.meshgrid(a*ext+ox,a*ext+oy,indexing='ij'); Z=fn(X,Y); v=np.stack([X,Y,Z],-1).reshape(-1,3); i=np.arange(n-1); I,J=np.meshgrid(i,i,indexing='ij'); q=(I*n+J).ravel(); f=np.stack([q,q+n,q+n+1,q+1],1)
    me=bpy.data.meshes.new('g'); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,4)); me.update(calc_edges=True); me.shade_smooth(); me.materials.append(m); o=bpy.data.objects.new('g',me); sc.collection.objects.link(o); return o,v
def mount(X,Y):
    z=0;amp=1
    for k in range(6): n=1-np.abs(2*noise2(X,Y,330/2**k,20+k)-1); z=z+amp*n*n*(z*.5+.6 if k else 1); amp*=.5
    d=np.clip((np.abs(X+25*np.sin(Y/130))-46)/260,0,1); back=np.clip((np.abs(Y-0)-0)/900,0,1); return (z-.35)*210*d*d*(3-2*d)+back*22*np.clip((np.hypot(X,Y)-40)/80,0,1)+(noise2(X,Y,40,9)*4-1)*np.clip((np.hypot(X,Y)-42)/70,0,1)-.9
M,_v=grid(520,1000,mount,FAR,0,520)
gr=lambda X,Y:(.22*noise2(X,Y,6,40)+.09*noise2(X,Y,1.7,41)-.16)*(1-.85*np.exp(-((X/4)**4+(Y/3)**4)))
G,GV=grid(300,34,gr,SNOW); GX,GY,GZ=GV[:,0],GV[:,1],GV[:,2]; edge=np.clip((34-np.maximum(np.abs(GX),np.abs(GY)))/8,0,1)
def snow(h): # raise the whole snow field, with a soft mound over the car so it reads as drifted
    car=np.exp(-((GX/2.9)**4+(GY/1.5)**4)); side=np.exp(-((GX/4)**2+((GY+.2)/2.6)**2)); z=GZ+h*(.25+.75*edge)+side*min(h,1.1)*.18-(1-edge)**2*(1.4+.5*h)
    G.data.vertices.foreach_set('co',np.stack([GX,GY,z],1).ravel()); G.data.update()
# ---- car (x forward, 4.35 m) ----
CAR=[]
def cb(*a,**k): o=box(*a,**k); CAR.append(o); return o
cb('low',(-2.12,-.88,.34),(2.12,.88,1.0),PAINT,.13,top=(-2.1,2.0,-.86,.86),seg=4); cb('hood',(.75,-.8,.95),(2.02,.8,1.09),PAINT,.07,top=(.7,1.9,-.74,.74)); cb('cab',(-2.02,-.82,.98),(1.12,.82,1.68),PAINT,.09,top=(-1.72,.42,-.64,.64),seg=4)
cb('skirt',(-2.16,-.9,.26),(2.16,.9,.46),BLK,.06)
def side(x,z): # y on the slanted cabin side
    return .82-(z-.98)/.7*.18+.012
for s in(-1,1):
    for q in([(-1.8,1.06),(-1.08,1.06),(-1.08,1.56),(-1.6,1.56)],[(-1.0,1.06),(-.14,1.06),(-.14,1.56),(-1.0,1.56)],[(-.06,1.06),(.86,1.06),(.42,1.56),(-.06,1.56)]): CAR.append(obj('w',[(x,s*side(x,z),z) for x,z in q],[(0,1,2,3)],WIN))
    for x in(-1.32,1.32): CAR.append(cyl('ty',(x,s*.8,.36),.36,.24,BLK)); CAR.append(cyl('ri',(x,s*.9,.36),.22,.09,RIM,seg=10)); CAR.append(cyl('ar',(x,s*.84,.38),.43,.1,BLK))
    cb('hl',(1.92,s*.68-.17,.78),(2.13,s*.68+.17,.9),HEAD,.03); cb('tl',(-2.15,s*.72-.12,.76),(-2.05,s*.72+.12,1.0),TAIL,.03); cb('mir',(.72,s*.98-.1,1.05),(.86,s*.98+.1,1.2),PAINT,.04)
CAR.append(obj('ws',[(1.09,-.7,1.05),(1.09,.7,1.05),(.52,.55,1.58),(.52,-.55,1.58)],[(0,1,2,3)],WIN)); CAR.append(obj('rw',[(-2.0,-.7,1.08),(-2.0,.7,1.08),(-1.79,.55,1.56),(-1.79,-.55,1.56)],[(3,2,1,0)],WIN)); cb('gr',(2.08,-.45,.55),(2.15,.45,.76),BLK,.02)
cb('cap',(-1.74,-.65,1.63),(.42,.65,1.9),SNOW,.11,top=(-1.6,.25,-.52,.52),seg=6); cb('cap2',(.95,-.68,1.06),(1.9,.72,1.24),SNOW,.07,top=(1.0,1.75,-.6,.6),seg=4)
# ---- hotel, pines, rescuers ----
hx,hy=-15,9; box('h',(hx-7,hy-4.5,-.5),(hx+7,hy+4.5,8.6),WOOD)
v=[(hx-8,hy-5.6,8.4),(hx+8,hy-5.6,8.4),(hx+8,hy+5.6,8.4),(hx-8,hy+5.6,8.4),(hx-6,hy,12.6),(hx+6,hy,12.6)]; f=[(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4),(3,2,1,0)]; obj('rf',v,f,ROOF); o=obj('rs',[(a*1.01-hx*.01,b*1.01-hy*.01,z+.32) for a,b,z in v],f[:4],SNOW); o.modifiers.new('s','SOLIDIFY').thickness=.35
for lv in range(3):
    for i in range(5):
        x=hx-5.4+i*2.7; z=1.1+lv*2.6; box('fr',(x-.78,hy-4.58,z-.1),(x+.78,hy-4.5,z+1.6),TRIM); obj('hw',[(x-.66,hy-4.6,z),(x+.66,hy-4.6,z),(x+.66,hy-4.6,z+1.5),(x-.66,hy-4.6,z+1.5)],[(0,1,2,3)],HWIN); box('mu',(x-.04,hy-4.63,z),(x+.04,hy-4.6,z+1.5),TRIM)
        if i<3 and lv<3: y=hy-3+i*3; box('fr2',(hx+7,y-.78,z-.1),(hx+7.08,y+.78,z+1.6),TRIM); obj('hw2',[(hx+7.1,y-.66,z),(hx+7.1,y+.66,z),(hx+7.1,y+.66,z+1.5),(hx+7.1,y-.66,z+1.5)],[(0,1,2,3)],HWIN)
def pinemesh(snowy):
    V=[];F=[];n=14
    for k in range(7):
        R=(1.9-k*.25)*(.72 if snowy else 1); z0=1.0+k*1.0+(.42 if snowy else 0); top=z0+1.75-(.35 if snowy else 0); b=len(V)
        for i in range(n): a=i/n*math.tau+k; q=R*(1 if i%2 else .74); V.append((math.cos(a)*q,math.sin(a)*q,z0-(.28 if i%2 else 0)))
        V.append((0,0,top)); F+=[(b+i,b+(i+1)%n,b+n) for i in range(n)]
    return V,F
pa=obj('pa',*pinemesh(0),PINE); pb=obj('pb',*pinemesh(1),SNOW); pts=[(9,9),(13,6),(12,14),(-2,16),(3,19),(-26,12),(-28,3),(18,1),(20,11),(7,24),(-7,22),(-24,-6),(22,-9),(16,-17)]
for i in range(150):
    s=1 if i%2 else -1; x=s*(24+rng.random()*42); pts.append((x+rng.normal()*3,-120+rng.random()*300))
for i,(x,y) in enumerate(pts):
    z=0 if abs(x)<30 and abs(y)<30 else float(mount(np.array([[x]]),np.array([[y]]))[0,0]); s=.75+rng.random()*.6
    for q in(pa,pb): o=q if i==0 else bpy.data.objects.new('p',q.data); (i and sc.collection.objects.link(o)); o.location=(x,y,z-.3); o.scale=(s,s,s*1.05); o.rotation_euler=(0,0,i*1.3)
MEN=[]
for i,(x,y) in enumerate([(-3.4,-2.2),(-1.2,-3.0),(1.6,-2.7),(3.6,-1.2),(3.0,2.4),(.2,3.0),(-3.2,2.1),(-7.5,2.5),(-8.6,1.2)]):
    m=COAT if i%3 else COAT2; e=bpy.data.objects.new('man',None); sc.collection.objects.link(e); L=[box('t',(-.24,-.16,.78),(.24,.16,1.45),m,.13),box('l1',(-.2,-.1,0),(-.03,.1,.85),SKIN,.06),box('l2',(.03,-.1,0),(.2,.1,.85),SKIN,.06),box('hd',(-.13,-.13,1.46),(.13,.13,1.78),SKIN,.12),box('a1',(-.36,-.1,.85),(-.22,.1,1.4),m,.06),box('a2',(.2,.05,1.05),(.34,.6,1.19),m,.06),box('sh',(.25,.5,.3),(.29,.54,1.3),WOOD,.01),box('bl',(.13,.5,-.08),(.41,.55,.34),RIM,.02)]
    for q in L: q.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,math.atan2(-y,-x)-math.pi/2); MEN.append((e,L))
# ---- snowflakes: wrapped box around the camera, stretched along relative motion ----
NF=4200; B=np.array([26.,26.,15.]); fp=rng.random((NF,3))*B; fs=.007+.012*rng.random(NF)**2; fph=rng.random(NF)*6.28; D=np.array([[1,0,0],[0,1,0],[-.5,-.87,0],[0,0,1],[0,0,-1]])
o3=np.array([[0,1,3],[1,2,3],[2,0,3],[1,0,4],[2,1,4],[0,2,4]]); fl=obj('fl',np.zeros((NF*5,3)),(o3[None]+np.arange(NF)[:,None,None]*5).reshape(-1,3).tolist(),FLAKE)
def flakes(tau,cam,rel,dens=1):
    w=np.array([1.6,-.5,-1.5]); p=fp+w*tau+np.stack([np.sin(tau*1.1+fph)*.35,np.cos(tau*.9+fph)*.35,0*fph],1); p=(p-cam+B/2)%B-B/2+cam; L=rel*.5/FPS; n=np.linalg.norm(L); 
    base=D[None]*fs[:,None,None]*(np.arange(NF)<NF*dens)[:,None,None]; st=np.zeros((NF,5,3)); st[:,3]=L/2; st[:,4]=-L/2; near=np.linalg.norm(p-cam,axis=1)<.7; base[near]=0; st[near]=0; st[np.arange(NF)>=NF*dens]=0
    fl.data.vertices.foreach_set('co',(p[:,None]+base+st).ravel()); fl.data.update()
# ---- phone set, far below the world ----
PZ=-400; PH=[]
def ph(o): PH.append(o); return o
TABLE,_=mat('table',(.09,.045,.025),.45,fog=False); BODY,_=mat('body',(.09,.1,.12),.3,fog=False); SCR,SCRB=mat('scr',(.004,.005,.008),.08,fog=False,emit=0.001); BR,BRB=mat('br',(0,0,0),.5,fog=False,emit=6,ecol=(1,.07,.04)); BW,BWB=mat('bw',(0,0,0),.5,fog=False,emit=1.2,ecol=(.8,.88,1)); CAB,_=mat('cab',(.75,.75,.72),.4,fog=False)
ph(box('tb',(-4,-4,PZ-.2),(4,4,PZ),TABLE)); ph(box('pb',(-.39,-.8,PZ),(.39,.8,PZ+.085),BODY,.04,seg=5)); ph(box('ps',(-.36,-.77,PZ+.08),(.36,.77,PZ+.0875),SCR,.003)); z=PZ+.089
for a in[(-.2,.1,.17,.115),(-.2,.255,.17,.27),(-.2,.1,-.185,.27),(.155,.1,.17,.27),(.18,.155,.2,.215)]: ph(box('bo',(a[0],a[1],z),(a[2],a[3],z+.001),BW))
ph(box('ba',(-.17,.13,z),(-.135,.24,z+.001),BR)); cp=[(0,-.8-.02,PZ+.045),(0,-1.3,PZ+.045),(.35,-1.9,PZ+.04),(1.4,-2.1,PZ+.04),(3,-1.6,PZ+.04)]
cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.028; sp=cu.splines.new('NURBS'); sp.points.add(4); [setattr(sp.points[i],'co',(*p,1)) for i,p in enumerate(cp)]; sp.use_endpoint_u=True; cu.materials.append(CAB); co=bpy.data.objects.new('c',cu); sc.collection.objects.link(co); ph(co); PLUG=ph(box('pl',(-.07,-1.02,PZ+.012),(.07,-.84,PZ+.078),CAB,.02))
# ---- lights, camera ----
W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; BG=next(n for n in W.node_tree.nodes if n.type=='BACKGROUND')
NT=W.node_tree; _t=NT.nodes.new('ShaderNodeTexCoord'); _s=NT.nodes.new('ShaderNodeSeparateXYZ'); _m=NT.nodes.new('ShaderNodeMapRange'); _m.interpolation_type='SMOOTHSTEP'; _m.inputs[1].default_value=-.02; _m.inputs[2].default_value=.55; SKY=NT.nodes.new('ShaderNodeMix'); SKY.data_type='RGBA'
NT.links.new(_t.outputs['Generated'],_s.inputs[0]); NT.links.new(_s.outputs[2],_m.inputs[0]); NT.links.new(_m.outputs[0],SKY.inputs[0]); NT.links.new(SKY.outputs[2],BG.inputs[0])
def light(k,n,e,col,loc,**a):
    l=bpy.data.lights.new(n,k); l.energy=e; l.color=col; [setattr(l,q,v) for q,v in a.items()]; o=bpy.data.objects.new(n,l); o.location=loc; sc.collection.objects.link(o); return o
SUN=light('SUN','sun',1,(.7,.82,1),(0,0,50),angle=.15); IN=[light('POINT','in',60,(1,.55,.18),(0,s*1.7,1.25),shadow_soft_size=.5) for s in(-1,1)]+[light('POINT','hl',60,(1,.6,.25),(hx+2,hy-8,3),shadow_soft_size=1.5)]
KEY=light('AREA','key',230,(.45,.62,1),(-3.6,.6,PZ+1.5),size=1.2); KEY.rotation_euler=Vector((3.6,-.6,-1.5)).to_track_quat('-Z','Y').to_euler()
cd=bpy.data.cameras.new('c'); CAM=bpy.data.objects.new('c',cd); sc.collection.objects.link(CAM); sc.camera=CAM; cd.dof.use_dof=True; cd.clip_end=4000; cd.clip_start=.02; cd.sensor_width=36
RIML=light('AREA','rim',55,(1,.62,.3),(1.6,3.0,PZ+1.0),size=1.0); RIML.rotation_euler=Vector((-1.6,-3.0,-.9)).to_track_quat('-Z','Y').to_euler()
def sunrot(az,el): v=Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el))); SUN.rotation_euler=v.to_track_quat('Z','Y').to_euler()
# ---- speed ramps ----
def ramp(keys): # keys: (video second, speed) -> function giving world time
    T=np.linspace(keys[0][0],keys[-1][0],2000); k=np.array(keys); s=np.zeros_like(T)
    for (a,u),(b,v) in zip(keys,keys[1:]): m=(T>=a)&(T<=b); q=(T[m]-a)/max(b-a,1e-6); s[m]=u+(v-u)*q*q*(3-2*q)
    I=np.concatenate([[0],np.cumsum((s[1:]+s[:-1])/2*np.diff(T))]); return lambda t:float(np.interp(t,T,I)),lambda t:float(np.interp(t,T,s))
sm=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))))
def cr(P,u): # catmull-rom
    P=[Vector(p) for p in P]; n=len(P)-1; u=min(max(u,0),.99999)*n; i=int(u); f=u-i; g=lambda k:P[min(max(k,0),n)]; a,b,c_,d=g(i-1),g(i),g(i+1),g(i+2)
    return .5*((2*b)+(c_-a)*f+(2*a-5*b+4*c_-d)*f*f+(3*b-a-3*c_+d)*f**3)
STORM=dict(bg=(.10,.15,.24),bs=1.0,sun=.9,scol=(.62,.76,1),az=2.2,el=.6,fog=(.14,.20,.32),den=.0052)
A,As=ramp([(0,1),(2.6,1.25),(3.5,.09),(7.5,.05)]); Aend=A(7.5)
C,Cs=ramp([(0,3),(.9,3),(1.5,.06),(4.6,.05),(5.3,2.4),(6,2.6)]); DD,Ds=ramp([(0,.15),(1.1,.15),(1.9,13),(4.6,13),(5.3,.12),(7,.1)])
E1,Es=ramp([(0,.2),(2.2,.2),(3,2.2),(3.8,2.2),(4.6,.12),(7,.12)]); F1,Fs=ramp([(0,1.6),(1.5,1.6),(2.6,.12),(8,.1)])
def sA(t): u=A(t)/Aend; p=cr([(10,-330,95),(-12,-210,48),(14,-110,20),(9,-45,7.5),(6.2,-11.5,2.1),(5.2,-8.6,1.7)],u); k=cr([(0,-60,40),(-8,-60,18),(0,-10,8),(-3,4,3),(-3.5,4,2.0),(-3.3,4,1.9)],u); return dict(p=p,l=k,f=26,tau=A(t)*4,sp=As(t)*4,h=.14,car=0,hot=(1 if t<5.5 else (.75 if int(t*24)%4<2 else .08) if t<5.95 else 0),dens=.45+.55*sm(3,4,t),dof=9.5,fs=2.8,**STORM)
def sB(t): k=sm(0,5,t); q=sm(1.7,2.6,t); PLUG.location=(0,(1-q)*-.28,0); co.location=PLUG.location; BRB.inputs['Emission Strength'].default_value=5*(.35+.65*(math.sin(t*4.2)*.5+.5)); return dict(p=(.45-.35*k,-2.5+.7*k,PZ+2.7-.75*k),l=(.02,-.2+.25*k,PZ+.05),f=44,phone=1,dof=None,foc=(0,.12,PZ+.09),fs=.35,bg=(.02,.035,.07),bs=.6,sun=0,scol=(1,1,1),az=0,el=1,fog=(0,0,0),den=0,tau=t,sp=1,h=0)
def sC(t): w=C(t); a=-2.35+.13*w+.028*t; R=6.3-.22*t; return dict(p=(math.cos(a)*R,math.sin(a)*R,1.25+.12*t),l=(0,0,.95),f=34,tau=w*2+3,sp=Cs(t)*2,h=.16+.03*w,dof=R-1.1,fs=1.6,car=1.25,**STORM)
def sD(t): w=DD(t)/DD(7); fl_=1+.35*math.sin(DD(t)*2.1)*sm(1.4,2,t)*(1-sm(4.6,5.2,t)); q=dict(STORM); q['bs']*=fl_; q['sun']*=fl_; return dict(p=(.4+.25*t,-6.6+.12*t,1.75+.95*w),l=(.1,0,.95+.9*w),f=31,tau=DD(t)*1.3,sp=Ds(t)*1.3,h=.2+2.0*w,dof=5.8,fs=2.2,car=1.25*(1-.6*w),hot=1-.0*w,**q)
def sE(t): w=E1(t)/E1(7); q=dict(STORM); q['den']=.006; return dict(p=cr([(-1,-3.5,33),(-2,-7,25),(1.5,-9.5,8),(3.0,-9.8,5.6)],w),l=cr([(0,1,1.8),(0,.8,1.8),(0,.2,2.2),(-.3,.2,2.6)],w),f=30,tau=E1(t)*3,sp=Es(t)*3,h=2.05,dof=max(6,30-22*w),fs=2.4,men=1,hot=0,**q)
def sF(t): w=F1(t)/F1(8); return dict(p=cr([(4,-9,4),(8,-60,34),(2,-150,84),(0,-168,90)],w),l=cr([(0,5,3),(0,40,22),(0,160,66),(0,170,72)],w),f=27,tau=F1(t)*3,sp=Fs(t)*3,h=2.0,dof=80,fs=8,hot=.6,bg=(.10,.16,.34),bs=1.0,sun=5.5,scol=(1,.56,.28),az=.35,el=.24,fog=(.52,.33,.30),den=.0007,dens=.5)
SHOTS=[(sA,7.5),(sB,4.5),(sC,6),(sD,7),(sE,7),(sF,8)]; TOT=sum(d for _,d in SHOTS)
def at(t):
    for f,d in SHOTS:
        if t<d: return f,t
        t-=d
    return SHOTS[-1][0],SHOTS[-1][1]-1e-3
def setup(fr):
    f,t=at(fr/FPS+1e-6); a=f(t); b=f(t+1/FPS/2); p=np.array(a['p']); v=(np.array(b['p'])-p)*FPS*2; phn=a.get('phone',0)
    sh=.012*min(1.6,a['sp']/4+np.linalg.norm(v)/40)*(1+0*t); j=np.array([math.sin(fr*2.1)+math.sin(fr*3.7),math.sin(fr*2.7+1)+math.sin(fr*4.3),math.sin(fr*3.1+2)])*sh*.35 if not phn else 0
    CAM.location=p; q=(Vector(a['l'])+Vector(j if not phn else (0,0,0))*np.linalg.norm(np.array(a['l'])-p)*.25-Vector(p)); CAM.rotation_euler=q.to_track_quat('-Z','Y').to_euler(); cd.lens=a['f']; cd.dof.aperture_fstop=a['fs']; cd.dof.focus_distance=a['dof'] or (Vector(a['foc'])-Vector(p)).length
    SKY.inputs[6].default_value=(*(a['fog'] if not phn else a['bg']),1); SKY.inputs[7].default_value=(*a['bg'],1); BG.inputs[1].default_value=a['bs']; SUN.data.energy=a['sun']; SUN.data.color=a['scol']; sunrot(a['az'],a['el']); fog(a['den'],a['fog']); snow(a['h'])
    cg=a.get('car',1.1); WINB.inputs['Emission Strength'].default_value=1.15*cg; [setattr(o.data,'energy',60*cg*(0 if a['h']>1.9 else 1)) for o in IN[:2]]; hg=a.get('hot',1) if f in(sA,) else 0.0; HWINB.inputs['Emission Strength'].default_value=.02+1.0*hg; IN[2].data.energy=260*hg; TAILB.inputs['Emission Strength'].default_value=1.2; HEADB.inputs['Emission Strength'].default_value=.4
    for o in PH: o.hide_render=not phn
    KEY.hide_render=RIML.hide_render=not phn; fl.hide_render=bool(phn)
    for i,(e,L) in enumerate(MEN):
        for o in L: o.hide_render=not a.get('men')
        gx,gy=e.location.x,e.location.y; e.location.z=a['h']+.02; e.rotation_euler.x=-.22+.2*math.sin(a['tau']*1.9+i*1.7)
    if not phn: flakes(a['tau'],p,np.array([1.6,-.5,-1.5])*a['sp']-v,a.get('dens',1))
def plan(): # quick pass: every fast frame, every second slow one (post.py can fill gaps by optical flow); use 0:960 for all
    out=[];n=0
    for f,d in SHOTS:
        m=int(round(d*FPS)); out+=[n+i for i in range(m) if i%2==0 or i==m-1 or f(min(i/FPS+.02,d-.01))['sp']>.9 and f is not sB]; n+=m
    return out
F=plan() if FR=='plan' else range(*(int(x) for x in FR.split(':'))) if ':' in FR else [int(x) for x in FR.split(',')]
if __name__=='__main__':
    print('TOTAL',TOT,int(TOT*FPS))
    for fr in F:
        fn=f'{OUT}/{fr:04d}.png'
        if os.path.exists(fn): continue
        q=time.time(); setup(fr); r.filepath=fn; bpy.ops.render.render(write_still=True); print('FR',fr,round(time.time()-q,1),flush=True)
