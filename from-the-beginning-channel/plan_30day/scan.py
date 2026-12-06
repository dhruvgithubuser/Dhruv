import json,subprocess,sys,os,re,time
OUT=os.path.dirname(__file__)+'/s'
IN=[ # (brand, aliases regex, market)
("Bisleri","bisleri","IN"),("Thums Up","thums ?up","IN"),("Frooti","frooti","IN"),("Rasna","rasna","IN"),
("Boroline","boroline","IN"),("Dettol","dettol","IN"),("Horlicks","horlicks","IN"),("Bournvita","bournvita","IN"),
("Kurkure","kurkure","IN"),("Pulse candy","pulse","IN"),("MDH Masala","mdh","IN"),("Asian Paints","asian paints","IN"),
("Bata","bata","IN"),("Hero Cycles","hero","IN"),("Bajaj Chetak","bajaj|chetak","IN"),("Maruti 800","maruti","IN"),
("Royal Enfield","royal enfield|bullet","IN"),("Godrej","godrej","IN"),("Dabur","dabur","IN"),("Vicco","vicco","IN"),
("Rooh Afza","rooh ?afza","IN"),("Lijjat Papad","lijjat","IN"),("Mother Dairy","mother dairy","IN"),("Old Monk","old monk","IN"),
("Hajmola","hajmola","IN"),("Lux soap","lux","IN"),("Surf Excel","surf","IN"),("Paper Boat","paper boat","IN"),
("Titan","titan","IN"),("Raymond","raymond","IN"),("Zerodha","zerodha","IN"),("Ambassador car","ambassador","IN"),
("Lakme","lakm","IN"),("Bikaji","bikaji","IN"),("Everest Masala","everest","IN"),("Good Day","good ?day","IN"),
("Kingfisher","kingfisher","IN"),("Wipro","wipro","IN"),("Paytm","paytm","IN"),("Mysore Sandal","mysore sandal","IN"),
("Cadbury 5 Star","5 ?star","IN"),("Rajdoot / Yezdi","yezdi|rajdoot|jawa","IN"),("HDFC Bank","hdfc","IN"),("LIC","\\blic\\b|life insurance","IN"),
]
GL=[("Lego","lego"),("Rolex","rolex"),("Ferrari","ferrari"),("Lamborghini","lamborghini"),("IKEA","ikea"),("Nintendo","nintendo"),
("Porsche","porsche"),("Harley-Davidson","harley"),("Levi's","levi"),("Colgate","colgate"),("Kellogg's","kellogg"),("Cadbury","cadbury"),
("Mars","mars"),("Nestle","nestl"),("Nokia","nokia"),("Louis Vuitton","louis vuitton"),("Hermes","herm"),("Gucci","gucci"),
("Peugeot","peugeot"),("Visa","visa"),("American Express","american express|amex"),("Mastercard","mastercard"),("Heinz","heinz"),
("Dr Pepper","dr\\.? ?pepper"),("Pizza Hut","pizza hut"),("Subway","subway"),("Wendy's","wendy"),("Monopoly","monopoly"),
("Barbie","barbie"),("Gillette","gillette"),("Johnson & Johnson","johnson"),("Volkswagen","volkswagen|\\bvw\\b"),("BMW","bmw"),
("Honda","honda"),("Sony","sony"),("Disney","disney"),("Tesla","tesla"),("Netflix","netflix"),("Pepsi","pepsi"),("Ford","ford"),
("Mercedes-Benz","mercedes"),("Rolls-Royce","rolls"),("Tata","tata"),("Uniqlo","uniqlo"),("Zara","zara"),("Red Bull","red bull"),
("McDonald's","mcdonald"),("Burger King","burger king"),("Toyota","toyota"),("Samsung","samsung")]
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
