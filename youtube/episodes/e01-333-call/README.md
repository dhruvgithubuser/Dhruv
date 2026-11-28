# E01: The 3:33 AM Call

| File | What |
|---|---|
| `01-script.md` | Full Hindi script (74 shots), the English adaptation, and Pihu's 15-field character sheet |
| `02-storyboard.md` | Every shot: start time, length, camera, image, dialogue, on-screen text, plus sound and music direction (generated) |
| `03-image-prompts.md` | 66 copy-paste image prompts plus the thumbnail prompt (generated) |
| `04-metadata.md` | Title, description, chapters, tags, pinned comment, mid-roll points, Shorts |
| `shots.py` | The single source for shots, images and timing. The render engine reads it. |
| `renders/e01_story_reel_720p.mp4` | The full-length story reel: every shot timed, subtitled and animated, with placeholders where the art will go |

## To finish the real episode
1. **Images:** generate the 66 frames in `03-image-prompts.md` and save them as `images/E01-01.png` … `images/E01-66.png`.
   Any image that exists replaces its placeholder automatically on the next render.
2. **Voice-over:** record it from `01-script.md` (Hindi). Export `vo/e01.mp3` and `vo/e01.srt`.
3. **Re-time and render:** Claude reads the SRT into `REAL_TIMINGS`, mixes the music and SFX, and renders:
   ```bash
   cd youtube/engine && FPS=30 ./render_parallel.sh ../episodes/e01-333-call/shots.py ../episodes/e01-333-call/renders/e01_final.mp4 560 4
   ```
