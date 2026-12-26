"""List wf(n, 'word') cues in src/Scenes.tsx whose word is not spoken in scene n (they would silently fall back to frame 0)."""
import json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
tl = json.loads((R / 'src/data/timeline.json').read_text())
words = {}
for p in tl['phrases']:
    words.setdefault(p['scene'], set()).update(re.sub(r'[^a-z0-9]', '', w['w'].lower()) for w in p.get('words', []))
bad = 0
for m in re.finditer(r"wf\((\d+),\s*'([^']+)'", (R / 'src/Scenes.tsx').read_text()):
    n, w = int(m.group(1)), m.group(2)
    if w not in words.get(n, set()):
        bad += 1; print(f"S{n}: '{w}' not spoken · words: {' '.join(sorted(words.get(n, set())))[:160]}")
print('missing cues:', bad); sys.exit(1 if bad else 0)
