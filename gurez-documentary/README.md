# Gurez: The Mountain Moved

An 86 s vertical (1080x1920, 30 fps) motion-graphics documentary on the avalanche at Gund Gul Sheikh, Tulail Valley, on 27 December 2026.
Every frame is drawn in code (Remotion, React, TypeScript, GSAP, Canvas 2D, WebGL). No stock footage, photographs or AI-generated images.

Finished film: `deliverables/gurez-the-mountain-moved.mp4` (captions burned in, plus an English subtitle track), and `.srt`.

    npm install
    npm run studio                      # scrub the film
    python3 pipeline/mix.py             # rebuild public/audio/mix.wav
    node scripts/render.mjs preview     # 540x960 check
    node scripts/render.mjs final       # master
    bash scripts/inspect.sh out/gurez-final.mp4
    node scripts/sheet.mjs out/x.jpg 8 0.3 35.5 36 36.5   # contact sheet of chosen seconds

## Where things are

| Requested module | File |
|---|---|
| SnowParticleSystem, AvalancheSimulation, CameraController, ParchmentMap, LocationZoom, KineticTypography, AtmosphericFog, MountainParallax | `src/engine/` under the same names |
| AudioTimeline | `pipeline/mix.py` (reads the same word times as the picture) |
| SceneTransition | `active()` and hand-offs in `src/Film.tsx`; scroll, dissolve and white-out in `src/scenes/` |
| Master timeline | `src/timeline.ts`, described in `TIMELINE.md` |
| Map data build | `pipeline/` |

Facts, conflicts between reports, and data credits are in `SOURCES.md`.

Raw library sound effects (`audio/sfx/`) are not committed, since this repository is public. Rendering needs only the committed
`public/audio/mix.wav`; rebuilding the mix needs your own files with the names listed in `pipeline/mix.py`.
