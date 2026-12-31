from .normalize import similarity, norm_name

def match_leads(leads, schools, preschools, threshold=0.82, review_threshold=0.62):
    records=[]
    for s in schools: records.append((s.get("school_name",""),s.get("slug"),"school"))
    for p in preschools: records.append((p.get("preschool_name") or p.get("school_name") or p.get("name",""),p.get("slug"),"preschool"))
    matched=[]; review=[]; unmatched=[]
    for lead in leads:
        best=(0,None,None,None)
        for name,slug,kind in records:
            sc=similarity(lead.get("name",""),name)
            if sc>best[0]: best=(sc,name,slug,kind)
        item={**lead,"match_score":round(best[0],3),"matched_name":best[1],"matched_slug":best[2],"matched_kind":best[3]}
        if best[0]>=threshold: matched.append(item)
        elif best[0]>=review_threshold: review.append(item)
        else: unmatched.append(item)
    return {"matched":matched,"review":review,"unmatched":unmatched}

def admissions_diff(observations,schools):
    by_slug={s.get("slug"):s for s in schools}; changes=[]; same=0
    for o in observations:
        s=by_slug.get(o.get("slug")); 
        if not s: continue
        cur=(s.get("admissions_2027_28") or {}).get("status")
        new=o["fields"]["admissions_status"]
        # only flag confident open/closed differing from stored; not_announced is weak evidence
        if new in ("open","closed") and cur and new!=cur:
            changes.append({"slug":o["slug"],"name":o["name"],"current":cur,"observed":new,"url":o["url"],"evidence":o["evidence"]})
        else: same+=1
    return {"changes":changes,"unchanged_or_weak":same}

def saras_diff(observations):
    return {"verified":[o for o in observations if o["fields"].get("page_mentions_affiliation")],
            "unverified":[o for o in observations if not o["fields"].get("page_mentions_affiliation")]}


def fees_diff(observations,schools):
    """Compare observed class fees vs stored. Verified_for_update only when:
    official/FRC source, academic year present, class 1/3/6/10 amount differs or fills gap."""
    by_slug={s.get("slug"):s for s in schools}; changes=[]; verified=[]; same=0; no_fee=0
    for o in observations:
        s=by_slug.get(o.get("slug"))
        if not s: continue
        fees=(o.get("fields") or {}).get("fees") or {}
        # FRC section fees are not class fees: queue for review, never auto-map
        class_fees={k:v for k,v in fees.items() if str(k).isdigit()}
        if not class_fees:
            no_fee+=1
            if fees: changes.append({"slug":o["slug"],"name":o["name"],"type":"fee_section_review",
                "observed":fees,"fee_year":o["fields"].get("fee_year"),"url":o["url"],"evidence":o.get("evidence","")})
            continue
        year=o["fields"].get("fee_year")
        for cls,amt in sorted(class_fees.items(),key=lambda x:int(x[0])):
            cur=s.get(f"fee_class_{cls}_inr_annual")
            if cur==amt: same+=1; continue
            item={"slug":o["slug"],"name":o["name"],"type":"fee_change","class":int(cls),
                  "current":cur,"observed":amt,"fee_year":year,"current_year":s.get("fee_academic_year"),
                  "url":o["url"],"evidence":o.get("evidence",""),
                  "verified_for_update":bool(year and int(cls) in (1,3,6,10) and amt>=8000 and o.get("source") in ("school_official_site","gujarat_frc"))}
            changes.append(item)
            if item["verified_for_update"]: verified.append(item)
    return {"changes":changes,"verified_for_update":verified,"unchanged":same,"no_fee_found":no_fee}
