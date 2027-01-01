"""Cut 2 master timeline. Maps film time -> stage time (the clock the scenes were animated on) so every picture beat lands on the
new narration. Writes src/cut.json: line starts, captions, per-frame stage time. python3 pipeline/cut.py"""
import json, re, numpy as np
from scipy.interpolate import PchipInterpolator
V = json.load(open('src/vo2-lines.json')); O = json.load(open('src/vo-lines.json')); OS = json.loads(re.search(r'LINE_START = (\[.*?\])', open('src/timeline.ts').read())[1])
GAPS = [.5, 1.15, 1.55, .6, 1.25, .6, .9, 1.35, 3.95, 2.5, .75, .9, 1.35, .9, 1.2]; TAIL = 5.6  # silence before each line, then the end card
st = []; t = 0
for g, v in zip(GAPS, V): t += g; st.append(round(t, 3)); t += v['dur']
DUR = np.ceil((t + TAIL) * 30) / 30; w = lambda l, j: st[l] + V[l]['words'][j][1]; o = lambda l, j: OS[l] + O[l]['words'][j][1]
P = [(1, 0, [(0, 0), (4, 4), (8, 8)]), (2, 1, [(0, 0), (2, 2), (7, 7), (10, 10), (12, 12), (15, 15), (18, 18)]), (3, 2, [(0, 0), (5, 5)]), (4, 3, [(0, 0), (4, 4), (6, 6)]), (5, 4, [(0, 0), (4, 4), (8, 8), (10, 10), (13, 13)]), (6, 5, [(0, 0), (2, 3)]), (7, 6, [(0, 0), (1, 1), (2, 2)]), (8, 7, [(0, 0), (3, 3), (4, 4), (7, 7)]),
     (9, 8, [(0, 0), (1, 1), (2, 2), (4, 5)]), (10, 9, [(0, 0), (4, 3), (6, 5), (11, 11)]), (11, 10, [(0, 0), (2, 2), (5, 5), (9, 9), (11, 11), (13, 13)]), (12, 11, [(0, 4), (2, 6), (5, 9), (7, None)]), (13, 12, [(0, 0), (3, 3)]), (14, 13, [(0, 0), (4, 4), (7, 7)])]
cutA = w(0, 7) - .25; cutB = st[1] - .75  # cold open: phone on the ridge | roofs in the snow | then the film proper
A = [(cutB, .55)] + [(w(l, a), 71.2 if b is None else o(k, b)) for l, k, q in P for a, b in q] + [(st[l] + V[l]['dur'], 72.2 if l == 12 else OS[k] + O[k]['dur']) for l, k, q in P] + [(DUR, 86.)]
A = np.array(sorted(A)); assert (np.diff(A[:, 0]) > 0).all() and (np.diff(A[:, 1]) > 0).all(), A
main = PchipInterpolator(A[:, 0], A[:, 1]); f = np.arange(int(round(DUR * 30))) / 30
stage = np.where(f < cutA, 56.35 + (f / cutA) * 2.05, np.where(f < cutB, 47.75 + (f - cutA) * .62, main(np.maximum(f, cutB))))
C = [[(0, 'Thursday, 31 December.'), (3, 'Devastating news from Gurez.'), (7, 'A village, buried under snow.')], [(0, 'High in the Himalayas,'), (4, 'winter does not knock.'), (8, 'It closes the door.')], [(0, 'This is India.'), (3, 'In the far north,'), (7, 'Jammu and Kashmir.'), (10, 'Bandipora district.'), (12, 'The Gurez Valley.'), (15, 'And deeper still… Tulail.')], [(0, 'Here lies one small village.'), (5, 'Gund Gul Sheikh.')],
     [(0, 'Fifteen feet of snow.'), (4, 'No road.'), (6, 'No mobile network.')], [(0, 'A neighbour says families'), (4, 'stayed awake all night,'), (8, 'shoes on, ready to run.'), (13, 'But there was nowhere to go.')], [(0, 'Days earlier,'), (2, 'around seven thirty in the morning…')], [(0, 'The mountain moved.')], [(0, 'House after house, buried.'), (4, 'Seventy-one people inside,'), (7, 'by one account.')],
     [(0, 'Then, silence.'), (2, 'For days,'), (4, 'the outside world did not know.')], [(0, 'On Thursday, one man,'), (4, 'Abdul Qayoom,'), (6, 'trekked through snow'), (9, 'to find a signal.')], [(0, 'Bad weather grounded the helicopters.'), (5, 'So the Army walked.'), (9, 'Eight teams. Ten hours.'), (13, 'Through the night.')],
     [(0, '107 rescued.'), (2, '31 bodies found.'), (5, '25 missing.'), (7, 'Officials fear 60 dead.')], [(0, 'Among the living,'), (3, 'a six-year-old boy.')], [(0, 'The search goes on.'), (4, 'And Gurez waits,'), (7, 'for its missing.')]]
caps = [dict(a=round(w(l, j) - .03, 3), b=round(w(l, c[n + 1][0]) - .04 if n + 1 < len(c) else st[l] + V[l]['dur'] + .2, 3), text=x) for l, c in enumerate(C) for n, (j, x) in enumerate(c)]
json.dump(dict(duration=float(DUR), starts=st, cutA=round(cutA, 3), cutB=round(cutB, 3), caps=caps, stage=[round(float(x), 4) for x in stage]), open('src/cut.json', 'w'), separators=(',', ':'), ensure_ascii=False)
sl = np.gradient(stage, 1 / 30); print('duration', DUR, 'starts', st); print('picture speed min/max %.2f %.2f' % (sl[int(cutB * 30) + 2:].min(), sl[int(cutB * 30) + 2:].max()))
for t0 in range(0, int(DUR), 6): print(t0, '->', round(float(stage[t0 * 30]), 1), end='  ')
