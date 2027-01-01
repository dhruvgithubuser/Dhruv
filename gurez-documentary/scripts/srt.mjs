// node scripts/srt.mjs out.srt -> soft subtitles from the same CAPTIONS table as the burned-in ones
import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints: ['src/timeline.ts'], bundle: true, write: false, format: 'esm', loader: { '.json': 'json' } });
const { CAPTIONS } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
const f = (t) => { const ms = Math.round(t * 1000), p = (x, n = 2) => String(x).padStart(n, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
fs.writeFileSync(process.argv[2], CAPTIONS.map((c, i) => `${i + 1}\n${f(c.a)} --> ${f(c.b)}\n${c.text}\n`).join('\n'));
