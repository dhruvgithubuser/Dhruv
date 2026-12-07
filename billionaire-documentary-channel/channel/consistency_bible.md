# Channel Consistency Bible: Billionaires Unfold

**This document overrides everything else.** Every long-form video and every Short follows it exactly. If a video needs to break a rule, the producer must approve that in writing first.

Why it matters: viewers and the algorithm both reward a channel that delivers the same experience at the same time every week. Viewers should recognise one of our thumbnails in a feed, recognise the voice within 3 seconds, and know the next film arrives on Saturday.

---

## 0. Visual direction v2: producer feedback, 2 Dec 2026 (this overrides the parts of §4–§5 it conflicts with)
The producer rejected v1 for being too simple and too dark. Every film from now on must be **cinematic, bright and rich**:

| Element | Rule |
|---|---|
| **Grade** | Bright, warm, colourful (golden highlights, lifted shadows). No dark "terminal" backgrounds. Drifting light leaks on every frame. Fine film grain. |
| **Text** | Never a plain text card. All on-screen statements are **CapCut-style animated captions** (Montserrat Black; words pop in with scale and blur; key word on a gold highlight block) over a blurred, moving scene image. |
| **Characters** | Cinematic reconstruction scenes (AI, disclosed with an "AI RECONSTRUCTION" tag): the subject seen **from behind, in silhouette or as hands**. Faces come only from real, credited photos. |
| **Products** | Each signature product gets a **hero reveal**: a cutout floating in a spotlight with rotating light rays, a floor reflection, a light sweep, the name and the year. |
| **Motion** | Every photo moves (zoom in or out). Real photos of people get **2.5D parallax** (subject cut from background). |
| **Transitions** | A mix of zoom-blur punch, whip pan with motion blur, white flash, light-leak burn and dissolve, chosen per shot. Never more than 2 of the same in a row. |
| **Impacts** | Key beats (numbers, verdicts, "Just Do It") get a camera punch with shake and a flash. |
| **Pacing** | A new visual every 2–4 seconds. |
| **Chapter cards** | Big glowing Roman numeral over a blurred chapter scene, title in Cinzel, place and year in italic, with a light-leak burst. |
| **Kept from v1** | Parchment maps, the Crossroads card, The Ledger, and the same chapter names and order. |

**Engine:** `projects/phil_knight_documentary/build_files/cine.py` (effects layer) and `episode2.py` (reference shot list).
**AI images:** generated locally with Segmind SSD-1B (Apache-2.0) and LCM-LoRA (OpenRAIL++), both allowing commercial use, then upscaled 2×.

---

## 1. The Voice (locked)

### 1.1 Choose once, then never change
Shortlist from the voices available through the connected vidIQ account (listed 2026-12-01). The preview links are hosted by ElevenLabs, so these appear to be ElevenLabs stock voices and should also be available directly in ElevenLabs under the same ID:

| Option | Voice | ID | Character | Fit |
|---|---|---|---|---|
| **A (recommended)** | George, warm, captivating storyteller | `JBFqnCBsd6RMkjVDRZzb` | British, male, warm resonance | Sounds like premium documentary narration and travels well across US, UK and India audiences |
| B | Brian, deep, resonant and comforting | `nPczCjzI2devNBz1zQrb` | American, male, middle-aged, deep | Best if the US is the priority market |
| C | Daniel, steady broadcaster | `onwK4e9ZLuTAKqWW03F9` | British, male, broadcast | More of a news feel, less emotional |
| D | Bill, wise, mature, balanced | `pqHfZKP75CvOlQylNhV4` | American, male, mature | Calm and authoritative |

**Action for the producer:** listen to A and B reading the same paragraph (the audition script is in §1.5), then choose one. Once chosen, write it into the **LOCKED VOICE** block below. Use that voice for every long-form video, every Short, every trailer and every community video, permanently.

```
LOCKED VOICE
Voice name:        ______________________
Voice ID:          ______________________
Tool + model:      ______________________ (e.g. ElevenLabs, model name/version)
Settings:          stability __ · similarity __ · style __ · speed __   (if the tool exposes them)
Locked on:         ______________________
Approved by:       ______________________
```

