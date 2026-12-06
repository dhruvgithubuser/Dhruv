"""Beat-by-beat script table for the deliverable doc: narration as recorded (timeline.json) plus what is on screen,
read from the scene code (clips, photos, stamps, notes, counters, maps, diagrams), so the doc always matches the render.
    python3 scripts/make-scriptdoc.py > /tmp/beats.md"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
tl = json.loads((ROOT / "src/data/timeline.json").read_text())
script = {r[0]: r[2] for r in json.loads((ROOT / "scripts/script.json").read_text())}
src = (ROOT / "src/Scenes.tsx").read_text()
starts = {}
for p in tl["phrases"]:
    starts.setdefault(p["scene"], p["start"])

blocks = dict((int(n), b) for n, b in re.findall(r"\nS\[(\d+)\] = (.*?)(?=\nS\[\d+\] = |\n/\* |\Z)", src, re.S))
DIAG = {"BattleMap": "battle diagram (camp, horns, firing line)", "BuffaloDiagram": "'horns of the buffalo' diagram", "Mission": "Rorke's Drift mission schematic",
        "Square": "infantry-square diagram", "Ledger": "battle ledger (dead on each side)", "Timeline": "war timeline", "VC": "Victoria Cross graphic",
        "InkEclipse": "eclipse graphic", "ZMap": "Zululand ink map", "SMap": "southern Africa ink map", "ZuluMap": "Zululand map", "Shields": "age-regiment shields",
        "Helio": "heliograph flashes", "Compare": "side-by-side comparison", "Ultimatum": "the ultimatum document", "Toll": "casualty marks"}


def onscreen(b: str) -> str:
    out = []
    for cid in re.findall(r"Shot id=\"([^\"]+)\"|one\(\d+, '([^']+)'|two\(\d+, '([^']+)', '([^']+)'", b):
        for c in cid:
            if c:
                out.append(f"AI reconstruction clip `{c}` (labelled DRAMATIZED RECONSTRUCTION)")
    for k, v in DIAG.items():
        if re.search(rf"<(I\.)?{k}\b", b):
            out.append(v)
    for cap in re.findall(r"caption=\"([^\"]+)\"", b):
        out.append(f"real image: {cap.title()}")
    for kind, t in re.findall(r"<(Stamp|I\.Verdict|Chap|Headline|Big)\b[^>]*?(?:text|title|t)=[\"']([^\"']+)[\"']", b):
        out.append(f"{'stamp' if kind in ('Stamp', 'I.Verdict') else 'title'} \"{t}\"")
    for t in re.findall(r"<Note text=\"([^\"]+)\"", b):
        out.append(f"note \"{t}\"")
    for t in re.findall(r"<Box\b[^>]*? t=['\"]([^'\"]+)['\"]", b):
        out.append(f"card \"{t}\"")
    for to, pre, lab in re.findall(r"<(?:Counter|I\.Count)\b[^>]*?to=\{(\d+)\}[^>]*?(?:prefix=\"([^\"]*)\")?[^>]*?label=\"([^\"]+)\"", b):
        out.append(f"counter {pre}{int(to):,} {lab}")
    for t in re.findall(r"<ClockStamp[^>]*? t=\"([^\"]+)\"", b):
        out.append(f"clock stamp \"{t}\"")
    for t in re.findall(r"<Doc[^>]*? head=\"([^\"]+)\"", b):
        out.append(f"typed document \"{t}\"")
    for t in re.findall(r"QuoteCard[^>]*?(?:q|text)=\{?\"([^\"]+)\"", b):
        out.append(f"quote card \"{t[:60]}\"")
    seen, res = set(), []
    for o in out:
        if o not in seen:
            seen.add(o); res.append(o)
    return "; ".join(res) or "see scene code"


words = 0
print("| # | Time | Narration (as recorded) | ON SCREEN |\n|---|---|---|---|")
for n in sorted(script):
    s = starts[n]
    words += len(script[n].split())
    print(f"| {n} | {int(s // 60)}:{int(s % 60):02d} | {script[n].replace('|', '/')} | {onscreen(blocks.get(n, '')).replace('|', '/')} |")
print(f"\n_{words:,} words; at 150 wpm that is {words / 150:.1f} min. Recorded narration: {tl['duration'] / 60:.1f} min; video with end screen: {(int(tl['duration']) + 1 + 12) / 60:.1f} min._")
