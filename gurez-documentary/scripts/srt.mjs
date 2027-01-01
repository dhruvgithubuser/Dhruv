// node scripts/srt.mjs out.srt -> soft subtitles from the same table as the burned-in captions
import fs from 'fs'; const { caps } = JSON.parse(fs.readFileSync('src/cut.json', 'utf8'));
const f = (t) => { const ms = Math.round(t * 1000), p = (x, n = 2) => String(x).padStart(n, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
fs.writeFileSync(process.argv[2], caps.map((c, i) => `${i + 1}\n${f(c.a)} --> ${f(c.b)}\n${c.text}\n`).join('\n'));
