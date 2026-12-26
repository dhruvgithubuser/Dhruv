// Draws marigold garlands and flower clusters as SVG, then rasterises them to WebP.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright') // needs Playwright available, globally or locally
let s = 11
const R = () => (s = (s * 16807) % 2147483647) / 2147483647
const P = {
  orange: ['#7a2203', '#d9560a', '#f58a1c', '#ffb84a'],
  gold: ['#8a4a04', '#e29a12', '#fbc531', '#ffe58a'],
  rose: ['#4a0716', '#8e1230', '#c22a4a', '#ee7a86'],
}
const lerp = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
const tone = (p, t) => { const k = Math.min(2.999, Math.max(0, t * 3)); return lerp(p[k | 0], p[(k | 0) + 1], k % 1) }
function marigold(x, y, r, p) {
  let o = `<ellipse cx="${x + r * .12}" cy="${y + r * .2}" rx="${r}" ry="${r * .96}" fill="#120203" opacity=".38"/>`
  for (let k = 0; k < 9; k++) {
    const q = r * (1 - k * .112), n = Math.round(19 - k * 1.8), a0 = R() * 6
    for (let i = 0; i < n; i++) {
      const a = a0 + i / n * 2 * Math.PI, w = q * Math.PI / n * 1.35, l = q * .46, deg = a * 180 / Math.PI + 90
      const light = .30 + k * .055 - .20 * Math.sin(a + .5) + R() * .10
      o += `<g transform="translate(${x + Math.cos(a) * (q - l * .55)} ${y + Math.sin(a) * (q - l * .55)}) rotate(${deg})"><path d="M0 ${l * .7}C${-w} ${l * .3} ${-w * 1.1} ${-l * .4} ${-w * .55} ${-l * .52}Q${-w * .25} ${-l * .34} 0 ${-l * .56}Q${w * .25} ${-l * .34} ${w * .55} ${-l * .52}C${w * 1.1} ${-l * .4} ${w} ${l * .3} 0 ${l * .7}Z" fill="${tone(p, light)}" stroke="${tone(p, light - .3)}" stroke-width="${r * .018}"/></g>`
    }
  }
  return o
}
function leaf(x, y, l, deg, c = ['#0d2a17', '#2f6a35']) {
  const w = l * .19, id = 'l' + (R() * 1e9 | 0)
  return `<g transform="translate(${x} ${y}) rotate(${deg})"><linearGradient id="${id}"><stop stop-color="${c[1]}"/><stop offset=".5" stop-color="${c[0]}"/><stop offset=".52" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[0]}"/></linearGradient><path d="M0 0C${-w * 1.3} ${l * .25} ${-w} ${l * .75} 0 ${l}C${w} ${l * .75} ${w * 1.3} ${l * .25} 0 0Z" fill="url(#${id})"/><path d="M0 0V${l * .92}" stroke="#86a65a" stroke-width="1" opacity=".6"/></g>`
}
function strand(x, y0, y1, r) {
  let o = '', i = 0
  for (let y = y0; y < y1; y += r * 1.12, i++) o += marigold(x + (R() - .5) * r * .14, y, r * (.95 + R() * .1), i % 4 == 3 ? P.gold : P.orange)
  o += leaf(x, y1 - r * .2, r * 3, 14) + leaf(x, y1 - r * .2, r * 3, -14) + leaf(x, y1 - r * .2, r * 3.3, 0)
  return o + marigold(x, y1 + r * .1, r * 1.15, P.rose)
}
function lotus(x, y, r) {
  let o = ''
  const pet = (deg, l, w, a, b) => { const id = 'p' + (R() * 1e9 | 0); return `<g transform="translate(${x} ${y}) rotate(${deg})"><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><path d="M0 0C${-w} ${-l * .25} ${-w * 1.05} ${-l * .7} 0 ${-l}C${w * 1.05} ${-l * .7} ${w} ${-l * .25} 0 0Z" fill="url(#${id})" stroke="#8e1230" stroke-opacity=".45" stroke-width="1.2"/></g>` }
  for (const d of [-82, 82, -62, 62, -40, 40, -20, 20, 0]) o += pet(d, r * (1.02 - Math.abs(d) * .001), r * .26, '#f7d9c8', '#c8385c')
  for (const d of [-52, 52, -28, 28, 0]) o += pet(d, r * .74, r * .23, '#fff0dc', '#e06a86')
  return o
}
const sheets = {
  garland: [360, 1200, () => strand(70, 30, 900, 33) + strand(178, 20, 1030, 37) + strand(290, 30, 690, 33)],
  cluster: [900, 520, () => {
    let o = ''
    for (let i = 0; i < 26; i++) o += leaf(120 + R() * 520, 420 - R() * 60, 150 + R() * 130, 130 + R() * 130)
    for (const [x, y, r, p] of [[90, 330, 62, 'gold'], [560, 370, 66, 'gold'], [690, 440, 52, 'orange'], [180, 250, 58, 'orange'], [60, 440, 74, 'orange'], [470, 300, 58, 'rose']]) o += marigold(x, y, r, P[p])
    o += lotus(310, 400, 230)
    for (const [x, y, r, p] of [[170, 440, 78, 'gold'], [440, 455, 76, 'orange'], [310, 470, 66, 'rose'], [580, 470, 62, 'orange'], [780, 485, 40, 'gold']]) o += marigold(x, y, r, P[p])
    return o
  }],
  toran: [1200, 230, () => {
    let o = ''
    for (let k = 0; k < 24; k++) { const x = 25 + k * 50; o += leaf(x, 26, 74, (R() - .5) * 8) }
    for (let k = 0; k < 6; k++) for (let i = 0; i <= 9; i++) { const t = i / 9; o += marigold(k * 200 + t * 200, 26 + 4 * 118 * t * (1 - t), 15, i % 3 ? P.orange : P.gold) }
    for (let k = 0; k <= 6; k++) o += [0, 1, 2, 3, 4].map(i => marigold(k * 200, 40 + i * 25, 15, i % 2 ? P.gold : P.orange)).join('') + marigold(k * 200, 168, 19, P.rose)
    return o
  }],
}
const b = await chromium.launch()
const page = await b.newPage()
for (const [n, [w, h, f]] of Object.entries(sheets)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${f()}</svg>`
  const url = await page.evaluate(async ([svg, w, h]) => {
    const i = new Image(); i.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await i.decode()
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); c.getContext('2d').drawImage(i, 0, 0)
    return c.toDataURL('image/webp', .84)
  }, [svg, w, h])
  writeFileSync(`src/art/${n}.webp`, Buffer.from(url.split(',')[1], 'base64'))
}
await b.close()
