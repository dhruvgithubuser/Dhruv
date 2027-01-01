import { Assets, Ctx, H, W, mod, rgb, cached } from './core';
/** Scrolling volumetric-looking fog bank from a tileable noise texture, tinted once per colour. */
export const fog = (ctx: Ctx, A: Assets, t: number, o: { y: number; h: number; a: number; c?: number[]; speed?: number; scale?: number; seed?: number }) => {
  const c = o.c ?? [226, 234, 244], sc = o.scale ?? 1.5, S = 1024, tex = cached('fog' + c.join(), S, S, (k) => { k.drawImage(A.fog, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = rgb(c); k.fillRect(0, 0, S, S); });
  const band = cached(`fb${c.join()}_${o.h | 0}_${sc}_${o.seed ?? 0}`, 2048, 512, (k) => {
    k.save(); k.scale(1, 0.5); for (let i = 0; i < 2; i++) k.drawImage(tex, i * 1024, 0); k.restore();
    k.globalCompositeOperation = 'destination-in'; const g = k.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = g; k.fillRect(0, 0, 2048, 512);
  });
  const w = 1024 * sc, x = -mod(t * (o.speed ?? 30) + (o.seed ?? 0) * 333, w);
  for (let i = 0; i < 2; i++) { ctx.globalAlpha = o.a * (i ? 0.7 : 1); const yy = o.y + (i ? Math.sin(t * 0.5) * 20 + o.h * 0.1 : 0), xx = i ? -mod(t * (o.speed ?? 30) * 1.7 + 500, w) : x; ctx.drawImage(band, xx, yy, w * 2, o.h); }
  ctx.globalAlpha = 1;
};
export const whiteout = (ctx: Ctx, A: Assets, t: number, a: number, c: number[] = [236, 241, 247]) => {
  if (a <= 0) return; ctx.setTransform(1, 0, 0, 1, 0, 0);
  fog(ctx, A, t, { y: -500, h: H + 1000, a: Math.min(1, a * 1.5), c, speed: 900, scale: 2.2, seed: 3 });
  ctx.globalAlpha = Math.min(1, a * a * 1.05); ctx.fillStyle = rgb(c); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
};
