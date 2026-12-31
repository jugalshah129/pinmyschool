"""Lead-only portal discovery: PickMySchool + Ezyschooling.

No anti-scrape ban was found in their terms on 2026-12-29 (silence != licence),
so this adapter is deliberately minimal:
- reads robots.txt (fetcher enforces it) and public sitemaps only
- extracts ONLY lead name (from URL slug) + lead URL for Ahmedabad
- never copies fees, reviews, ratings, photos or descriptions
- every lead must be verified against official sources before publishing
Portals with explicit anti-scrape terms (SchoolMyKids, Edustoke,
EducationWorld, JustDial, IndiaMART) are intentionally NOT implemented.
"""
import re
from ..htmlutil import sitemap_locs
from ..normalize import slug_to_name

PORTALS={
 "pickmyschool":{"sitemaps":["https://www.pickmyschool.in/sitemap.xml"]},
 "ezyschooling":{"sitemaps":["https://ezyschooling.com/sitemap.xml","https://www.ezyschooling.com/sitemap.xml"]},
}

def discover(fetcher,portal,city="ahmedabad",max_sitemaps=40,max_leads=500):
    leads=[]; queue=list(PORTALS[portal]["sitemaps"]); seen=set(); fetched=0
    while queue and fetched<max_sitemaps and len(leads)<max_leads:
        url=queue.pop(0)
        if url in seen: continue
        seen.add(url); r=fetcher.get(url); fetched+=1
        if r["error"] or not r["text"]: continue
        for loc in sitemap_locs(r["text"]):
            low=loc.lower()
            if low.endswith(".xml"):
                if any(k in low for k in ("school","city","localit","sitemap")) and loc not in seen:
                    (queue.insert(0,loc) if city in low else queue.append(loc))
            elif city in low and "/schools/" in low and "/schools/city/" not in low and "/blogs/" not in low:
                leads.append({"source":portal,"kind":"lead","name":slug_to_name(loc),"url":loc,
                  "status":200,"error":None,"from_cache":r["from_cache"],
                  "fields":{"lead_only":True,"verify_official_before_publish":True},"evidence":"sitemap slug only"})
    # dedupe by url
    uniq={l["url"]:l for l in leads}
    return list(uniq.values())[:max_leads]
