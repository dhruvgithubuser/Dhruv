# Channel Style Bible: 2D Real Horror and Mystery Documentary

This is the visual system every video and thumbnail must follow. It comes from studying AniDoc
(@anidoc28) as a genre reference. We do not copy AniDoc: we keep the format and change the look.

---

## 1. What AniDoc does (taken from their channel page, 28 Nov 2026)

| Video | Length | Views | Outlier score |
|---|---|---|---|
| When Dawood almost k*lled Balasaheb | 20:51 | 824K | **3.1x** |
| Kaise ek Garib Gaon ka Ladka Bana Baba Bageshwar | 26:16 | 155K | **2.4x** |
| Maya Dolas: Dawood Ibrahim's Biggest... | — | 145K | — |
| Kapil Dev: Hero or Fixer? | 28:23 | 121K | 1.9x |
| The Neeraj Bawana Story: Delhi ka Dawood | 23:45 | 81K | 2x |
| Sunil Sawant: Dawood Ibrahim's Killing Machine | 22:44 | 54K | — |
| Anant Singh: Winning Elections From Jail | 30:24 | 1.1K (2 hrs old) | 1.3x |
| Israel's Most Dangerous Operation (Entebbe) | 24:20 | 12K | weakest |

**What the numbers show**
- **Long videos work for this audience.** Every video is 20–30 minutes. Hindi-speaking
  viewers watch long-form documentaries all the way through.
- **Indian stories beat foreign ones.** The only non-Indian topic (Entebbe) did the worst. We
  have only one example, so treat this as a hint, but it fits the pattern.
- **Famous names drive clicks.** Every topic is tied to someone viewers already know:
  Dawood, Balasaheb, Bageshwar Baba, Kapil Dev.
- **Titles are in English (Roman script), while thumbnails are in Hindi (Devanagari script).**
  The title gets found in search; the thumbnail grabs attention.
- **Title patterns that win:**
  - `[Famous Name]: [Shocking role] | 2D Animation`
  - `[Name] Story: [Nickname] | 2D Animation`
  - `X ya Y?`, meaning "X or Y?", for example "फ़रिश्ता या शैतान?" (Angel or Devil?) and "हीरो या फिक्सर?" (Hero or Fixer?)
- **Thumbnail formula:** 2–3 huge Devanagari words at the top (one white, one red or orange), a
  semi-realistic illustrated portrait of the main person in front with 1–2 others behind, a dark
  background with orange fire and sparks, and a small gold "2D ANIMATION" tag at bottom centre.

## 2. Our version (same genre, our own look)

| Element | AniDoc | **Our channel** |
|---|---|---|
| Subject | Gangsters, politicians, famous people | Real horror: haunted places, unsolved deaths, disappearances, unexplained incidents |
| Palette | Warm orange fire and teal | **Cold moonlight teal and deep navy, with one blood-red accent** |
| Lighting | Fire glow from below | **Moonlight from the side and hard shadows** |
| Signature tag | Gold "2D ANIMATION" | **Red case-file stamp: "सच्ची घटना" (true incident) or "अनसुलझा" (unsolved)** |
| Signature element | Crowd of portraits | **One person plus the haunted place behind them** |
| Title formula | X ya Y? | **"[Place] ka sach" (the truth of [place]), "[Place] mein us raat kya hua?" (What happened at [place] that night?)** |

## 3. Master image prompt (paste at the start of every image prompt)

**Reference look (user-approved, 28 Nov 2026):** a clean 2D comic / graphic-novel illustration.
It has thick, even black ink outlines, flat colours with one soft shadow tone, realistic adult
proportions, and expressive but restrained faces. Framing is cinematic, often over-the-shoulder
or seen from behind the main subject. The background is detailed and fades into atmospheric haze,
and the palette is muted and desaturated. This look is the default output of
**ChatGPT image generation (GPT-image)**, and Ideogram can produce it too, so use one of those.

