import { Cam, applyCam } from './CameraController';
import { Ctx } from './core';
export type Layer = { img: CanvasImageSource & { width: number; height: number }; x: number; y: number; w: number; par: number; a?: number; flip?: boolean };
/** Draw a plate whose bottom-centre sits at (x,y) in world px, at its own parallax depth. */
export const plate = (ctx: Ctx, cam: Cam, l: Layer) => {
  applyCam(ctx, cam, l.par); ctx.globalAlpha = l.a ?? 1; const h = (l.w * l.img.height) / l.img.width;
  ctx.translate(l.x, l.y); if (l.flip) ctx.scale(-1, 1); ctx.drawImage(l.img, -l.w / 2, -h, l.w, h); ctx.drawImage(l.img, 0, l.img.height - 2, l.img.width, 1, -l.w / 2, -1.5, l.w, 1500); // extend the snowfield below the plate
  ctx.globalAlpha = 1;
};
