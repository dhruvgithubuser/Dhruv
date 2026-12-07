import json,glob,re,math,statistics as st,csv,os
D=os.path.dirname(__file__)
KW=re.compile(r"history|kahani|story|कहानी|इतिहास|rise|journey|became|built|started|success|safar|सफर|beginning|entire|documentary|origin|kaise|कैसे|how .*(made|make)|founder|empire|fall|untold|secret|minutes",re.I)
rows=[]
for f in glob.glob(D+'/s/*.json'):
    d=json.load(open(f)); al=re.compile(d['alias'],re.I)
    seen={};
    for q,es in d['res'].items():
        for e in es:
            if not e or not e.get('id') or e['id'] in seen: continue
            t=e.get('title') or ''
            if al.search(t) and KW.search(t) and (e.get('duration') or 0)>=180:
                seen[e['id']]=e
    v=sorted([e.get('view_count') or 0 for e in seen.values()],reverse=True)
    hi=[e for e in seen.values() if re.search(r'[ऀ-ॿ]|kahani|hindi',e['title'],re.I)]
    top=max(seen.values(),key=lambda e:e.get('view_count') or 0) if seen else None
    n100=sum(1 for x in v if x>=100_000)
    demand=v[0] if v else 0
    hv=sorted([e.get('view_count') or 0 for e in hi],reverse=True)
    # opportunity: proven demand (top views) divided by number of strong competitors
    opp=math.log10(demand+10)-0.35*n100
    rows.append(dict(brand=d['brand'],market=d['market'],n_long=len(v),n_100k=n100,top_views=demand,
        median_views=int(st.median(v)) if v else 0,hindi_n=len(hi),hindi_top=hv[0] if hv else 0,
        top_title=top['title'] if top else '',top_channel=top.get('channel') if top else '',opp=round(opp,2)))
rows.sort(key=lambda r:-r['opp'])
with open(D+'/scan_summary.csv','w',newline='') as fh:
    w=csv.DictWriter(fh,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
for r in rows: print(f"{r['opp']:5} {r['market']} {r['brand'][:18]:18} n={r['n_long']:2} 100k+={r['n_100k']:2} top={r['top_views']:>11,} hi_n={r['hindi_n']:2} hi_top={r['hindi_top']:>10,} | {r['top_title'][:60]} [{r['top_channel']}]")
