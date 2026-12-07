import json, sys, time, urllib.parse, subprocess
UA="FTB-doc-research/1.0 (educational documentary)"
def api(params):
    url="https://en.wikipedia.org/w/api.php?"+urllib.parse.urlencode(params)
    for i in range(6):
        r=subprocess.run(['curl','-s','-A',UA,url],capture_output=True,text=True)
        try: return json.loads(r.stdout)
        except Exception: time.sleep(6*(i+1))
    return {}
arts=sys.argv[1:]; res={}
for a in arts:
    d=api(dict(action='query',format='json',titles=a,redirects=1,generator='images',gimlimit=50,prop='imageinfo',iiprop='url|extmetadata|size',iiurlwidth=1920))
    out=[]
    for p in d.get('query',{}).get('pages',{}).values():
        if 'imageinfo' not in p: continue
        ii=p['imageinfo'][0]; m=ii.get('extmetadata',{})
        g=lambda k:(m.get(k,{}).get('value','') or '')[:160]
        if p['title'].lower().endswith(('.svg','.ogg','.webm')) : continue
        out.append(dict(title=p['title'],w=ii.get('width'),h=ii.get('height'),thumb=ii.get('thumburl'),lic=g('LicenseShortName'),artist=g('Artist'),date=g('DateTimeOriginal'),desc=g('ImageDescription')))
    res[a]=out; print(a,len(out),flush=True); time.sleep(2)
json.dump(res,open('wp_candidates.json','w'),indent=1,ensure_ascii=False)