```
Clean 2D comic book illustration, graphic novel style, thick uniform black ink outlines,
flat colors with soft single-tone cel shading, realistic adult proportions, expressive
restrained faces, cinematic composition, detailed background fading into atmospheric haze,
muted desaturated palette of cold moonlit teal, slate blue and sandstone beige with one
blood-red accent, night or dusk lighting, Indian setting, serious documentary tone,
no gore, no text, 16:9 widescreen
```

**Negative prompt / avoid:** `photorealistic, 3D render, anime, chibi, cartoonish, gore, blood
splatter, text, watermark, logo, extra fingers, distorted face`

**How to keep the style the same on every video**
1. Make **one reference image** you love and save it as `style_ref.png`. Feed it to every
   generation: `--sref` in Midjourney, "Style reference" in Leonardo, or attach it in ChatGPT.
2. For any person who appears in more than one scene, make a **character sheet** first
   (front view, side view, 3/4 view on a plain background), then use it as a character reference.
3. Never change the master prompt between videos. Only the scene description changes.

**Scene prompt template**
```
[MASTER PROMPT], [shot: wide / medium / close-up / over-shoulder / top-down map],
[subject + action], [location + time], [one red accent object], [mood]
```
Example: `[MASTER], wide shot, abandoned stone fort ruins at night on a hill, Rajasthan,
a single red cloth fluttering on a broken doorway, fog at ground level, eerie silence`

## 4. Thumbnail template (locked)

```
┌──────────────────────────────────────────────┐
│  2–3 WORD HINDI HEADLINE (white + 1 red word) │  ← top 30%, heavy Devanagari font
│                                              │
│   [haunted place,          [main subject,    │
│    dark, foggy]             lit by moonlight,│
│                             looking at viewer]│
│                                              │
│            [ red stamp: सच्ची घटना ]          │  ← bottom centre, always the same
└──────────────────────────────────────────────┘
```
- Font: **Rozha One** or **Khand Bold** (free on Google Fonts), with a 6px dark outline and a
  rough texture
- Words: at most 3 large ones, plus an optional small question line underneath
- Always one face (a person or a silhouette) and one place
- Keep the bottom-right corner empty, because YouTube puts the duration badge there

## 5. Video length and structure

AniDoc proves that 20–30 minutes works for Hindi audiences. Start at **10–12 minutes**, which
is quicker to make, unlocks mid-roll ads, and is enough to learn what works. Move to 15–20
minutes once retention holds.

| Time | Section | Visuals |
|---|---|---|
| 0:00–0:30 | Hook: the most disturbing fact first | Close-up, red accent, quick cuts |
| 0:30–1:00 | Promise: "Aaj hum jaanenge..." ("Today we'll find out...") | Map zoom to the location |
| 1:00–3:00 | Background: place, people, era | Wide shots, date stamps |
| 3:00–7:00 | The incident, told in order | Character scenes, slow push-ins |
| 7:00–9:00 | Investigation: theories, evidence, newspaper clippings | Highlighted documents, case-file board |
| 9:00–10:30 | Twist or open question | Return to the opening image |
| 10:30–end | What is true today, plus a call to subscribe | The place as it is now, end screen |

Aim for one new image every **4–6 seconds**, about 120–150 images for a 10-minute video.
The animation is slow camera moves, parallax layers, light flicker, fog and particles.

## 6. Production pipeline

1. **Claude:** cited research, then the script with retention beats (`yt-script`)
2. **Claude:** a scene list with timing and one image prompt per scene (`documentary-explainer-video`)
3. **You:** generate the images with the master prompt and the style reference
4. **Voice:** ElevenLabs (Hindi), or record your own voice. A real voice builds trust and
   lowers the risk under YouTube's mass-produced content policy
5. **Claude:** animation in code (camera moves, maps, date stamps, captions), then a rendered MP4
6. **Claude:** title and thumbnail text (`yt-package`), plus description and tags (`yt-seo`)

## 7. Safety rules
- Name real people only when court records or major news outlets back the claim. Use
  "allegedly" for anything not proven.
- No gore, no images of real victims, and no faces of private individuals.
- Show sources on screen and list them in the description.
