# Part 1 (Beats 1-4) timeline. Durations are estimates from word count (135 wpm + pauses).
# When the voice-over arrives, these 'dur' values are replaced with real timings.
WHITE = (240, 234, 222)
I = lambda n: f"images/IMG-{n:02d}.png"

BOARD_LINES = [
    "भानगढ़ की सीमा में",
    "सूर्योदय से पहले और सूर्यास्त के बाद",
    "प्रवेश सख़्त वर्जित है।",
    "उल्लंघन करने पर क़ानूनी कार्रवाई होगी।",
]

BHANGARH = (27.0965, 76.2867)
DELHI = (28.6139, 77.2090)
ALWAR = (27.553, 76.634)
SARISKA = (27.33, 76.43)

SCENES = [
    # ---------------- Beat 1 · HOOK (0:00-0:15)
    dict(type="image", img=I(1), label="IMG-01", desc="Fort ruins at sunset", dur=6.0,
         zoom=(1.0, 1.15), pan=((0.3, 0), (-0.2, 0.1)), fade_in=1.0,
         overlays=[dict(type="redline", at=2.5, dur=3.0, line=(0, 905, 1920, 870))]),
    dict(type="image", img=I(2), label="IMG-02", desc="Blank ASI board at the gate, dusk", dur=9.0,
         zoom=(1.0, 1.18), xfade=0.6,
         overlays=[dict(type="board", at=0.6, lines=BOARD_LINES, gap=1.3, scale=0.95)]),

    # ---------------- Beat 2 · TURN (0:15-0:35)
    dict(type="split", dur=9.0, xfade=0.4, panels=[
        dict(img=I(3), label="IMG-03", desc="Gazetteer book", at=0.3),
        dict(img=I(14), label="IMG-14", desc="Sadhu on the hill", at=3.0),
        dict(img=I(20), label="IMG-20", desc="Princess on balcony", at=5.8)],
         overlays=[dict(type="label", text="इतिहास", x=320, y=960, at=0.8),
                   dict(type="label", text="पहला श्राप", x=960, y=960, at=3.5),
                   dict(type="label", text="दूसरा श्राप", x=1600, y=960, at=6.3)]),
    dict(type="image", img=I(32), label="IMG-32", desc="Abandoned bazaar, moonlight", dur=10.0,
         zoom=(1.12, 1.0), pan=((0.4, 0), (-0.3, 0)), xfade=0.5,
         overlays=[dict(type="datecard", text="200+ साल से ख़ाली", at=4.5, until=9.2, size=120)]),
    dict(type="black", dur=1.0),

    # ---------------- Beat 3 · MAP (0:35-0:49)
    dict(type="map", dur=14.0, fade_in=0.6,
         camera=[(0.0, (23.0, 80.0), 760), (4.0, (26.4, 74.6), 250), (8.5, (27.45, 76.55), 95),
                 (14.0, (27.8, 76.75), 120)],
         highlight={"rj": 2.5},
         labels=[dict(text="भारत", ll=(21.5, 79.5), at=0.4, size=90, color=WHITE, alpha=0.8),
                 dict(text="राजस्थान", ll=(26.5, 73.2), at=3.6, size=84),
                 dict(text="अरावली", ll=(26.2, 75.4), at=6.8, size=44, color=(160, 185, 175)),
                 dict(text="सरिस्का टाइगर रिज़र्व", ll=(27.33, 75.75), at=9.6, size=44, color=(150, 210, 160))],
         forests=[dict(ll=SARISKA, r_deg=0.22, at=9.2)],
         pins=[dict(ll=ALWAR, label="अलवर", at=7.4, size=44, off=(70, -40)),
               dict(ll=BHANGARH, label="भानगढ़", at=8.4, accent=True, size=64, off=(0, 70)),
               dict(ll=DELHI, label="दिल्ली", at=11.0, size=50, off=(0, -55))],
         routes=[dict(**{"from": DELHI, "to": BHANGARH}, at=11.4, draw=1.4)],
         overlays=[dict(type="label", text="दिल्ली से भानगढ़ · क़रीब 235 km", at=12.2, y=990, size=52)]),

    # ---------------- Beat 4 · ARRIVAL (0:49-1:13)
    dict(type="image", img=I(4), label="IMG-04", desc="Dirt road through Aravalli scrub, dusk", dur=8.0,
         zoom=(1.0, 1.2), xfade=0.6,
         overlays=[dict(type="label", text="आखिरी 2 km · कच्चा रास्ता", at=1.0, until=6.5, size=46),
                   dict(type="label", text="गोला का बास", at=4.8, until=7.6, y=110, size=46)]),
    dict(type="image", img=I(5), label="IMG-05", desc="Main gate looming, low angle", dur=8.0,
         zoom=(1.05, 1.22), pan=((0, 0.4), (0, -0.3)), xfade=0.5),
    dict(type="image", img=I(6), label="IMG-06", desc="Monkeys on the walls, then empty frame", dur=8.0,
         zoom=(1.0, 1.1), pan=((-0.4, 0), (0.4, 0)), xfade=0.5, grey=(3.5, 3.0), fade_out=1.5),
]
