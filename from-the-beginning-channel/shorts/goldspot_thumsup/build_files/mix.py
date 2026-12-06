import sys, subprocess
sys.path.insert(0, '/root/.claude/skills/finance-documentary-studio/engine')
import audio
END = 54.6
ev = []
for t in (10.88, 25.09, 27.28, 36.72): ev.append(('whoosh', t - .05))          # whip pans
for t in (15.0, 40.42, 50.98): ev.append(('glide', t))                         # push / fade
for t in (6.31, 15.0, 21.87, 24.2, 30.83, 43.72, 44.9, 27.3, 28.25, 28.95): ev.append(('thud', t))
ev += [('paper', 15.02), ('hit', 7.36), ('hit', 26.45), ('hit', 35.59), ('hit', 46.54), ('hit', 48.0), ('type', 46.6)]
cues = dict(hits=[7.36, 35.59, 48.0], horns=[0.3, 46.5], calm=[(10.9, 15.0), (40.5, 43.6)], drops=[(43.7, 46.5)])
audio.mix('vo.wav', 'mix_raw.wav', END, ev, [], 'epic', cues=cues)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'mix.wav'], check=True)
print('ok')
