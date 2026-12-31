import argparse, json, time
from pathlib import Path
from .fetcher import Fetcher
from .adapters import official, portals, school_sites, fees as fees_adapter
from .diff import match_leads, admissions_diff, saras_diff, fees_diff

ROOT=Path(__file__).resolve().parent.parent
DEFAULT_DATA=ROOT.parent/"pinmyschool-site"/"data"

def load(p):
    try: return json.loads(Path(p).read_text())
    except Exception: return []

def run(args):
    data=Path(args.data_dir); schools=load(data/"schools.json"); preschools=load(data/"preschools.json")
    fetcher=Fetcher(ROOT/"cache",delay=args.delay,offline=args.offline)
    sources=set(args.sources.split(",")); report={"city":args.city,"ran_at":time.strftime("%Y-%m-%dT%H:%M:%S%z"),
      "database":{"schools":len(schools),"preschools":len(preschools)},"sources":{},"review_queue":[]}
    leads=[]
    if "portals" in sources:
        for portal in ("pickmyschool","ezyschooling"):
            found=portals.discover(fetcher,portal,city=args.city.lower(),max_leads=args.max_leads)
            report["sources"][portal]={"leads":len(found),"lead_only":True}; leads+=found
        m=match_leads(leads,schools,preschools)
        report["leads"]={"total":len(leads),"matched":len(m["matched"]),"review":len(m["review"]),"unmatched":len(m["unmatched"]),
                         "unmatched_items":m["unmatched"][:100],"review_items":m["review"][:100]}
        report["review_queue"]+=[{"type":"portal_lead_unmatched","name":x["name"],"url":x["url"],"action":"verify official source before adding"} for x in m["unmatched"]]
        report["review_queue"]+=[{"type":"portal_lead_possible_duplicate","name":x["name"],"matched":x["matched_name"],"score":x["match_score"],"action":"human confirm same campus"} for x in m["review"]]
    if "saras" in sources:
        obs=official.saras(fetcher,schools,limit=args.limit); d=saras_diff(obs)
        report["sources"]["cbse_saras"]={"checked":len(obs),"verified":len(d["verified"]),"unverified":len(d["unverified"]),"items":obs}
        report["review_queue"]+=[{"type":"saras_unverified","name":o["name"],"affiliation":o["fields"]["affiliation_no"],"url":o["url"],"action":"check affiliation/status"} for o in d["unverified"]]
    cities=[c.strip().lower() for c in args.city.split(",")]
    city_schools=schools if cities==["all"] else [s for s in schools if str(s.get("city","Ahmedabad")).lower() in cities]
    if "cambridge" in sources:
        obs=official.cambridge_city(fetcher,args.city,limit=args.max_leads)
        report["sources"]["cambridge_directory"]={"city":args.city,"registered_found":len(obs),"items":obs}
    if "udise" in sources:
        obs=official.udise(fetcher,city_schools,limit=args.limit)
        report["sources"]["udise_kys"]={"checked":len(obs),"items":obs}
    if "directories" in sources:
        for name in ("cisce","cambridge","ib"):
            obs=official.directory(fetcher,name); report["sources"][name]=obs[0]
    if "school-sites" in sources:
        obs=school_sites.run(fetcher,schools,limit=args.limit); d=admissions_diff(obs,schools)
        from collections import Counter
        report["sources"]["school_official_sites"]={"checked":len(obs),
          "status_counts":dict(Counter(o["fields"]["admissions_status"] for o in obs)),"items":obs}
        report["admissions_diff"]=d
        report["review_queue"]+=[{"type":"admissions_change","name":c["name"],"current":c["current"],"observed":c["observed"],"url":c["url"],"action":"verify then update JSON"} for c in d["changes"]]
    if "fees" in sources or "frc" in sources:
        obs=[]
        if "fees" in sources: obs+=fees_adapter.run(fetcher,city_schools,limit=args.limit,workers=args.workers)
        if "frc" in sources: obs+=fees_adapter.run(fetcher,city_schools,limit=args.limit,use_frc=True,city=args.city)
        d=fees_diff(obs,schools)
        from collections import Counter
        report["sources"]["fees"]={"checked":len(obs),"reason_counts":dict(Counter((o["fields"].get("reason") or "extracted_with_year") for o in obs)),
          "with_class_fees":sum(1 for o in obs if any(str(k).isdigit() for k in (o["fields"].get("fees") or {}))),
          "with_year":sum(1 for o in obs if o["fields"].get("fee_year")),"items":obs}
        report["fees_diff"]=d
        report["review_queue"]+=[{"type":c["type"],"name":c["name"],"class":c.get("class"),
          "current":c.get("current"),"observed":c.get("observed"),"fee_year":c.get("fee_year"),
          "verified_for_update":c.get("verified_for_update",False),
          "action":"verified official fee - update JSON with year" if c.get("verified_for_update") else "review before publishing"} for c in d["changes"]]
    report["fetcher_stats"]=fetcher.stats
    out=Path(args.output); out.parent.mkdir(parents=True,exist_ok=True); out.write_text(json.dumps(report,indent=1))
    md=out.with_suffix(".md"); md.write_text(render_md(report))
    print(f"schools={len(schools)} preschools={len(preschools)} leads={report.get('leads',{}).get('total',0)} "
          f"review_queue={len(report['review_queue'])} network={fetcher.stats['network']} cache={fetcher.stats['cache']} "
          f"robots_blocked={fetcher.stats['robots_blocked']} errors={fetcher.stats['errors']}")
    print(f"report: {out}\nsummary: {md}")
    return report

def render_md(r):
    L=[f"# PinMySchool scraper run — {r['city']} ({r['ran_at']})","",
       f"Database: {r['database']['schools']} schools, {r['database']['preschools']} preschools. No LLM used.",""]
    for k,v in r["sources"].items():
        L.append(f"- **{k}**: {json.dumps({x:y for x,y in v.items() if x!='items'})[:300]}")
    if "leads" in r: L+=["",f"Portal leads: {r['leads']['total']} (matched {r['leads']['matched']}, review {r['leads']['review']}, unmatched {r['leads']['unmatched']}) — lead-only, verify official before publishing."]
    L+=["",f"## Review queue ({len(r['review_queue'])})",""]
    for q in r["review_queue"][:100]: L.append(f"- {q['type']}: {q.get('name')} — {q.get('action','')}")
    return "\n".join(L)+"\n"

def main():
    ap=argparse.ArgumentParser(prog="pinmyschool-scraper",description="Deterministic token-free scraper (no LLM)")
    sub=ap.add_subparsers(dest="cmd",required=True)
    r=sub.add_parser("run"); r.add_argument("--city",default="Ahmedabad")
    r.add_argument("--sources",default="portals,saras,directories,school-sites,cambridge,udise,fees")
    r.add_argument("--limit",type=int,default=25,help="max SARAS/school-site checks this run")
    r.add_argument("--max-leads",type=int,default=500); r.add_argument("--delay",type=float,default=1.0)
    r.add_argument("--data-dir",default=str(DEFAULT_DATA)); r.add_argument("--output",default=str(ROOT/"output"/"report.json"))
    r.add_argument("--workers",type=int,default=12)
    r.add_argument("--offline",action="store_true",help="cache only, zero network")
    args=ap.parse_args()
    if args.cmd=="run": run(args)
if __name__=="__main__": main()
