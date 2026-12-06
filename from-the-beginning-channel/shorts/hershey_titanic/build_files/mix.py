import sys, subprocess
sys.path.insert(0, '/root/.claude/skills/finance-documentary-studio/engine')
import audio
END = 55.0
ev = []
for t in (4.14, 11.48, 19.48, 24.10, 29.40, 41.72): ev.append(('whoosh', t))
for t in (6.60, 15.68, 17.50, 27.70, 36.02, 38.40, 46.88, 50.80): ev.append(('glide', t))
for t in (4.20, 17.55, 29.15, 38.45, 46.95, 43.32, 44.16, 45.12): ev.append(('thud', t))
ev += [('paper', 0.05), ('paper', 6.62), ('type', 19.6), ('type', 38.5), ('hit', 32.18)]
cues = dict(hits=[29.40], horns=[0.4, 41.9, 45.1], calm=[(15.6, 27.6)], drops=[(33.5, 36.0)])
audio.mix('vo.wav', 'mix_raw.wav', END, ev, [], 'epic', cues=cues)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'mix.wav'], check=True)
print('ok')
