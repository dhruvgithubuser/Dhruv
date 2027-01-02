// node scripts/srt.mjs out.srt -> soft subtitles from the same table as the burned-in captions
import fs from 'fs'; const j = JSON.parse(fs.readFileSync('src/caps.json', 'utf8')), caps = j.caps ?? j;
const f = (t) => { const ms = Math.round(t * 1000), p = (x, n = 2) => String(x).padStart(n, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
fs.writeFileSync(process.argv[2], caps.map((c, i) => `${i + 1}\n${f(c.a ?? c[0])} --> ${f(c.b ?? c[1])}\n${c.text ?? c[2]}\n`).join('\n'));