**Cost warning:** vidIQ voiceover costs up to 28 credits per 1,000 characters. A 12-minute script is about 10,500 characters, which is up to ~300 credits. The current vidIQ plan gives 150 credits a month, which is not enough for even one film. Use the same voice directly in ElevenLabs, or upgrade the vidIQ plan.

### 1.2 Delivery rules (every video)
| Rule | Value |
|---|---|
| Pace | 135–140 words per minute (long-form); 150–160 wpm (Shorts) |
| Pause after each sentence | ~0.4–0.6 s |
| Pause before a chapter card | 1.0 s |
| Silence after the turning-point line (Chapter III) | 1.5–2.0 s, with music dropped out |
| Tone | Calm, low, controlled. No "trailer voice", no hype. Struggle passages slightly slower; success passages slightly warmer, never faster |
| Emotion tags | None in narration. Let the writing carry the emotion |

### 1.3 How to generate it (prevents voice drift)
- Generate **one file per chapter** (7 files: cold open plus 6 chapters) in one session, with the same voice ID and the same settings.
- Never regenerate one sentence in isolation and splice it in. Regenerate the whole paragraph so tone and room sound match.
- Keep a `pronunciation.md` per film (for example: Onitsuka = *oh-nee-TSOO-kah*; Dhirubhai = *DHEE-roo-bhai*), and spell names phonetically in the generation text when needed.

### 1.4 Audio mix standard (identical in every video)
| Element | Target |
|---|---|
| Final master | −14 LUFS integrated, true peak ≤ −1 dBTP |
| Voiceover | Always clearly on top; around −16 LUFS short-term |
| Music under voice | Ducked about 18–22 dB below the voice; rises only in the pauses |
| Signature sounds | Same files in every video (§6) |

### 1.5 Voice audition script (use this exact text)
> In the spring of 1971, Phil Knight's company had never sold more shoes. It was also running out of money. His bank had stopped lending. His only supplier was quietly looking for someone to replace him. He had a choice to make — and almost no time to make it.

---

## 2. Upload Schedule (fixed)

### 2.1 Weekly rhythm
| Day | What | Time (IST) | Time (UTC) | US Eastern (winter / summer) | UK (winter / summer) |
|---|---|---|---|---|---|
| **Saturday** | **Long-form documentary** | **20:00** | 14:30 | 09:30 / 10:30 | 14:30 / 15:30 |
| Sunday | Community post: a poll about Saturday's film | 20:00 | 14:30 | 09:30 / 10:30 | 14:30 / 15:30 |
| **Monday** | **Short #1: "The Turning Point"** (from Saturday's film) | **18:30** | 13:00 | 08:00 / 09:00 | 13:00 / 14:00 |
| **Wednesday** | **Short #2: "The Struggle"** (from Saturday's film) | **18:30** | 13:00 | 08:00 / 09:00 | 13:00 / 14:00 |
| Thursday | Community post: thumbnail reveal or "guess the founder" for next Saturday | 20:00 | 14:30 | 09:30 / 10:30 | 14:30 / 15:30 |
| **Friday** | **Short #3: "Tomorrow"** (cold-open teaser of the next film) | **18:30** | 13:00 | 08:00 / 09:00 | 13:00 / 14:00 |

**In total, every week: 1 long-form, 3 Shorts and 2 community posts. The days and times never change.**

### 2.2 Why these slots
- **Saturday** is when viewers have time for a 12-minute film. One fixed day lets viewers form a habit, and the end screen can promise "next Saturday."
- **20:00 IST** is India's evening prime time, mid-afternoon in the UK, and morning in the US. The film has its first hours of views from India and the UK, then the whole US day ahead of it.
- **Shorts on Monday, Wednesday and Friday at 18:30 IST** keep the channel active between films. Each one links to the full documentary through the Short's "Related video" field. Friday's teaser builds anticipation for Saturday.
- **India does not use daylight saving time, so the schedule is fixed in IST.** The US and UK times move by one hour when their clocks change (US 14 Mar 2027, UK 28 Mar 2027).
- **These slots are a starting assumption, not measured data.** The channel has no analytics yet. After 8 uploads, check YouTube Studio → Analytics → Audience → "When your viewers are on YouTube". Adjust the time once if needed. Never change the day once viewers have learned it.

