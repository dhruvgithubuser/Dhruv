// A cusped Mughal arch, shared by the palace, the card window and the photo mask.
export function arch(cx, top, w, h, foils = 5, base = top + h) {
  const x0 = cx - w / 2, spring = top + Math.min(h * .62, w * .62)
  const at = t => { // half of the pointed curve, from the springing to the crown
    const a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t
    return [a * x0 + b * (x0 + w * .02) + c * cx, a * spring + b * (top + (spring - top) * .22) + c * top]
  }
  const pts = Array.from({ length: foils + 1 }, (_, i) => at(i / foils))
  const all = [...pts, ...pts.slice(0, -1).reverse().map(([x, y]) => [2 * cx - x, y])]
  const f = n => n.toFixed(1)
  let d = `M${f(x0)} ${f(base)}L${f(x0)} ${f(spring)}`
  for (let i = 1; i < all.length; i++) {
    const r = Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]) * .56
    d += `A${f(r)} ${f(r)} 0 0 1 ${f(all[i][0])} ${f(all[i][1])}`
  }
  return d + `L${f(x0 + w)} ${f(base)}Z`
}
const petal = (deg, l, w) => `<path transform="rotate(${deg})" d="M0 0C${-w} ${-l * .3} ${-w} ${-l * .72} 0 ${-l}C${w} ${-l * .72} ${w} ${-l * .3} 0 0Z"/>`
export const rosette = (n, l, w, off = 0) => Array.from({ length: n }, (_, i) => petal(i * 360 / n + off, l, w)).join('')
export const lotus = (l = 40) => [-78, 78, -52, 52, -26, 26, 0].map(d => petal(d, l * (1 - Math.abs(d) * .002), l * .24)).join('')

// Corner flourish: a scrolling vine with buds and a paisley, growing out of (0,0).
export const vine = `<path d="M6 92C6 52 18 24 46 14C70 5 92 14 92 32C92 46 76 50 70 40"/><path d="M92 6C52 6 24 18 14 46C5 70 14 92 32 92C46 92 50 76 40 70"/><path d="M92 32C104 18 122 12 140 14"/><path d="M32 92C18 104 12 122 14 140"/>
<path d="M8 8C24 8 36 18 36 32C36 40 28 42 25 36C22 30 28 25 32 28C20 14 8 24 8 8Z" class="f"/>
${[[140, 14, 90], [14, 140, 180], [58, 11, 25], [11, 58, -115], [98, 24, 60], [24, 98, 210], [92, 6, 96], [6, 92, 174]].map(([x, y, r]) => `<g class="f" transform="translate(${x} ${y}) rotate(${r})">${petal(-34, 11, 3)}${petal(34, 11, 3)}${petal(0, 14, 3.4)}</g>`).join('')}`
