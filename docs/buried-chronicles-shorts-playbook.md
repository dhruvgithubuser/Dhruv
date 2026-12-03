# Buried Chronicles: Shorts playbook (standing rules from 3 Dec 2026)

The creator's instruction on 3 Dec 2026 was: "For the upcoming, keep the things same. Follow the above recommendation." Every new Short follows these rules unless the creator says otherwise. The reasoning is in `docs/channel-audit-2026-12-03.md`. The reference build is `niihau-short/` (the 3 Dec re-cut).

## Format

| Rule | Spec |
|---|---|
| Length | **40–50 s** (never over 60 s) |
| Frame 0 | The **most recognisable image** of the story, full-bleed (a real photo when one exists: the Arizona, a famous face, the event itself), with a **hard zoom-in from frame 0** (scale 1.0 → about 1.3 over 2 s) and a headline punch-in (creator's instruction, 3 Dec) |
| Headline on frame 0 | A gold **"POV:"** tag plus **3–5 words** in 2 lines (white line plus a red box with a gold border), fully visible from frame 0 with no fade-in |
| First spoken line | Starts with **"POV:"** (creator's instruction, 3 Dec), e.g. "POV: You survived. Then you went back." About 2 s in total, with the key phrase landing by about 1.1 s |
| Captions | Hidden during the hook line (the headline already says it), then word-by-word, up to 4 words per chunk |
| Ending | **Replay loop**: the last line runs into the first line ("…All because of one" → "Pearl Harbor pilot. Wrong island."), and the last frame is the frame-0 image plus headline, zoomed back out to the exact frame-0 framing. Tail ≤ 0.2 s, music fade ≤ 1 s |
| Call to action | **No spoken call to action, no end card, no follow pill.** The question goes in the pinned comment |
| Visuals | Real archival photos (labelled REAL PHOTO / MUSEUM) plus AI dramatized stills with depth parallax (labelled DRAMATIZED RECONSTRUCTION), maps from Natural Earth, stamps and counters |
| Audio | Kokoro narration (am_michael/am_onyx blend), SFX under the voice, the creator's own "War Trailer" track as the bed (never generated music), −14 LUFS, true peak ≤ −1.5 dBTP |
| Accuracy | Every fact verified. No invented quotes. Where sources conflict, the script states only what they agree on |
| QA | ffmpeg-skill `check.py --platform shorts` and `--platform reels` pass, 0 frame-timing gaps, BT.709 tagged, contact sheet reviewed |

## Topics and titles

- **Lane:** US WW2 on 5 of 7 days. At most one UK or other topic a week, and never two non-US topics in a row.
- **Topic test, before scripting** (yt-viral data, or public search results when vidIQ has no credits): a famous name or event the viewer recognises in the first second, or an absurd or stark-number claim.
- **Title:** ≤ 60 characters, a number, date or name, linted with `yt-package/title.py` (target 90+). The cover text says something the title doesn't (≤ 3 words where possible).
- **Hashtags:** 3–5, spelled correctly, with a space before each `#`.

## Posting (fixed; do not change)

- **Shorts:** every day at **10:30 PM IST** (12:00 PM ET / 9:00 AM PT / 5:00 PM UK), scheduled in YouTube Studio.
- **Long video:** every **Saturday at 9:30 PM IST** (11:00 AM ET / 4:00 PM UK).
- **From 8 Mar 2027** (US daylight saving starts): Shorts at 9:30 PM IST and long videos at 8:30 PM IST, which keeps the same US times.
- **Review:** once, after 4 weeks (Studio → Audience → "When your viewers are on YouTube").

## After posting

- **Pinned comment:** the question, with A/B options.
- **Related video:** the matching long video, or the newest Pearl Harbor video.
- **After 48 h:** log views and "Viewed vs swiped away" in the calendar sheet. The target is ≥ 70% viewed.
- **Never** delete and re-upload a flopped Short, post 2–3 a day to catch up, or buy views or subscribers.
