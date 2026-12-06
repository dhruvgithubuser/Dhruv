import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from script_hi import B
from tts_norm import norm
k = Kokoro('/root/.hds/kokoro/kokoro-v1.0.onnx', '/root/.hds/kokoro/voices-v1.0.bin')
VOICE, SPEED = 'hm_psi', 1.0
sr=24000; t=0.6; parts=[np.zeros(int(0.6*sr),np.float32)]; beats=[]; prev=None
for i,(p,txt,vis,src) in enumerate(B):
    if prev is not None and p!=prev:
        g=0.9; parts.append(np.zeros(int(g*sr),np.float32)); t+=g
    a,sr=k.create(norm(txt),voice=VOICE,speed=SPEED,lang='hi')
    nz=np.where(np.abs(a)>0.01)[0]; a=a[max(0,nz[0]-300):nz[-1]+1500]
    d=len(a)/sr
    # word cues: proportional to characters
    ws=txt.split(); L=[len(w)+1 for w in ws]; tot=sum(L); s=t; words=[]
    for w,l in zip(ws,L): e=s+d*l/tot; words.append([round(s,3),round(e,3),w]); s=e
    beats.append(dict(i=i,part=p,start=round(t,3),end=round(t+d,3),text=txt,visual=vis,words=words))
    parts.append(a); t+=d
    g=0.32 if not txt.rstrip().endswith(('?','...')) else 0.55
    parts.append(np.zeros(int(g*sr),np.float32)); t+=g; prev=p
parts.append(np.zeros(int(1.5*sr),np.float32)); t+=1.5
audio=np.concatenate(parts); sf.write('vo.wav',audio,sr)
json.dump(beats,open('beats.json','w'),ensure_ascii=False,indent=0)
print('duration %.1fs = %.2f min, beats %d'%(len(audio)/sr,len(audio)/sr/60,len(beats)))
