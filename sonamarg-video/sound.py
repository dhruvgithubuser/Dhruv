"""Synthesised wind, sparse piano and cues under the narration -> mix.wav"""
import json,numpy as np,soundfile as sf
T=json.load(open('timeline.json')); L=T['lines']; vo,sr=sf.read('vo.wav',dtype='float32'); SR=48000
v=np.interp(np.arange(int(len(vo)*2))/2,np.arange(len(vo)),vo); N=int(T['dur']*SR); v=np.pad(v,(0,max(0,N-len(v))))[:N]
r=np.random.default_rng(7); t=np.arange(N)/SR
def band(lo,hi):
    f=np.fft.rfft(r.standard_normal(N)); q=np.fft.rfftfreq(N,1/SR); f*=np.exp(-((np.log(np.maximum(q,1))-np.log((lo*hi)**.5))/np.log(hi/lo)*2)**2); a=np.fft.irfft(f,N); return a/np.std(a)
S=lambda k:min(l['a'] for l in L if l['s']==k); at=lambda i,f:L[i]['a']+(L[i]['b']-L[i]['a'])*f
K=[('hook',.25),('who',.05),('trip',.12),('route',.15),('arrive',.4),('power',.6),('car',.75),('bury',1),('call',.45),('search',.9),('rescue',.6),('phc',.3),('cause',.08),('co',.05),('storm',.8),('home',.1),('safe0',.35),('safe1',.2),('end',.3)]
env=np.interp(t,sum([[S(k)-.6,S(k)+1.2] for k,_ in K],[]),sum([[K[max(0,i-1)][1],w] for i,(_,w) in enumerate(K)],[]))
wind=(band(180,700)*.7+band(700,1800)*.25*(.5+.5*np.sin(t*.7)))*(.7+.3*np.sin(t*.43+np.sin(t*.17)*2))*env*.022
m=np.zeros(N)
def add(s,a):
    i=int(s*SR); 
    if i<N: a=a[:N-i]; m[i:i+len(a)]+=a
def note(f,d=6,g=.05):
    u=np.arange(int(d*SR))/SR; return g*sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*u)*np.exp(-u*(.7+.55*k))/k**1.5 for k in range(1,7))*np.minimum(1,u/.006)
hz=lambda n:440*2**((n-69)/12); CH=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]
b=0; i=0
while b<T['dur']-7:
    lo,up=CH[i%4]; add(b,note(hz(lo),7,.055)); [add(b+1.1*(j+1)+(.0 if j<2 else .5),note(hz(up[(j+i)%3]+(12 if (i+j)%5==0 else 0)),5,.032)) for j in range(3)]; b+=5.6; i+=1
pad=sum(np.sin(2*np.pi*f*t+p)*(.6+.4*np.sin(t*w)) for f,p,w in((55,0,.21),(82.4,1,.17),(110.3,2,.13)))*.007
def noise(d,lo,hi,dec):
    n=int(d*SR); f=np.fft.rfft(r.standard_normal(n)); q=np.fft.rfftfreq(n,1/SR); f[(q<lo)|(q>hi)]=0; a=np.fft.irfft(f,n); return a/np.abs(a).max()*np.exp(-np.arange(n)/SR*dec)
u=np.arange(int(.9*SR))/SR; add(at(10,.5),.22*np.sin(2*np.pi*(70-35*u)*u)*np.exp(-u*5))        # power goes
for q in range(3): u=np.arange(int(.55*SR))/SR; add(at(13,.36)+q/1.1,.035*np.sign(np.sin(2*np.pi*150*u))*np.minimum(1,np.minimum(u,.55-u)/.02)) # phone buzz
for q in np.arange(at(15,.2),L[15]['b'],.75): add(q,.07*noise(.3,900,5000,14))                      # shovels
for q in np.arange(S('car')-.4,at(11,.48),.42): add(q,.03*noise(.14,1200,6000,26))                  # steps in snow
u=np.arange(int(1.6*SR))/SR; add(L[2]['a']-.35,.16*np.sin(2*np.pi*48*u)*np.exp(-u*2.5)); add(L[3]['a']-.3,.16*np.sin(2*np.pi*48*u)*np.exp(-u*2.5))
bed=wind+m*.8+pad; win=np.ones(4800)/4800; e=np.convolve(np.abs(v),win,'same'); duck=1-.5*np.clip(e/.03,0,1); duck=np.convolve(duck,np.ones(9600)/9600,'same')
fade=np.clip(t/1.2,0,1)*np.clip((T['dur']-t)/2.5,0,1); y=(v+bed*duck)*fade; y/=max(1,np.abs(y).max()/.95)
sf.write('mix.wav',y.astype(np.float32),SR); sp=e>.03; print('voice/bed dB',20*np.log10(np.std(v[sp])/np.std((bed*duck)[sp])))
def ts(s): h=int(s*1000); return f'{h//3600000:02d}:{h//60000%60:02d}:{h//1000%60:02d},{h%1000:03d}'
for g in('hi','en'): open(f'sonamarg_{g}.srt','w').write('\n'.join(f"{i+1}\n{ts(l['a'])} --> {ts(l['b']+.3)}\n{l[g]}\n" for i,l in enumerate(L)))
