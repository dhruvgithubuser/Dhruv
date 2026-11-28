# Ep 01: Bhangarh Fort (Hindi, about 12 min)

| File | What it is |
|---|---|
| `01-research-brief.md` | The timeline, conflicting figures and sources (all cited) |
| `02-script-hindi.md` | The full narration, beat by beat, with on-screen notes. **Record the voice-over from this.** |
| `03-image-prompts.md` | 4 character sheets and 39 scene prompts for ChatGPT image or Ideogram |
| `part1.py` | Part 1 animation timeline (Beats 1–4) |
| `renders/part1_animatic.mp4` | Part 1 preview: final maps, cards and board, with placeholders where the illustrations go |

## What I need from you
1. **The voice-over.** Record one file per part as `vo/part1.mp3` … `vo/part8.mp3`, or one long file.
   - ElevenLabs: use a Hindi male voice (deep and calm), Stability about 45, Style about 20.
   - Or your own voice, recorded in a quiet room on a phone.
   - Also export an **SRT subtitle file** from ElevenLabs or CapCut. This environment can't run
     speech-to-text, and the SRT gives me the exact timings to sync the cuts.
2. **The images.** Put `IMG-01.png` … `IMG-41.png` in `images/`. They're named in `03-image-prompts.md`.
3. Optional: a background music track (dark ambient, royalty-free) as `music.mp3`.

Once those arrive, each part gets re-timed to the voice-over and rendered as the final MP4.

## Render
```bash
cd youtube/engine && npm install && pip install numpy pillow svgelements fonttools brotli
python3 render.py ../ep01-bhangarh/part1.py ../ep01-bhangarh/renders/part1.mp4 --audio ../ep01-bhangarh/vo/part1.mp3
```
