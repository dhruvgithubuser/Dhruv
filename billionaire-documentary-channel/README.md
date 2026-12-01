# Billionaire Documentary Channel: Production Workspace

Cinematic, long-form (10–15 min) documentaries about real entrepreneurs and the business empires they built.

- **Start here:** `production_status.md`
- **Format rules (master):** `channel/consistency_bible.md`
- **Schedule:** `channel/content_calendar.xlsx`. Long-form every Saturday 20:00 IST; Shorts Mon/Wed/Fri 18:30 IST
- **Channel rules:** `channel/` (identity, storytelling, visual style, character consistency, topic database, tooling)
- **New documentary:** copy `projects/_TEMPLATE/` to `projects/<person_name>_documentary/`

## Pipeline (13 phases, with approval gates)
1. Topic approval ⛔ gate
2. Research dossier
3. Outline ⛔ gate
4. Character bible
5. Full script
6. Scene breakdown (35–60 scenes)
7. Image prompts
8. Image-to-video prompts
9. Voiceover
10. Editing plan
11. Thumbnail and title
12. YouTube publishing package
13. Quality assurance ⛔ gate. Never published without producer approval.

## Project layout
```
projects/<person>_documentary/
  research/     research_dossier.md, source_log.md, fact_check.csv, biography_timeline.md
  writing/      outline.md, script_v1.md, final_script.md
  characters/   character_bible.md, age_progression.md, reference_assets/
  visuals/      scene_breakdown.csv, image_prompts.md, video_prompts.md, generated_images/, generated_video/
  audio/        voiceover/, music/, sound_effects/
  editing/      edit_timeline.csv, subtitles.srt, editing_instructions.md
  publishing/   title_options.md, thumbnail_prompts.md, description.md, chapters.md, tags.md
  final/        final_video.mp4, final_thumbnail.jpg
```

Large media (`generated_images/`, `generated_video/`, `audio/`, `final/`) is git-ignored. Keep it in cloud storage.
