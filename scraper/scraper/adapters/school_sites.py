"""School official-site admissions checker (2027-28). Deterministic regex rules."""
import re
from ..htmlutil import parse_html, snippet_around

YEAR=r"2027\s*[-–/]\s*(?:20)?28"
OPEN=re.compile(r"(admissions?\s+(?:are\s+)?open|applications?\s+(?:are\s+)?(?:open|invited)|apply\s+(?:now|online)|registration\s+open|enrol+ment\s+open)",re.I)
CLOSED=re.compile(r"(admissions?[^.]{0,60}\bclosed\b|applications?\s+closed|no\s+vacanc|admissions?\s+completed|last\s+date\s+(?:was|has\s+passed))",re.I)

def classify_admissions(text):
    """open/closed/not_announced for 2027-28. Year must be near signal."""
    t=text or ""
    windows=[t[max(0,m.start()-400):m.end()+400] for m in re.finditer(YEAR,t)]
    for window in windows:  # closed wins: sister-campus "open" banners must not override
        if CLOSED.search(window): return "closed",snippet_around(window,CLOSED.pattern,240)
    for window in windows:
        if OPEN.search(window): return "open",snippet_around(window,OPEN.pattern,240)
    if re.search(YEAR,t): return "not_announced",snippet_around(t,YEAR,240)
    return "not_announced",""

def check_school(fetcher,school):
    site=school.get("official_website")
    if not site: return None
    r=fetcher.get(site); text,links=parse_html(r["text"],site)
    status,ev=classify_admissions(text); checked=[site]
    if status=="not_announced":
        cand=[u for u,t in links if "admission" in (u+" "+t).lower()][:2]
        for u in cand:
            r2=fetcher.get(u); t2,_=parse_html(r2["text"],u); checked.append(u)
            st,ev2=classify_admissions(t2)
            if st!="not_announced": status,ev=st,ev2; break
            if ev2: ev=ev2
    return {"source":"school_official_site","kind":"admissions_2027_28","name":school.get("school_name"),
      "slug":school.get("slug"),"url":checked[-1],"status":r["status"],"error":r["error"],"from_cache":r["from_cache"],
      "fields":{"admissions_status":status,"checked_urls":checked},"evidence":ev}

def run(fetcher,schools,limit=25):
    out=[]
    for s in schools:
        if len(out)>=limit: break
        o=check_school(fetcher,s)
        if o: out.append(o)
    return out
