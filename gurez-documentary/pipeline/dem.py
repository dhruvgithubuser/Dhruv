import sys,math,io,numpy as np,urllib.request
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as T
def tx(lon,z): return (lon+180)/360*2**z
def ty(lat,z): return (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*2**z
def grab(name,z,W,S,E,N):
    x0,x1=int(tx(W,z)),int(tx(E,z));y0,y1=int(ty(N,z)),int(ty(S,z))
    out=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
    def g(p):
        x,y=p
        for k in range(4):
            try:
                b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=20).read();break
            except Exception as e: err=e
        else: raise err
        a=np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype(np.float32)
        out[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    with T(16) as t: list(t.map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]))
    np.savez_compressed(f'dem/{name}.npz',z=out,meta=np.array([z,x0,y0]))
    print(name,out.shape,out.min(),out.max())
a=sys.argv; grab(a[1],int(a[2]),*map(float,a[3:7]))
