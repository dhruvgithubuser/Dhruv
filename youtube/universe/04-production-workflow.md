# Episode Production Workflow: Andhera FM

Each step shows who does it. "Claude" means a Claude session working in this repo.

| # | Step | Who | Output | Time |
|---|---|---|---|---|
| 1 | Story concept: premise, caller, entity, twist, studio beat | Claude | `epXX/01-concept.md` | 15 min |
| 2 | Script: Hindi narration and dialogue, then the English adaptation | Claude (`yt-script`) | `epXX/02-script-hi.md`, `02-script-en.md` | 30 min |
| 3 | Approve the script | **You** | — | 15 min |
| 4 | Lock the designs: check the character bible, design any **new** caller or entity with 15 fields | Claude | Bible additions | 10 min |
| 5 | Reference sheets for new characters | **You** (image tool, prompt T1) | `refs/*.png` | 20 min |
| 6 | Scene list: 70–100 shots of 4–7 s each, with shot type, camera move, SFX and one prompt per shot | Claude | `epXX/03-scenes.md` | 20 min |
| 7 | Generate the scene illustrations | **You** (prompts T3–T7) | `epXX/images/S001.png…` | 2–3 hrs |
| 8 | Voice-over: narrator plus character voices, one file per part, plus an SRT subtitle export | **You** (ElevenLabs) | `epXX/vo/*.mp3`, `*.srt` | 45 min |
| 9 | Animate: timing from the SRT, parallax, push-ins, fog, flicker, captions | Claude (render engine) | `renders/epXX_partN.mp4` | 1–2 hrs render |
| 10 | Sound: SFX bed, music ducked about 18 dB under the voice, the 3:33 ring sting | Claude + your music files | final mix | 20 min |
| 11 | Thumbnail art (T8), text and logo, plus the title, description, chapters and tags | You (art) + Claude (`yt-package`, `yt-seo`, `yt-chapters`) | `thumb.png`, `metadata.md` | 30 min |
| 12 | Quality check (list below) | Claude + you | pass/fail notes | 15 min |
| 13 | Upload. Shorts cut later (`yt-shorts`) | **You** | — | 15 min |

**About 6–8 hours of your time per episode at the start, about 4 hours once it's routine.**

## Quality check before upload
- [ ] The hook lands inside 20 seconds, with no logo or intro before it
- [ ] Each recurring character matches their reference sheet in every shot (face, hair, clothes, scar, glasses, cap)
- [ ] Only supernatural things glow red, orange or pale yellow
- [ ] No gore and no "true story" claims; the description says "work of fiction"
- [ ] Runtime is 8:30–10:00, with at least two natural cliffhangers for mid-roll ads
- [ ] The 3:33 ring sting is the final beat
- [ ] The thumbnail reads at phone size, and the title fits in 55 characters
- [ ] The English audio track is synced to the same picture

## Sound kit (build once, reuse forever)
| Asset | Source |
|---|---|
| Studio ambience: tube hum, rain on glass | Freesound (CC0) or YouTube Audio Library |
| Phone ring at 3:33: an old Bakelite ring that ends in a reversed whisper | Freesound + Claude's audio processing |
| Signature theme: Ira's humming tune, 8 s | Hum it yourself, or generate it (vidIQ music, Suno). Keep it simple and haunting. |
| Whooshes, risers, heartbeat, wind, crickets, dogs barking far away | YouTube Audio Library |