### 2.3 Buffer rule (this is what makes consistency possible)
- **Do not launch until 2 complete films and 6 Shorts are finished and approved.**
- Always stay 2 weeks ahead. If the buffer falls to 1 film, stop new topics and catch up. Never publish late or skip a Saturday.
- Schedule every upload in YouTube Studio as Scheduled (not published manually) at the exact time above.

---

## 3. Fixed Episode Format (every long-form film)

Every film has the same structure, the same chapter names and the same signature elements, in the same places. Only the person and the facts change.

| Timecode (12:35 film) | Segment | Fixed elements |
|---|---|---|
| 0:00–0:30 | **COLD OPEN** | One verified, dramatic moment. The subject is first seen **in silhouette**, and their face is revealed on the last line. Ends on a question. |
| 0:30–0:38 | **THE SEAL** (8-second channel intro) | A parchment sheet **unfolds** to reveal the Billionaires Unfold mark, and a gold wax seal presses down. Same music sting and sound every time. |
| 0:38–2:30 | **I · THE BEGINNING** | Always opens on **Parchment Map #1** (birthplace, with a date stamp). Childhood, family, first contact with money. |
| 2:30–4:45 | **II · THE STRUGGLE** | Struggle visual code (§5.3). Rejection, debt, failure: documented only. |
| 4:45–6:45 | **III · THE TURNING POINT** | **The Crossroads card**: a parchment card showing the decision and the 2–3 options that were open. Then 1.5–2 s of silence, then the choice. |
| 6:45–9:30 | **IV · THE EMPIRE** | Always includes **Parchment Map #2** (expansion: routes, factories, markets). Success visual code (§5.3). |
| 9:30–11:30 | **V · THE PRICE** | Controversies, mistakes, criticism, all attributed to their sources. Cool, hard light. |
| 11:30–12:15 | **VI · THE LEGACY** | Ends with **The Ledger card** (§3.2) and the final line that connects the story to the viewer. |
| 12:15–12:35 | **END SCREEN** (20 s) | Fixed layout: next film on the left, subscribe on the right. Fixed narrator line: *"Every billionaire has a beginning. Next Saturday: [Name]."* |

Allowed runtime: 11:30–14:00. Each chapter may stretch or shrink by up to 30%, but the order, names and signature elements never change.

### 3.1 Chapter cards (6 per film)
A parchment background, a Roman numeral in muted gold, and the chapter name in serif small caps. On screen for 3 s, with the page-turn sound. The template is in `brand_assets/chapter_card_template.png`.

### 3.2 The Ledger (the channel's signature device)
- At the **end of each chapter**, one handwritten ink line is added to a ledger page (2 s, with a pen-scratch sound). Examples: `1938 · Born, Portland, Oregon` · `1964 · First order: 300 pairs`.
- In Chapter VI the full ledger page is shown as a summary:
  `BORN · FIRST VENTURE · LOWEST POINT · TURNING POINT · EMPIRE · ESTIMATED NET WORTH (date, source) · THE PRICE`
- Every figure on the ledger must appear in the fact-check table, with "est." and the source and date where they apply.

### 3.3 Titles (fixed formula)
`[2–5 word hook] | The [Full Name] Story`, at most 60 characters.
Examples: `30 Days From Bankruptcy | The Jensen Huang Story` · `Betrayed by His Supplier | The Phil Knight Story`

### 3.4 Description, pinned comment and end screen
These are fixed templates (§7). Only the fields in [brackets] change.

---

## 4. Thumbnail Structure (fixed)

A wireframe is in `brand_assets/thumbnail_template.png` (1280×720).

