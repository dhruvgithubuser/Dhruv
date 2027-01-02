# The Buried Chronicles Short Formula (v1 · from 1 Jan 2027)

Every Short follows this formula. It comes from the channel's own data, 44 Shorts to 27 Dec 2026. The median Short gets 420 views. What did better:
- British Empire stories: 2.3×.
- Myth-buster titles: 1.8×.
- Stories about one eccentric person: 1.6×.

The top five were: The Unkillable Soldier (5.7×), Napoleon's coffin (3.2×), Mad Jack Churchill (3.1×), Rorke's Drift (3.0×) and Petrov (3.0×).

> **One remarkable person (or one strange object) + a twist the viewer can't guess + real archival proof, in 55–65 seconds.**

---

## 1. Topic gate (all five must be yes)
1. **One** named person or one strange object at the centre. Not "the battle of X" in general.
2. A **twist** you can say in one sentence ("He was wounded 9 times and never quit", "Yamamoto never said it").
3. **US or UK** (British Empire and Commonwealth count). The priority order is British Empire, then the American Revolution and early America, then the Cold War, then WW2 US/UK.
4. **Real proof exists:** public-domain or CC photos, a document, a verifiable number or quote.
5. **Not a repeat:** check the channel's uploads. No more than 2 Shorts on the same event in any 7 days.

**Don't make:** POV Shorts (0.4×), animal heroes (the pigeon got 103 views), long runs on one event (the Pearl Harbor run averaged 0.9×), cuts from the Saturday long video, invented quotes, AI images of real people.

## 2. Title formula
`[Name or object] + [unexpected verb or twist] + (Year)`. Examples: *"Michael Caine Nearly Died in the Korean War (1952)"*, *"America Rents a Base in Cuba for $4,085 a Year"*.
- At most 55 characters, with the subject in the first 40.
- A year or number in every title.
- At most 1 all-caps word.
- No hashtags in the title.
- It must score **at least 94** on `title.py`.

**Cover text:** 1–3 words that don't repeat the title (title.py `--thumb`). Put a big number or one-word verdict over the strongest real photo.

## 3. The 7-beat structure (about 140–150 spoken words, 55–60 s, plus 3 s brand)

| # | Beat | Time | What's said | What's on screen |
|---|---|---|---|---|
| 1 | **HOOK** | 0–3 s | The twist as a flat fact, plus an open question. At most 15 words. Write 5 and keep the best `hookscore.py` result. | The strongest real photo, a punch-in and flash, and a TypeStamp with the year |
| 2 | **WHO / WHERE** | 3–10 s | Name, place, date in one breath. | NameCard, date stamp, parchment map pin |
| 3 | **STAKES** | 10–22 s | Why it should have gone wrong: 2 specific facts with numbers. | 2–3 photos, a BigNum counter |
| 4 | **THE TURN** | 22–38 s | What he or she actually did: the surprising decision or action. | Fast cuts every 2–3 s; map arrow if there's movement |
| 5 | **PROOF** | 38–48 s | The real document, quote or figure that proves it. Name the source. | REAL DOCUMENT or photo, highlighted line, Source credit |
| 6 | **PAYOFF** | 48–56 s | Answer the hook explicitly in one line, plus the consequence. | TitleCard with the payoff phrase |
| 7 | **LOOP + BRAND** | 56–60 s (+3 s) | The last line leads back into the first, or asks the comment question. | BrandEnd: "BURIED CHRONICLES / History Never Truly Disappears." |

Rules:
- One idea per beat.
- Never "subscribe" in the narration.
- No channel intro.
- Every number on screen must match the research.

## 4. Look and sound (same every time)
- **Style:** the Netflix real-photo kit (latest copy: `loan-short`). 1080×1920, 30 fps, a new shot every 2–3 s. Moves are cut, whip, flash, glitch and dip. Letterbox, grain and a parchment map, used once or twice.
  - The Vox kit (`loan-vox`) is for planned A/B tests only, at most 1 Short in 7.
- **Photos:** public domain or CC, each tagged REAL PHOTO / PAINTING / MAP / REAL DOCUMENT / PHOTO · TODAY with a credit. No swastikas in frame, no SS, and no Hitler or Göring photos.
- **Captions:** word by word, keywords highlighted gold. Keep the band at y≈1180–1400 clear.
- **Voice:** Kokoro am_michael 0.8 + am_onyx 0.2, speed 1.15, with the hook line slightly faster.
- **Music:** an original score composed in code (`build-audio.py`), mixed under the voice with sound effects on the cuts. Never "War Trailer" or any library or commercial track.
- **Master:** −14 LUFS (±1), true peak ≤ −1 dBTP, no black frames over 0.3 s, no silence over 1.2 s. The brand card must be fully visible.

## 5. SEO formula
- **Title:** as above.
- **Hashtags:** exactly 3: `#[Person or Event] #[Theme] #History` (or `#WW2`).
- **Description:**
  1. Line 1 repeats the hook with the primary keyword.
  2. 2–3 factual sentences.
  3. The tagline "Buried Chronicles: history never truly disappears."
  4. The 3 hashtags.
  5. Photo and music credits, and the sources.
- **Tags:** 12–16, primary keyword first.
- **Pinned comment:** one question ("Hero or reckless?").
- **Upload settings:** Altered/synthetic content: **Yes** (AI voice). Upload the .srt captions. Set the latest long video as the Related video.
- **Schedule:** 10:30 PM IST (17:00 UTC).

## 6. Done means
For each Short:
1. The MP4 is in `output/<keyword-title>.mp4`.
2. The .srt and `cover-*.jpg` sit with it.
3. There's a `docs/seo-<slug>-short-YYYY-MM-DD.md` file with the title score, hook scores, sources, accuracy notes and a thumbnail prompt that's safe for ChatGPT or Google Flow.
4. The QA numbers are recorded.
5. It's committed and pushed, and the files are sent.

Nothing is ever posted to YouTube or any social platform without the owner's approval.
