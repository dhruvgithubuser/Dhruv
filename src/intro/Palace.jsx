import { arch, rosette } from '../shapes.js'

// A Rajput palace across the water at dusk. Pale and warm in the distance, darker close by.
const dome = (x, y, r, c) => `<path fill="${c}" d="M${x - r} ${y}C${x - r * 1.22} ${y - r * .75} ${x - r * .5} ${y - r * 1.05} ${x} ${y - r * 1.55}C${x + r * .5} ${y - r * 1.05} ${x + r * 1.22} ${y - r * .75} ${x + r} ${y}Z"/><path d="M${x} ${y - r * 1.5}v${-r * .5}" stroke="${c}" stroke-width="${r * .09}"/><circle cx="${x}" cy="${y - r * 1.78}" r="${r * .1}" fill="${c}"/>`
const shade = (x, y, r) => `<path fill="#2a0612" opacity=".28" d="M${x + r * .1} ${y}C${x + r * .75} ${y - r * .5} ${x + r * .3} ${y - r * 1.1} ${x} ${y - r * 1.55}C${x + r * .5} ${y - r * 1.05} ${x + r * 1.22} ${y - r * .75} ${x + r} ${y}Z"/>`
const windows = (x, y, w, h, n, c) => Array.from({ length: n }, (_, i) => `<path fill="${c}" d="${arch(x + (i + .5) * w / n, y, w / n * .58, h, 2)}"/>`).join('')
const chhatri = (x, y, r, c, g) => dome(x, y, r, c) + shade(x, y, r) + `<path fill="${c}" d="M${x - r * 1.25} ${y}h${r * 2.5}v${r * .16}h${-r * 2.5}z"/>` + `<path fill="${c}" d="M${x - r} ${y}h${r * 2}v${r * 1.3}h${-r * 2}z"/>` + windows(x - r * .92, y + r * .3, r * 1.84, r, 3, g)
const block = (x, y, w, h, c, g, n, rows = 2) => `<path fill="${c}" d="M${x} ${y}h${w}v${h}h${-w}z"/><path fill="#ffd993" opacity=".25" d="M${x - 5} ${y}h${w + 10}v5h${-w - 10}z"/>` + Array.from({ length: rows }, (_, r) => `<path fill="#2a0612" opacity=".22" d="M${x} ${y + 100 + r * 104}h${w}v7h${-w}z"/>` + windows(x + w * .04, y + 30 + r * 104, w * .92, 60, n, g)).join('')

const F = '#a5562f', M = '#7a2c22', G = '#ffd27a'
const far = `
<g opacity=".9">${block(180, 560, 330, 200, F, '#ffc86b', 7)}${block(1090, 560, 330, 200, F, '#ffc86b', 7)}
${chhatri(230, 520, 34, F, G)}${chhatri(460, 520, 34, F, G)}${chhatri(1140, 520, 34, F, G)}${chhatri(1370, 520, 34, F, G)}</g>
${block(470, 480, 660, 280, M, G, 11, 2)}
${chhatri(500, 432, 40, M, G)}${chhatri(1100, 432, 40, M, G)}
${block(610, 400, 380, 90, M, G, 9, 1)}${chhatri(640, 350, 36, M, G)}${chhatri(960, 350, 36, M, G)}
<path fill="${M}" d="M706 330h188v80h-188z"/>${windows(714, 346, 172, 52, 5, G)}${dome(800, 330, 84, M)}${shade(800, 330, 84)}
<path fill="${G}" d="${arch(800, 590, 92, 170, 4)}"/><path fill="#fff0c4" d="${arch(800, 616, 58, 144, 4)}"/>`

