# Gurez: The Mountain Moved (3D)

A 111 s vertical documentary (1080×1920, 30 fps), fully 3D and rendered from code with three.js on the real terrain of the Tulail valley.

- `deliverables/gurez-3d.mp4`: the film, with small burned-in captions and a soft English subtitle track
- `deliverables/gurez-3d.srt`: the same captions as a file
- `SOURCES.md`: where each statement comes from, and what is illustrative

## Rebuild
```
npm i
python3 pipeline/geo.py && python3 pipeline/bake.py   # terrain, imagery, light maps (results are committed in data/)
node scripts/render.mjs stills 2.8,57,93 out/x.jpg     # quick look at any times
node scripts/render.mjs final                          # 3330 frames, resumable, about an hour on 4 CPU cores
python3 pipeline/mix.py                                # narration, score, effects at -14 LUFS
bash scripts/encode.sh && bash scripts/inspect.sh out/gurez-3d.mp4
```
Every frame is a pure function of time (`window.seek(t)` in `src/film.js`), cued from the narration's word times in `src/clock.json`.
`ORDER=t1,t2 node scripts/render.mjs stills 1 out/x.jpg` checks that a frame is identical whatever was drawn before it.
