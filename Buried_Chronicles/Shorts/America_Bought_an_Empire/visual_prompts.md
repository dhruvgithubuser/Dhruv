# Visual prompts: America Bought an Empire for $20 Million

Generated locally with Realistic Vision 5.1 + LCM (576x1024, 9:16), then turned into moving shots with depth parallax (`project/scripts/parallax.py`). Every AI shot is labelled "DRAMATIZED RECONSTRUCTION" on screen. Flags, maps, money figures and all text are drawn in code, never generated, so there is no AI gibberish text.

**Shared style suffix:** `, cinematic film still, 1898 historical period drama, 35mm lens, muted sepia bronze charcoal and dark olive palette, dramatic sunlight and deep shadows, subtle film grain, photorealistic`

**Negative prompt:** `text, letters, words, numbers, writing, signature, watermark, logo, flag, modern clothing, modern building, modern weapon, car, airplane, jet, painting, illustration, cartoon, anime, 3d render, cgi, woman, deformed, disfigured, extra limbs, extra fingers, cropped body, blurry, lowres, gore, duplicate, two heads`

## e02_fleet (Scene 2)
- **Prompt:** 1898 American navy steel cruisers with tall smokestacks firing their guns across Manila Bay at dawn, thick white gunsmoke over the water, burning Spanish warships in the distance, tropical coastline, wide shot, cinematic film still, 1898 historical period drama, 35mm lens, muted sepia bronze charcoal and dark olive palette, dramatic sunlight and deep shadows, subtle film grain, photorealistic
- **Lens/angle:** wide, 24mm, low over the water
- **Camera:** slow pan right
- **Framing:** 9:16, subject in the central safe area

## e03_paris (Scene 3)
- **Prompt:** an elegant 1898 Paris diplomatic salon lit by candles and a chandelier, a long table covered with papers and inkwells, older gentlemen with beards in black frock coats and white collars seated around it, dark wood panels, serious mood, wide shot, cinematic film still, 1898 historical period drama, 35mm lens, muted sepia bronze charcoal and dark olive palette, dramatic sunlight and deep shadows, subtle film grain, photorealistic
- **Lens/angle:** wide, 35mm, eye level
- **Camera:** slow push in
- **Framing:** 9:16, subject in the central safe area

## e04_quill (Scene 3)
- **Prompt:** close-up of an old gentleman's hand with a white cuff holding a feather quill pen over a blank parchment document with a red wax seal, candlelight on a wooden desk, shallow depth of field, cinematic film still, 1898 historical period drama, 35mm lens, muted sepia bronze charcoal and dark olive palette, dramatic sunlight and deep shadows, subtle film grain, photorealistic
- **Lens/angle:** macro close-up, 85mm, shallow depth of field
- **Camera:** push in
- **Framing:** 9:16, subject in the central safe area

## e05_rebels (Scene 4)
- **Prompt:** full body, a line of Filipino revolutionary soldiers in 1898 wearing striped blue and white cotton uniforms and wide straw hats, holding rifles, standing at the edge of a tropical forest beside bamboo huts, proud and determined, golden sunlight, cinematic film still, 1898 historical period drama, 35mm lens, muted sepia bronze charcoal and dark olive palette, dramatic sunlight and deep shadows, subtle film grain, photorealistic
- **Lens/angle:** full body, 35mm, low angle
- **Camera:** slow push
- **Framing:** 9:16, subject in the central safe area

## e06_chair (Scene 4)
- **Prompt:** an empty wooden chair at the end of a long negotiation table in a candlelit 1898 Paris salon, papers and inkwells on the table, gentlemen in black frock coats out of focus at the far end, symbolic, dramatic light, cinematic film still, 1898 historical period drama, 35mm lens, muted sepia bronze charcoal and dark olive palette, dramatic sunlight and deep shadows, subtle film grain, photorealistic
- **Lens/angle:** medium, 50mm, down the table
- **Camera:** push toward the empty chair
- **Framing:** 9:16, subject in the central safe area

## e07_manila (Scene 5)
- **Prompt:** full body, American soldiers in 1899 wearing blue flannel shirts, khaki trousers and brown campaign hats, holding rifles, standing guard on a dusty street in old Manila with Spanish colonial stone buildings and a church tower, tense dusk light, cinematic film still, 1898 historical period drama, 35mm lens, muted sepia bronze charcoal and dark olive palette, dramatic sunlight and deep shadows, subtle film grain, photorealistic
- **Lens/angle:** full body, 35mm, street level
- **Camera:** slow push
- **Framing:** 9:16, subject in the central safe area

## e08_battle (Scene 5)
- **Prompt:** Filipino soldiers in striped uniforms and straw hats firing rifles from a trench behind bamboo barricades, gunsmoke drifting, palm trees, 1899 Philippine war, dramatic action, no blood, cinematic film still, 1898 historical period drama, 35mm lens, muted sepia bronze charcoal and dark olive palette, dramatic sunlight and deep shadows, subtle film grain, photorealistic
- **Lens/angle:** medium wide, 35mm, behind the barricade
- **Camera:** push in, shake on gunfire
- **Framing:** 9:16, subject in the central safe area

## e09_dawn (Scene 6)
- **Prompt:** sunrise over Manila Bay in 1898, old sailing ships and steamships at anchor, a distant Spanish colonial city skyline with church domes, golden light through morning haze, calm and hopeful, cinematic film still, 1898 historical period drama, 35mm lens, muted sepia bronze charcoal and dark olive palette, dramatic sunlight and deep shadows, subtle film grain, photorealistic
- **Lens/angle:** wide, 24mm, from the shore
- **Camera:** slow pull out
- **Framing:** 9:16, subject in the central safe area

## Motion graphics (code, `project/src/Scenes.tsx`)
- **Philippines map:** Natural Earth 1:50m coastline on a dark navy chart; a Manila pin; the islands tint gold → red → blue (independence → Spain → America).
- **"$20,000,000" counter:** red, counts up with an impact sound.
- **World strip:** arcs drawn from Spain to the Philippines, Puerto Rico and Guam.
- **Key-phrase banners:** TREATY OF PARIS · THE PHILIPPINES · NO FILIPINO REPRESENTATIVES · A NEW EMPIRE.
- **Philippine flag:** waving (blue, red, white triangle, sun with 8 rays, 3 stars) on "free".
- **End card:** BURIED CHRONICLES.
