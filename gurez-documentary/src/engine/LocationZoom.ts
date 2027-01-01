import { E, H, W, clamp, lerp } from './core';
// Web-Mercator camera. px at zoom z = 256*2^z * merc
export const merc = (lon: number, lat: number): [number, number] => [(lon + 180) / 360, (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2];
export type Stop = { t0: number; t1: number; lon: number; lat: number; z: number; r?: number };
export type MapCam = { mx: number; my: number; z: number; r: number; v: number };
/** Chain of geographic zooms. The centre tracks with scale, so the target stays in frame through the move. */
export const mapCam = (S: Stop[], t: number): MapCam => {
  const at = (q: number) => {
    let z = S[0].z, [x, y] = merc(S[0].lon, S[0].lat), r = S[0].r ?? 0;
    for (let i = 1; i < S.length; i++) {
      const s = S[i]; if (q <= s.t0) break; const u = E.io(clamp((q - s.t0) / (s.t1 - s.t0))), [tx, ty] = merc(s.lon, s.lat), z1 = lerp(z, s.z, u), a = 2 ** -z, b = 2 ** -s.z, f = Math.abs(a - b) < 1e-9 ? u : (a - 2 ** -z1) / (a - b);
      x = lerp(x, tx, f); y = lerp(y, ty, f); z = z1; r = lerp(r, s.r ?? 0, u);
    }
    return { x, y, z, r };
  };
  const c = at(t), d = at(t - 1 / 30), creep = 0.02 * Math.sin(t * 0.7) + 0.018 * t;
  return { mx: c.x, my: c.y, z: c.z + creep * 0.35, r: c.r, v: c.z - d.z };
};
export const project = (c: MapCam, lon: number, lat: number): [number, number] => {
  const [x, y] = merc(lon, lat), s = 256 * 2 ** c.z, dx = (x - c.mx) * s, dy = (y - c.my) * s, k = Math.cos(c.r), n = Math.sin(c.r);
  return [W / 2 + dx * k - dy * n, H * 0.5 + dx * n + dy * k];
};
