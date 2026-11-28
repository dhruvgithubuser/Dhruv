"""E01 single source of truth: images, shots, timing.

    python3 shots.py            -> writes 02-storyboard.md and 03-image-prompts.md
    (render.py imports this file and reads SCENES)

Shot durations are estimated from the script (Hindi at 120 wpm, plus pauses and silent beats).
Once the voice-over SRT exists, set REAL_TIMINGS = {shot_id: seconds} to override them.
"""
import os, re

HERE = os.path.dirname(os.path.abspath(__file__))
WPS = 2.0          # spoken words per second (120 wpm, dramatic Hindi read)
LINE_GAP = 0.45    # pause after each spoken line
REAL_TIMINGS = {}  # filled from the voice-over SRT later

STYLE = ("2D animated horror cartoon still, bold clean black outlines, flat cel-shaded colours with one or two "
         "shadow tones, expressive stylised Indian characters with large readable eyes and clear silhouettes, "
         "placed in a moody painterly background with volumetric fog, moonlight shafts and soft film grain, "
         "colour palette of dark blue, teal, charcoal and muted purple, warm amber for human light sources, "
         "supernatural elements glow red, orange or pale yellow, cinematic composition, 16:9 widescreen, "
         "no text, no logo, no watermark")

# drawn in code by engine/procs.py until (unless) a real image file exists
PROC = {"E01-01": ("clock", {}), "E01-02": ("phone", {"ring": True}), "E01-17": ("console", {"mode": "one"}),
        "E01-58": ("console", {"mode": "all"}), "E01-06": ("skyline", {}), "E01-57": ("skyline", {"windows": True}),
        "E01-23": ("corridor", {})}

DNA = {
 "KABIR": "Kabir: Indian man, 34, long oval face, sharp jaw, three-day stubble, thin scar through left eyebrow, deep-set dark brown eyes, swept-back black hair with one grey streak at right temple, charcoal t-shirt, open dark olive field jacket with rolled sleeves, steel kada on right wrist, studio headphones around neck",
 "MEERA": "Meera: Indian woman, 27, round face, small chin, dimple on left cheek, small silver nose stud, large hazel-brown eyes behind thin round gold glasses, thick wavy black hair in messy high bun with a pencil, oversized mustard-yellow hoodie, grey cargo pants, white sneakers, handheld audio recorder on lanyard",
 "RAMDIN": "Ramdin: elderly Indian man, 68, thin and stooped, weathered square face, thick white handlebar moustache, red tilak, left eye milky grey, faded maroon woollen monkey cap rolled up, old khaki watchman shirt, brown shawl, white kurta pyjama, brass whistle, holding kerosene lantern and bamboo lathi",
 "FARHAN": "Farhan: Indian man, 41, broad heavy-set, wide face, trimmed salt-and-pepper moustache, receding short black-grey hair, heavy-lidded dark eyes, khaki police uniform under black leather jacket, case file under arm",
 "GUNGI": "Gungi Maai: seven-foot gaunt female spirit, unnaturally long neck, floor-length wet black hair, pale porcelain face with NO mouth (smooth skin), glowing pale yellow pupil-less eyes, burnt cream 1950s chikankari saree, necklace of glowing orange vintage radio valves, very long fingers with tarnished silver thimbles",
 "IRA": "Ira: Indian girl, 16, slim, heart-shaped face, beauty spot under right eye, big dark brown eyes, two long braids with red ribbons, white school salwar kameez with navy dupatta, red thread on wrist",
 "PIHU": "Pihu: Indian girl, 19, slim, small oval face, round cheeks, thin silver nose ring on left nostril, big round dark brown red-rimmed eyes, straight shoulder-length black hair with blunt fringe, oversized lavender hoodie, grey track pants, holding a glowing phone",
}

STUDIO = ("a small radio studio inside a 1930s Lucknow kothi, green-shaded desk lamp, vintage broadcast microphone "
          "on a boom arm, mixing console with rows of small line lights, analog wall clock, a wall of old glowing "
          "radio valves, peeling blue walls, monsoon rain on tall arched windows, warm amber light")

