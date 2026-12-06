"""Public YouTube search scan (metadata only, no downloads, no login).
usage: python3 scan_youtube.py  -> raw/scan_<date>.json"""
import json, subprocess, datetime, os
Q = {
 'W1_lamborghini': ['lamborghini history hindi', 'lamborghini ki kahani', 'ferruccio lamborghini story', 'lamborghini vs ferrari story', 'tractor maker lamborghini', 'लेम्बोर्गिनी की कहानी'],
 'W2_mercedes': ['mercedes benz history hindi', 'karl benz story hindi', 'first car invented history', 'mercedes name story', 'bertha benz journey'],
 'W3_nike': ['nike success story hindi', 'phil knight story hindi', 'nike history documentary', 'shoe dog story'],
 'W4_mcdonalds': ['mcdonalds success story hindi', 'ray kroc story hindi', 'mcdonalds history documentary', 'the founder ray kroc story'],
 'shorts': ['enzo ferrari story hindi shorts', 'adidas puma brothers story hindi', 'kfc colonel sanders story hindi', 'lego history hindi', 'ikea success story hindi',
            'amazon garage story hindi', 'steve jobs fired from apple hindi', 'samsung history hindi', 'nokia history hindi', 'honda success story hindi',
            'andrew carnegie story hindi', 'oprah winfrey story hindi', 'warren buffett first business hindi', 'apple started garage hindi', 'walt disney failure story hindi', 'hershey story hindi'],
}
out = {}
for grp, qs in Q.items():
    for q in qs:
        r = subprocess.run(['yt-dlp', '--flat-playlist', '-J', f'ytsearch20:{q}'], capture_output=True, text=True, timeout=180)
        try: ents = json.loads(r.stdout)['entries']
        except Exception: ents = []; print('FAIL', q, r.stderr[-200:], flush=True)
        out[q] = dict(group=grp, results=[dict(title=e.get('title'), channel=e.get('channel'), channel_id=e.get('channel_id'), views=e.get('view_count'),
                                               duration=e.get('duration'), url=e.get('url')) for e in ents])
        print(q, len(ents), flush=True)
d = datetime.date.today().isoformat()
os.makedirs('raw', exist_ok=True); json.dump(dict(date=d, method='yt-dlp --flat-playlist ytsearch20 (public search metadata)', queries=out), open(f'raw/scan_{d}.json', 'w'), ensure_ascii=False, indent=1)
print('done')
