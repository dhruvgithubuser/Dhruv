"""Bake parchment relief tiers from real elevation data (AWS Terrain Tiles)."""
import numpy as np,json,sys
from scipy.ndimage import gaussian_filter,zoom,median_filter
from PIL import Image
GEO='/tmp/claude-0/s/781056688881/scratchpad/geo/'
OUT='/home/user/Dhruv/gurez-documentary/public/geo/'
#      name   dem      contour step, minor; smoothing; target px width; sea?
T={'india':('india',500,1.0,2600),'jk':('jk',400,1.2,2560),'band':('band',250,1.2,2560),'gurez':('gurez',100,1.4,2880),'tulail':('tulail',50,3.0,3200)}
def noise(h,w,s,seed):
    r=np.random.default_rng(seed); a=np.zeros((h,w),np.float32)
    for k in range(5):
        c=max(2,int(s/2**k)); n=r.standard_normal((h//c+3,w//c+3)).astype(np.float32)
        a+=zoom(n,c,order=1)[:h,:w]*.55**k
    return a/a.std()
k=sys.argv[1]; src,step,sm,tw=T[k]
d=np.load(GEO+f'dem/{src}.npz'); z=d['z'].astype(np.float32); Z,x0,y0=[int(v) for v in d['meta']]
if k=='tulail':
    bad=(z<1500)|(np.abs(z-median_filter(z,9))>200); z[bad]=median_filter(np.where(z<1500,np.nan_to_num(np.median(z)),z),25)[bad]
H,W=z.shape; s=tw/W
z=gaussian_filter(z,sm/ max(s,.3) *.6)
if s!=1: z=zoom(z,s,order=1)
H,W=z.shape
mpp=156543*np.cos(np.radians(34.5))/2**Z/s
gy,gx=np.gradient(gaussian_filter(z,1.0)); ex={'india':9,'jk':3.5,'band':2.2,'gurez':1.5,'tulail':1.1}[k]
gx=gx/mpp*ex; gy=gy/mpp*ex; n=np.sqrt(gx*gx+gy*gy+1)
sh=(gx*.55+gy*.55+.63)/n                      # NW light
land=np.clip(z/30,0,1) if k in('india','jk') else np.ones_like(z)
land=gaussian_filter(land,.7)
paper=np.array([232,212,172],np.float32); ink=np.array([82,56,34],np.float32); hi=np.array([250,238,208],np.float32)
img=np.broadcast_to(paper,(H,W,3)).copy()
N=noise(H,W,420,1)[...,None]; F=noise(H,W,24,2)[...,None]
img+=N*5+F*1.6
d_=(sh-.63)
img=img+(ink-img)*(np.clip(-d_*1.15,0,.62)*land)[...,None]
img=img+(hi-img)*(np.clip(d_*1.5,0,.75)*land)[...,None]
# altitude wash: snowline cools toward ivory
al=np.clip((z-3600)/2200,0,1)*land
img=img+(np.array([244,240,228])-img)*(al*.34)[...,None]
# sea: cool grey-green wash + depth-free waterlines
sea=(1-land)[...,None]; img=img*(1-sea)+(np.array([186,186,160])+N*4+F*1.5)*sea
# contours, antialiased by gradient
def cont(st,wid,a):
    global img
    v=z/st; f=np.abs(v-np.round(v)); g=np.hypot(*np.gradient(v))+1e-4
    l=np.clip(wid-f/g,0,1)*np.clip(.55/g-.25,0,1)*land
    img=img+(np.array([112,74,40])-img)*(l*a)[...,None]
cont(step,.9,.34); cont(step*5,1.25,.55)
img+=np.random.default_rng(3).standard_normal((H,W,1))*3.2
Image.fromarray(np.clip(img,0,255).astype(np.uint8)).save(OUT+f'{k}.jpg',quality=88)
json.dump(dict(z=Z,x0=x0,y0=y0,tw=W/s/256,th=H/s/256,w=W,h=H),open(OUT+f'{k}.json','w')); print(k,W,H)