export function PalaceFar() {
  return (
    <svg className="fill" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2b0b26" /><stop offset=".34" stopColor="#7a2338" /><stop offset=".6" stopColor="#e08243" /><stop offset=".76" stopColor="#ffd28a" /></linearGradient>
        <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e79a55" /><stop offset=".4" stopColor="#8c3a35" /><stop offset="1" stopColor="#2a0712" /></linearGradient>
        <radialGradient id="glow"><stop stopColor="#ffe9b0" stopOpacity=".85" /><stop offset="1" stopColor="#ffb457" stopOpacity="0" /></radialGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0h1600v760H0z" />
      <ellipse cx="800" cy="560" rx="760" ry="420" fill="url(#glow)" />
      <path fill="#c9764a" opacity=".55" d="M0 700C140 610 240 650 360 600C480 560 600 640 800 610C1010 580 1110 640 1250 590C1390 560 1480 640 1600 620V760H0Z" />
      <g dangerouslySetInnerHTML={{ __html: far }} />
      <path fill="url(#lake)" d="M0 760h1600v240H0z" />
      <g transform="matrix(1 0 0 -.55 0 1178)" opacity=".28" dangerouslySetInnerHTML={{ __html: far.replace(/id="[^"]*"/g, '') }} />
      <g stroke="#ffe2a0" strokeWidth="3" strokeLinecap="round" opacity=".55">
        {[[690, 780, 220], [740, 802, 120], [640, 826, 90], [860, 822, 130], [720, 850, 170], [560, 796, 60], [1010, 806, 70], [770, 884, 80]].map(([x, y, w]) => <path key={x + y} d={`M${x} ${y}h${w}`} />)}
      </g>
    </svg>
  )
}

// The stage arch, drawn to the viewport so the columns stay in view on a phone.
export function StageArch({ w, h }) {
  const wide = w > h, side = wide ? Math.max(90, w * .10) : w * .055, top = h * (wide ? .13 : .11)
  const aw = w - side * 2, base = h * .93, d = arch(w / 2, top, aw, base - top, wide ? 7 : 5)
  const ow = 60, box = `M${-ow} ${-ow}H${w + ow}V${h + ow}H${-ow}Z`
  const r = wide ? Math.min(46, h * .055) : 20
  return (
    <svg className="fill" viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }} aria-hidden="true">
      <defs>
        <linearGradient id="wall" x1="0" x2="1"><stop stopColor="#24050c" /><stop offset=".12" stopColor="#5a1220" /><stop offset=".5" stopColor="#3a0912" /><stop offset=".88" stopColor="#5a1220" /><stop offset="1" stopColor="#24050c" /></linearGradient>
        <linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff0c0" /><stop offset=".35" stopColor="#c08a35" /><stop offset=".6" stopColor="#f3d38a" /><stop offset="1" stopColor="#8a5a1c" /></linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#7a1a26" /><stop offset="1" stopColor="#1c0308" /></linearGradient>
        <radialGradient id="pool"><stop stopColor="#ffd58a" stopOpacity=".75" /><stop offset="1" stopColor="#ff9d3c" stopOpacity="0" /></radialGradient>
      </defs>
      <path d={`M${-ow} ${h * .84}H${w + ow}V${h + ow}H${-ow}Z`} fill="url(#floor)" />
      <ellipse cx={w / 2} cy={h * .9} rx={w * .42} ry={h * .08} fill="url(#pool)" />
      <path d={box + d} fillRule="evenodd" fill="url(#wall)" />
      <path d={d} fill="none" stroke="#1a0206" strokeWidth="16" opacity=".5" />
      <path d={d} fill="none" stroke="url(#foil)" strokeWidth={wide ? 7 : 4} />
      <path d={arch(w / 2, top - 16, aw + 26, base - top + 16, wide ? 7 : 5)} fill="none" stroke="url(#foil)" strokeWidth="1.6" />
      {[-1, 1].map(s => <g key={s} transform={`translate(${w / 2 + s * aw * .39} ${top + aw * (wide ? .055 : .10)})`} fill="url(#foil)">
        <g dangerouslySetInnerHTML={{ __html: rosette(16, r, r * .13) }} /><circle r={r * .5} fill="#5a1220" /><g dangerouslySetInnerHTML={{ __html: rosette(8, r * .46, r * .11) }} />
      </g>)}
      {wide && [side * .42, w - side * .42].map(x => <g key={x} stroke="url(#foil)" fill="none" strokeWidth="1.6">
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={arch(x, h * .22 + i * h * .145, side * .46, h * .115, 3)} />)}
      </g>)}
    </svg>
  )
}
