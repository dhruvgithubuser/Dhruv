import sys, json, time, re, urllib.request, urllib.parse, os
UA = {'User-Agent': 'DocResearch/1.0 (documentary research)'}
def get(url):
    for i in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception as e:
            print('  retry', e); time.sleep(8 * (i + 1))
    raise SystemExit('failed ' + url)
for name, out in [a.split('=', 1) for a in sys.argv[1:]]:
    p = 'media/' + out
    if os.path.exists(p): continue
    q = dict(action='query', format='json', prop='imageinfo', iiprop='url|extmetadata|size', iiurlwidth=1920, titles=name)
    d = json.loads(get('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(q)))
    ii = list(d['query']['pages'].values())[0]['imageinfo'][0]; m = ii['extmetadata']
    lic = m.get('LicenseShortName', {}).get('value', '?'); art = re.sub('<[^>]+>', '', m.get('Artist', {}).get('value', 'Unknown')).strip()
    url = ii['url'] if ii['width'] <= 1920 else ii['thumburl']
    open(p, 'wb').write(get(url)); open(p + '.credit.txt', 'w').write(f'{name} | {art} | {lic}\n')
    print(out, ii['width'], ii['height'], '|', lic, '|', art[:60]); time.sleep(3)
