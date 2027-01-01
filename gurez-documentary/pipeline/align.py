import json,soundfile as sf,numpy as np,torch,torchaudio
from faster_whisper import WhisperModel
from transformers import pipeline
P='/home/user/Dhruv/gurez-documentary/audio/'
L=[4.91102,9.090612,3.866122,4.440816,7.079184,4.362449,1.724082,5.720816,5.720816,4.91102,7.47102,7.967347,2.76898,4.519184]
x,sr=sf.read(P+'vo/raw.wav',dtype='float32'); x=x if x.ndim==1 else x.mean(1)
wm=WhisperModel('Systran/faster-whisper-small.en',device='cpu',compute_type='int8',cpu_threads=4)
ac=pipeline('audio-classification',model='dima806/english_accents_classification')
t=0;out=[]
for i,d in enumerate(L):
    a=x[int(t*sr):int((t+d)*sr)]; t+=d
    e=np.sqrt(np.convolve(a**2,np.ones(960)/960,'same')); on=np.nonzero(e>.008)[0]; s0,s1=on[0]/sr,on[-1]/sr
    y=torchaudio.functional.resample(torch.tensor(a),sr,16000).numpy()
    seg,_=wm.transcribe(y,word_timestamps=True,beam_size=5); w=[(q.word.strip(),round(q.start,2),round(q.end,2)) for s in seg for q in s.words]
    sf.write(P+f'vo/{i:02d}.wav',a,sr); out.append(dict(i=i,on=round(s0,3),off=round(s1,3),words=w))
    sc=ac({'raw':y,'sampling_rate':16000})[0]
    print(i,'%.2f-%.2f'%(s0,s1),'pk %.2f'%abs(a).max(),sc['label'],round(sc['score'],2),w,flush=True)
json.dump(out,open(P+'vo/align.json','w'))
p=torchaudio.functional.detect_pitch_frequency(torch.tensor(x)[None],sr)[0].numpy();print('f0',np.median(p[(p>70)&(p<300)]))
