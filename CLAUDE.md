# Buried Chronicles · standing instructions

The YouTube channel is Buried Chronicles (@buriedchronicles26): US/UK military-history documentaries.
- **Shorts:** daily at 10:30 PM IST (17:00 UTC).
- **Long video:** every Saturday at 9:30 PM IST (16:00 UTC).

## Every Short follows the formula
Read and follow **`docs/SHORTS-FORMULA.md`** for every Short: the topic gate, the title formula, the 7-beat structure, the look and sound, SEO and "done means".
- The current topic list is `docs/buried-chronicles-30-day-plan-2027-01.xlsx` (Calendar sheet).
- If a planned topic fails the formula's topic gate, replace it with one that passes and say so.

## Hard rules
- **Never post anywhere without the owner's approval.** That covers YouTube, Instagram and Facebook. The same goes for deleting user files.
- **Music:** original score composed in code only. Never "War Trailer" (it drew a copyright claim) or any library track.
- **Facts:**
  - Fact-check everything; no invented quotes.
  - Where sources disagree, give a range or "about" and note it.
  - No AI depictions of real people.
  - No swastikas in frame, no SS units, and no Hitler or Göring photos.
- **AI thumbnail prompts:** no real faces, named people, Nazi symbols, trademarks or logos. Text is added later.
- **vidIQ:** paid tools only when the owner asks. Claiming the free daily credits is fine.
- **Privacy:** keep the owner's email and other personal details out of any external request. Web fetches use the User-Agent "BuriedResearch/1.0 (research script)". Back off politely on Wikimedia 429s.
- **Git:**
  - Work on branch `claude/mh370-documentary-video-t4koot`; commit and push there.
  - No PRs unless asked, and no model names in commits.
  - output/*.mp4 and WAVs are gitignored. Send them to the owner instead.

## Toolchain
- **New container:** run `bash tools/setup-shorts-toolchain.sh <scratchpad>`. It sets up the Remotion deps, the Kokoro voice and faster-whisper.
- **Base kit:** start a new Short by copying the latest Netflix-style project (currently `loan-short`), excluding node_modules and output. Then symlink `node_modules -> ../anglo-zulu-war-1879/node_modules`.
- **Pipeline:**
  1. Edit PHRASES in `scripts/voiceover_kokoro.py`.
  2. Write `src/Scenes.tsx` (word anchors via `wf(scene, word)`) and `src/data/photos.json`.
  3. Write `scripts/build-audio.py` (score and cues), then run `scripts/make-score.sh`.
  4. Render QA stills with `scripts/stills.mjs`.
  5. Render with `scripts/render-chunks.sh <workdir>`.
  6. QA: loudnorm, blackdetect, silencedetect.
  7. Render the cover with `remotion still … Cover`.
- **Chromium:** `/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` (or whatever `/opt/pw-browsers` holds).
- **Skill tools:** `title.py` (yt-package) and `hookscore.py` (yt-script), found with `find /root/.claude/plugins -name …`.

## Automatic next-Short prep (scheduled daily)
A daily scheduled task asks for "Buried Chronicles auto-prep". When it fires:
1. **Find the target.** Look at Shorts from today onwards, and from tomorrow onwards if it's past 6 PM IST. The target is the earliest planned Short that isn't prepared yet.
   - "Prepared" means a `docs/seo-*-short-YYYY-MM-DD.md` exists for that date, or the plan's Status says Built or Posted.
   - If the next two Shorts are both prepared, do nothing and send no notification.
2. **Prepare it fully by the formula.** Check uploads to avoid repeats. Then do the research and fact-check, score 5 hooks, and score the title. Source and license the photos. Record the voice, build the scenes, compose the score, render, and QA. Make the cover and the SEO doc.
3. **Finish up.**
   - Commit and push.
   - Set the plan's Status cell to "Built".
   - Send the MP4, cover, SRT and SEO doc with SendUserFile, status proactive.
   - Send a push notification: "Next Short ready: <title> (post <date> 10:30 PM IST)".
4. **If something blocks the build** (a tool, the network, or photos you can't license), still deliver the full plan and script, and say exactly what's missing in the notification.
