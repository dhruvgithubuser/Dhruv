"""W1 long film sound: an original synthesised score that follows the scene sheet's music moods (mystery hook, warm
acoustic childhood, tense war years, hopeful tractor years, the clutch tension, the confident Italian-flavoured main
theme from Short 01, dark 1970s, warm ending), crossfaded at section changes, plus soft effects; voice-led mix,
loudness-normalised to -14 LUFS.  usage: python mix_long.py WORKDIR"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, '/root/.claude/skills/finance-documentary-studio/engine')
import audio as A
from audio import SR, hz, place, pluck, strings, sub, kick, hat, reverb, riser, impact, glass, piano, pad
WD = os.path.abspath(sys.argv[1]); B = json.load(open(os.path.join(WD, 'beats.json')))
END = B[-1]['end'] + 3.0
SC = {}
for b in B: SC.setdefault(b['scene'], []).append(b)
ORDER = sorted(SC)
SCT = {s: (SC[s][0]['start'] - .25 if i else 0.0, SC[ORDER[i + 1]][0]['start'] - .25 if i + 1 < len(ORDER) else END) for i, s in enumerate(ORDER)}
def wt(scene, word, n=1):
    k = 0
    for b in SC[scene]:
        for a, _, w in b['words']:
            if w.strip('।,.?…:\'"').startswith(word):
                k += 1
                if k == n: return a
    raise KeyError((scene, word))
MOOD = {}
for s in ORDER:
    MOOD[s] = ('mystery' if s <= 2 else 'theme' if s == 3 else 'warm' if s <= 6 else 'tense' if s <= 9 else 'piano' if s <= 11 else
               'hope' if s <= 17 else 'pizz' if s <= 19 else 'hope' if s <= 21 else 'tension' if s <= 23 else 'drone' if s <= 26 else
               'pizz' if s == 27 else 'warm' if s == 28 else 'hope' if s <= 30 else 'theme' if s <= 35 else 'pizz' if s == 36 else
               'theme' if s <= 40 else 'tension' if s == 41 else 'theme' if s <= 44 else 'dark' if s <= 50 else 'piano' if s == 51 else
               'warm' if s <= 54 else 'hope' if s == 55 else 'theme')
sections = []
for s in ORDER:
    a, b = SCT[s]
    if sections and sections[-1][0] == MOOD[s]: sections[-1][2] = b
    else: sections.append([MOOD[s], a, b])

def trem(f, dur, amp):
    out = np.zeros((int(dur * SR) + SR, 2)); k = 0.0
    while k < dur: place(out, pluck(f, .16, amp, 28), k); k += .075
    return out
def section(mood, dur):
    n = int((dur + 2.0) * SR); m = np.zeros((n + SR * 3, 2)); t = 0.0; b = 0
    if mood == 'mystery':
        while t < dur:
            place(m, sub(hz(38), 4.4, .14), t); place(m, glass(hz(74 if b % 2 else 77), 3.5, .025), t + .5, 1, .3)
            for i in range(8): place(m, kick(.07), t + i * .55)
            t += 4.4; b += 1
    elif mood == 'warm':      # D major, plucked arpeggios + pad, 84 bpm
        beat = 60 / 84; prog = [[50, 62, 66, 69], [55, 59, 62, 67], [57, 61, 64, 69], [50, 62, 66, 69]]
        while t < dur:
            ch = prog[b % 4]; place(m, pad([hz(x) for x in ch[1:]], 4 * beat + 1, .035), t)
            place(m, A.bass(hz(ch[0] - 12), beat * 2, .1), t)
            for i, x in enumerate([ch[1], ch[2], ch[3], ch[2] + 12, ch[3], ch[2], ch[1] + 12, ch[3]]):
                place(m, pluck(hz(x), .5, .045, 7), t + i * beat / 2, 1, -.2 + .05 * i)
            t += 4 * beat; b += 1
    elif mood == 'piano':
        beat = 60 / 64; mel = [69, 72, 76, 74, 72, 71, 69, None]
        while t < dur:
            place(m, strings([hz(45), hz(52)], 4 * beat + 1, .025, 600, 1.2), t)
            for i in range(0, 8, 2):
                x = mel[(b * 4 + i // 2) % 8]
                if x: place(m, piano(hz(x), 2.2, .07), t + i * beat / 2, 1, -.1)
            t += 4 * beat; b += 1
    elif mood in ('tense', 'dark'):
        prog = [[45, 57, 60, 64], [41, 53, 57, 60], [40, 52, 56, 59], [45, 57, 60, 64]]; bar = 3.2
        while t < dur:
            ch = prog[b % 4]; place(m, strings([hz(x) for x in ch[1:]], bar + 1.2, .05, 900, 1.0), t)
            place(m, sub(hz(ch[0] - 12), bar + 1, .16), t)
            if mood == 'dark':
                for i in range(4): place(m, A.heart(.18), t + i * .8)
            t += bar; b += 1
    elif mood == 'hope':      # G major, strings + light pulse, 100 bpm
        beat = .6; prog = [[43, 55, 59, 62], [48, 55, 60, 64], [50, 57, 62, 66], [43, 55, 59, 62]]
        while t < dur:
            ch = prog[b % 4]; place(m, strings([hz(x) for x in ch[1:]], 4 * beat + 1, .04, 1500, .6), t)
            for i in range(4):
                place(m, A.bass(hz(ch[0] - 12 + (7 if i % 2 else 0)), beat * .9, .12), t + i * beat)
                place(m, kick(.1 if i % 2 == 0 else .05), t + i * beat); place(m, hat(.012), t + i * beat + beat / 2, 1, .3)
                place(m, pluck(hz(ch[1 + i % 3] + 12), .35, .03, 9), t + i * beat + beat / 2, 1, -.25)
            t += 4 * beat; b += 1
    elif mood == 'pizz':      # playful pizzicato, C major staccato
        beat = .5; line = [60, 64, 67, 64, 62, 65, 69, 65, 64, 67, 72, 67, 65, 62, 59, 62]
        while t < dur:
            for i in range(8):
                place(m, pluck(hz(line[(b * 8 + i) % 16]), .18, .06, 22), t + i * beat / 2, 1, (-.2, .2)[i % 2])
            place(m, A.bass(hz(36 if b % 2 == 0 else 43), beat * 1.6, .1), t)
            t += 4 * beat / 2 * 2; b += 1
    elif mood == 'tension':   # D minor strings, ticking
        beat = .55
        while t < dur:
            place(m, strings([hz(50), hz(53), hz(57)], 4.4 + 1, .04, 800, 1.0), t); place(m, sub(hz(26), 5, .13), t)
            for i in range(8): place(m, A.tick() * 1.4, t + i * beat, .6, (-.3, .3)[i % 2])
            place(m, pluck(hz(62 + (3 if b % 2 else 0)), .3, .04, 12), t + 2.2, 1, .2)
            t += 4.4; b += 1
    elif mood == 'drone':
        place(m, strings([hz(38), hz(45)], dur + 1, .045, 500, 2.0), 0); place(m, sub(hz(26), dur + 1, .1), 0)
    elif mood == 'theme':     # Short 01 theme: D major, mandolin tremolo, 108 bpm
        beat = 60 / 108; bar = 4 * beat
        prog = [(50, [62, 66, 69]), (55, [59, 62, 67]), (57, [61, 64, 69]), (50, [62, 66, 69]),
                (47, [59, 62, 66]), (55, [59, 62, 67]), (57, [61, 64, 67]), (57, [61, 64, 69])]
        mel = [[74, 78, 81, 78], [79, 78, 76, 74], [76, 73, 76, 81], [78, None, 74, None],
               [74, 76, 78, 74], [79, 81, 79, 78], [76, 79, 78, 76], [73, None, 76, None]]
        while t < dur:
            root, ch = prog[b % 8]
            place(m, strings([hz(x) for x in ch], bar + .8, .04, 1700, .5), t); place(m, sub(hz(root - 12), bar + .6, .12), t)
            for i in range(4):
                place(m, A.bass(hz(root - 12 + (7 if i % 2 else 0)), beat * .9, .14), t + i * beat)
                place(m, kick(.14 if i % 2 == 0 else .07), t + i * beat); place(m, hat(.014), t + i * beat + beat / 2, 1, .3)
            if b >= 1:
                for i, x in enumerate(mel[b % 8]):
                    if x: place(m, trem(hz(x), beat * .95, .042), t + i * beat, 1, -.2)
            t += bar; b += 1
    return m[:n]

N = int(END * SR); music = np.zeros((N + SR * 4, 2)); XF = 1.5
for mood, a, b in sections:
    seg = section(mood, b - a + XF)
    tt = np.arange(len(seg)) / SR; dur = b - a + XF
    g = np.minimum(1, tt / XF) * np.clip((dur - tt) / XF, 0, 1)
    if a == 0: g = np.minimum(1, tt / .8)
    place(music, seg * g[:, None], max(0, a - XF / 2))
# hits: title after the hook, the crash beat, the Miura reveal, the 2025 counter
for h in (SCT[4][0] - .1, SCT[42][0], SCT[56][0]): place(music, riser(1.6, .05), h - 1.6); place(music, impact(.32), h)
music = reverb(music[:N + SR * 4], 2.2, .25)[:N]
tt = np.arange(N) / SR; mg = np.ones(N)
c0 = wt(19, 'restaurant'); mg[(tt > c0) & (tt < c0 + 1.4)] = .05          # music stops on the crash beat
mg = A.lp(mg, 3, 1); music *= mg[:, None]; music *= np.clip((END - tt) / 2.0, 0, 1)[:, None]
sf.write(os.path.join(WD, 'music.wav'), (music * .9).astype(np.float32), SR)

V2 = os.path.join(WD, 'events_v2.json')          # v2 picture (long02.py): transition, kinetic-card and flip-date cues
if os.path.exists(V2): ev = [tuple(e) for e in json.load(open(V2))]
else:
    ev = [('paper', SCT[s][0]) for s in (4, 7, 12, 22, 31, 45, 53)]
    ev += [('whoosh', SCT[s][0]) for s in ORDER if s not in (4, 7, 12, 22, 31, 45, 53, 1)]
ev += [('thud', wt(4, '28')), ('thud', wt(9, '1946')), ('thud', wt(18, '1948')), ('boom', wt(19, 'restaurant') + .2),
       ('thud', wt(30, '1963')), ('thud', wt(38, '13')), ('hit', SCT[42][0]), ('thud', wt(47, 'cancel')), ('thud', wt(52, 'Countach')),
       ('type', wt(56, '10,747')), ('pop', wt(7, 'Rhodes')), ('pop', wt(31, 'Maranello')), ('pop', wt(31, 'Factory')),
       ('pop', wt(34, 'Gian')), ('pop', wt(34, 'Paolo', 2)), ('pop', wt(34, 'Bob')), ('tick', wt(48, '51%')), ('tick', wt(51, '49%')),
       ('glide', wt(46, 'cancel')), ('shutter', SCT[1][0] + 1.0), ('shutter', SCT[1][0] + 2.6)]
ev += [('pop', wt(55, x)) for x in ('1978', 'Mimran', 'Chrysler', 'Indonesia', 'Audi')]
A.mix(os.path.join(WD, 'vo.wav'), os.path.join(WD, 'mix_raw.wav'), END, ev, [], 'money', cues={'track': os.path.join(WD, 'music.wav')})
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(WD, 'mix_raw.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
                '-ar', '48000', os.path.join(WD, 'mix.wav')], check=True)
print('mix ok', round(END, 2), [(m, round(a), round(b)) for m, a, b in sections])
