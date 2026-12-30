"""Optical-flow fill for slow motion, then the VFX grade: bloom, anamorphic flare, teal/amber split tone, lens fringing,
ramp zoom blur, flash cuts, grain, letterbox and titles. usage: post.py FRAMES TITLES OUT.mp4 start end | post.py ... still a,b,c"""
import cv2,sys,os,numpy as np,subprocess as sp
cv2.setNumThreads(2); IN,TI,OUT=sys.argv[1:4]; W,H,h=1920,1080,816; FPS=24; N=960; CUT=[0,180,288,432,600,768,960]
path=lambda i:f'{IN}/{i:04d}.png'; cache={}
def rd(i):
    if i not in cache:
        if len(cache)>6: cache.pop(next(iter(cache)))
        cache[i]=cv2.resize(cv2.imread(path(i)),(W,h),interpolation=cv2.INTER_LANCZOS4)
    return cache[i]
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(h,dtype=np.float32))
def frame(i):
    if os.path.exists(path(i)): return rd(i).astype(np.float32)/255
    a,b=rd(i-1),rd(i+1); s=lambda x:cv2.cvtColor(cv2.resize(x,(W//2,h//2)),cv2.COLOR_BGR2GRAY); f=cv2.resize(dis.calc(s(a),s(b),None),(W,h))*2; g=cv2.resize(dis.calc(s(b),s(a),None),(W,h))*2
    A=cv2.remap(a,gx-f[...,0]*.5,gy-f[...,1]*.5,1,borderMode=1); B=cv2.remap(b,gx-g[...,0]*.5,gy-g[...,1]*.5,1,borderMode=1); return (A.astype(np.float32)+B)/510
T={k[:-4]:cv2.imread(f'{TI}/{k}',-1).astype(np.float32)/255 for k in os.listdir(TI)}
SM=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
CUE=[('date',4.0,7.2,0),('phone',8.3,11.7,0),('car',13.8,16.9,0),('bury',23.3,24.9,0),('dig',29.6,31.8,0),('title',34.6,38.9,1),('end',36.0,38.9,0)]
RAMP=[(0,2.9),(12.0,13.2),(16.8,18.0),(19.6,23.0),(27.4,29.0),(32.0,34.0)] # fast sections get zoom blur
vx,vy=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,h)); vig=(1-.42*np.clip((vx**2*.75+vy**2*.6),0,1.3)**1.3).astype(np.float32)[...,None]
def scale(im,s): M=np.float32([[s,0,W/2*(1-s)],[0,s,h/2*(1-s)]]); return cv2.warpAffine(im,M,(W,h),flags=1,borderMode=1)
def grade(i):
    t=i/FPS; im=frame(i); z=max([SM(a,a+.35,t)*(1-SM(b-.45,b,t)) if a>0 else 1-SM(b-.6,b,t) for a,b in RAMP]); lock=1 if 19<t<24 else 0
    if z>.02 and not lock: im=sum(scale(im,1+.011*z*k) for k in range(5))/5
    q=cv2.resize(im,(W//4,h//4),interpolation=cv2.INTER_AREA); lum=q.max(2,keepdims=True); warm=np.clip((q[...,2:]-q[...,:1])*2.2,0,1); hi=q*np.clip((lum-.62)/.3,0,1)*(.25+.75*warm)
    bl=cv2.GaussianBlur(hi,(0,0),5)*.5+cv2.GaussianBlur(hi,(0,0),18)*.6+cv2.GaussianBlur(hi,(0,0),52)*.7; core=q*np.clip((lum-.8)/.2,0,1)*warm; st=cv2.blur(cv2.blur(core,(241,1)),(121,3))*np.float32([1.5,.75,.55])*1.1
    im=1-(1-np.clip(im,0,1))*(1-np.clip(cv2.resize(bl*.42+st*.5,(W,h)),0,1))
    fr=.0016+.004*z; b,g,r=cv2.split(im.astype(np.float32)); im=np.dstack([scale(b,1-fr+.003),g,scale(r,1+fr)])
    L=(im@np.float32([.11,.59,.30]))[...,None]; im=L+(im-L)*1.12; im=im+np.float32([.035,.012,-.028])*(1-L)**2+np.float32([-.03,.008,.035])*L**2; im=np.clip(im,0,1); im=im*.62+.38*(im*im*(3-2*im)); im=im*vig
    for c in CUT[1:-1]: # flash through the cut
        d=i-c; f=(.55*np.exp(-d/2.2) if d>=0 else (.25 if d==-1 else 0)); im=im+(1-im)*f*np.float32([1,.93,.86])*.8
    rg=np.random.default_rng(i); gr=cv2.resize(rg.normal(0,1,(h//2+1,W//2+1)).astype(np.float32),(W,h)); im=im+gr[...,None]*.017*(1.15-L)
    F=np.zeros((H,W,3),np.float32); y=(H-h)//2; F[y:y+h]=im
    for k,a,b,big in CUE+[('tag',.8,33.9,0)]:
        o=SM(a,a+.5,t)*(1-SM(b-.4,b,t))
        if o>0: p=T[k]; s=1+(.05*(t-a)/(b-a) if big else 0); p=cv2.warpAffine(p,np.float32([[s,0,W/2*(1-s)],[0,s,H/2*(1-s)]]),(W,H)) if big else p; al=p[...,3:]*o; F=F*(1-al)+p[...,:3]*al
    return (np.clip(F*SM(0,.7,t)*(1-SM(39.0,39.9,t)),0,1)*255+.5).astype(np.uint8)
if sys.argv[4]=='still':
    for i in sys.argv[5].split(','): cv2.imwrite(f'{OUT}_{int(i):04d}.jpg',grade(int(i)))
else:
    ff=sp.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-threads','2',OUT],stdin=sp.PIPE)
    for i in range(int(sys.argv[4]),int(sys.argv[5])): ff.stdin.write(grade(i).tobytes())
    ff.stdin.close(); sys.exit(ff.wait())
