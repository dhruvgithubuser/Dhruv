"""Illustrated mountain plates (RGBA) + shaded snow-puff sprites. Procedural, seeded."""
import numpy as np,sys
from scipy.ndimage import gaussian_filter,zoom
from PIL import Image
OUT='/home/user/Dhruv/gurez-documentary/public/plates/'
def vn(x,y,seed):
    r=np.random.default_rng(seed).random((256,256)).astype(np.float32)
    xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);fx=x-xi;fy=y-yi
    fx=fx*fx*fx*(fx*(fx*6-15)+10);fy=fy*fy*fy*(fy*(fy*6-15)+10)
    g=lambda a,b:r[b%256,a%256]
    return (g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy
def ridged(x,y,seed,oct=9,gain=.5,sharp=1.6):
    a=np.zeros_like(x);amp=.5;w=1.;c,s=np.cos(.7),np.sin(.7)
    for k in range(oct):
        n=(1-np.abs(vn(x,y,seed+k)*2-1))**sharp; n=n*w; w=np.clip(n*1.9,0,1); a+=n*amp; amp*=gain
        x,y=(c*x-s*y)*2.03+7.1,(s*x+c*y)*2.03+3.3
    return a
def plate(name,W,H,seed,peak,base,depth,fx,pal,ridge_env,rock=1.0,light=(-.62,.5,.60),bowl=None,K=1500):
    """orthographic voxel render: columns=x, slices=depth; screen y = H - (h*... + z*tilt)"""
    X=np.linspace(0,1,W,dtype=np.float32); D=np.linspace(0,1,K,dtype=np.float32)
    x,d=np.meshgrid(X,D)
    env=ridge_env(x,d).astype(np.float32)
    n=ridged(x*fx+seed,d*depth+seed*1.7,seed*13)
    h=env*(.52+.62*n)
    if bowl is not None: h=bowl(x,d,h,n)
    h=h.astype(np.float32); hp=h*peak; yy=base+hp+d*H*.10          # slight look-down tilt
    top=np.maximum.accumulate(yy,axis=0)
    ys=np.arange(H,dtype=np.float32)
    img=np.zeros((H,W,4),np.float32)
    gx=np.gradient(hp,axis=1)*W/1400; gd=np.gradient(hp,axis=0)*K/ (1400*depth/fx)
    gx=gaussian_filter(gx,.8);gd=gaussian_filter(gd,.8)
    q=np.quantile(np.hypot(gx,gd),.8)/1.15; gx=gx/q;gd=gd/q
    nn=np.sqrt(gx*gx+gd*gd+1); lx,ly,lz=light
    L=(-gx*lx*1+ ly -gd*lz*-1*-1)/nn
    steep=np.sqrt(gx*gx+gd*gd)
    ao=np.clip((gaussian_filter(h,(18,14))-h)*9,0,.5)
    det=vn(x*fx*34,d*depth*34,seed+77)
    SR=gaussian_filter(steep,(3,1.2))*(.55+.9*det); vis=np.vstack([np.ones((1,W),bool),np.diff(top,axis=0)>0]); thr=np.quantile(SR[vis],1-rock); sc=3.2/max(np.quantile(SR[vis],.97)-thr,1e-3)
    lit,mid,shade,rockc,rockd=[np.array(c,np.float32) for c in pal]
    for c in range(W):
        idx=np.searchsorted(top[:,c],ys); ok=idx<K; i=idx[ok]; yv=H-1-np.nonzero(ok)[0]
        l=L[i,c]; t=np.clip(l*.85+.38-ao[i,c]*.5,0,1)[:,None]
        sn=np.where(t<.5,shade+(mid-shade)*(t*2),mid+(lit-mid)*(t*2-1))
        rk=rockd+(rockc-rockd)*np.clip(t*1.3,0,1)
        m=np.clip((SR[i,c]-thr)*sc,0,1)[:,None]
        img[yv,c,:3]=sn+(rk-sn)*m; img[yv,c,3]=255
    sk=int(H-(yy[0].max())); r0=int(H-yy[0].mean()); f=np.clip((ys-(r0-90))/120,0,1)[:,None,None]; img[...,:3]=img[...,:3]*(1-f)+mid*.55*f+lit*.45*f

    Image.fromarray(np.clip(img,0,255).astype(np.uint8),'RGBA').save(OUT+name+'.png'); print(name,W,H,flush=True)
DAY=[(246,248,250),(178,198,218),(74,102,136),(92,92,98),(38,46,62)]
FAR=[(206,220,234),(150,174,200),(96,124,156),(112,126,146),(78,98,124)]
NEAR=[(232,238,244),(140,164,190),(44,66,96),(62,64,72),(22,28,42)]
def env(peaks,fall=1.0):
    def f(x,d):
        e=np.full_like(x,.12)
        acc=np.zeros_like(x)
        for px,pd,w,hh in peaks: acc+=(hh*np.exp(-np.abs((x-px)/(w*1.15))**1.5)*np.exp(-np.abs((d-pd)/.42)**1.7))**5
        return e+acc**.2*.9
    return f
J={
 'far': lambda:plate('far',2200,1100,3,760,40,3.2,6.5,FAR,env([(.12,.6,.14,.8),(.32,.7,.13,1.),(.55,.6,.12,.78),(.76,.7,.15,.98),(.95,.6,.1,.7)]),rock=.16),
 'mid': lambda:plate('mid',2200,1300,8,980,20,2.6,4.2,DAY,env([(.0,.5,.2,.85),(.3,.6,.13,.6),(.62,.65,.17,1.0),(1.,.5,.2,.8)]),rock=.15),
 'near':lambda:plate('near',2400,1000,14,760,0,2.0,3.4,NEAR,env([(.0,.5,.22,1.),(1.,.5,.24,.95),(.45,.7,.3,.22)]),rock=.14),
 # the avalanche face: broad open snow slope between two rock ribs
 'face':lambda:plate('face',2000,2600,21,1950,60,2.4,3.0,DAY,
      lambda x,d:(.10+.95*np.exp(-np.abs((x-.5)/.42)**2.2))*np.clip(d*1.45,0,1)**.95*np.exp(-np.clip((d-.72)/.3,0,9)**2),
      rock=.15, bowl=lambda x,d,h,n:h*(1-.0)+(-h+ (.86*np.clip(d*1.42,0,1)**1.02*np.exp(-np.clip((d-.72)/.3,0,9)**2)+ .05*(n-.5)))*np.clip(1.3-np.abs((x-.5-.05*np.sin(d*7))/.21)**2.2,0,1)*np.clip((.66-d)*9,0,1)*.9,K=2200),
}
def puff(i,S=640):
    r=np.random.default_rng(100+i); yy,xx=np.mgrid[0:S,0:S].astype(np.float32); u=(xx/S-.5)*2;v=(yy/S-.5)*2
    z=np.full((S,S),-1e3,np.float32); nx=np.zeros_like(z);ny=np.zeros_like(z);nz=np.ones_like(z)
    for k in range(120):
        a=r.uniform(0,6.283);q=r.random()**.6*.55;cx,cy=np.cos(a)*q,np.sin(a)*q*.92; R=r.uniform(.07,.27)*(1.15-q*.9); cz=np.sqrt(max(0,.5-q*q))*.55+r.uniform(-.1,.1)
        dd=(u-cx)**2+(v-cy)**2; m=dd<R*R; h=np.where(m,cz+np.sqrt(np.clip(R*R-dd,0,None)),-1e3); w=h>z
        z=np.where(w,h,z);nx=np.where(w,(u-cx)/R,nx);ny=np.where(w,(v-cy)/R,ny);nz=np.where(w,np.sqrt(np.clip(1-dd/R/R,0,1)),nz)
    c=(z>-10).astype(np.float32); al=gaussian_filter(c,S*.020); fall=np.clip(1.18-np.sqrt(u*u+v*v)*1.18,0,1)**.7
    L=np.clip(-nx*.45-ny*.62+nz*.55,0,1); L=gaussian_filter(L*c,S*.010)/np.maximum(gaussian_filter(c,S*.010),.05)
    sph=np.clip(-u*.35-v*.6+.45,0,1)
    n=vn(u*7+50,v*7+50,i)*.5+vn(u*17+50,v*17+50,i+9)*.3+vn(u*37+50,v*37+50,i+5)*.2
    L=np.clip(L*.62+sph*.34+(n-.5)*.30,0,1)[...,None]
    col=np.array([104,130,164])*(1-L)+np.array([252,253,255])*L
    A=np.clip(al*fall*1.5*(.72+.55*n),0,1)*255
    Image.fromarray(np.dstack([np.clip(col,0,255),A]).astype(np.uint8),'RGBA').resize((512,512),Image.LANCZOS).save(OUT+f'puff{i}.png')
if sys.argv[1]=='puffs':
    for i in range(10): puff(i)
else: J[sys.argv[1]]()
