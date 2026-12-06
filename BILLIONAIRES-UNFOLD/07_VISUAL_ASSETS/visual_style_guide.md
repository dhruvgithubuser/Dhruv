# Billionaires Unfold: Permanent 2D Visual Style Guide (LOCKED)

**One identity for every long video, Short and thumbnail:** 2D hand-drawn illustrated business documentary animation.
If an asset could be mistaken for 3D, a photo, live action, anime or a different cartoon style, it is rejected.

## 1. Mandatory prompt blocks
Paste these into **every** image prompt (prefix first, then the scene, then the character token, then the negative block).

**PREFIX (always first):**
```
2D hand-drawn illustrated business documentary animation, consistent character design, clean outlines, detailed illustrated environment, layered 2D composition, professional editorial illustration
```

**STYLE TAIL (always after the scene description):**
```
semi-realistic illustrated characters, controlled dark-charcoal ink outlines of medium even weight, flat colour fills with two-step cel shading and soft painted gradients in the background only, muted editorial palette anchored on sky blue #4DA8DA, ice blue #EAF4FF, royal blue #2F6FED, crimson accent #E63946, cream #F5EBDD and charcoal #202124, warm consistent key light from the upper left, subtle paper grain texture
```

**NEGATIVE (when the tool supports it):**
```
3D render, CGI, photorealistic, photograph, live action, stock footage, anime, manga, chibi, stick figure, cartoon caricature, exaggerated proportions, plastic shading, lens flare, bokeh, depth-of-field blur, text, watermark, logo, signature, extra fingers, deformed hands
```

**ANIMATION PROMPT RULE (always first in an image-to-video prompt):**
```
Animate the existing 2D illustration only. Keep the exact drawing style, outlines, colours and character design. No 3D conversion, no camera parallax that reveals new geometry, no photorealism.
```

## 2. Palette
| Token | Hex | Role |
|---|---|---|
| Sky blue | `#4DA8DA` | Skies, modern-era backgrounds, map water, positive data |
| Ice blue | `#EAF4FF` | Thumbnail backgrounds, cards, light UI panels |
| Royal blue | `#2F6FED` | Primary brand accent: titles, timeline line, highlight boxes |
| Crimson red | `#E63946` | Conflict accent: rivalry, loss, crash, "NO" stamps. Max ~10% of a frame |
| Cream | `#F5EBDD` | Paper, historical scenes, documents, map land |
| Dark charcoal | `#202124` | Outlines, text, night, shadows |

**Era adaptation (the only allowed palette shift):**
| Era | Shift |
|---|---|
| Before 1930 | Push toward cream and sepia; blues desaturated about 30% |
| 1930–1970 | Warm cream plus muted sky blue |
| 1970–2000 | Full palette with slightly warmer reds |
| 2000–today | Full palette, crisp sky and ice blue |

Line style, shading and character design **never** change between eras.

Swatch sheet: `07_VISUAL_ASSETS/palette_swatches.png`

## 3. Drawing rules
- **Characters:** semi-realistic proportions (7–7.5 heads tall), recognisable likeness built from documented photos, no caricature. Locked by each person's Character Bible in `06_CHARACTER_BIBLES/`.
- **Outlines:** charcoal `#202124`, medium even weight; thinner for distant objects. No sketchy or rough lines.
- **Shading:** flat fill + one cel shadow + one highlight on characters; softer painted gradients on skies and backgrounds only.
- **Light:** key light from the upper left in every scene, unless the story needs night or interior lamp light.
- **Backgrounds:** detailed and period-correct. Factories, offices and HQs are shown **isometric (30°)** in establishing shots, and eye-level for character scenes.
- **Vehicles and products:** illustrated, never traced from photos. Must match the documented model and year (checked against the dossier).
- **Logos and trademarks:** never invent or redraw a company logo. Use plain wordmark text in our own font, or an illustrative object (a bull silhouette, not the Lamborghini shield). Show real logos only as official approved brand assets, with a trademark note in the SEO package.
- **Text in images:** never baked into generated images. All text is added in the edit (it stays correct and readable).

## 4. Layers (for parallax)
Every scene is delivered as separate layers so the 2D camera can move:
```
L0 sky / far background → L1 mid background (buildings, hills) → L2 set (room, road, factory floor)
→ L3 characters / vehicles → L4 foreground props (frame edges) → L5 FX (dust, smoke, light rays)
```
Parallax speed ratio: L0 0.2 · L1 0.4 · L2 0.7 · L3 1.0 · L4 1.3. Never move a layer in a way that reveals an unpainted area.

## 5. Motion grammar (2D only)
| Move | Spec |
|---|---|
| Slow push-in | 100% → 108–112% over the shot, ease-in-out |
| Pull-out reveal | 115% → 100% |
| Pan | Max 8% of frame width per 4 s |
| Character acting | Blink, head turn, hand gesture, walk cycle; small and in character |
| Environment | Moving clouds, smoke, vehicle drive-bys, factory belts, flickering lamps |
| Punch-in (impact) | +6% in 0.15 s, settle in 0.3 s, on a key word only |
| Cut rhythm | New shot every 3–6 s; hold 6–8 s on emotional beats |

Transitions: hard cut (default), whip pan (place or time jump), illustrated paper wipe (chapter change), match cut on shape (tractor wheel → car wheel), white flash (only on big reveals; max 1 per minute).

## 6. Information graphics (same 2D look)
- **Maps:** cream land, sky-blue water, charcoal borders, royal-blue route line drawn on with a small illustrated vehicle at its head, city pins with crimson dots. Note "present-day borders" when relevant.
- **Timelines:** horizontal royal-blue line, year nodes pop in, cream cards.
- **Charts:** flat bars and lines in royal blue; crimson for decline; numbers count up. The source is shown under each chart.
- **Document and quote cards:** cream paper card, charcoal text, royal-blue highlight, "Source:" line underneath.
- **Chapter cards:** ice-blue background, chapter number in royal blue, Hindi title in charcoal, years in crimson.

## 7. Typography (added in the edit, never generated)
| Use | Font |
|---|---|
| Hindi text | Mukta ExtraBold / SemiBold |
| English headlines | Montserrat Black |
| Small labels and sources | Poppins SemiBold |

All are free Google Fonts (OFL licence).

## 8. Formats
| Output | Size |
|---|---|
| Long-form | 1920×1080, 16:9, 30 fps |
| Shorts | 1080×1920, 9:16, 30 fps. Re-compose the scene; never crop a 16:9 frame |
| Long thumbnail | 1280×720 |
| Shorts cover | 1080×1920; keep text in the centre 1080×1350 |

## 9. Visual QC (each scene)
- [ ] Clearly 2D illustrated: no 3D, photo, anime, stick figure or other cartoon style
- [ ] Prefix and tail used; palette respected
- [ ] Character matches the Bible: face, hair, clothes, age for that year
- [ ] Period-correct vehicles, clothes, buildings and products
- [ ] No invented logos or baked-in text
- [ ] Layers separated for parallax
