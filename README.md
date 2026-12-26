# Royal wedding invitation

A wedding website that opens like a wedding film: velvet curtains part, a floating envelope arrives, the guest breaks the wax seal, the card unfolds, and its arch grows into the couple's photograph.

## Make it yours

1. Edit `src/wedding.config.js`: names, parents, date, venue, functions, RSVP date and WhatsApp number. Then set `sample: false`.
2. Put photographs in `public/photos/` and name them under `photos` in the same file. `heroFocus` sets the point that stays in view when the photo is cropped. Photos are shown as they are, never altered.

## Run it

    npm install
    npm run dev      # local preview
    npm run build    # finished site in dist/, ready for any static host

## How the opening is built

| Part | File |
| --- | --- |
| Timelines for all six scenes, parallax, skip | `src/intro/Intro.jsx` |
| Curtain cloth (canvas) | `src/intro/curtain.js` |
| Envelope, flap and wax seal (CSS 3D and SVG) | `src/intro/Envelope.jsx` |
| Palace and stage arch (SVG) | `src/intro/Palace.jsx` |
| Main website | `src/site/Site.jsx` |

"Skip intro" or Escape goes straight to the site. With reduced motion switched on, the opening becomes simple fades. There is no audio.

`npm run art` redraws the textures in `src/art`. It needs Python with numpy and pillow, and Playwright.
