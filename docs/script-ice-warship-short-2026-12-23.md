# Buried Chronicles · Short · Wed 23 Dec 2026 · Weird War Tech #1
## "The Ice Warship That Stopped a Bullet (WW2)"
Topic from the daily plan (Wed 23 Dec): **Project Habakkuk and pykrete**. Built in the Buried Chronicles master format.
Upload: **10:30 PM IST** (17:00 UTC). Length: **55–60 s**, 1080×1920, 30 fps.

---

## 1 · YT skills analysis

### yt-viral: demand and competition (public YouTube search, 22 Dec)
| Views | Length | Channel | Title |
|---:|---:|---|---|
| 1,655,736 | 3:08 | Simple History | Ice Ship (Secret Weapon of WWII) |
| 1,395,099 | 7:59 | RealLifeLore | The Insane Plan to Build an Aircraft Carrier Out of Ice |
| 402,404 | 10:39 | Hydraulic Press Channel | How Strong is Pykrete? Hydraulic Press Test! |
| 377,848 | 12:45 | Dark Docs | The WW2 Aircraft Carrier Made of Ice - Operation Habakkuk |
| 357,921 | 8:17 | Drachinifel | HMS Habakkuk - Guide 113 |
| 191,450 | 10:05 | Megaprojects | Project Habakkuk: The INSANE Aircraft Carrier Made From Ice |
| 19,917 | 0:25 | MrYoshiYoshi | Oversimplified - Pykrete *(best Short, a meme clip)* |

**What this tells us:**
- Demand is proven: several long videos on this topic passed **1M views**.
- **No proper documentary Short on it exists.** The best Short is a 25-second meme with 20K views, so the Shorts lane is open.
- The angle that travels best is **"can ice stop a bullet?"** The Hydraulic Press test got 402K and the Mountbatten pistol scene is the most retold moment.
- The trend fit is "Weird War Tech": the gas-mask bazooka Short got 322K views in one day.

### yt-script: hooks, scored with hookscore.py
| Score | Hook |
|---:|---|
| **55 WORKABLE ✅** | You're out of steel, and U-boats are winning the Atlantic. Britain's fix? A warship made of ice. Could ice stop a bullet? |
| 47 | You're losing the Atlantic and you're out of steel. So why not build an aircraft carrier out of ice? |
| 44 | You're out of steel and losing the Atlantic. Britain's answer: an aircraft carrier made of ice. And it almost happened. |
| 41 | In 1943, Britain planned a warship made of ice. Not covered in ice. Made of it. |
| 34 | Britain's top admiral fired a pistol at a block of ice. The bullet bounced back. |

**Why the winner works:**
- It uses the "you're in their shoes" formula: the viewer gets the stakes (no steel, losing the war at sea).
- Then the absurd fix (ice).
- Then a question the video answers in the revelation (the bullet).

