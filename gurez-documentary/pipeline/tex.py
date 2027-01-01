import numpy as np,sys
sys.argv=['x','none'];src=open('/home/user/Dhruv/gurez-documentary/pipeline/plates.py').read().split("if sys.argv[1]==")[0];exec(src)
from scipy.ndimage import median_filter
S=1024;y,x=np.mgrid[0:S,0:S].astype(np.float32)/S
def tile(f,s):
    r=np.random.default_rng(s).random((f,f)).astype(np.float32);X=x*f;Y=y*f;xi=X.astype(int);yi=Y.astype(int);a=X-xi;b=Y-yi;a=a*a*(3-2*a);b=b*b*(3-2*b)
    g=lambda p,q:r[q%f,p%f];return (g(xi,yi)*(1-a)+g(xi+1,yi)*a)*(1-b)+(g(xi,yi+1)*(1-a)+g(xi+1,yi+1)*a)*b
n=sum(tile(4*2**k,k+1)*.55**k for k in range(6));n=(n-n.min())/(n.max()-n.min());A=np.clip((n-.38)*2.1,0,1)**1.3
Image.fromarray(np.dstack([np.full((S,S,3),255.),A*255]).astype(np.uint8),'RGBA').save(OUT+'fog.png')
g=np.random.default_rng(5).normal(128,34,(512,512));Image.fromarray(np.dstack([np.repeat(g[...,None],3,2),np.full((512,512),255)]).clip(0,255).astype(np.uint8),'RGBA').save(OUT+'grain.png')
# height texture for the relief shot: 16-bit in R,G
d=np.load('/tmp/claude-0/s/781056688881/scratchpad/geo/dem/tulail.npz');z=d['z'].astype(np.float32);z=np.where(z<1500,np.median(z),z);m=median_filter(z[::2,::2],5);b=np.abs(z[::2,::2]-m)>120;z=np.where(b,m,z[::2,::2]);z=gaussian_filter(z,2.2)
im=Image.fromarray(z).resize((1024,1408),Image.BILINEAR);z=np.asarray(im);q=((z-2000)/4000*65535).clip(0,65535).astype(np.uint16);print(z.min(),z.max())
Image.fromarray(np.dstack([q>>8,q&255,q*0]).astype(np.uint8)).save('/home/user/Dhruv/gurez-documentary/public/geo/tulail_h.png')