# id: (template, [characters], description)
IMAGES = {
 "E01-01": ("T7", [], "extreme close-up of an old analog wall clock, minute hand on 3:33, faint orange valve glow reflected on the glass, darkness around"),
 "E01-02": ("T4", [], f"close-up of an old landline phone on the mixing console with a small glowing caller-ID screen (blank), line lights blinking red, {STUDIO}"),
 "E01-03": ("T7", ["KABIR"], "extreme close-up, Kabir's eyes snapping open in horror, amber studio light on his face, sweat"),
 "E01-04": ("T6", ["GUNGI"], f"view through the studio control-room glass: a very tall silhouette of Gungi Maai standing in the dark on the other side, only her glowing orange valve necklace and pale yellow eyes visible, {STUDIO}"),
 "E01-05": ("T3", [], "1930s Lucknow kothi converted into a radio station at night in rain, arched windows, one window glowing amber on the first floor, a small radio antenna on the roof, iron gate with a watchman cabin, puddles, fog"),
 "E01-06": ("T3", [], "old Lucknow skyline at night, Mughal-style domes and minarets, sleeping city, mist, scattered dim lights, rain clouds"),
 "E01-07": ("T4", ["KABIR"], f"wide shot, Kabir alone at the microphone in {STUDIO}, leaning in, headphones on"),
 "E01-08": ("T4", ["KABIR"], f"medium shot, Kabir in signature pose: leaning into the mic, one hand pressing headphone to ear, other hand raised for silence, {STUDIO}"),
 "E01-09": ("T4", ["IRA"], "flashback in desaturated tones: Ira seen from behind walking away into thick fog on an old Lucknow lane at night, braids swinging, red ribbons the only colour"),
 "E01-10": ("T4", ["IRA"], "flashback, desaturated: Ira sitting on her bed holding her throat, unable to speak, scared eyes, family silhouettes blurred in the doorway, a wall clock in background"),
 "E01-11": ("T4", ["KABIR"], f"close-up, Kabir staring at the silent phone lines on the console, lonely, melancholy, {STUDIO}"),
 "E01-12": ("T4", ["MEERA"], "medium shot, Meera in the control booth behind the glass, headphones on, holding a cutting chai glass, one eyebrow raised, monitors with audio waveforms, amber light"),
 "E01-13": ("T5", ["KABIR", "MEERA"], f"two-shot through the studio glass, LEFT Kabir at the mic, RIGHT Meera at the console grinning, {STUDIO}"),
 "E01-14": ("T4", ["RAMDIN"], "Ramdin standing at the kothi's iron gate at night in drizzle, lantern raised, looking up at the lit studio window, worried"),
 "E01-15": ("T7", ["RAMDIN"], "extreme close-up of Ramdin's face beside his lantern, the flame trembling, knowing half-smile fading"),
 "E01-16": ("T4", [], "quick montage frame: a truck driver in his cabin at night on a highway talking on phone, and an old woman in a dim kitchen with steel utensils fallen on the floor, split diagonally"),
 "E01-17": ("T4", [], "macro close-up of the mixing console, one line light labelled area glowing red and blinking, other lights dark, dust in amber light"),
 "E01-18": ("T4", ["KABIR"], f"close-up, Kabir leaning into the mic answering a call, calm voice, {STUDIO}"),
 "E01-19": ("T4", ["PIHU"], "Pihu sitting on a narrow PG bed hugging her knees, typing on her phone, cold blue phone glow on her face, small rented room in Aliganj Lucknow, window grille, study table, posters, night"),
 "E01-20": ("T7", ["PIHU"], "extreme close-up of Pihu's thumbs typing on a phone, her frightened eyes above it lit blue"),
 "E01-21": ("T4", ["MEERA"], "Meera leaning to the talkback mic, whispering sceptically, pointing at the screen"),
 "E01-22": ("T4", ["PIHU"], "flashback: Pihu waking up in bed in the dark, eyes wide, listening, the door of her room in background with light under it"),
 "E01-23": ("T3", [], "long empty PG hostel corridor at night, one dim flickering tube light, closed doors on both sides, a vague shadow at the far end"),
 "E01-24": ("T4", ["PIHU"], "Pihu opening her room door a crack, peeking into the empty corridor, phone torch on"),
 "E01-25": ("T7", ["PIHU"], "Pihu's hand holding her phone, the lock screen glowing (blank), dark room"),
 "E01-26": ("T4", ["PIHU"], "daytime clinic, muted colours: Pihu with hand on her throat, a doctor shrugging, looking at a throat X-ray"),
 "E01-27": ("T4", [], "inside a dark small room looking at the door: a strip of light under the door and the shadow of two feet standing outside"),
 "E01-28": ("T7", ["KABIR"], "close-up of Kabir's hand gripping the edge of the desk, knuckles pale, steel kada on wrist"),
 "E01-29": ("T4", ["RAMDIN"], f"the studio door bursting open, Ramdin entering with the lantern held high, its flame burning BLUE, {STUDIO}"),
 "E01-30": ("T4", ["MEERA"], "Meera spinning around in her chair, shocked, headphones slipping"),
 "E01-31": ("T7", [], "extreme close-up of a kerosene lantern with an unnatural blue flame, Ramdin's bony hand on the handle"),
 "E01-32": ("T5", ["RAMDIN", "KABIR"], f"Ramdin telling a story, face lit blue from below by the lantern, Kabir listening intently, {STUDIO}"),
 "E01-33": ("T6", ["GUNGI"], "folklore illustration styled like an old village tale: Gungi Maai's tall silhouette standing over a sleeping village, valve necklace glowing, no mouth"),
 "E01-34": ("T4", [], "legend illustration: a human silhouette fading into fog in a village lane, a clock above showing 3:33 (no digits needed), eerie"),
 "E01-35": ("T4", ["MEERA"], "Meera laughing uneasily, arms crossed, trying to look brave"),
 "E01-36": ("T4", ["KABIR"], f"Kabir at mic, concerned, speaking gently to the caller, {STUDIO}"),
 "E01-37": ("T4", ["MEERA"], "Meera with headphones pressed to her ears, frowning at a screen showing two overlapping audio waveforms, one red"),
 "E01-38": ("T4", ["MEERA"], "Meera on a mobile phone, urgent, reading an address from a notepad"),
 "E01-39": ("T4", [], "a phone lying alone on an empty PG bed, screen glowing, nobody touching it, room dark"),
 "E01-40": ("T6", [], f"the studio lights flickering, the wall of radio valves glowing orange, clock showing 3:21, long shadows, {STUDIO}"),
 "E01-41": ("T7", ["KABIR"], "close-up, Kabir frozen, colour drained from his face, staring at nothing"),
 "E01-42": ("T4", ["FARHAN"], "police station at night, Farhan at his desk on a landline phone, a case file open, a switched-off phone in a clear evidence bag on the desk, tube light"),
 "E01-43": ("T4", ["PIHU"], "hospital bed at night, Pihu unconscious with an oxygen cannula and monitors, peaceful but pale, no injury"),
 "E01-44": ("T4", ["MEERA"], "Meera whispering, terrified, glasses reflecting the blinking red line light"),
 "E01-45": ("T4", ["RAMDIN"], "low angle, Ramdin grave and tall in the shadows, lantern now fully blue, lathi in hand"),
 "E01-46": ("T7", ["KABIR"], "close-up of Kabir in profile at the mic, faint ghostly silhouettes of dead callers standing behind him in the dark"),
 "E01-47": ("T6", ["GUNGI", "KABIR"], f"HERO SHOT: reflection in the studio glass shows Gungi Maai standing right behind Kabir, head tilted 90 degrees, long thimbled hand hovering at his throat without touching, Kabir at the mic unaware, {STUDIO}"),
 "E01-48": ("T6", [], "the wall of vintage radio valves bursting one after another, orange sparks and glass, smoke"),
 "E01-49": ("T7", ["KABIR"], "extreme close-up, Kabir's lips trembling, a tear on his cheek, about to speak"),
 "E01-50": ("T7", ["MEERA"], "close-up of Meera's hand on the master fader of the mixing console, about to pull it down"),
 "E01-51": ("T4", ["RAMDIN"], "Ramdin shouting, reaching out with his bony hand, lantern swinging"),
 "E01-52": ("T4", ["KABIR"], f"Kabir eyes closed in signature pose at the mic, calm and determined, valve sparks falling around him, {STUDIO}"),
 "E01-53": ("T4", [], "listener: a Sikh truck driver in his cabin at night on a highway, holding a phone to his ear, radio glowing on the dashboard"),
 "E01-54": ("T4", [], "listener: a night-shift nurse at a hospital nursing station, holding a phone, a small radio beside her"),
 "E01-55": ("T4", [], "listener: an old man in a Lucknow home with a vintage transistor radio, holding a landline receiver, lantern light"),
 "E01-56": ("T4", [], "listener: three college girls on hostel bunk beds huddled around a phone on speaker, excited and scared"),
 "E01-57": ("T3", [], "wide shot of Lucknow at night, windows lighting up one after another across old buildings, rain stopping"),
 "E01-58": ("T4", [], f"the mixing console with every line light blinking, a sea of red and amber lights, {STUDIO}"),
 "E01-59": ("T6", ["GUNGI"], "Gungi Maai recoiling, her valve necklace cracking with orange sparks, wet hair whipping, her mouthless face pressed against the glass"),
 "E01-60": ("T4", [], f"calm after the storm: studio with smoke settling, broken valves, the clock at 3:34, one line light going dark, {STUDIO}"),
 "E01-61": ("T3", [], "the same kothi at grey dawn after rain, mist, wet street, birds, the studio window light still on"),
 "E01-62": ("T4", [], "hospital tray with a sheet of notebook paper with shaky handwriting (illegible), a pen, morning light"),
 "E01-63": ("T4", ["MEERA"], "Meera holding her recorder up, headphones on, playing back, worried, morning light through the window"),
 "E01-64": ("T7", ["KABIR"], "close-up, Kabir frozen in recognition, eyes wet, morning light on half his face"),
 "E01-65": ("T5", ["MEERA", "KABIR"], "Meera softly asking, Kabir in silhouette by the arched window at dawn"),
 "E01-66": ("T4", ["RAMDIN"], "Ramdin standing at an old basement door sealed with a brass lock and red thread, lantern in hand, dark corridor of the kothi"),
}

