# Short 01 (Day 1, Mon 14 Dec 2026, 18:30 IST): build

**Ferrari को चुनौती देने वाला आदमी / The Man Who Challenged Ferrari**
Script: `05_SHORTS/DAY_01/short.md` (approved). Status: **v1 render, awaiting review. Not published.**

## What is in this folder
| File | What it does |
|---|---|
| `gen_images.py` | Generates the 2D scene plates locally (Segmind SSD-1B + LCM-LoRA, CPU), two variants per scene. The SDXL text encoder reads only ~77 tokens, so the canonical prompts in `05_SHORTS/shorts_scenes.csv` are compressed here (style first, then subject, then palette). |
| `vo.py` | Hindi voiceover with Kokoro (`hm_psi`), a **synthetic voice**. Writes `vo.wav` and `beats.json` (sentence and word timings). |
| `short01.py` | Renders the 1080×1920, 30 fps video with skia: Ken Burns on the plates, the Emilia map, the cost-vs-price chart, the ownership pie, word-by-word captions and the end card. All timings come from `beats.json`. |
| `mix.py` | An original synthesised score (Italian-flavoured strings and mandolin-style tremolo, D major) that drops out on the last line, plus soft effects; voice-led mix, loudness-normalised to −14 LUFS. |
| `plates/` | The plates used in the render (JPEG copies), for review. |

Heavy working files (WAVs, PNG plates, the raw render) live outside the repo in `/root/FinanceStudio/bu_short01/`.

## Rebuild
```
W=/root/FinanceStudio/bu_short01
/root/sdvenv/bin/python gen_images.py $W/media/ai          # plates (skips existing files)
/root/.finance-studio/venv/bin/python vo.py $W              # voice + timings
/root/.finance-studio/venv/bin/python mix.py $W             # score + mix
/root/.finance-studio/venv/bin/python short01.py $W         # video
ffmpeg -i $W/video.mp4 -i $W/mix.wav -c:v copy -c:a aac -b:a 192k -shortest short01_v1.mp4
```

## On-screen facts and their sources (W1 dossier)
| On screen | Fact ID |
|---|---|
| 1963, Sant'Agata factory near Maranello (map: positions approximate, no distance shown) | F10; map is illustrative |
| Giotto Bizzarrini, worked on the Ferrari 250 GTO | F17 |
| 1964, 350 GT; 13 customers; each sold at a loss (chart marked "illustrative · not to scale", no figures) | F20 |
| 1966 Miura (shown at Geneva, March 1966) | F22 |
| Ferruccio's share: 1972 → 49%, 1974 → 0% | F21 (51% to Rossetti in 1972, remaining 49% to Leimer in 1974) |

## Labels and rules applied
- On screen for the first 6 s and on the end card: "2D illustration · AI-assisted · synthetic voice". When uploading, also tick YouTube's **Altered or synthetic content** box.
- No logos, badges or trademark designs anywhere; plates were prompted with "no badge, no logo" and checked frame by frame.
- People are drawn as 2D editorial illustrations, not realistic likenesses.

## v1 choices (6 Dec 2026)
- Plates used: s0 = variant 1, s1 = v1, s2 = v1, s4 = v1, s5 = v0, s6 = v1 with the second car painted out, s7 = v0 (re-prompted: the first s7 pair had a beard and looked too old; the first s6 pair showed a modern supercar or four cars).
- Weakest plates, worth replacing in a better image tool before publishing: **s5** (labelled "350 GT", but drawn as a generic 1950s coupé) and **s6** (labelled "Miura", but a generic 1960s coupé, not the Miura's low mid-engine shape).
- Output: `short01_v1.mp4`, 58.5 s, 1080×1920, 30 fps, −14.1 LUFS. It is not committed to git (56 MB); rebuild with the commands above.
