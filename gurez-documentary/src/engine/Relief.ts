import * as THREE from 'three';
import { Assets, H, W, canvas } from './core';
import { Meta } from './ParchmentMap';
import { merc } from './LocationZoom';
/** The parchment sheet becomes the real valley: DEM displacement + parchment->snow dissolve. */
export type ReliefState = { rise: number; snow: number; pitch: number; az: number; dist: number; cx: number; cy: number; night?: number; fog?: number; t: number };
let R: { r: THREE.WebGLRenderer; s: THREE.Scene; c: THREE.PerspectiveCamera; u: Record<string, THREE.IUniform>; m: { z: number; x0: number; y0: number; tw: number; th: number }; hd: Uint8ClampedArray } | null = null;
const HU = 4000 / 2015; // 4000 m of range in z14 tile units at 34.5N
export const FOV = 34;
export const topDist = (z: number) => H / (256 * 2 ** (z - 14)) / 2 / Math.tan((FOV * Math.PI) / 360);
const init = (A: Assets, M: Meta) => {
  const cv = canvas(W, H), r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.outputColorSpace = THREE.LinearSRGBColorSpace;
  const tex = (i: HTMLImageElement, near = false) => { const t = new THREE.Texture(i); t.needsUpdate = true; t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = !near; t.minFilter = near ? THREE.NearestFilter : THREE.LinearMipmapLinearFilter; t.magFilter = near ? THREE.NearestFilter : THREE.LinearFilter; return t; };
  const m = M.tulail, hc = canvas(A.tulail_h.width, A.tulail_h.height), h2 = hc.getContext('2d', { willReadFrequently: true })!; h2.drawImage(A.tulail_h, 0, 0); const hd = h2.getImageData(0, 0, hc.width, hc.height).data;
  // float height texture, for smooth filtering and normals
  const f = new Float32Array(hc.width * hc.height); for (let i = 0; i < f.length; i++) f[i] = (hd[i * 4] * 256 + hd[i * 4 + 1]) / 65535;
  const ht = new THREE.DataTexture(f, hc.width, hc.height, THREE.RedFormat, THREE.FloatType); ht.needsUpdate = true; ht.minFilter = ht.magFilter = THREE.NearestFilter;
  const u = { uP: { value: tex(A.map_tulail) }, uH: { value: ht }, uS: { value: new THREE.Vector2(hc.width, hc.height) }, uT: { value: new THREE.Vector2(m.tw, m.th) }, uRise: { value: 0 }, uSnow: { value: 0 }, uNight: { value: 0 }, uFog: { value: 0 }, uHU: { value: HU }, uCam: { value: new THREE.Vector3() } };
  const bil = `uniform sampler2D uH; uniform vec2 uS; float hh(vec2 q){ vec2 p=q*uS-.5,i=floor(p),f=p-i; vec2 e=1./uS; i=(i+.5)*e; return mix(mix(texture2D(uH,i).r,texture2D(uH,i+vec2(e.x,0.)).r,f.x),mix(texture2D(uH,i+vec2(0.,e.y)).r,texture2D(uH,i+e).r,f.x),f.y);} `;
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: bil + `varying vec2 v; varying vec3 w; uniform float uRise,uHU; void main(){ v=vec2(uv.x,1.-uv.y); vec3 p=position; p.y=hh(v)*uHU*uRise; w=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: bil + `varying vec2 v; varying vec3 w; uniform sampler2D uP; uniform vec2 uT; uniform float uRise,uSnow,uNight,uFog,uHU; uniform vec3 uCam;
    float n2(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(n2(i),n2(i+vec2(1,0)),f.x),mix(n2(i+vec2(0,1)),n2(i+1.),f.x),f.y);} 
    void main(){ vec3 paper=texture2D(uP,v).rgb; vec2 e=2.0/uS; float h=hh(v); vec2 g=vec2(hh(v+vec2(e.x,0.))-hh(v-vec2(e.x,0.)),hh(v+vec2(0.,e.y))-hh(v-vec2(0.,e.y)))*uHU*.80/(2.*e*uT);
      vec3 N=normalize(vec3(-g.x,1.,-g.y)); vec3 L=normalize(vec3(-.62,.50,-.45)); float d=dot(N,L); float fine=vn(v*uS*.9)*.6+vn(v*uS*2.3)*.4;
      float l=smoothstep(-.25,.95,d+(fine-.5)*.10); vec3 sn=mix(vec3(.30,.41,.57),vec3(.64,.74,.85),smoothstep(0.,.55,l)); sn=mix(sn,vec3(.965,.965,.96),smoothstep(.5,1.,l));
      float st=length(g); float rock=smoothstep(.62,1.0,st*(.55+.9*fine)); sn=mix(sn,mix(vec3(.13,.16,.22),vec3(.42,.42,.45),l),rock*.85);
      sn=mix(sn,sn*vec3(.24,.33,.55),uNight);
      float q=h*1.05+vn(v*uT*1.3)*.12+vn(v*uT*9.)*.05; float k=smoothstep(0.,.22,uSnow*1.35-(1.-q)*1.05); vec3 c=mix(paper,sn,k); float ed=smoothstep(0.,.5,k)*(1.-smoothstep(.5,1.,k)); c+=ed*.10;
      float D=distance(w,uCam); float fg=1.-exp(-pow(max(0.,D-3.)*.085,1.6)*uFog); vec3 fc=mix(vec3(.72,.79,.87),vec3(.09,.14,.24),uNight); c=mix(c,fc,clamp(fg,0.,1.)*min(1.,uRise));
      gl_FragColor=vec4(c,1.); }` });
  const geo = new THREE.PlaneGeometry(m.tw, m.th, 360, 495); geo.rotateX(-Math.PI / 2); const s = new THREE.Scene(); const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; s.add(mesh);
  R = { r, s, c: new THREE.PerspectiveCamera(FOV, W / H, 0.05, 80), u, m, hd }; return R;
};
const heightAt = (x: number, z: number) => { const { m, hd } = R!, px = Math.round(((x + m.tw / 2) / m.tw) * 1023), py = Math.round(((z + m.th / 2) / m.th) * 1407), i = (Math.min(1407, Math.max(0, py)) * 1024 + Math.min(1023, Math.max(0, px))) * 4; return ((hd[i] * 256 + hd[i + 1]) / 65535) * HU; };
const local = (lon: number, lat: number) => { const { m } = R!, [x, y] = merc(lon, lat), F = 2 ** m.z; return [x * F - m.x0 - m.tw / 2, y * F - m.y0 - m.th / 2]; };
export const relief = (A: Assets, M: Meta, o: ReliefState) => {
  const q = R ?? init(A, M), [x, z] = [o.cx * 2 ** q.m.z - q.m.x0 - q.m.tw / 2, o.cy * 2 ** q.m.z - q.m.y0 - q.m.th / 2], y = heightAt(x, z) * o.rise, sp = Math.sin(o.pitch), cp = Math.cos(o.pitch), sa = Math.sin(o.az), ca = Math.cos(o.az);
  q.c.position.set(x + o.dist * sa * cp, y + o.dist * sp, z + o.dist * ca * cp); q.c.up.set(-sa * sp, cp, -ca * sp); q.c.lookAt(x, y, z); q.c.updateMatrixWorld();
  q.u.uRise.value = o.rise; q.u.uSnow.value = o.snow; q.u.uNight.value = o.night ?? 0; q.u.uFog.value = o.fog ?? 1; (q.u.uCam.value as THREE.Vector3).copy(q.c.position);
  q.r.setClearColor(0, 0); q.r.render(q.s, q.c); return q.r.domElement;
};
export const reliefPoint = (lon: number, lat: number, rise: number): [number, number, number] => { const [x, z] = local(lon, lat), v = new THREE.Vector3(x, heightAt(x, z) * rise, z).project(R!.c); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z]; };