# shot: (images, camera, extra seconds of non-speech, overlays)
# camera: push | pull | panL | panR | up | down | still
C = {"push": dict(zoom=(1.0, 1.12)), "pull": dict(zoom=(1.12, 1.0)), "still": dict(zoom=(1.0, 1.04)),
     "panL": dict(zoom=(1.08, 1.1), pan=((0.6, 0), (-0.6, 0))), "panR": dict(zoom=(1.08, 1.1), pan=((-0.6, 0), (0.6, 0))),
     "up": dict(zoom=(1.08, 1.12), pan=((0, 0.6), (0, -0.6))), "down": dict(zoom=(1.08, 1.12), pan=((0, -0.6), (0, 0.6)))}
CLOCK = lambda txt, at=0.3: dict(type="datecard", text=txt, at=at, accent=True, size=140, y=150, type_dur=0.2)
LINE3 = dict(type="label", text="LINE 3 · PIHU · LIVE", at=0.3, y=90, size=48, color=(230, 60, 60))

SHOTS = {
 "S01": (["E01-01"], "push", 3.0, [CLOCK("3:33", 1.2)]),
 "S02": (["E01-02"], "push", 1.0, []),
 "S03": (["E01-02"], "still", 1.0, []),
 "S04": (["E01-03"], "push", 1.0, []),
 "S05": (["E01-04"], "push", 2.0, []),
 "S06": ([None], "still", 3.5, [dict(type="datecard", text="3:33", at=0.2, accent=True, size=260, y=500, type_dur=0.1),
                                dict(type="label", text="ANDHERA FM · E01", at=1.2, y=680, size=56)]),
 "S07": (["E01-05", "E01-06"], "push", 1.0, [dict(type="label", text="अंधेरा 93.3 · रात 1–4", at=0.5, y=110, size=50)]),
 "S08": (["E01-06", "E01-07"], "panR", 0, []),
 "S09": (["E01-08", "E01-09"], "push", 0.5, []),
 "S10": (["E01-10"], "push", 0.5, []),
 "S11": (["E01-11"], "pull", 0.5, []),
 "S12": (["E01-12"], "push", 0, []),
 "S13": (["E01-13"], "panL", 0, []),
 "S14": (["E01-14"], "up", 0, []),
 "S15": (["E01-15"], "push", 0.5, []),
 "S16": (["E01-16", "E01-17"], "panR", 0.5, [CLOCK("2:53", 9.0)]),
 "S17": (["E01-18"], "push", 0.5, [LINE3]),
 "S18": (["E01-19", "E01-20"], "push", 2.0, []),
 "S19": (["E01-21"], "still", 0.5, []),
 "S20": (["E01-22", "E01-23"], "push", 0.5, []),
 "S21": (["E01-23"], "push", 1.0, []),
 "S22": (["E01-24", "E01-25"], "push", 0.5, [CLOCK("3:33", 3.5)]),
 "S23": (["E01-26"], "panL", 0, []),
 "S24": (["E01-27"], "push", 1.0, []),
 "S25": (["E01-28", "E01-11"], "push", 0.5, []),
 "S26": (["E01-29"], "push", 0.5, []),
 "S27": (["E01-30"], "still", 0, []),
 "S28": (["E01-31", "E01-32"], "push", 0.5, []),
 "S29": (["E01-32", "E01-33"], "push", 0.5, [dict(type="stamp", text="लोककथा", at=4.0, x=1560, y=160, size=96)]),
 "S30": (["E01-34"], "push", 0.5, []),
 "S31": (["E01-36"], "still", 0, []),
 "S32": (["E01-45"], "up", 0.5, []),
 "S33": (["E01-35"], "panR", 0, []),
 "S34": (["E01-07"], "pull", 0.5, []),
 "S35": (["E01-36", "E01-19"], "push", 0.5, []),
 "S36": (["E01-27"], "push", 0.5, []),
 "S37": (["E01-37"], "push", 0, []),
 "S38": (["E01-38"], "still", 0, []),
 "S39": (["E01-39"], "push", 1.5, []),
 "S40": (["E01-39"], "push", 1.0, []),
 "S41": (["E01-40", "E01-41"], "push", 1.0, [CLOCK("3:21", 0.4)]),
 "S42": (["E01-09"], "push", 0.5, []),
 "S43": (["E01-41"], "push", 0, []),
 "S44": (["E01-02"], "push", 1.5, [LINE3]),
 "S45": (["E01-42"], "push", 1.0, []),
 "S46": (["E01-43"], "pull", 0, []),
 "S47": (["E01-42"], "push", 0, []),
 "S48": (["E01-17", "E01-44"], "push", 0.5, [LINE3]),
 "S49": (["E01-45"], "up", 0.5, []),
 "S50": (["E01-46"], "push", 0, []),
 "S51": (["E01-46"], "push", 0.5, []),
 "S52": (["E01-01", "E01-48"], "push", 2.5, [CLOCK("3:32", 0.3), CLOCK("3:33", 1.4)]),
 "S53": (["E01-04", "E01-09"], "push", 2.0, []),
 "S54": (["E01-49"], "push", 1.5, []),
 "S55": (["E01-47"], "push", 3.0, []),
 "S56": (["E01-50"], "push", 0, []),
 "S57": (["E01-51"], "still", 0, []),
 "S58": (["E01-52"], "push", 0.5, []),
 "S59": (["E01-52"], "push", 1.0, []),
 "S60": (["E01-17", "E01-53"], "push", 1.5, []),
 "S61": (["E01-54"], "push", 0, []),
 "S62": (["E01-55"], "push", 0, []),
 "S63": (["E01-56"], "push", 0, []),
 "S64": (["E01-57", "E01-58"], "panR", 4.0, []),
 "S65": (["E01-59"], "push", 3.0, []),
 "S66": (["E01-60"], "pull", 1.5, [CLOCK("3:34", 0.3)]),
 "S67": (["E01-61", "E01-42"], "push", 0.5, []),
 "S68": (["E01-62"], "push", 2.0, [dict(type="clipping", title="", text="रेडियो चालू रखना", source="Pihu", at=0.3, rot=-3)]),
 "S69": (["E01-63"], "push", 0, []),
 "S70": (["E01-64", "E01-65"], "push", 1.5, []),
 "S71": (["E01-66"], "push", 1.0, []),
 "S72": (["E01-01", "E01-18"], "push", 1.5, [CLOCK("3:33", 0.6)]),
 "S73": (["E01-02"], "push", 1.5, []),
 "S74": ([None], "still", 4.0, [dict(type="label", text="कमेंट करें: मैं सुन रहा/रही हूँ", at=1.5, y=600, size=58),
                                dict(type="label", text="NEXT · E02 · Wedding House Chudail · शनिवार रात 8 बजे", at=2.5, y=700, size=40, color=(200, 200, 200))]),
}

