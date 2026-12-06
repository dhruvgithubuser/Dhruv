"""Soundtrack: VO + generated epic score + SFX synced to the edit in benz.py -> mix.wav (-14 LUFS)."""
import sys, subprocess, os
sys.path.insert(0, '/root/.claude/skills/finance-documentary-studio/engine')
import audio, benz
from benz import S, E, Wd, END
benz.setup()
ev = []
for a, b, kind, kw, tr in benz.SH[1:]:
    if tr == 'whip': ev.append(('whoosh', a))
    elif tr in ('zoom', 'fade'): ev.append(('glide', a))
    elif tr == 'flash': ev.append(('hit', a))
for t in benz.IMP: ev.append(('thud', t))
REC = []
def rec(kind):
    def f(c, t, a, *x, **k): REC.append((kind, a))
    return f
benz.datecard = rec('type'); benz.stamp = rec('thud'); benz.clipping = rec('paper'); benz.counter = rec('tick')
benz.bigword = rec('pop'); benz.chips = lambda c, t, items, *x, **k: REC.extend(('pop', it[0]) for it in items)
CH = []
def chap(c, t, t0, *x, **k): REC.append(('glide', t0)); CH.append((t0, t0 + 2.6))
benz.chapter = chap
for f in benz.OV: f(None, -1)
ev += REC
title = S(4); crash = Wd(1, 'टकराती')
hits = [crash, title, Wd(30, '37435', 9), S(41), S(59), Wd(65, 'Mercedes-Benz', 5.5), S(62) + 2.9, Wd(24, 'ज़ीरो')]
horns = [S(16) + .2, S(51) + .3, S(59) + .3, S(66) + .2, S(72)]
cues = dict(hits=hits, horns=horns,
            calm=[(S(7), E(13)), (S(67), E(69))],
            drops=[(S(39), E(40)), (S(70), E(70))],
            drums=[(S(42), S(49)), (S(62), E(62))],
            pulse=[(S(26), E(30)), (S(52), E(59))])
audio.mix('vo.wav', 'mix_raw.wav', END, ev, CH, 'epic', cues=cues)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'mix.wav'], check=True)
print('ok', len(ev), 'events')