### yt-package: titles, scored with title.py, plus a uniqueness check on YouTube
| Score | Title | Same title on YouTube |
|---:|---|---:|
| **84 ✅** | **The Ice Warship That Stopped a Bullet (WW2)** | **0** |
| 80 | They Shot the Ice. The Bullet Bounced Back. (1943) | — |
| 80 | The Ice Aircraft Carrier That Sank in a Canadian Lake (1943) | — |
| 80 | Why Britain Wanted a Warship Made of Frozen Wood Pulp | — |
| 80 | Britain Tried to Build an Aircraft Carrier Out of Ice (1943) *(the spreadsheet's title)* | **10, crowded** |

**Thumbnail text:** **IT BOUNCED BACK**. It doesn't repeat any word of the title, so the title and thumbnail each add something.

---

## 2 · Script (≈160 words · about 55 s of narration + 5 s brand ending)

Narrator: the same deep documentary voice as every episode (see voice direction below).
`/` marks a short breath pause and `//` a dramatic pause.

| # | Time | Section | Narration |
|---|---|---|---|
| 1 | 0:00–0:07 | **HOOK** | You're out of steel, / and U-boats are winning the Atlantic. // Britain's fix? / A warship made of **ice**. // Could ice stop a bullet? |
| 2 | 0:07–0:14 | **SETTING** | It's 1942. / German submarines hunt convoys in the mid-Atlantic, / where Allied planes can't reach. / Ships are going down by the hundreds. |
| 3 | 0:14–0:20 | **STORY** | Inventor Geoffrey Pyke has an idea: / a floating airfield, made of ice. / Code name: **Habakkuk**. |
| 4 | 0:20–0:27 | **STORY** | In Canada, they test a thousand-ton model on Patricia Lake. / But plain ice is too weak. |
| 5 | 0:27–0:33 | **STORY** | So scientists freeze water with wood pulp. / **Pykrete.** / Stronger than ice, / and slower to melt. |
| 6 | 0:33–0:44 | **REVELATION** | August 1943. The Quebec Conference. / Lord Mountbatten draws a pistol / and fires at plain ice. / It shatters. // Then he fires at the pykrete. // The bullet **bounces off**. |
| 7 | 0:44–0:50 | **CONCLUSION** | But the costs kept climbing, / and long-range planes closed the Atlantic gap. / Habakkuk was dropped. |
| 8 | 0:50–0:55 | **ENDING** | The test model was left to melt. // What remains still lies at the bottom of Patricia Lake. |
| 9 | 0:55–1:00 | **BRAND** | *(no narration: music sting)* BURIED CHRONICLES · History Never Truly Disappears. |

**Pronunciation, written phonetically for the voice model:**
- Habakkuk → "HAB-uh-kuk"
- Pyke → "pike"
- pykrete → "PIKE-reet"
- Mountbatten → "mount-BAT-en"

---

## 3 · Fact check (every line sourced; disputed points left out or softened)

| Line | Claim | Status |
|---|---|---|
| 2 | U-boats in the mid-Atlantic "air gap", out of land-based aircraft range | ✅ the standard account of the Battle of the Atlantic |
| 2 | "Ships going down by the hundreds" in 1942 | ✅ Allied merchant losses in 1942 ran to over 1,000 ships |
| 3 | Geoffrey Pyke of Combined Operations proposed a giant ice carrier; code name Habakkuk | ✅ Wikipedia; 99% Invisible |
| 4 | A test model on Patricia Lake, Jasper, Alberta: 60 × 30 ft, about 1,000 tons, kept frozen by refrigeration | ✅ Wikipedia; Gizmodo |
| 4 | The model was **plain lake ice**, which proved too weak | ✅ UCL Goodeve history; Wikipedia (Pykrete). **The script does not claim the model was pykrete.** |
| 5 | Pykrete = ice plus wood pulp (about 14% pulp by weight); stronger than ice and slower to melt | ✅ Wikipedia (Pykrete); UCL |
| 6 | At the Quebec Conference (Aug 1943), Mountbatten shot plain ice (it shattered), then pykrete (the bullet rebounded) | ✅ Wikipedia; Defense Media Network; Cabinet magazine. ⚠️ **Not used:** the claim that the ricochet grazed a named admiral's leg. Sources disagree on who it was. |
| 7 | Dropped over rising costs, and because long-range aircraft and other means closed the gap | ✅ Wikipedia |
| 8 | The model was left to melt; its remains lie at the bottom of Patricia Lake | ✅ Wikipedia (an underwater plaque marks it) |
| — | Churchill's bath story | ⚠️ **Left out.** It's Mountbatten's own story, and Goodeve disputes it. |
| — | Size of the full design (2 million tons, 2,000 ft) | ⚠️ **Left out.** Sources give conflicting figures. |

---

## 4 · Voiceover direction (the channel's voice)

- **Voice:** Kokoro, the same narrator blend and EQ chain as the Arnhem, NUTS and Truce Shorts. Deep, mature male documentary narrator in neutral English.
- **Pace:**
  - About 2.9 words per second.
  - Hook at speed 1.08 (urgency); body at 1.12–1.15.
  - The revelation line is slower, with a 0.5 s pause before "The bullet bounces off."
- **Delivery by section:**
  - Hook: tension, as a question.
  - Setting: calm and informative.
  - Story: rising.
  - Revelation: controlled pause, then a low, firm line.
  - Ending: quiet, final.
- **Mix:** voice at −14 LUFS integrated. Music ducks 8 dB under speech. The voice must always stay clear.

---

## 5 · Scene-by-scene editing plan (CapCut + Premiere Pro)

**Rules for every scene:**
- Images are real archival photos, tagged **REAL PHOTO** with a credit, unless marked **RECONSTRUCTION**.
- Reconstructions never show a real person's face.
- "Scale" means a CapCut keyframe (Video → Basic → Scale) or Premiere Motion → Scale.

| # | Time | Visual (real image first) | Camera / zoom | CapCut | Premiere (Lumetri) | Transition | SFX | Caption / title |
|---|---|---|---|---|---|---|---|---|
| 1a | 0:00–0:03 | REAL PHOTO: an Atlantic convoy or a U-boat on the surface (IWM / US Navy, public domain) | Slow push 100→120%, slight drift right | Keyframes start and end; film grain overlay 15%; camera shake on "ice" (manual: Position ±8 px over 4 frames) | Exposure −0.3, Contrast +15, Saturation 50, Temp +8 | Hard cut in | Low drone, sea wind, hit on "ice" | **YOU'RE OUT OF STEEL** |
| 1b | 0:03–0:07 | RECONSTRUCTION: a giant ice carrier at sea (prompt A) | Pull back 125→100% to reveal scale | Mask reveal (linear wipe) under the carrier | Same grade; Highlights −20 | Whip pan (manual: Position X −1080 px over 4 frames plus motion blur) | Whoosh plus ice creak | **A WARSHIP MADE OF ICE** |
| 2 | 0:07–0:14 | **PARCHMENT MAP**: North Atlantic, convoy routes in gold, the "AIR GAP" shaded red between the air cover circles | Full map, then zoom 100→140% into the mid-Atlantic gap | Map labels typewriter-on; red gap pulses twice | Map stays warm parchment (Temp +15) | Film burn (overlay, Screen blend) | Paper rustle, radio static, distant depth charge | Title: **NORTH ATLANTIC · 1942** |
| 3 | 0:14–0:20 | REAL PHOTO: Geoffrey Pyke portrait (verify licence; if it can't be cleared, use a TypeStamp card with no face) | Slow push 105→120% on the eyes | Name card slides in | B&W, Contrast +20 | Flash cut (2 white frames at 40%) | Typewriter clacks | **GEOFFREY PYKE · INVENTOR** · then **CODE NAME: HABAKKUK** stamp in red |
| 4 | 0:20–0:27 | **PARCHMENT MAP**: zoom from Britain across to Canada, then Jasper, Alberta, with a gold dot on **PATRICIA LAKE**; then REAL PHOTO of Patricia Lake (today, CC licence) | Map zoom 100→220%; photo drifts left | Pin drop plus a ripple ring on the lake | Photo labelled PHOTO · TODAY, Saturation 70 | Dip to dark (6 frames) | Wind, crack of ice on "too weak" | **PATRICIA LAKE, ALBERTA · 1943** · **1,000 TONS** |
| 5 | 0:27–0:33 | RECONSTRUCTION: a pykrete block, with wood fibres visible in the ice (prompt B) | Macro push 110→135% | Text "ICE + WOOD PULP = PYKRETE" builds piece by piece | Cool highlights (Temp −10 in highlights only) | Glitch (2 frames, subtle) | Freezer hum, crystalline chime on "Pykrete" | **PYKRETE** big; small text "STRONGER · SLOWER TO MELT" |
| 6a | 0:33–0:38 | REAL PHOTO: the Quebec Conference, August 1943 (Churchill, Roosevelt, Mackenzie King on the Citadel terrace; public domain) | Slow pull 120→100% | Date stamp types on | Sepia grade, Contrast +18 | Cut | Low string swell | **QUEBEC · AUGUST 1943** |
| 6b | 0:38–0:44 | RECONSTRUCTION: a hand with a service pistol, two blocks on a table, no faces (prompt C) | Push 100→130%, **punch-in +8% on each shot** | Camera shake plus white flash on both shots; slow-mo feel (hold 4 frames) | Crush blacks, Highlights −25 | Flash white (2 frames) | Gunshot, glass-shatter on "shatters", **ricochet whine** on "bounces off", then a low boom | **IT SHATTERS** → **IT BOUNCED BACK** (gold) |
| 7 | 0:44–0:50 | REAL PHOTO: a long-range Liberator over the Atlantic (USAAF/RAF, public domain) | Horizontal track left to right | Red "CANCELLED" stamp on "dropped" | Grade back to sepia | Whip | Engine pass-by, stamp thud | **HABAKKUK: CANCELLED** |
| 8 | 0:50–0:55 | RECONSTRUCTION: the dark lake bed with a decayed timber frame under the water (prompt D) | Very slow push 100→112%, slight vertical drift down | Underwater light rays (overlay at 20%) | Desaturated blue-green, Exposure −0.5 | Slow cross-dissolve (15 frames) | Muffled underwater tone, single piano note | **STILL AT THE BOTTOM OF PATRICIA LAKE** |
| 9 | 0:55–1:00 | Charcoal card | Text tracking tightens | Gold line draws, text fades up | — | Fade from black | Brand sting (brass plus timpani) | **BURIED CHRONICLES** · *History Never Truly Disappears.* |

### Reconstruction prompts (for an image/video tool; label every one RECONSTRUCTION on screen)

**A, Ice carrier at sea:**
- Image prompt: *"Cinematic wide shot of an enormous flat-topped aircraft carrier made of grey-white ice, North Atlantic, 1943, heavy overcast, rough dark sea, small WWII escort ships alongside for scale, muted sepia and charcoal grade, film grain, photorealistic, 9:16 vertical, no people visible."*
- Video prompt: *"Slow aerial pull-back revealing the ice carrier's full length, waves breaking on its sides, light snow, 5 seconds."*

**B, Pykrete block:**
- Image prompt: *"Macro photograph of a cut block of frozen ice mixed with pale wood fibres, cloudy texture with visible pulp strands, laboratory bench 1940s, cold light, shallow depth of field, sepia-teal grade, 9:16."*
- Video prompt: *"Slow macro push-in across the block surface, frost forming at the edges, 4 seconds."*

**C, The pistol demonstration (no faces):**
- Image prompt: *"Close-up of a gloved hand holding a WWII British service revolver aimed at two blocks of ice on a polished wooden table, 1943 conference room, dramatic side light, no faces visible, cinematic, 9:16."*
- Video prompt: *"Handheld micro-shake, muzzle flash, the clear ice block shatters; second shot, chips fly from the cloudy block but it holds, 5 seconds."*

**D, Lake bed remains:**
- Image prompt: *"Underwater view of a mountain lake bed, decayed wooden beams and rusted fittings half-covered in silt, beams of light from the surface, blue-green murk, calm, documentary realism, 9:16."*
- Video prompt: *"Very slow drift forward over the timbers, floating particles, 5 seconds."*

### Final export
- Format: H.264 MP4, 1080×1920, 30 fps, 9–10 Mbps, AAC 192 kbps, −14 LUFS.
- QA before upload: no black frames, captions spelled correctly, and every REAL PHOTO / RECONSTRUCTION label present.

---

## 6 · SEO package

**Title:** The Ice Warship That Stopped a Bullet (WW2)

**Description (first two lines show in search):**
> In 1943 Britain planned an aircraft carrier made of ice, then Lord Mountbatten shot at it in front of the Allied chiefs. This is Project Habakkuk and pykrete, the frozen wood pulp that bullets bounced off.
>
> Out of steel and losing the Battle of the Atlantic, Britain listened to inventor Geoffrey Pyke: build a floating airfield from ice. A 1,000-ton test model was built on Patricia Lake in Canada, and pykrete (ice mixed with wood pulp) proved far stronger than plain ice. So why was it never built, and what is still at the bottom of the lake?
>
> Weird War Tech #1 · Buried Chronicles: history never truly disappears.
>
> Images: archival photographs (public domain, credited on screen); scenes marked RECONSTRUCTION are illustrations, not archival footage. Map: Buried Chronicles.
> Sources: Wikipedia "Project Habakkuk" and "Pykrete"; UCL Chemistry history of C. F. Goodeve; 99% Invisible; Defense Media Network.
>
> #WW2 #History #MilitaryHistory

**Tags:**
project habakkuk, pykrete, ice aircraft carrier, ice ship ww2, habakkuk aircraft carrier, mountbatten pykrete, geoffrey pyke, patricia lake, battle of the atlantic, ww2 secret weapons, weird ww2 inventions, british military history, ww2 history short, buried chronicles

**Hashtags (3):** #WW2 #History #MilitaryHistory

**Pinned comment:** "Would you have trusted a warship made of ice? ❄️ Next in Weird War Tech: the balloon bombs Japan sent across the Pacific."

**Related video link:** the Battle of the Atlantic / U-boat video when one exists. Until then, link the Christmas Truce Short (same week, so views flow between them).

**Thumbnail / cover prompt:**
> *"Vertical 9:16 cinematic cover. A massive translucent block of cloudy ice on a dark wooden table, a bullet visibly embedded and deflected with frozen chips in mid-air, a faint silhouette of a giant ice aircraft carrier in fog behind it. Charcoal background, muted sepia and steel-blue grade, film grain. Bold condensed white text top-third: 'IT BOUNCED BACK', 'BACK' in muted gold. Small red tag 'WEIRD WAR TECH #1'. No faces, no logos, high contrast at small size."*

---

## 7 · Sources
- Project Habakkuk: https://en.wikipedia.org/wiki/Project_Habakkuk
- Pykrete: https://en.wikipedia.org/wiki/Pykrete
- UCL Chemistry, Goodeve and pykrete: https://www.chem.ucl.ac.uk/resources/history/people/goodeve_cf/pykrete.html
- 99% Invisible: https://99percentinvisible.org/article/project-habbakuk-britains-secret-ice-bergship-aircraft-carrier-project/
- Defense Media Network: https://defensemedianetwork.com/stories/project-habakkuk-breaks-the-ice-at-the-quebec-conference
- Cabinet magazine: https://cabinetmagazine.org/issues/7/collins.php
- Gizmodo: https://gizmodo.com/5985335/winston-churchills-plan-to-fight-nazis-with-massive-aircraft-carriers-made-from-ice