# ------------------------------------------------------------------ script parsing
SPEAKER_TAG = {"KABIR": "कबीर", "MEERA": "मीरा", "RAMDIN": "रामदीन काका", "FARHAN": "इंस्पेक्टर फ़रहान",
               "TTS": "पिहू (ऐप से)", "IRA": "???", "WHISPER": "???", "LISTENER": "श्रोता"}

def parse_script():
    txt = open(os.path.join(HERE, "01-script.md"), encoding="utf-8").read()
    txt = txt.split("# HINDI SCRIPT")[1].split("# ENGLISH ADAPTATION")[0]
    lines, cur = {}, None
    for raw in txt.splitlines():
        m = re.search(r"\[S(\d+)", raw)
        if m: cur = "S%02d" % int(m.group(1))
        if cur is None or raw.lstrip().startswith("*Card"): continue
        body = re.sub(r"\*\([^)]*\)\*", " ", raw)           # drop stage directions
        quotes = re.findall(r'"([^"]+)"', body)
        if not quotes: continue
        sm = re.search(r"\*\*(?:\[S[\d–]+\]\s*)?([A-Z][A-Z0-9 ]*?)(?:\s*\(([^)]*)\))?:\*\*", raw)
        who = sm.group(1).strip() if sm else "WHISPER"
        vo = bool(sm and sm.group(2) and "VO" in sm.group(2))
        if who.startswith("LISTENER"): who = "LISTENER"
        lines.setdefault(cur, []).append((who, vo, " ".join(quotes)))
    return lines

