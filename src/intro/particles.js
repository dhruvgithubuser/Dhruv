// Floating gold dust on one small canvas.
export function createDust(canvas, n = 46) {
  const g = canvas.getContext('2d'); let W, H
  const s = document.createElement('canvas'); s.width = s.height = 32
  const c = s.getContext('2d'), r = c.createRadialGradient(16, 16, 0, 16, 16, 16)
  r.addColorStop(0, 'rgba(255,240,190,1)'); r.addColorStop(.22, 'rgba(255,200,96,.75)'); r.addColorStop(1, 'rgba(255,160,40,0)')
  c.fillStyle = r; c.fillRect(0, 0, 32, 32)
  const P = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() ** 3 * 1.5, a: Math.random() * 6, v: .5 + Math.random() }))
  const size = () => { W = canvas.width = canvas.clientWidth; H = canvas.height = canvas.clientHeight }
  size()
  return {
    size,
    draw(t, px = 0, py = 0) {
      g.clearRect(0, 0, W, H)
      for (const p of P) {
        const y = ((p.y - t * .010 * p.v * p.z) % 1 + 1) % 1
        const x = ((p.x + Math.sin(t * .22 * p.v + p.a) * .025 + px * p.z * .022) % 1 + 1) % 1
        g.globalAlpha = (.35 + .45 * Math.sin(t * 1.1 * p.v + p.a)) * Math.min(1, y * 5, (1 - y) * 5)
        if (g.globalAlpha <= 0 || y < 0) continue
        const d = 9 * p.z + 3
        if (Math.sin(t * 1.1 * p.v + p.a) > -.7) g.drawImage(s, x * W, y * H + py * p.z * 14, d, d)
      }
      g.globalAlpha = 1
    },
  }
}
