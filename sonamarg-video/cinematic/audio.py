"""Trailer mix: narration lines from the main film, sub hits, risers, whooshes that follow the speed ramps. usage: audio.py CLIPDIR OUT.wav"""
import sys,numpy as np,soundfile as sf
SR=48000;D=40;N=SR*D;t=np.arange(N)/SR;r=np.random.default_rng(3);m=np.zeros(N);v=np.zeros(N)
def add(b,s,a,g=1): i=int(s*SR); a=a[:N-i]; b[i:i+len(a)]+=a*g
def nz(n,lo,hi): f=np.fft.rfft(r.standard_normal(n)); q=np.fft.rfftfreq(n,1/SR); f[(q<lo)|(q>hi)]=0; a=np.fft.irfft(f,n); return a/np.std(a)
def hit(s,g=.5,f0=62): u=np.arange(int(2.6*SR))/SR; add(m,s,np.sin(2*np.pi*(f0*u*np.exp(-u*.5)))*np.exp(-u*2)*g+nz(len(u),60,900)*np.exp(-u*9)*g*.14)
def riser(a,b,g=.09): n=int((b-a)*SR); u=np.linspace(0,1,n); add(m,a,(nz(n,900,7000)*u**3*.6+np.sin(2*np.pi*np.cumsum(90+420*u*u)/SR)*u**2*.5)*g)
def note(f,d=6,g=.06): u=np.arange(int(d*SR))/SR; return g*sum(np.sin(2*np.pi*f*k*u)*np.exp(-u*(.6+.5*k))/k**1.5 for k in range(1,7))*np.minimum(1,u/.005)
# wind speed follows the same ramps as the picture
sp=np.interp(t,[0,2.6,3.5,7.5,7.51,12,12.01,12.9,13.5,16.6,17.3,18,18.01,19.1,19.9,22.6,23.3,25,27.2,28,28.8,29.6,32,33.5,34.6,40],[.8,1,.18,.12,.03,.03,.9,.9,.12,.12,.8,.9,.2,.2,1,1,.12,.1,.14,.75,.75,.14,.7,.7,.12,.08])
sp=np.convolve(sp,np.ones(4800)/4800,'same'); m+=nz(N,150,600)*sp*.05+nz(N,600,2600)*sp**2*.04
drone=sum(np.sin(2*np.pi*f*t+p)*(.6+.4*np.sin(t*w)) for f,p,w in((41.2,0,.3),(61.7,1,.23),(82.4,2,.17)))*.022; m+=drone*np.interp(t,[0,2,30,34,40],[.4,1,1.2,.6,.3])
[hit(s,g) for s,g in((3.3,.55),(7.5,.4),(13.3,.45),(18,.3),(23.2,.7),(25,.35),(29,.45),(34.4,.6))]
u=np.arange(int(1.1*SR))/SR; add(m,5.5,np.sin(2*np.pi*np.cumsum(130*np.exp(-u*2.2)+30)/SR)*np.exp(-u*3)*.4) # hotel power fails
[riser(a,b) for a,b in((.3,3.3),(11,12),(16.6,18),(19.6,23.2),(27,28.9),(31.6,34.4))]
for i,s in enumerate(np.arange(8,12,.95)): add(m,s,np.sin(2*np.pi*1180*np.arange(3600)/SR)*np.hanning(3600)*.035) # low-battery blip
for i,s in enumerate(np.arange(19.7,23.1,.34)): u=np.arange(int(.3*SR))/SR; add(m,s,np.sin(2*np.pi*52*u)*np.exp(-u*16)*(.18+.03*i)) # pulse under the burial
for s,ns in((3.6,(57,)),(5.4,(60,)),(14,(57,)),(15.4,(52,)),(24,(57,)),(25.6,(56,)),(34.6,(57,64)),(36,(60,67)),(37.4,(64,69))): [add(m,s,note(440*2**((n-69)/12),6,.075)) for n in ns]
def vo(i,s):
    a,q=sf.read(f'{sys.argv[1]}/{i:02d}.wav'); k=np.where(abs(a)>.012)[0]; a=a[max(0,k[0]-400):k[-1]+1500]; a=np.interp(np.arange(len(a)*2)/2,np.arange(len(a)),a); a*=.13/np.std(a[abs(a)>.02]); add(v,s,a); print(i,s,round(s+len(a)/SR,2))
vo(1,2.6); vo(0,8.0); vo(12,17.9); vo(14,24.0)
E1=np.convolve(abs(v),np.ones(4800)/4800,'same'); dk=np.convolve(1-.55*np.clip(E1/.03,0,1),np.ones(9600)/9600,'same')
rv=v.copy(); [add(rv,d,v[:N-int(d*SR)],g) for d,g in((.061,.10),(.113,.07),(.19,.05))]
y=(rv+m*dk)*np.clip((D-t)/1.2,0,1); y=np.tanh(y*1.1); sf.write(sys.argv[2],(y/abs(y).max()*.9).astype('float32'),SR)