LINES = parse_script()

def shot_duration(sid):
    if sid in REAL_TIMINGS: return REAL_TIMINGS[sid]
    words = sum(len(t.split()) for _, _, t in LINES.get(sid, []))
    n = len(LINES.get(sid, []))
    return round(words / WPS + n * LINE_GAP + SHOTS[sid][2], 2)

def build_scenes():
    scenes = []
    for sid, (imgs, cam, extra, ovs) in SHOTS.items():
        dur = max(1.5, shot_duration(sid))
        lines = LINES.get(sid, [])
        # subtitles spread across the shot proportionally to word count
        subs, t0 = [], 0.25 + (0 if lines else 0)
        total_w = sum(len(t.split()) for _, _, t in lines) or 1
        speak = dur - extra
        for who, vo, text in lines:
            d = speak * len(text.split()) / total_w
            tag = SPEAKER_TAG.get(who, who) + (" (VO)" if vo else "")
            subs.append(dict(type="subtitle", text=text, who=who, tag=tag, at=t0, until=t0 + d - 0.3))
            t0 += d
        n = len(imgs)
        for k, img in enumerate(imgs):
            seg = dur / n; a, b = k * seg, (k + 1) * seg
            sc = dict(dur=seg, xfade=0.35 if scenes else 0)
            if img is None:
                sc["type"] = "black"
            elif img in PROC and not os.path.exists(os.path.join(HERE, "images", img + ".png")):
                sc.update(type="proc", proc=PROC[img][0], kw=PROC[img][1], **C[cam])
            else:
                sc.update(type="image", img=f"images/{img}.png", label=f"{img} · {sid}",
                          desc=IMAGES[img][2][:68], **C[cam])
            # re-base overlays into this segment
            sc["overlays"] = []
            for ov in ovs + subs:
                at, until = ov.get("at", 0), ov.get("until", dur)
                if until < a or at > b: continue
                o = dict(ov); o["at"] = max(0, at - a)
                if "until" in ov or ov["type"] == "datecard": o["until"] = min(seg, until - a) if "until" in ov else seg
                sc["overlays"].append(o)
            scenes.append(sc)
    return scenes

