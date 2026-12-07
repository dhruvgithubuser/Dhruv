# Week 1 long film: build

**Lamborghini: ट्रैक्टर से supercar तक / Lamborghini: From Tractors to Supercars**
Script and scene sheet: `04_LONG_DOCUMENTARIES/WEEK_01_LAMBORGHINI/` (59 scenes, 7 chapters). Status: **v2 render (motion graphics), awaiting review. Not published.**

It uses the same format as Short 01, in 16:9 at 1920×1080 and 30 fps: local 2D plates, a synthetic Hindi voice, skia animation, word-lit Hindi captions, vector maps and charts, and an original synthesised score.

## What is in this folder
| File | What it does |
|---|---|
| `gen_plates.py` | Generates the 2D scene plates locally (Segmind SSD-1B + LCM-LoRA, CPU) at 1344×768. It uses the same style block as Short 01. The canonical prompts in the scene sheet are compressed here, because SDXL reads only about 77 tokens. `--var 1` draws a second variant with a new seed. |
| `vo_long.py` | Hindi voiceover with Kokoro (`hm_psi`), a **synthetic voice**. It reads the narration straight from `scene_sheet.csv`, transliterates names and numbers so they are spoken correctly, and writes `vo.wav` and `beats.json` (scene, sentence and word timings). |
| `long01.py` | Renders the film with skia. It does Ken Burns moves on the plates; maps (Natural Earth 1:50m, public domain) for Italy–Rhodes, Italy–South Africa/Bolivia and Emilia; and chapter cards with a paper wipe. It also draws the cost-vs-price chart, the ownership pie, the evidence board, the V12 diagram, the ownership chain, the 2025 counter and the end card. Story-frame treatment marks disputed scenes, and word-by-word captions run throughout. All timings come from `beats.json`. To render a segment: `python long01.py WD t0 t1 out.mp4`. |
| `mix_long.py` | An original score that follows the scene sheet's music moods, crossfaded at section changes. Ch5 brings back the Short 01 main theme (D major, mandolin tremolo). Soft effects are added, the voice leads the mix, and the result is loudness-normalised to −14 LUFS. |
| `depth_maps.py` | Depth map per plate (Depth-Anything-V2-Small, CPU), used by v2 for 2.5D parallax. |
| `long02.py` | **v2 motion layer** on top of `long01.py`: 2.5D parallax camera moves on every plate, frosted-glass tags and name cards, kinetic Hindi text cards, flip-date cards, lens and ring call-outs, the Ferrari-vs-Lamborghini split, animated counters, bars and car cards, new chapter cards, whip/zoom/light-leak/slide transitions, dust, flares and a colour grade. `python long02.py WD events` writes the sound-cue list `events_v2.json` that `mix_long.py` uses. |
| `thumb_w1.py` | Thumbnail, 1280×720, built from the film's plates. Output and prompt: `10_THUMBNAILS/W1_LAMBORGHINI/`. |
| `plates/` | The plates used in the render (JPEG copies), for review. |

Heavy working files (WAVs, PNG plates, the raw render) live outside the repo in `/root/FinanceStudio/bu_long01/`. Scene 2 also reuses two Short 01 plates (`s1`, `s7`) from `/root/FinanceStudio/bu_short01/media/ai/`.

## Rebuild
```
W=/root/FinanceStudio/bu_long01
/root/sdvenv/bin/python gen_plates.py $W/media/ai           # plates -> pNN_0.png (copy the chosen variant to pNN.png)
/root/.finance-studio/venv/bin/python vo_long.py $W          # voice + timings
/root/.finance-studio/venv/bin/python mix_long.py $W         # score + mix
bash render_long.sh $W                                       # v1 video: 16 resumable chunks, 4 at a time, joined and muxed
/root/.finance-studio/venv/bin/python depth_maps.py $W      # v2: depth maps
/root/.finance-studio/venv/bin/python long02.py $W events   # v2: sound cues (then re-run mix_long.py)
REN=long02.py CH=chunks2 bash render_long.sh $W 16 4 $W/lamborghini_w1_v2.mp4   # v2 video
```

