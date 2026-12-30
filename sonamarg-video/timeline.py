"""Trim each narration clip, lay the clips on a timeline, write vo.wav + timeline.json. usage: timeline.py CLIP_DIR"""
import json,sys,numpy as np,soundfile as sf
L=json.load(open('script.json')); SR=24000; t=1.0; out=[]; clips=[]; prev=None
for i,l in enumerate(L):
    a,_=sf.read(f'{sys.argv[1]}/{i:02d}.wav',dtype='float32')
    k=np.where(np.abs(a)>.012)[0]; a=a[max(0,k[0]-600):k[-1]+2400]
    a=a/np.sqrt(np.mean(a[np.abs(a)>.02]**2))*.12
    if prev: t+=.5 if prev==l['s'] else 1.0
    out.append({**l,'i':i,'a':round(t,3),'b':round(t+len(a)/SR,3)}); clips.append((t,a)); t+=len(a)/SR; prev=l['s']
dur=t+9.0
v=np.zeros(int(dur*SR),np.float32)
for s,a in clips: n=int(s*SR); v[n:n+len(a)]+=a
sf.write('vo.wav',v,SR); json.dump({'dur':round(dur,2),'lines':out},open('timeline.json','w'),ensure_ascii=False,indent=0)
print(dur)