SCENES = build_scenes()

# ------------------------------------------------------------------ doc generation
def write_docs():
    total, rows, t = 0, [], 0.0
    for sid, (imgs, cam, extra, ovs) in SHOTS.items():
        dur = max(1.5, shot_duration(sid))
        lines = LINES.get(sid, [])
        said = " / ".join(f"**{w}**: {x[:60]}{'…' if len(x) > 60 else ''}" for w, _, x in lines) or "*(no dialogue)*"
        vis = " → ".join(f"`{i}` {IMAGES[i][2][:70]}" if i else "black card" for i in imgs)
        ovt = ", ".join(o.get("text", o["type"]) for o in ovs) or "—"
        rows.append(f"| {sid} | {int(t//60)}:{t%60:04.1f} | {dur:.1f}s | {cam} | {vis} | {said} | {ovt} |")
        t += dur
    md = ["# E01 Storyboard: The 3:33 AM Call", "",
          f"**Estimated runtime: {int(t//60)}:{t%60:04.1f}** (from the script at 120 wpm plus silent beats; re-timed from the voice-over SRT later)",
          f"**Shots:** {len(SHOTS)} · **Unique images:** {len(IMAGES)} · Generated from `shots.py`, so don't edit this file by hand.", "",
          "Camera: push = slow zoom in · pull = zoom out · panL/panR = drift · up/down = tilt · still = near-static",
          "", "| Shot | Starts | Dur | Camera | Image(s) | Dialogue | On-screen text |", "|---|---|---|---|---|---|---|", *rows,
          "", "## Sound and music direction",
          "| Section | Music | SFX |", "|---|---|---|",
          "| A Cold open | Silence, then a low drone swelling | Clock tick, loud minute-hand click, phone ring, glitchy digital voice, reversed whisper, **3:33 ring sting** on the title |",
          "| B Studio | Soft piano and tanpura bed (Ira's tune motif, 4 notes) | Rain on glass, tube hum, valve buzz, kettle, distant dog |",
          "| C The call | Bed drops out; a single high string | Phone line hiss, keyboard taps before every TTS line, corridor echo for the flashback humming |",
          "| D Warning | Low tabla heartbeat | Door bang, lantern flame whoosh (pitched), wind |",
          "| E Escalation | Rising string cluster, cut to silence at 'इरा को याद करते हो?' | Tube-light flicker, valves crackling |",
          "| F Twist | Silence under Farhan, then a sub-bass hit on 'स्विच ऑफ़' | Police-station fan, landline crackle |",
          "| G Confrontation | Full orchestra build; Ira's tune distorted, then a choir-like swell as listeners call in | Valves bursting, glass creak, many phones ringing, layered voices saying 'मैं सुन रहा हूँ', a long flat tone at 3:34 |",
          "| H Dawn | Ira's tune clean on a solo flute, very quiet | Birds, dripping water |",
          "| I Sting | Silence, then the **3:33 ring** | Whisper, hard cut |",
          "", "Mix: voice at -14 LUFS integrated; music ducked about 18 dB under dialogue; SFX peaks no higher than -6 dBFS."]
    open(os.path.join(HERE, "02-storyboard.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")

    used = {}
    for sid, (imgs, *_r) in SHOTS.items():
        for i in imgs:
            if i: used.setdefault(i, []).append(sid)
    pm = ["# E01 Image Prompts (copy and paste)", "",
          "**How to use (ChatGPT image or Midjourney):**",
          "1. Make the reference sheets first, using the T1 template in `universe/03-visual-prompt-templates.md`, for Kabir, Meera, Ramdin, Farhan, Gungi Maai, Ira and **Pihu** (new).",
          "2. Attach the right character sheet(s) to every prompt that includes a character, plus your best approved frame as the style anchor.",
          "3. Save each image as `images/<ID>.png` (e.g. `images/E01-07.png`), 16:9 at 1536×1024 or larger.",
          "4. Studio frames: make `E01-07` first and attach it to every later studio shot so the room stays the same.", "",
          "**STYLE (start of every prompt):**", "```", STYLE, "```", ""]
    pm += ["**Drawn in code already (optional to replace with your own art):** " + ", ".join(PROC), ""]
    for iid, (tpl, chars, desc) in IMAGES.items():
        dna = " ".join(f"[{DNA[c]}]" for c in chars)
        att = f" · attach sheets: {', '.join(chars)}" if chars else ""
        pm += [f"### {iid} · {tpl} · used in {', '.join(used.get(iid, ['—']))}{att}", "```",
               f"[STYLE] {desc}. {dna}".strip(), "```"]
    pm += ["", "### THUMBNAIL (T8)", "```",
           f"[STYLE] Horror movie poster composition 16:9: Gungi Maai large in upper right [{DNA['GUNGI']}], glowing orange valve necklace and pale yellow eyes, her long thimbled hand reaching toward a phone; Pihu in lower left foreground [{DNA['PIHU']}], terrified, hand over her mouth, lit from below by the phone's blue glow and a red supernatural glow; dark studio background with blurred clock, very high contrast, empty space in upper-left third for title, bottom-right kept simple",
           "```", "Text added by Claude: **MAT UTHANA** (white \"MAT\", red \"UTHANA\"), plus the round 93.3 logo bottom-left."]
    open(os.path.join(HERE, "03-image-prompts.md"), "w", encoding="utf-8").write("\n".join(pm) + "\n")
    print(f"runtime {int(t//60)}:{t%60:04.1f}, shots {len(SHOTS)}, images {len(IMAGES)}, scenes {len(SCENES)}")

if __name__ == "__main__":
    write_docs()
