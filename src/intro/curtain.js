// Draws both velvet panels. The texture is laid down in thin horizontal bands, and each
// band is gathered to its own width, so the cloth bends, lags at the hem and drapes over
// the tie-back instead of sliding away as a flat rectangle.
const TW = 900, SH = 60, TH = 1500
const mix = (a, b, t) => a + (b - a) * t
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
export const WAIST = .60

// Width of the open curtain, as a share of the closed panel, at height v
function gathered(v) {
  if (v < WAIST) { const k = v / WAIST; return mix(.52, .175, k ** 1.9) }
  const k = (v - WAIST) / (1 - WAIST); return mix(.175, .33, Math.sin(k * Math.PI / 2) ** .8)
}

export function createCurtain(canvas, img) {
  const g = canvas.getContext('2d')
  let W = 0, H = 0, D = 1, cap = 1.5, fast = 2
  const size = () => {
    D = Math.min(devicePixelRatio || 1, cap)
    W = canvas.clientWidth; H = canvas.clientHeight
    canvas.width = Math.round(W * D); canvas.height = Math.round(H * D)
  }
  function draw(p, t = 0, still = false) {
    const cw = canvas.width, ch = canvas.height, half = cw / 2
    g.clearRect(0, 0, cw, ch)
    const src = Math.min(TW, Math.max(430, half / ch * TH * 1.0)), sx = TW - src
    const step = still ? 1 : fast   // finest bands once the cloth is at rest
    const swing = Math.sin(Math.PI * Math.min(1, p * 1.02))
    for (const side of [1, -1]) {
      g.setTransform(side, 0, 0, 1, side > 0 ? 0 : cw, 0)
      for (let y = 0; y < ch; y += step) {
        const v = y / ch
        const q = ease(Math.min(1, Math.max(0, p * 1.32 - v * .32)))       // the hem follows late
        const ripple = (Math.sin(v * 7 - t * 2.1 + side) * .010 + Math.sin(v * 13 - t * 3.3) * .005) * v * (.25 + swing * 2.6)
        const closed = half * 1.03, open = half * gathered(v)
        const w = mix(closed, open, q) + half * ripple
        const k = w / src
        g.drawImage(img, sx, v * TH, src + SH, step / ch * TH, 0, y, (src + SH * (1 + q)) * k, step + .6)
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
  }
  size()
  return { draw, size, lighten() { cap = 1; fast = 4; size() }, waist: () => ({ w: W / 2 * gathered(WAIST), y: H * WAIST }) }
}
