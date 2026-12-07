# Billionaires Unfold: Channel Strategy

**Tagline:** Before the billions, there was a story.
**Saved:** 6 Dec 2026 · **Status:** v1, awaiting your review

> This file replaces the earlier English, photoreal plan in `billionaire-documentary-channel/channel/`. The old research there (the Phil Knight dossier) is still useful, but its visual style and language rules no longer apply.

## 1. What the channel is
A **2D hand-drawn illustrated business documentary** channel, run from India for Indian viewers. Each film tells the real, sourced story of a founder, a brand, a company, a rivalry or an invention, from before the money to the legacy.

| | |
|---|---|
| Primary audience | India, age 16–40, Hindi-speaking, interested in business, brands, cars and founders |
| Language | Hindi-first Hinglish. Hindi sentences, English business words where Indians actually use them (brand, company, profit, loan, design, factory) |
| Title format | `Hindi Title / English Title` |
| Long-form | 1 per week, 10–15 min |
| Shorts | 1 per day, 35–60 s, 90–130 words |
| Look | One permanent 2D illustrated identity for everything (see `07_VISUAL_ASSETS/visual_style_guide.md`) |

## 2. The niche (non-negotiable)
Accepted pillars:
1. Poor-to-rich entrepreneur journeys
2. Billionaire biographies and founder stories
3. Global brand origin stories
4. Automotive company histories
5. Luxury brand origin stories
6. Technology company origin stories
7. Business rivalries
8. Business empires and expansion
9. Company rise, fall and comeback
10. Inventions, products and business decisions that created famous companies

### The topic gate (run before accepting any topic)
> **Does this topic explain a founder, billionaire, brand, company, business empire, rivalry, invention or corporate rise or fall?**
> If **no**, reject it. Never widen the niche just to find more topics.

Always rejected: random motivation, success quotes, general history with no business story, war or military documentaries, politics, crime with no business case, celebrity biographies with no business empire, AI news, stock predictions, personal-finance tutorials, generic facts and trivia.

**Edge rule:** war, politics or crime may appear only as *context inside a business story* (Ferruccio Lamborghini's wartime service as a mechanic; Daimler-Benz's forced labour in WWII). The film must never become about the war.

## 3. Story rules
- Every claim is sourced. Disputed accounts and legends are labelled as such in the narration ("Ferruccio ने बाद में ख़ुद बताया कि...", which means "Ferruccio later said that...").
- No invented quotes, conversations, figures, dates, struggles or incidents. If a line was really said, quote it with its source; if not, paraphrase and say who claims it.
- Long-form structure: Hook (0:00–0:30) → 1 Beginning → 2 Struggle → 3 First Big Idea → 4 Turning Point → 5 Building the Empire → 6 Price of Success → 7 Legacy → ending + CTA.
- Shorts: hook in the first 2 seconds, one central event, one hard fact, one turning point, and a curiosity ending. Never a motivational speech.
- No generic motivational endings. End on a historical takeaway.

## 4. Publishing rhythm (proposed, change freely)
| Format | Day and time (IST) | Why |
|---|---|---|
| Long-form | Saturday 19:00 | Weekend evening viewing in India |
| Shorts | Daily 18:30 | Before evening peak; consistent slot |

First proposed dates: Shorts from **Mon 14 Dec 2026**; Week 1 long-form **Sat 19 Dec 2026**. This leaves one week to produce the first batch. Full dates are in `05_SHORTS/shorts_calendar_30day.csv` and `04_LONG_DOCUMENTARIES/long_form_plan.md`.

**Shorts feed the long video:** each week's Shorts tell one moment from that week's long film, and the Short description links to it once it is live (Days 1–4 → Lamborghini, 5–8 → Mercedes, 9–12 → Nike, 14–15 → McDonald's).

## 5. Approval gates (nothing is published without you)
| Gate | What you approve |
|---|---|
| G1 Topic | Topic passes the niche gate |
| G2 Research | Dossier, conflicts and what will be said or avoided |
| G3 Script | Final narration |
| G4 Visuals | Character sheets and style samples |
| G5 Final | The rendered video, title, thumbnail and description, after a full human watch |

## 6. Production stack (what exists in this environment today)
| Need | Tool | Status |
|---|---|---|
| Research | Web search, Wikipedia API, official archives where reachable | ✅ (lamborghini.com is blocked from this environment) |
| Competitor scan | YouTube public search metadata via `yt-dlp --flat-playlist` (no downloads) | ✅ |
| Keyword volume and competition scores | vidIQ | ❌ 0 credits until 18 Dec 2026. Volumes are marked *unavailable*, never guessed |
| 2D image generation | Local Stable Diffusion (SSD-1B, CPU, about 3 min per image) | ⚠️ Works, but holding one consistent 2D character across 50 scenes is unreliable on this model. Treat the prompts as the deliverable; generate in a stronger 2D-capable tool and keep the reference sheets |
| 2D animation (pans, zooms, parallax, maps, timelines, charts) | Our own Python and skia engine (used for the Benz video) | ✅ |
| Hindi voiceover | Kokoro TTS (synthetic) or your own recording | ✅ / recommended: your voice |
| Publishing | Never automatic | — |

## 7. Cross-channel note (From The Beginning)
The same owner runs **From The Beginning** (@FromTheBeginning9). Two overlaps need a decision:
- **Mercedes-Benz:** FTB already has a finished Hindi Benz video (13:48, real photos plus photoreal AI scenes). Billionaires Unfold Week 2 must be a **new 2D film**. The research and most of the script can be reused, but not the visuals.
- **Hershey (Shorts Day 17):** FTB already made a Hershey Short. Use a different story angle, or swap the day.

Uploading the same video on two channels risks YouTube's "reused content" policy and splits the audience.
