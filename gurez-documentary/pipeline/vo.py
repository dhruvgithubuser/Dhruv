"""Tighten pauses, set pace + depth, emit word-timed narration lines."""
import json,numpy as np,subprocess,soundfile as sf
P='/home/user/Dhruv/gurez-documentary/audio/'; A=json.load(open(P+'vo/align.json')); TEMPO=1.11; PITCH=.955; GAP=.24
out=[];tot=0;wc=0
for L in A:
    x,sr=sf.read(P+f"vo/{L['i']:02d}.wav",dtype='float32'); w=L['words']
    e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same')); q=e<.010
    keep=np.ones(len(x),bool); i=0
    keep[:max(0,int((L['on']-.02)*sr))]=False; keep[int((L['off']+.10)*sr):]=False
    while i<len(x):                                  # compress silences longer than GAP
        if q[i]:
            j=i
            while j<len(x) and q[j]: j+=1
            if j-i>GAP*sr and i>0 and j<len(x): m=(i+j)//2; h=int((j-i-GAP*sr)/2); keep[m-h:m+h]=False
            i=j
        else: i+=1
    c=np.cumsum(keep)/sr; f=lambda t:float(c[min(len(c)-1,max(0,int(t*sr)))])/TEMPO
    y=x[keep]; sf.write('/tmp/t.wav',y,sr)
    dst=P+f"vo/l{L['i']:02d}.wav"
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/t.wav','-af',f"rubberband=tempo={TEMPO}:pitch={PITCH}:formant=shifted:pitchq=quality",dst],check=True)
    d=sf.info(dst).duration; tot+=d; wc+=len(w)
    out.append(dict(i=L['i'],dur=round(d,3),words=[[a,round(f(b),2),round(f(e_),2)] for a,b,e_ in w])); print(L['i'],round(d,2),[(a,b) for a,b,_ in out[-1]['words']])
json.dump(out,open(P+'vo/lines.json','w')); print('speech %.1fs, %d words, %.0f wpm'%(tot,wc,wc/tot*60))
