# BILLIONAIRES UNFOLD: production workspace
*Before the billions, there was a story.*

A Hindi-first, 2D hand-drawn illustrated business documentary channel. Nothing in this folder gets published without your explicit approval (gates G1–G5 in `00_CHANNEL_STRATEGY/channel_strategy.md`).

## First execution command: status (6 Dec 2026)
| # | Stage | Output | Status |
|---|---|---|---|
| 1 | Structure | the folders 00–13, WEEK_01–04 and DAY_01–30 | ✅ |
| 2 | Strategy | `00_CHANNEL_STRATEGY/channel_strategy.md` | ✅ awaiting review |
| 3 | 2D style guide | `07_VISUAL_ASSETS/visual_style_guide.md`, `palette_swatches.png` | ✅ awaiting review |
| 4 | 30-day Shorts calendar | `05_SHORTS/shorts_calendar_30day.csv`, `01_TOPIC_DATABASE/master_production_tracker.csv` | ✅ awaiting review |
| 5 | Four long-form plans | `04_LONG_DOCUMENTARIES/long_form_plan.md` (plus `plan.md` in each week) | ✅ awaiting review |
| 6 | Keyword database | `02_KEYWORD_RESEARCH/keyword_database.csv` | ✅ volumes **unavailable** (vidIQ has 0 credits until 18 Dec 2026) |
| 7 | Competitor notes | `03_COMPETITOR_RESEARCH/competitor_notes.md` | ✅ |
| 8 | Character and visual consistency system | `06_CHARACTER_BIBLES/` (system, Ferruccio, Enzo, W1 supporting cast) | ✅ awaiting G4 (likeness to be checked against reference photos) |
| 9 | W1 research dossier | `04_LONG_DOCUMENTARIES/WEEK_01_LAMBORGHINI/research_dossier.md`; source copies in `13_SOURCE_ARCHIVE/lamborghini/` | ✅ awaiting G2 |
| 10 | W1 script and scene prompts | `WEEK_01_LAMBORGHINI/script_hinglish.md`, `scene_sheet.csv` / `.md` (59 scenes, about 12:18) | ✅ awaiting G3 |

## After stage 10
| Stage | Output | Status |
|---|---|---|
| Shorts Days 1–4 (Lamborghini week) | `05_SHORTS/DAY_01…04/short.md` | ✅ approved |
| Shorts Days 5–8 (Mercedes-Benz week) | `05_SHORTS/DAY_05…08/short.md`; research `04_LONG_DOCUMENTARIES/WEEK_02_MERCEDES/research_brief_shorts.md`; cast `06_CHARACTER_BIBLES/w2_benz_cast.md`; sources `13_SOURCE_ARCHIVE/mercedes/` | ✅ awaiting review |
| W1 long film video | `09_EDITING/LONG_W1/` build scripts, render script and plates; video v1 (13.5 min, 1920×1080) kept outside git | ✅ v1 rendered, awaiting review. Not published |
| Short 01 video (Day 1) | `09_EDITING/SHORT_01/` build scripts and plates; video v1 (58 s, 1080×1920) kept outside git | ✅ v1 rendered, awaiting review. Not published |

All Shorts scenes are in one sheet, `05_SHORTS/shorts_scenes.csv`, built by `05_SHORTS/build_shorts.py`.

Shared prompt blocks and character tokens live in `07_VISUAL_ASSETS/prompt_blocks.py`, used by both the long-form and Shorts builders.

## Not done yet (next stages, after your review)
- Shorts scripts for Days 9–30.
- SEO packages and thumbnails.
- Character reference sheets and scene images (prompts are ready).
- Voiceover, animation and edit for Shorts 02–30 (Short 01 v1 and the W1 long film v1 are done).

## How to edit the W1 script and scenes
Edit `WEEK_01_LAMBORGHINI/build_scenes.py` and run `python3 build_scenes.py`. This regenerates the script, the CSV and the scene markdown together, so they never drift apart.
