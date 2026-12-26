import { rosette } from '../shapes.js'
import { PalaceFar } from '../intro/Palace.jsx'

// Stand-in for the hero photograph: the couple seen from behind, so no invented faces.
const buti = (pts, r) => pts.map(([x, y]) => `<g transform="translate(${x} ${y})">${rosette(6, r, r * .3)}</g>`).join('')
const Html = ({ html, ...p }) => <g {...p} dangerouslySetInnerHTML={{ __html: html }} />
export default function CoupleArt() {
  return (
    <div className="fill" role="img" aria-label="Illustration of a bride and groom, seen from behind, looking towards a lakeside palace at dusk">
      <PalaceFar />
      <svg className="couple" viewBox="0 0 620 820" aria-hidden="true">
        <defs>
          <linearGradient id="veil" x1="0" x2="1"><stop stopColor="#5a0716" /><stop offset=".45" stopColor="#a5162f" /><stop offset=".8" stopColor="#d23a48" /><stop offset="1" stopColor="#ffb27a" /></linearGradient>
          <linearGradient id="skirt" x1="0" x2="1"><stop stopColor="#4a0512" /><stop offset=".6" stopColor="#8e1128" /><stop offset="1" stopColor="#c83a42" /></linearGradient>
          <linearGradient id="coat" x1="1" x2="0"><stop stopColor="#a98a62" /><stop offset=".5" stopColor="#efdcb8" /><stop offset="1" stopColor="#fff3d4" /></linearGradient>
          <linearGradient id="safa" x1="1" x2="0"><stop stopColor="#8a2a16" /><stop offset=".6" stopColor="#dd5a28" /><stop offset="1" stopColor="#ffb45c" /></linearGradient>
        </defs>
        <ellipse cx="310" cy="806" rx="300" ry="16" fill="#120205" opacity=".55" />
        {/* groom */}
        <path d="M368 640H398L394 806H362ZM432 640H462L468 806H436Z" fill="#cdb084" />
        <path d="M356 806q0-14 20-14t22 14zM434 806q0-14 20-14t22 14z" fill="#6d0d1f" />
        <path d="M396 176H436V222H396Z" fill="#7d4a2c" />
        <path d="M344 236C370 214 392 212 416 212C440 212 464 214 490 236C506 250 514 300 520 368L528 474L498 482L484 380L482 700C440 712 390 712 350 700L350 380L330 470L304 456L318 350C322 290 328 250 344 236Z" fill="url(#coat)" />
        <path d="M416 400V706" stroke="#8a6a3e" strokeWidth="2" opacity=".6" /><path d="M484 380C480 330 478 300 470 280M350 380C354 330 356 300 364 280" stroke="#8a6a3e" strokeWidth="2.4" fill="none" opacity=".6" />
        <path d="M350 684C390 696 440 696 482 684V700C440 712 390 712 350 700Z" fill="#c2913f" /><path d="M388 214C400 224 432 224 444 214L446 226C432 236 400 236 386 226Z" fill="#c2913f" />
        <Html fill="#c2913f" opacity=".75" html={buti([[385, 280], [447, 280], [416, 330], [385, 390], [447, 390], [385, 470], [447, 470], [385, 550], [447, 550], [385, 630], [447, 630]], 9)} />
        <path d="M470 232C484 300 468 420 474 560C478 620 500 640 494 700L462 706C452 620 446 420 452 226Z" fill="#8e1128" /><path d="M494 700L462 706" stroke="#f0c871" strokeWidth="7" />
        <path d="M368 150C362 104 384 72 420 72C458 72 476 106 466 152C452 192 384 192 368 150Z" fill="url(#safa)" />
        <path d="M370 150C396 128 432 104 462 104M368 134C388 118 414 94 440 80M376 166C408 152 446 132 469 126M396 178C424 170 450 158 466 146" stroke="#7a200e" strokeWidth="3" fill="none" opacity=".55" />
        <path d="M428 172C440 220 470 260 456 330C450 350 440 352 434 340C440 290 418 230 410 178Z" fill="url(#safa)" />
        {/* clasped hands */}
        <path d="M304 452C300 474 306 488 318 490C330 488 336 478 332 466Z" fill="#8d5836" /><path d="M296 470C300 484 312 494 324 488" stroke="#f0c871" strokeWidth="5" fill="none" />
        {/* bride */}
        <path d="M150 380C96 520 46 680 30 796C110 816 270 816 356 796C340 680 284 520 246 380Z" fill="url(#skirt)" />
        <path d="M30 796C110 816 270 816 356 796L351 764C268 784 112 784 36 764Z" fill="#d9a548" /><path d="M40 742C116 762 268 762 346 742" stroke="#f0c871" strokeWidth="4" fill="none" />
        <path d="M242 262C268 290 284 360 300 452L278 470C262 420 244 380 228 350Z" fill="#a5162f" /><path d="M291 420L302 458L280 470L268 432Z" fill="#e8b85a" />
        <path d="M198 112C158 112 142 146 146 192C148 226 128 244 112 282C82 360 74 520 58 690C96 712 150 722 204 716C250 712 280 700 296 684C290 560 284 400 268 300C260 250 246 228 248 192C254 142 236 112 198 112Z" fill="url(#veil)" />
        <path d="M58 690C96 712 150 722 204 716C250 712 280 700 296 684L294 660C262 686 130 702 61 664Z" fill="#e2b053" />
        <path d="M190 118C176 240 128 420 112 700M206 118C214 260 214 460 206 714M226 126C246 260 262 480 266 698M170 128C160 230 100 420 82 690" stroke="#3a0410" strokeWidth="2.6" fill="none" opacity=".4" />
        <Html fill="#f0c871" opacity=".85" html={buti([[196, 200], [168, 280], [222, 280], [140, 370], [196, 370], [250, 370], [120, 460], [184, 460], [244, 460], [108, 550], [172, 550], [236, 550], [98, 630], [162, 634], [226, 632]], 8)} />
        <path d="M242 134C254 158 252 186 248 200C254 236 266 268 274 330L292 640" stroke="#ffe0a0" strokeWidth="3.4" fill="none" opacity=".9" />
        <path d="M368 128C364 104 380 80 402 74M318 350C324 290 330 250 346 236" stroke="#fff3d0" strokeWidth="3.4" fill="none" opacity=".9" />
      </svg>
    </div>
  )
}
