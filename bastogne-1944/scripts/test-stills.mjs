import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'path';
const [,, proj, out, ...frames] = process.argv;
const serveUrl = await bundle({ entryPoint: path.join(proj, 'src/index.ts') });
const B = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const comp = await selectComposition({ serveUrl, id: process.env.COMP ?? 'Bastogne', browserExecutable: B, chromiumOptions: { gl: 'swiftshader' } });
for (const fr of frames) {
  await renderStill({ composition: comp, serveUrl, output: path.join(out, `f${String(fr).padStart(5, '0')}.jpg`), frame: Number(fr), imageFormat: 'jpeg', jpegQuality: 70, scale: 0.5, browserExecutable: B, chromiumOptions: { gl: 'swiftshader' } });
  process.stdout.write(fr + ' ');
}
