"""Short 01 sound: an original synthesised score (confident, Italian-flavoured: mandolin-style tremolo plucks over
strings, D major, 108 bpm) that drops out on the last line, plus light effects, mixed under the voice at -14 LUFS.
usage: python mix.py WORKDIR"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, '/root/.claude/skills/finance-documentary-studio/engine')
import audio as A
from audio import SR, hz, place, pluck, strings, sub, kick, hat, reverb, riser, impact, glass
WD = os.path.abspath(sys.argv[1]); B = json.load(open(os.path.join(WD, 'beats.json')))
words = [w for b in B for w in b['words']]
def wt(s, after=0):
    return next(a for a, _, w in words if a >= after and w.strip('।,.?') == s)
END = B[-1]['end'] + 2.2
LAST = wt('पर', 47) - .2; WHY = wt('क्यों'); ENDC = B[-1]['start'] - .05
N = int(END * SR); m = np.zeros((N + SR * 4, 2))
beat = 60 / 108; bar = 4 * beat
prog = [(50, [62, 66, 69]), (55, [59, 62, 67]), (57, [61, 64, 69]), (50, [62, 66, 69]),
        (47, [59, 62, 66]), (55, [59, 62, 67]), (57, [61, 64, 67]), (57, [61, 64, 69])]       # D G A D | Bm G A7 A
mel = [[74, 78, 81, 78], [79, 78, 76, 74], [76, 73, 76, 81], [78, None, 74, None],
       [74, 76, 78, 74], [79, 81, 79, 78], [76, 79, 78, 76], [73, None, 76, None]]
def trem(f, dur, amp):          # mandolin tremolo: fast repeated plucks
    out = np.zeros((int(dur * SR) + SR, 2)); k = 0.0
    while k < dur: place(out, pluck(f, .16, amp, 28), k); k += .075
    return out
t = 0.0; b = 0
while t < LAST - .1:
    root, ch = prog[b % 8]
    place(m, strings([hz(n) for n in ch], bar + .8, .045, 1700, .5), t, 1, 0)
    place(m, sub(hz(root - 12), bar + .6, .13), t)
    for i in range(4):
        place(m, A.bass(hz(root - 12 + (7 if i % 2 else 0)), beat * .9, .16), t + i * beat)
        place(m, kick(.16 if i % 2 == 0 else .08), t + i * beat)
        place(m, hat(.016), t + i * beat + beat / 2, 1, .3)
    if t > 2.0:     # melody enters after the hook
        for i, n in enumerate(mel[b % 8]):
            if n: place(m, trem(hz(n), beat * .95, .05), t + i * beat, 1, -.2)
    t += bar; b += 1
# last line: everything drops to a single low string and a glass tone; silence on "क्यों?"; soft resolve on the end card
place(m, strings([hz(38), hz(45)], WHY - LAST + .3, .05, 600, .4), LAST, 1, 0)
place(m, glass(hz(81), 4, .03), LAST + .2, 1, .2)
place(m, impact(.30), WHY, 1, 0)
place(m, strings([hz(62), hz(66), hz(69)], END - ENDC, .05, 1500, .3), ENDC + .2, 1, 0)
for i, n in enumerate([74, 78, 81, 86]): place(m, pluck(hz(n), .9, .06, 6), ENDC + .35 + i * .16, 1, -.2)
m = reverb(m[:N + SR * 4], 2.0, .25)[:N]
tt = np.arange(N) / SR; m *= np.clip((END - tt) / 1.2, 0, 1)[:, None]; m *= np.minimum(1, tt / .15)[:, None]
sf.write(os.path.join(WD, 'music.wav'), (m * .9).astype(np.float32), SR)
# effects (cine set: soft, never louder than the voice)
ev = [('whoosh', s) for s in (wt('Ferrari') - .05, B[2]['start'] - .15, wt('अब') - .15, wt('Engine') - .15, wt('1964') - .15,
                              wt('साल') - .1, wt('दो', 43) - .15, wt('पर', 47) - .15)]
ev += [('thud', wt('1963')), ('thud', wt('1964')), ('thud', wt('दो', 43) + .1), ('pop', wt('Maranello') - 1.5),
       ('pop', wt("Sant'Agata") - .1), ('type', wt('13')), ('tick', wt('घाटे')), ('paper', 0.05), ('glide', wt('1974') + .2)]
A.mix(os.path.join(WD, 'vo.wav'), os.path.join(WD, 'mix_raw.wav'), END, ev, [], 'money',
      cues={'track': os.path.join(WD, 'music.wav')})
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(WD, 'mix_raw.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
                '-ar', '48000', os.path.join(WD, 'mix.wav')], check=True)
print('mix ok', round(END, 2))
