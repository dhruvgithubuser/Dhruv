# Character Consistency Rules

> Where this file and `consistency_bible.md` disagree, **`consistency_bible.md` wins**. It fixes the chapter names, timings, schedule, thumbnail layout, map and ledger devices for every video.

Character consistency is mandatory across every scene of every documentary.

## 1. Before any visual is generated
Create `projects/<subject>/characters/character_bible.md` with these 16 fields:
1. Full name
2. Historical period
3. Age range for each major timeline
4. Facial structure
5. Eye color (only where reliably known — otherwise "not reliably documented; keep dark/neutral consistently")
6. Hair color, hairstyle, hairline
7. Facial hair
8. Skin tone (accurate, never lightened or darkened for style)
9. Body type and height impression
10. Distinctive physical features
11. Clothing style per period
12. Typical accessories
13. Posture and body language
14. Emotional expression range
15. Reference image description(s) with source
16. Visual continuity rules

Only use details established by photographs or reputable sources. Do not invent scars, moles, eye colors or heights.

## 2. Age-progression profiles
Create a separate locked profile per life stage in `age_progression.md`:
- **A — Childhood** (≈8–12): period-accurate childhood clothing and environment.
- **B — Early career** (≈20–30): recognisable features preserved; documented hairstyle.
- **C — Business expansion** (≈35–50): same identity; hairstyle/clothing changed only where references support it.
- **D — Later life**: documented ageing; same recognisable identity.

Age changes must be intentional and documented. Never derive a child version from an adult reference without an explicit age-transformation instruction.

## 3. Identity lock (in every prompt)
Every image or video prompt must include, verbatim from the bible, the identity block for the relevant profile and must preserve:
facial proportions · eye shape · nose structure · jawline · recognisable characteristics · period hairstyle · body proportions.

Never write "same man as before." Always paste the full identity block.

## 4. Reference assets
Folder: `projects/<subject>/characters/reference_assets/`
- `photos/` — reference photographs with a `sources.md` listing origin and licence
- `approved/` — generated reference portraits approved by the producer (front, 3/4, profile per age stage)
- `character_bible.md`, `age_progression.md`, `negative_prompt.txt`

If the image tool supports reference images, attach the same approved reference for every scene of that age stage. If not, use the identical text identity block.

## 5. Character prompt template
```
MAIN CHARACTER: [Full name]
AGE: [Age in this scene] — PROFILE [A/B/C/D]
IDENTITY: [Exact identity block from character bible]
HISTORICAL PERIOD: [Year, location]
CLOTHING: [Period-accurate clothing from bible]
ACTION: [Specific action]
EMOTION: [Subtle, believable expression]
ENVIRONMENT: [Accurate historical setting]
CAMERA: [Shot type, lens impression, movement]
LIGHTING: [Cinematic lighting]
STYLE: Photorealistic cinematic historical documentary, natural skin texture, realistic proportions, authentic period details, subtle film grain, physically plausible lighting.
CONTINUITY: Preserve the approved character identity, facial structure, hairstyle, age, clothing and proportions for this specific timeline.
NEGATIVE PROMPT: Different face, inconsistent facial structure, modern clothing in historical scenes, distorted hands, extra fingers, plastic skin, exaggerated expressions, cartoon appearance, random accessories, inaccurate age, inconsistent hairstyle, duplicated people, artificial facial symmetry.
```

## 6. Continuity QA checklist (per scene, before approval)
- [ ] Correct age profile used
- [ ] Face matches approved reference (eyes, nose, jaw, hairline)
- [ ] Hair and facial hair match period
- [ ] Clothing matches period and previous scene where continuous
- [ ] Hands correct (five fingers, natural pose)
- [ ] No anachronistic objects
- [ ] Supporting characters consistent with their own mini-bibles
