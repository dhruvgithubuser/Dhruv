# Tooling Inventory (checked 2026-12-01)

Rule: never claim an asset was generated unless the tool confirms it. If a capability is missing, write the prompt or production instruction instead.

## Available now
| Capability | Tool | Notes |
|---|---|---|
| Web research and fact-checking | Web search and page fetch | Used for every claim; sources go in `research/source_log.md` |
| Script, outline and prompt writing | Claude (this session) | — |
| Packaging help | Skills: `yt-package`, `yt-seo`, `yt-chapters`, `yt-shorts`, `yt-script` | Phases 11–12 |
| Video assembly and encoding | `ffmpeg` / `ffprobe` (installed) | Can assemble stills and clips with Ken Burns moves, subtitles and audio into 1080p/24fps once assets exist |
| Image processing | ImageMagick `convert`, Python Pillow | Contact sheets, resizing, thumbnail compositing |
| Repository storage | git branch `ccr-dc253b40-xhzyf8` | Generated media should NOT be committed (size); keep text deliverables in git |

## Installed video skills (MoneyMasteryHub, free)
Installed 2026-12-01 into `~/.claude/skills/`. The code was reviewed before installing: it makes no hidden network calls and doesn't touch credentials. It only downloads from archive.org, Wikimedia, NASA and GitHub (and from Pexels, only with your own key).

| Skill | Setup | Use for this channel |
|---|---|---|
| `finance-documentary-studio` | ✅ Set up and self-test passed | **Main engine**: billionaire and company stories, charts, money counters, real photos and archive film, separate vertical Short. Its "market terminal" look must be adapted to our bronze and parchment style (see consistency_bible.md) |
| `complete-history-studio` | ✅ Set up and self-test passed | **Parchment maps** with real historical borders, chapter cards, ink-and-wash drawings: matches our Map #1 and Map #2 spec |
| `claude-footage-editor` | Copied, not set up | Cutting Shorts and captions |
| `heist-dark-history-studio`, `entire-history-studio`, `orbit-space-videos`, `engineering-failures-video`, `clipper` | Copied, not set up | Other niches, not needed for this channel |

**Doesn't persist:** the cloud container is temporary. At the start of a new session, run `bash billionaire-documentary-channel/tools/install_video_skills.sh` (it takes a few minutes) to reinstall and set up the two main studios.

## Available but blocked
| Capability | Tool | Blocker |
|---|---|---|
| AI image generation | vidIQ `image_generate`, `generate_thumbnail` | 0 credits until 2026-12-18 |
| AI image-to-video | vidIQ `generate_video` | 0 credits |
| AI voiceover | vidIQ `voiceover_generate` | 0 credits |
| AI music | vidIQ `generate_music` | 0 credits |
| Keyword / outlier / trend data | vidIQ `keyword_research`, `outliers` | 0 credits |
| Channel analytics and upload | vidIQ | Linked to a different YouTube channel; publishing is never automatic anyway |

## Not available in this environment
- No speech-to-text (whisper) for subtitle timing. Subtitles can be timed from the script at the measured narration WPM, or produced after the voiceover exists.
- No external image or video model APIs (e.g. Midjourney, Runway, Kling, ElevenLabs) are configured. If you use them outside this session, `visuals/image_prompts.md` and `visuals/video_prompts.md` are written to paste straight in.
