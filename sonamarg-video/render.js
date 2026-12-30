// node render.js stills OUTDIR t1,t2,... | node render.js seg OUT.mp4 startFrame endFrame
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');const FPS=30;
(async()=>{const [m,out,a,b]=process.argv.slice(2);const br=await chromium.launch({args:['--allow-file-access-from-files']});const p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.error('PAGE',e.message);process.exitCode=1});
await p.goto('file://'+path.join(__dirname,'film.html'));const tl=JSON.parse(fs.readFileSync(__dirname+'/timeline.json')),geo=JSON.parse(fs.readFileSync(__dirname+'/geo.json'));
await p.evaluate(async([tl,geo])=>{await Promise.all([500,600,700,800].map(w=>document.fonts.load(w+' 40px Mukta','कA')));init(tl,geo)},[tl,geo]);
const shot=(t,q)=>p.evaluate(([t,q])=>{draw(t);return c.toDataURL('image/jpeg',q).slice(23)},[t,q]);
if(m=='stills'){fs.mkdirSync(out,{recursive:true});for(const t of a.split(',').map(Number)){fs.writeFileSync(`${out}/${t.toFixed(1).padStart(6,'0')}.jpg`,Buffer.from(await shot(t,.85),'base64'))}}
else{const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-threads','2',out],{stdio:['pipe','inherit','inherit']});
for(let f=+a;f<+b;f++){const d=Buffer.from(await shot(f/FPS,.93),'base64');if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await br.close()})();
