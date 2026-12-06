# Character & Visual Consistency System

**Saved:** 6 Dec 2026 · applies to every film and Short. Works together with `07_VISUAL_ASSETS/visual_style_guide.md`.

## 1. The rule
A real person is drawn the **same way in every scene, every video and every Short**, changing only what history changes (age, clothes, setting). We get there with three things:
1. A **Character Bible** per person (`06_CHARACTER_BIBLES/<person>.md`).
2. A **character token**: one fixed sentence pasted into every prompt that shows that person.
3. A **reference sheet** (turnaround) generated once, approved at gate G4, then used as the image reference in every scene generation.

## 2. Likeness and honesty rules
- Likeness is built from **documented photos only**. Each bible lists its reference sources. Anything not visible in a reference is written as *"design choice"*, not as fact.
- Semi-realistic 2D, never a caricature and never photoreal. No mocking features.
- Age, hair colour, glasses and clothes must match the **year of the scene**. Each bible has an age table.
- People we have no reliable photo of (for example Clelia Monti) are shown **from behind, in silhouette or at a distance**, never with an invented face presented as theirs.
- Never put a real person in a scene that did not happen. Disputed scenes (the Enzo–Ferruccio meeting) are drawn with a visible "story frame" treatment (see §6).

## 3. Character Bible template
Every bible uses these fields:

| Field | Content |
|---|---|
| ID | `CHR_<SURNAME>_<FIRSTNAME>` |
| Role in story | One line |
| Documented basics | Birth/death, nationality, roles (sourced) |
| Reference sources | URLs to photo sets used for likeness |
| Face | Shape, nose, eyes, brows, mouth, distinctive marks |
| Hair | Colour/style per age |
| Body | Height impression, build, posture |
| Default outfit per era | Clothes and colours (within the palette) |
| Props | Objects tied to the person |
| Expression range | Allowed expressions |
| Never | Things that must not be drawn |
| Age table | Age versions with year ranges, each with its own token |
| Token | The exact sentence for prompts |
| Reference views | 5 views (below) |

## 4. Reference views (generated once per age version, approved at G4)
| # | View | Use |
|---|---|---|
| RV1 | Front, neutral, full body | Master proportions |
| RV2 | Three-quarter left, waist up | Most dialogue/acting shots |
| RV3 | Profile right, head and shoulders | Side shots, silhouettes |
| RV4 | Back three-quarter, full body | Walking into a scene |
| RV5 | Expression strip: neutral, focused, smile, anger, worry | Acting |

Sheet layout: 2560×1440, ice-blue `#EAF4FF` background, all five views in one row, name and age version in the corner (added in edit, not generated). File name: `06_CHARACTER_BIBLES/sheets/<ID>_<AGE>_sheet.png`.

**Reference sheet prompt template:**
```
2D hand-drawn illustrated business documentary animation, consistent character design, clean outlines, detailed illustrated environment, layered 2D composition, professional editorial illustration. Character turnaround model sheet of <TOKEN>. Five views in one row on a plain ice-blue background: front full body neutral, three-quarter left waist-up, right profile head and shoulders, back three-quarter full body, expression strip (neutral, focused, smile, anger, worry). Same character, same proportions and outfit in every view. <STYLE TAIL>
```

## 5. Workflow for every scene
1. Pick the age version from the bible using the scene's year.
2. Build the prompt: `PREFIX` + scene + `TOKEN` + `STYLE TAIL` (+ `NEGATIVE`).
3. Generate **with the approved sheet as an image reference** (character reference / IP-adapter / "reference image" feature of the tool used). Never generate a recurring person from text alone.
4. Check against the sheet: face shape, hair, clothes, age. Reject if any drift.
5. Log the accepted image in the scene sheet (`status = approved`).

Seeds and model versions used for each approved image are recorded in `09_EDITING/<project>/gen_log.csv` so that a scene can be regenerated the same way.

## 6. Story-frame treatment (legend and disputed scenes)
When the narration says "Ferruccio later said…" or "the story goes…", the image gets:
- a thin cream `#F5EBDD` torn-paper border around the frame,
- slightly lower saturation (−20%),
- an on-screen label added in the edit: **"कहानी के मुताबिक़ / As the story goes"**.

The viewer always knows when they are seeing a reconstruction of a disputed moment.

## 7. Recurring non-person assets
Vehicles, factories and products also get a token so they stay identical:

| Asset ID | Token |
|---|---|
| VEH_CARIOCA_1948 | small 1940s Italian farm tractor improvised from war-surplus parts, exposed engine, large rear wheels with deep treads, single seat, faded olive and grey paint |
| VEH_FERRARI_250GT_1958 | late-1950s Italian two-seat grand touring coupé, long bonnet, Pininfarina-style rounded fastback roof, oval front grille, wire wheels, deep red paint, no badge visible |
| VEH_350GTV_1963 | 1963 low Italian prototype coupé, sharp-nosed front with hidden headlamps, tapering fastback tail, six exhaust tips, metallic pale blue-grey paint, no badge visible |
| VEH_MIURA_1966 | 1966 Italian mid-engine sports coupé, very low and curved, louvred rear window cover, "eyelash" headlamp surrounds, orange paint, no badge visible |
| VEH_COUNTACH_1974 | 1974 Italian wedge-shaped sports car, sharp straight lines, scissor doors, NACA side ducts, lime-yellow paint, no badge visible |
| LOC_SANTAGATA_1963 | 1960s Italian low industrial factory with long sawtooth roof, cream walls, big glass windows, poplar trees, flat Emilian farmland |
| LOC_CENTO_TRACTOR_WORKS | late-1940s small Italian workshop yard, brick walls, stacked army-surplus engines and wheels under a tin roof |

Logos: none of these tokens draw a badge. The bull appears only as a plain illustrated bull silhouette, never the shield logo (see style guide §3).

## 8. Bibles in this folder
| File | Person | Used in |
|---|---|---|
| `ferruccio_lamborghini.md` | Ferruccio Lamborghini | W1, Shorts 1–4 |
| `enzo_ferrari.md` | Enzo Ferrari | W1, Short 2 |
| `w1_supporting_cast.md` | Giotto Bizzarrini, Gian Paolo Dallara, Paolo Stanzani, Bob Wallace, Annita Borgatti, Clelia Monti (silhouette only), Georges-Henri Rossetti (silhouette only) | W1 |

Bibles for W2–W4 (Karl and Bertha Benz, Phil Knight, Bill Bowerman, Ray Kroc, the McDonald brothers) are written in each week's research stage.
