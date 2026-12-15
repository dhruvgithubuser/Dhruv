# Snow Reel in Kashmir — Google Flow prompts

Three clips, generated in Google Flow, then dropped into `edit.py`, which adds every
effect and transition from the reference (match cut, zoom-blur white-out, slow motion,
cut hidden in powder, freeze-frame end card).

**You are the rider:** your face + your Kashmiri outfit, at Gulmarg ski resort.

---

## Settings in Flow

| Setting | Value |
|---|---|
| Mode | **Ingredients to Video**: attach ① your face photo ② your Kashmiri outfit photo (best: one photo of you wearing it) |
| Model | Veo 3.1 **Quality** (Fast is fine for test takes) |
| Aspect ratio | **Portrait 9:16** |
| Length | 8 s per clip (the edit uses 2–5 s of each) |
| Takes | 2–4 per shot, keep the one where your face is clearest |

**Keep yourself in the middle of the frame.** The edit crops the 9:16 clip to the
reference's 4:5 shape, which trims about 14 % off the top and bottom.

**Better likeness (optional):** first make a still of each shot with Flow's image tool
(or Gemini), attaching the same two photos, then use **Frames to Video** with that still
as the first frame and the same motion prompt. Faces stay closer to you this way.

---

## Character block (paste at the start of every prompt)

> The man from the reference photo, exactly his face: dark textured hair, full dark beard,
> clear transparent rectangular glasses. He wears the traditional Kashmiri outfit from the
> reference photo: a long loose woollen pheran reaching below the knees, with tilla
> embroidery around the neckline, cuffs and front, over warm dark trousers, black
> snowboard boots, a woollen Kashmiri cap and a pashmina muffler. His face stays
> uncovered: no goggles, no face mask. Same face and outfit throughout.

(Edit the outfit words to match your real clothes: colour, cap type, embroidery.)

## Look block (paste at the end of every prompt)

> Photorealistic, shot on an action camera with an ultra-wide lens, bright overcast winter
> daylight, crisp white snow with slightly overexposed highlights, natural cool colours,
> real physics, one continuous shot with no cuts. No text, no logos, no watermark, no other
> people close to camera.

---

## SHOT 1 · The swing (used: 4.9 s)

> [Character block] Gulmarg, Kashmir, in fresh deep snow. A tall rustic swing made of two
> thick wooden log posts and a log crossbeam, with thick ropes and a wooden plank seat.
> Behind it: snow-covered wooden Kashmiri huts with sloped tin roofs, tall deodar pine trees,
> gondola cables, and white Himalayan peaks.
>
> **Camera:** completely static, placed low on the snow in front of the swing and tilted
> slightly up, with an ultra-wide lens and mild fisheye bending at the edges.
>
> **Motion:** he sits on the swing and swings toward the camera in big, high arcs. On each
> forward swing his legs stretch out and his boots rush close to the lens, his pheran and
> muffler flapping in the wind. In the last two seconds he swings fully toward the camera
> and leans his whole body forward and down toward the lens, one arm stretched out, almost
> filling the frame, laughing.
>
> [Look block]

**Must have:** the final forward lean toward the lens. That is where the edit cuts.

## SHOT 2 · The powder carve (used: about 1.5 s, slowed to half speed)

> [Character block] On a groomed snow slope in Gulmarg, Kashmir, with deodar pines and
> Himalayan peaks behind.
>
> **Camera:** an extreme low angle, almost touching the snow, with an ultra-wide action-camera
> lens and slow-motion high-frame-rate footage.
>
> **Motion:** it opens on a tight close-up of his snowboard boots and the board's edge biting
> into the snow. He rides straight at the camera and makes a hard, deep carving turn right
> in front of the lens, his body low and leaning with one hand trailing near the snow.
> A huge wave of powder sprays directly into the camera, the snow particles hang in the
> air, and the frame turns almost completely white. His pheran swings out with the turn.
>
> [Look block]

**Must have:** the board close-up at the start, and the powder hitting the lens.

## SHOT 3 · Burst out of the spray (used: 2.6 s)

> [Character block] On a wide groomed piste in Gulmarg, Kashmir, with red safety netting along the
> side, a gondola tower, a few tiny distant skiers, deodar pines and Himalayan peaks
> under a pale sky.
>
> **Camera:** a smooth gimbal follow shot at chest height, moving backward in front of him
> as he rides toward it.
>
> **Motion:** it opens inside a thick cloud of powder snow. He bursts out of the cloud and does
> a small hop with both arms thrown wide, lands, then carves left and right toward the
> camera with his arms spread like wings, pheran and muffler flowing. He smiles straight
> into the lens and ends close to the camera with his arms wide open.
>
> [Look block]

**Must have:** the opening in the snow cloud (it hides the cut) and the arms-wide finish.
That last frame becomes the freeze-frame end card.

---

## Backup lines if a take goes wrong

| Problem | Add to the prompt |
|---|---|
| Face changes or goggles appear | "his face fully visible and identical to the reference photo, wearing his clear glasses, no goggles" |
| Swing looks floaty | "heavy realistic swing physics, ropes taut, natural pendulum rhythm" |
| Snowboard turns into skis | "riding a single snowboard with both feet strapped in, no skis, no poles" |
| Pheran turns into a jacket | "a long traditional Kashmiri pheran robe, not a jacket" |
| Too much spray, can't see him | "the spray rises behind and beside him, his face stays visible until the spray reaches the lens" |

---

## Send me back

`shot1.mp4`, `shot2.mp4`, `shot3.mp4` (downloaded at the highest quality Flow offers),
plus **your Instagram handle** for the end card and, optionally, the music track.
I pick the best seconds of each take and run:

```
python3 edit.py --shot1 shot1.mp4 --shot2 shot2.mp4 --shot3 shot3.mp4 \
                --handle @yourhandle --music track.mp3 --in1 <s> --in2 <s> --in3 <s>
```

The result is 14.03 s, 1080×1378, 30 fps, timed frame for frame to the reference.
