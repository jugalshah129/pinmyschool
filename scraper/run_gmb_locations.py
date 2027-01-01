#!/usr/bin/env python3
"""Find missing map locations deterministically. No LLM/tokens.
Source: OpenStreetMap Nominatim (1 req/sec, identifying UA) exact name+area+city.
Also generates Google Maps search link per record. Review queue only; no auto-publish
unless --apply with high-confidence exact-name match.
"""
import json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parent
SITE=ROOT.parent/'data'
OUT=ROOT/'output'/'gmb-locations.json'
CACHE=ROOT/'output'/'gmb-locations-cache.json'
UA='PinMySchoolBot/0.1 (+https://jugalshah129.github.io/pinmyschool/terms/)'

def norm(s): return re.sub(r'[^a-z0-9 ]',' ',str(s or '').lower()).split()
def score(a,b):
    A,B=set(norm(a)),set(norm(b)); return len(A&B)/max(len(A),1)

def search(q):
    url='https://nominatim.openstreetmap.org/search?'+urllib.parse.urlencode({'q':q,'format':'jsonv2','limit':5,'countrycodes':'in','addressdetails':1})
    req=urllib.request.Request(url,headers={'User-Agent':UA})
    with urllib.request.urlopen(req,timeout=30) as r: return json.loads(r.read())

def main():
    apply='--apply' in sys.argv
    cities={a.split('=',1)[1] for a in sys.argv if a.startswith('--city=')}
    if '--city' in sys.argv:
        i=sys.argv.index('--city'); cities.add(sys.argv[i+1])
    OUT.parent.mkdir(parents=True,exist_ok=True)
    cache=json.loads(CACHE.read_text()) if CACHE.exists() else {}
    results=[]
    for kind in ('schools','preschools'):
        data=json.loads((SITE/f'{kind}.json').read_text())
        for x in data:
            has = x.get('lat') if kind=='schools' else x.get('coordinates')
            if has: continue
            name=x.get('school_name') or x.get('preschool_name') or x.get('name')
            area=x.get('area') or x.get('campus_branch') or x.get('branch_area') or ''
            city=x.get('city') or 'Ahmedabad'
            if cities and city not in cities: continue
            key=f"{kind}:{x.get('slug') or x.get('id')}"
            if key not in cache:
                q=f"{name}, {area}, {city}, India"
                try: hits=search(q)
                except Exception as e: hits=[]; err=repr(e)
                else: err=None
                best=None
                for h in hits:
                    sc=score(name,h.get('display_name',''))
                    if best is None or sc>best[0]: best=(sc,h)
                cache[key]={'kind':kind,'name':name,'area':area,'city':city,'query':q,
                    'google_maps_url':'https://www.google.com/maps/search/?api=1&query='+urllib.parse.quote(q),
                    'score':round(best[0],3) if best else 0,
                    'lat':float(best[1]['lat']) if best else None,
                    'lng':float(best[1]['lon']) if best else None,
                    'display_name':best[1].get('display_name') if best else None,'error':err}
                CACHE.write_text(json.dumps(cache,indent=1,ensure_ascii=False))
                time.sleep(1.1)
            results.append(cache[key])
            print(kind,name,cache[key]['score'],cache[key]['lat'],flush=True)
    OUT.write_text(json.dumps(results,indent=1,ensure_ascii=False))
    hi=[r for r in results if r['score']>=0.8 and r['lat']]
    print(json.dumps({'cities':sorted(cities) or 'all','missing_checked':len(results),'high_confidence':len(hi),'apply':apply}))
    if apply and hi:
        # apply high-confidence only, one local write; GitHub push separate single approval
        for kind in ('schools','preschools'):
            p=SITE/f'{kind}.json'; data=json.loads(p.read_text()); by={ (x.get('school_name') or x.get('preschool_name') or x.get('name')):x for x in data}
            for r in hi:
                if r['kind']!=kind: continue
                x=by.get(r['name'])
                if not x: continue
                if kind=='schools': x['lat'],x['lng']=r['lat'],r['lng']
                else: x['coordinates']={'lat':r['lat'],'lng':r['lng']}
                x['google_maps_url']=r['google_maps_url']
            p.write_text(json.dumps(data,indent=1,ensure_ascii=False)+'\n')
if __name__=='__main__': main()
