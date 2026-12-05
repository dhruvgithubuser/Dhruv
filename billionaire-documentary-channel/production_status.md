# Production Status

_Last updated: 2026-12-01_

## Current state
| Item | Status |
|---|---|
| Current phase | **Film 1 (Phil Knight) v2 cinematic cut: finished, awaiting producer review** (`final/final_video_v2.mp4`) |
| Current topic | **T01, Phil Knight (Nike)**: approved by the producer ("proceed with the first video") |
| Approval status | ⏳ Waiting for the producer's review of the finished film (final QA gate) |

## Channel foundation
| Deliverable | Status |
|---|---|
| `channel/channel_identity.md` | ✅ Draft v1 |
| `channel/storytelling_rules.md` | ✅ Draft v1 |
| `channel/visual_style_bible.md` | ✅ Draft v1 |
| `channel/character_consistency_rules.md` | ✅ Draft v1 |
| `channel/master_topic_database.csv` | ✅ 20 topics, scored and ranked |
| `channel/phase1_topic_proposals.md` | ✅ Full topic cards and top-5 recommendation |
| `channel/tooling_inventory.md` | ✅ What the pipeline can and cannot generate right now |
| `projects/_TEMPLATE/` | ✅ Folder skeleton to copy for each documentary |
| `channel/consistency_bible.md` | ✅ **Master rules** for voice, upload schedule, episode format, thumbnails, maps, characters and sound |
| `channel/brand_assets/` | ✅ Templates: thumbnail, chapter card, ledger card, parchment map style sheet |
| `channel/content_calendar.xlsx` | ✅ Weekly calendar (Saturdays), posting schedule (long-form, Shorts, community posts), production tracker, topic bank |
| `channel/channel_name_options.md` | ⏳ Round 2 name options; waiting for the producer's choice |

## Per-project tracker
Copy this block for each approved project.

| Stage | Status | Approved by producer? |
|---|---|---|
| Research dossier | ✅ `projects/phil_knight_documentary/research/` (53 facts checked) | — |
| Outline | ✅ Merged into the script (the producer asked to proceed straight to the video) | — |
| Character bible | ✅ Real photos only (no AI likeness) | — |
| Full script | ✅ 1,259 words, `writing/final_script.txt` | Pending review |
| Scene breakdown | ✅ `build_files/episode.py` (about 120 shots) | — |
| Image prompts | Not needed: real public-domain and free-licence photos used | — |
| Image generation | Not needed for v1 | — |
| Image-to-video prompts / generation | Parchment maps rendered as animated clips | — |
| Voiceover | ✅ Free Kokoro `am_michael` (10:30) | Voice not yet locked |
| Editing | ✅ `final/final_video.mp4`: 10:31, 1080p30, −14 LUFS | Pending review |
| Thumbnail and title | ✅ Concepts in `publishing/upload_package.md` | Pending |
| Publishing package | ✅ Description, chapters, tags, pinned comment | Pending |
| Quality assurance | ✅ Automated checks passed (duration, loudness, frame review); human review items in `publishing/upload_package.md` | Pending |
| Publish | Never automatic: needs explicit producer approval | — |

## Approval gates (the pipeline stops at each one)
1. Topic approval (Phase 1) ← **we are here**
2. Outline approval (Phase 3), before the full script is written
3. Final QA sign-off (Phase 13), before anything is uploaded

## Locked schedule
- Long-form: **every Saturday, 20:00 IST** (14:30 UTC)
- Shorts: **Mon / Wed / Fri, 18:30 IST** (13:00 UTC)
- Community posts: Sun and Thu, 20:00 IST
- Planned launch: Sat 9 Jan 2027 (placeholder). Needs 2 films and 6 Shorts finished first; film 1's final cut is due 26 Dec 2026

## Open blockers
- **Voice not yet chosen:** pick George (recommended) or Brian, then fill in the LOCKED VOICE block in `consistency_bible.md` §1.1
- ✅ **Channel name chosen: Billionaires Unfold** (@BillionairesUnfold). Still to do: claim the handle, then make the logo, banner and 8-second intro
- **Voiceover cost:** about 300 vidIQ credits per film, against 150 credits a month on the current plan. Use ElevenLabs directly with the same voice, or upgrade
- **vidIQ has 0 credits** (renews 2026-12-18; 150 credits per cycle on the current plan). Until then: no keyword/outlier data, and no image, video, voiceover, music or thumbnail generation through vidIQ.
- **The vidIQ account is linked to a different YouTube channel** ("Toon Tales Ki Duniya"), not this documentary channel. Connect the documentary channel before using channel analytics or publishing tools.
