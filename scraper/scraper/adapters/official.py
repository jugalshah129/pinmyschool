"""Official-source adapters: SARAS, CISCE, Cambridge, IB.
Published facts may come from these. Directory pages that are JS/geo-blocked
report status honestly instead of guessing."""
import re
from ..htmlutil import parse_html, snippet_around
from ..normalize import affiliation_numbers, clean_text

def saras(fetcher, schools, limit=25):
    obs=[]; seen=set()
    for s in schools:
        for aff in affiliation_numbers(s.get("board_affiliation","")):
            if aff in seen: continue
            seen.add(aff)
            if len(obs)>=limit: return obs
            url=f"https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/{aff}"
            r=fetcher.get(url); text,_=parse_html(r["text"],url)
            obs.append({"source":"cbse_saras","kind":"affiliation","name":s.get("school_name"),"slug":s.get("slug"),
              "url":url,"status":r["status"],"error":r["error"],"from_cache":r["from_cache"],
              "fields":{"affiliation_no":aff,"page_mentions_affiliation":aff in text,
                        "district_hint":snippet_around(text,r"district",160)},
              "evidence":snippet_around(text,aff,200)})
    return obs

DIRECTORIES={
 "cisce":"https://locate.cisce.org/",
 "cambridge":"https://www.cambridgeinternational.org/why-choose-us/find-a-cambridge-school/?Location=India",
 "ib":"https://ibo.org/programmes/find-an-ib-school/",
}
def directory(fetcher,name):
    url=DIRECTORIES[name]; r=fetcher.get(url); text,_=parse_html(r["text"],url)
    hits=[clean_text(x) for x in re.findall(r"[^.]{0,80}Ahmedabad[^.]{0,80}",text)][:20]
    blocked = r["status"] in (403,401) or "403 Forbidden" in text
    return [{"source":name,"kind":"directory","name":None,"url":url,"status":r["status"],"error":r["error"],
             "from_cache":r["from_cache"],"fields":{"blocked":blocked,"ahmedabad_mentions":len(hits),
             "note":"JS/geo-blocked directory: verify manually or via official register download" if blocked or not hits else ""},
             "evidence":" | ".join(hits[:3])[:400]}]

CAMBRIDGE_INDIA="https://connectedtot.com/find-a-cambridge-school/"
def cambridge_city(fetcher,city,limit=100):
    """Cambridge India directory (connectedtot, linked from Cambridge Intl).
    Parse detail links, fetch, keep centre number/programmes/address for city."""
    r=fetcher.get(CAMBRIDGE_INDIA); text,links=parse_html(r["text"],CAMBRIDGE_INDIA)
    detail=[u for u in links if "/find-a-cambridge-school/Details/" in u]
    # sitemap fallback for completeness
    if len(detail)<20:
        sm=fetcher.get("https://connectedtot.com/sitemap.xml")
        detail+=re.findall(r"https://connectedtot\.com/find-a-cambridge-school/Details/[^<\s]+",sm["text"])
    obs=[]; seen=set()
    for url in detail:
        if url in seen or len(obs)>=limit: continue
        seen.add(url)
        # slug pre-filter only if city in slug; otherwise must fetch to know city (bounded)
        d=fetcher.get(url); t,_=parse_html(d["text"],url)
        if city.lower() not in t.lower(): continue
        centre=re.search(r"Center Number\s*:?\s*([A-Z]{2}\d{3})",t)
        prog=re.findall(r"Cambridge (Early Years|Primary|Lower Secondary|Upper Secondary|Advanced) Program",t)
        obs.append({"source":"cambridge_directory","kind":"registered_school","name":clean_text(t.split("– CI Schools")[0])[:120],
          "url":url,"status":d["status"],"error":d["error"],"from_cache":d["from_cache"],
          "fields":{"city":city,"centre_number":centre.group(1) if centre else None,"programmes":sorted(set(prog))},
          "evidence":snippet_around(t,city,240)})
    return obs

UDISE_KYS="https://kys.udiseplus.gov.in/"
def udise(fetcher,schools,limit=25):
    """UDISE+ Know Your School. Search is captcha-gated: adapter extracts
    11-digit UDISE codes already in records, validates structure, reports
    KYS availability honestly. Never bypasses captcha."""
    r=fetcher.get(UDISE_KYS); text,_=parse_html(r["text"],UDISE_KYS)
    captcha="captcha" in text.lower()
    obs=[]
    for s in schools:
        blob=json.dumps(s) if False else " ".join(str(s.get(k,"")) for k in ("board_affiliation","confidence_notes","data_gaps","full_address"))
        for code in re.findall(r"\b\d{11}\b",blob):
            if len(obs)>=limit: return obs
            obs.append({"source":"udise_kys","kind":"udise_code","name":s.get("school_name"),"slug":s.get("slug"),
              "url":UDISE_KYS,"status":r["status"],"error":r["error"],"from_cache":r["from_cache"],
              "fields":{"udise_code":code,"state_code":code[:2],"district_code":code[2:4],"captcha_gated_search":captcha,
                        "note":"verify code manually on KYS (captcha) or via district list; code alone is not recognition"},
              "evidence":""})
    if not obs:
        obs.append({"source":"udise_kys","kind":"directory_status","name":None,"url":UDISE_KYS,"status":r["status"],
          "error":r["error"],"from_cache":r["from_cache"],
          "fields":{"captcha_gated_search":captcha,"codes_in_records":0,
                    "note":"KYS search captcha-gated; use UDISE codes from school disclosures/SARAS, verify manually"},
          "evidence":snippet_around(text,"Know Your School",200)})
    return obs
import json
