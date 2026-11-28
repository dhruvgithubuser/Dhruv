# Visual Prompt Templates: Andhera FM

**Image tool:** ChatGPT image (GPT-image) is best for keeping characters consistent from a reference
image. Midjourney v7 with `--cref` / `--sref` is the alternative. Use one tool for the whole season and don't switch.

## The golden rules
1. **Paste STYLE first, every time,** without editing it.
2. **Paste each character's DNA string word for word** (from `02-character-bible.md`).
3. **Attach the character's reference sheet** and add: *"Keep the character exactly identical to the attached reference sheet: same face, hair, clothes and proportions."*
4. Attach **one approved "style anchor" scene** (the best image you've made) to every prompt: *"Match the art style of the second attached image."*
5. Describe **one action and one emotion** per image. If a prompt describes two moments, the face drifts.
6. Never ask the image tool for text. Claude adds all text in the edit.

---

## STYLE (master, updated 28 Nov 2026 to match the user's reference images)
The user's references: flat 2D cartoon characters with bold outlines (a man on a sofa with a ghost, a
cel-shaded couple with a red-eyed ghost), set in atmospheric corridors with fog and moonlight. So the rule is:
**cartoon characters, cinematic backgrounds.** Flat-shaded characters are also easier to keep consistent and to rig for blinks and mouth movement.
```
2D animated horror cartoon still, bold clean black outlines, flat cel-shaded colours with one or two
shadow tones, expressive stylised Indian characters with large readable eyes and clear silhouettes,
placed in a moody painterly background with volumetric fog, moonlight shafts and soft film grain,
colour palette of dark blue, teal, charcoal and muted purple, warm amber for human light sources,
supernatural elements glow red, orange or pale yellow, cinematic composition, 16:9 widescreen,
no text, no logo, no watermark
```
Use the reference images **only as style guides**. Never put them, or frames from other channels, into our videos.
**Never:** `cartoon, chibi, anime, 3D render, plastic skin, oversaturated, gore, blood splatter, text`

---

## T1: Character reference sheet (make once per character)
```
[STYLE] Character model sheet on a plain mid-grey background, full body front view, side
view, three-quarter view, back view, plus three facial expression close-ups (neutral, afraid,
signature expression: [from bible]), consistent proportions, even soft lighting so details are
clear. Character: [DNA STRING]
```

## T2: Location sheet (make once per recurring location)
```
[STYLE] Establishing wide shot, [LOCATION DESCRIPTION], [time of day], no people, strong
depth with foreground, midground and background layers clearly separated, [palette accent]
```
For example, the studio: *a 1930s Lucknow kothi converted into a small radio studio, green-shaded
desk lamp, vintage microphone, analog wall clock showing 3:33, a wall of old glowing radio valves,
peeling blue walls, monsoon rain on arched windows.*

## T3: Establishing shot (each episode's new location)
```
[STYLE] Extreme wide establishing shot, [PLACE + REGION OF INDIA], [time], [weather],
[one small eerie detail], layered depth for parallax, cinematic, empty of people
```

## T4: Character scene (most frames use this)
```
[STYLE] [SHOT: wide / medium / close-up / over-shoulder / low angle], [CHARACTER DNA STRING]
[ONE ACTION] in [LOCATION], [EMOTION] expression, lit by [light source], [one supernatural
accent if any], cinematic composition, character placed on [left/right third]
```

## T5: Two-character scene
```
[STYLE] Medium shot, LEFT: [DNA A] [action A]; RIGHT: [DNA B] [action B]; in [location],
[mood], both faces clearly visible, consistent with both attached reference sheets
```

## T6: Entity reveal
```
[STYLE] [low angle / over-shoulder from victim], [ENTITY DNA], [pose], half hidden in
[fog/darkness/doorway], glowing [colour] accent, the human [DNA] in foreground frozen in fear,
no gore, dread through composition and lighting
```

## T7: Expression close-up (reaction beats)
```
[STYLE] Extreme close-up of [DNA], [specific emotion: e.g. eyes widening, breath held, tear
falling], [light on face], shallow depth, background blurred
```

## T8: Thumbnail art (text is added by Claude later)
```
[STYLE] Horror movie poster composition 16:9: [ENTITY DNA] large in upper right, glowing eyes,
[1–2 HUMAN DNA] in lower left foreground with intense terrified expression, lit from below
with [red/orange] supernatural glow, very high contrast, dark background, empty space in the
upper-left third for a title, bottom-right corner kept simple
```

## T9: Parallax layers (for limited 2D motion)
For every important frame, generate or cut out three layers:
1. **Background:** the T2/T3 location with no characters.
2. **Character layer:** the same character on a plain green (#00FF00) background, in the same pose and lighting.
3. **Foreground:** fog, branches or a doorframe edge on plain green.
Claude removes the green, then animates the camera drift, a slow push-in, the fog moving and the lights flickering.

---

## Animation moves that make still images feel alive
| Move | Used for |
|---|---|
| Slow push-in (3–6% zoom) | Tension, dialogue |
| Parallax drift between the three layers | Establishing shots |
| Light flicker (lamp or tube light) | Hospital, studio, corridor |
| Fog drift and particles | Every exterior |
| Eye glow pulse | Every entity shot |
| Camera shake (2–4 frames) | Jump moments, at most one per minute |
| Short AI image-to-video clips (Kling, Runway, Hailuo), 3–5 s | Blinks, hair moving, a head turning: at most 5 hero moments per episode |
