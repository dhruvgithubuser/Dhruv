import json,subprocess,sys,os,re,time
OUT=os.path.dirname(__file__)+'/s'
IN=[("Lifebuoy","lifebuoy","IN"),("Dalda","dalda","IN"),("Eno","\beno\b","IN"),("Vicks","vicks","IN"),("Boost","boost","IN"),
("Kissan","kissan","IN"),("Limca","limca","IN"),("Gold Spot","gold ?spot","IN"),("Amrutanjan","amrutanjan","IN"),("Zandu Balm","zandu","IN"),
("Tata Salt","tata salt","IN"),("Parachute","parachute","IN"),("Santoor","santoor","IN"),("Vadilal","vadilal","IN"),("Nataraj pencil","nataraj","IN"),
("Reynolds pen","reynolds","IN"),("Camlin","camlin","IN"),("Usha","usha","IN"),("Liberty shoes","liberty","IN"),("Melody","melody","IN"),
("Parle Hide and Seek","hide ?(&|and) ?seek","IN"),("Maaza","maaza","IN"),("Kwality Walls","kwality","IN"),("Ghadi detergent","ghadi","IN"),("Vim bar","\bvim\b","IN")]
GL=[("KitKat","kit ?kat"),("Oreo","oreo"),("Nescafe","nescaf"),("Lays","lay'?s"),("Pringles","pringles"),("Vaseline","vaseline"),("WD-40","wd-?40"),
("Zippo","zippo"),("Crayola","crayola"),("Tupperware","tupperware"),("Play-Doh","play-?doh"),("Kleenex","kleenex"),("Band-Aid","band-?aid"),("Hot Wheels","hot wheels"),("Jack Daniel's","jack daniel")]
KW=re.compile(r"history|kahani|story|कहानी|इतिहास|rise|journey|how .* (became|built|started)|success|safar|सफर|from the beginning|entire|documentary|origin|kaise",re.I)
def search(q,n=20):
    for a in range(3):
        try:
            r=subprocess.run(["yt-dlp","--flat-playlist","-J",f"ytsearch{n}:{q}"],capture_output=True,text=True,timeout=90)
            return json.loads(r.stdout)['entries']
        except Exception as e: time.sleep(5)
    return []
jobs=[(b,a,m,[f"{b} ki kahani",f"history of {b}"]) for b,a,m in IN]+[(b,a,"GL",[f"history of {b}",f"{b} ki kahani"]) for b,a in GL]
for b,a,m,qs in jobs:
    fn=OUT+'/'+b.replace('/','_')+'.json'
    if os.path.exists(fn): continue
    res={}
    for q in qs:
        res[q]=[{k:e.get(k) for k in('id','title','channel','view_count','duration')} for e in search(q)]
    json.dump({"brand":b,"alias":a,"market":m,"res":res},open(fn,'w'),ensure_ascii=False)
    print(b,flush=True)