## How facts are kept safe on screen
- **No distances on maps.** Positions are approximate, and the maps carry no scale.
- **Scene 38, cost-vs-price chart:** labelled "illustrative · not to scale" with no figures (F20).
- **Scene 50, sales line:** marked "सांकेतिक / illustrative", with no figures (F33).
- **Scenes 48 and 51, pie:** shows 51% to Rossetti for US$600,000 in 1972, then 49% to Leimer in 1974 (F21).
- **Scene 55, ownership chain:** footnoted "as reported by one source (W1 dossier F25)".
- **Scene 56, 2025 numbers:** 10,747 cars and revenue ≈ €3.2 billion, with a source line (F26).
- **Story frames:** scenes 24, 25, 26 and 36 (the Enzo meeting, the clutch, the bull) carry a cream torn-paper border, reduced colour and the label "कहानी के मुताबिक़ / As the story goes" (F14–F16). Scene 25 has no speech bubble, so no words are put in anyone's mouth.
- **No logos, badges or trademark designs anywhere.** Cars are drawn as generic period cars.

## Labels
- On screen for the first seconds and on the end card: "2D illustration · AI-assisted · synthetic voice".
- When uploading, also tick YouTube's **Altered or synthetic content** box.
- People are drawn as 2D editorial illustrations, not realistic likenesses.

## v1 choices (7 Dec 2026)
- **Output:** `lamborghini_w1_v1.mp4`, 13 min 32 s (812 s), 1920×1080, 30 fps, −14.0 LUFS, 469 MB. It is not committed to git; rebuild it with `bash render_long.sh $W`.
- **Plates:** 47 local plates, plus two Short 01 plates (`s1`, `s7`) in scene 2. Every plate was checked on contact sheets and redrawn where it broke the era, the facts or the style.
- **Second variants used:** p08, p09 and p14 (first drafts had a modern truck, a modern backpack, and a vintage car instead of a tractor); p20, p23 and p39 (first drafts had modern skyscrapers); p34 (first draft had five engineers, but the script names three); p52 and p53 (first drafts had six wheels).
- **Scene 38:** reuses p40 with a different crop, because both p38 drafts drew a car with six wheels.
- **Scene 19 (the crash):** neither draft showed a crash, so the renderer adds an impact flash, a punch-in and a shake on the word "restaurant", and the score drops out.
- **Colour:** the model leans to neon cyan and pink, so the renderer pulls saturation down by 16% toward the BU palette.

### Weakest plates, worth replacing in a better image tool before publishing
- **p01 / scene 1 and scene 36:** labelled as the 1963 Turin prototype, but drawn as a long generic sedan, not a low coupé.
- **p14 / scene 14 ("Carioca · 1948"):** an odd hybrid vehicle with too many wheels. It reads as "built from surplus parts", but it isn't a faithful tractor.
- **p35 / scene 35 ("350 GTV · Turin 1963") and p42 / p43 (Miura):** generic period sports cars, not the real models.
- **p51 / scene 51:** two men walking; the scene is about Ferruccio alone.
- **Car shapes:** no plate shows a real Lamborghini model, and none carries a badge or logo. This is deliberate: exact assets aren't available, and logos are never invented.

## v2: motion graphics (7 Dec 2026)
Asked for after v1 review: keep the 2D documentary look, add motion graphics in the style of the first long video.
- **Output:** `lamborghini_w1_v2.mp4`, 13 min 32 s (812 s), 1920×1080, 30 fps, −14.0 LUFS, 482 MB. Not committed; rebuild with the v2 lines above. Same script, voice and timeline as v1, so chapter times are unchanged.
- **What changed:** every plate moves in 2.5D parallax; tags are frosted-glass cards; key lines become kinetic text cards; dates flip in; new chapter cards; varied transitions; sound effects re-cued to the new motion.
- **Facts on screen are unchanged from v1.** Kinetic cards only repeat narration; scene 25's card carries "कहानी के मुताबिक़ · Enzo के असली शब्द पक्के नहीं" and scene 40's quote is footnoted to dossier F28.
- **QA:** contact sheet over the whole film and a frame-difference check at all 15 chunk joins (no jumps).