| Zone | Rule |
|---|---|
| Background | Dark charcoal, with the story's key location softly blurred behind (era-accurate), heavy vignette |
| **Subject**, right ~40% | Chest-up, turned slightly toward the text, bronze rim light. **Shown at the age of the turning point, not their age today.** Calm, believable expression. No shocked faces. |
| **Hook text**, top-left | 2–4 words, at most 2 lines, heavy condensed sans in white, with **one key word in muted gold** (#C2A25A) |
| **Symbol object**, lower-left/centre | One object from the story (a shoebox, a chip, a fuel pump, a flat-pack box) |
| **Year tag**, bottom-left | A torn parchment strip with the turning-point year in serif, e.g. `1971`. Appears on every thumbnail. |
| **Channel seal**, top-right | A small wax-seal monogram. Never bottom-right, where YouTube puts the duration stamp. |
| Never | Fake money piles, arrows, red circles, more than 4 words, exaggerated faces, unlicensed logos, unverified numbers |

**Thumbnail text and title must not repeat each other.** The title gives the name; the thumbnail gives the emotion. Example: thumbnail "BETRAYED" + title "Betrayed by His Supplier | The Phil Knight Story" repeats the hook, so change one of them.

**Shorts:** the first frame is the cover. Use the same layout in 9:16: subject in the top half, hook text in the centre, parchment year tag at the bottom.

---

## 5. Visual Consistency

### 5.1 Characters (every film)
- One **character bible** per subject, following `character_consistency_rules.md`. Every scene must use the identity-lock block for that age stage.
- **The house look is the same across all films:** photorealistic, a 35 mm look for environments and 85 mm for portraits, the same film grain, the same skin rendering.
- **Fixed character conventions:**
  - The first appearance is always a silhouette, revealed at the end of the cold open.
  - The subject is never shown speaking invented dialogue (no lip-sync of made-up lines).
  - Supporting real people (partners, rivals) each get a short identity note, and are kept in the background or in profile unless their appearance is well documented.
  - Unnamed extras are seen from behind or out of focus, never as invented "characters".

### 5.2 Parchment maps (exactly 2 per film, always the same style)
| Element | Spec |
|---|---|
| Paper | Aged parchment (#E6D5AE base), darker burned edges, faint fibre texture |
| Land and borders | Dark-brown ink (#3B2A1E) linework; **borders and place names as they were in that year** (e.g. "Aden Colony, 1949", "Bombay") |
| Routes | Bronze ink (#A8743A), drawn on over 2–3 s with a pen-scratch sound |
| Locations | A small deep-red wax-seal pin (#6B1E1E), the only red used anywhere in the channel |
| Labels | Serif small caps; date stamp `CITY · YEAR` |
| Fixed extras | A compass rose bottom-right on every map; no modern satellite imagery |
| Camera | Slow 5% push-in; the route animates, the camera never pans quickly |
| Map #1 | Chapter I: birthplace and early life |
| Map #2 | Chapter IV: expansion, factories and markets |

### 5.3 Struggle and success visual codes (identical in every film)
| | **Struggle** (Ch. II, parts of V) | **Turning point** (Ch. III) | **Success** (Ch. IV) |
|---|---|---|---|
| Colour | 10–15% desaturated, blue shadows | Chiaroscuro: one light source, deep black | Warm gold highlights, rich browns |
| Framing | Tight, lots of negative space, subject small in frame | Close-ups and an extreme close-up of the decision object | Wide shots, skylines, factory floors, crowds |
| Motion | Static or very slow | One slow push-in to the face | Slow, rising tracking shots |
| Metaphors | Unopened letters, empty rooms, flickering lights, rain on glass | Two doors or roads (only on the Crossroads card) | Expanding skyline, full ledger, open doors |
| Music | Sparse piano or low strings | Music drops to silence, then a single sustained note | Steady pulse and a fuller theme |

### 5.4 Graphics package (same in every film)
- Date stamps: lower-left, `CITY, COUNTRY · YEAR`, muted gold serif small caps, 2 s fade.
- Figures: Inter (sans) numbers with a unit, year and "est." tag where needed, and a source line bottom-right.
- Fonts across the whole channel: one serif family (titles, chapters, maps, ledger) and one sans family (figures, thumbnail hook).

---

## 6. Sound Identity (the same files in every video)
| Asset | Use |
|---|---|
| `seal_sting.wav` | The 8-second intro (parchment unroll + wax seal + 3-note motif) |
| `page_turn.wav` | Every chapter card |
| `pen_scratch.wav` | Every ledger line and map route |
| `main_theme` | A 3-note motif that is reprised softly in Chapter VI of every film |
| Music library | 5 fixed mood beds (struggle, turning point, success, price, legacy). Reuse the same beds with variations so the channel has a recognisable sound. |

Use licensed or royalty-free music only. Keep the licence records in `audio/music/licences.md` for each project.

---

## 7. Fixed Text Templates

### 7.1 Description
```
[One-sentence hook, restating the cold-open question.]

[2–3 sentence summary of the story, no spoilers of the turning point.]

CHAPTERS
00:00 Cold open
00:38 I · The Beginning
[mm:ss] II · The Struggle
[mm:ss] III · The Turning Point
[mm:ss] IV · The Empire
[mm:ss] V · The Price
[mm:ss] VI · The Legacy

SOURCES
[Numbered source list from source_log.md]

DISCLOSURE
Some visuals in this documentary are AI-generated historical reconstructions based on documented events. They are illustrative and do not depict exact moments. Figures marked "est." are estimates; net worth figures are dated and sourced.

New documentary every Saturday · Shorts Mon/Wed/Fri
#[Name] #[Company] #BusinessDocumentary
```

### 7.2 Pinned comment
```
Which decision would you have made at the turning point: [Option A] or [Option B]? 👇
Next Saturday: [Next subject].
```

### 7.3 Shorts format (every Short)
| Spec | Value |
|---|---|
| Length | 35–55 s, 9:16, 1080×1920 |
| 0–2 s | Hook line spoken, with the same words on screen |
| Body | One moment only, with visuals and voice from the long-form film |
| Last 4 s | "The full story is on the channel." The Related video field links to the full documentary |
| Captions | Centred serif, white, key word in gold, parchment year tag at the bottom |
| Voice | The LOCKED VOICE, always |

---

## 8. Consistency QA Checklist (run before scheduling every upload)

**Long-form**
- [ ] LOCKED VOICE used throughout; no other voice anywhere
- [ ] Runtime 11:30–14:00; order: cold open → Seal → chapters I–VI → end screen
- [ ] 6 chapter cards; 2 parchment maps (Ch. I and Ch. IV); Crossroads card in Ch. III; ledger line at the end of each chapter; full ledger in Ch. VI
- [ ] Silhouette reveal at the end of the cold open
- [ ] Struggle, turning-point and success visual codes applied
- [ ] Character identity lock checked scene by scene
- [ ] Same sound files: sting, page turn, pen scratch, theme reprise
- [ ] Mix at −14 LUFS, true peak ≤ −1 dBTP
- [ ] Title follows the formula; thumbnail follows the zone rules; title and thumbnail don't repeat each other
- [ ] Description, chapters, sources and AI disclosure in place
- [ ] Scheduled for **Saturday 20:00 IST**

**Shorts**
- [ ] LOCKED VOICE; 35–55 s; hook in the first 2 s
- [ ] Caption style and parchment year tag
- [ ] Related video linked to the full documentary
- [ ] Scheduled for **Mon / Wed / Fri 18:30 IST**

## Sister channel: From The Beginning (decided 5 Dec 2026)
The producer also runs **From The Beginning** (@FromTheBeginning9). The two channels must not look or sound alike:

| | Billionaires Unfold | From The Beginning |
|---|---|---|
| Subject | The **person** and the fortune | The **brand** and its history |
| Look | Bright cinematic v2 (as in the Phil Knight film): light grade, CapCut-style motion, product hero reveals | Painted vintage oil look; thumbnail = painted founder left, product centre, cream serif brand name, gold years |
| Language | Documentary English | Slow, simple English (ESL-friendly) |
| Topics | Avoid brand-history retellings FTB has already covered | Iconic consumer brands, founders before ~1960 |

Before planning any topic, check that the other channel hasn't covered the same angle.
