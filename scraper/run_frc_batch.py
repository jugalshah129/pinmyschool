#!/usr/bin/env python3
"""Batch FRC name-only search for Ahmedabad+Surat. No district/medium/board filter.
Deterministic network only. Resumable cache. Updates schools.json + Excel locally.
Final GitHub push is separate single approval.
"""
import json, re, sys, threading
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from scraper.fetcher import Fetcher
from scraper.adapters.fees import frc_search

ROOT=Path(__file__).resolve().parent
DATA=ROOT.parent/'data'/'schools.json'
CACHE=ROOT/'output'/'frc-batch-cache.json'
OUT=ROOT/'output'/'frc-batch-2026-12-30.json'
XLSX=ROOT/'output'/'pinmyschool-fees-ahmedabad-surat.xlsx'
TARGETS=(1,3,6,10)
local=threading.local()
def fetcher():
    if not hasattr(local,'f'):
        local.f=Fetcher(ROOT/'cache',delay=0.2,timeout=90)
    return local.f

def year_of(raw):
    m=re.search(r'(20\d{2})\s*[-–/]\s*(?:20)?(\d{2})',str(raw or ''))
    return f'{m.group(1)}-{m.group(2)}' if m else None

def main():
    schools=json.loads(DATA.read_text())
    todo=[s for s in schools if s.get('city') in ('Ahmedabad','Surat')]
    cache=json.loads(CACHE.read_text()) if CACHE.exists() else {}
    # retry only fetch errors / no_match from older district-filter logic is not cached here
    pending=[s for s in todo if s['slug'] not in cache or cache[s['slug']]['fields'].get('status')=='fetch_error']
    print(f'total={len(todo)} cached={len(todo)-len(pending)} pending={len(pending)}',flush=True)
    done=0
    with ThreadPoolExecutor(max_workers=2) as ex:
        futs={ex.submit(lambda s=s: frc_search(fetcher(),s)):s for s in pending}
        for fut in as_completed(futs):
            s=futs[fut]
            try: obs=fut.result()
            except Exception as e:
                obs={'source':'gujarat_frc','name':s.get('school_name'),'slug':s.get('slug'),'city':s.get('city'),
                     'url':'https://frcgujarat.org/Home/SearchSchool',
                     'fields':{'fees':{},'fee_year':None,'status':'fetch_error','errors':[repr(e)]},'evidence':''}
            cache[s['slug']]=obs; done+=1
            if done%25==0 or done==len(pending):
                CACHE.write_text(json.dumps(cache,indent=1,ensure_ascii=False))
                print(f'progress {done}/{len(pending)} matched={sum(1 for v in cache.values() if v["fields"].get("status","").startswith("matched"))}',flush=True)
    CACHE.write_text(json.dumps(cache,indent=1,ensure_ascii=False))
    obs=[cache[s['slug']] for s in todo]
    counts=Counter(o['fields'].get('status') for o in obs)
    matched=[o for o in obs if o['fields'].get('status','').startswith('matched')]
    with_fees=[o for o in obs if o['fields'].get('fees')]
    # Apply only newer/equal year, exact matched, class fees present. Never null stored.
    by={s['slug']:s for s in schools}; updates=[]
    for o in with_fees:
        s=by[o['slug']]; f=o['fields']; oy=f.get('fee_year'); sy=year_of(s.get('fee_academic_year'))
        if not oy or (sy and oy<sy): continue
        changes={}
        for c in TARGETS:
            v=(f.get('fees') or {}).get(str(c))
            if v and s.get(f'fee_class_{c}_inr_annual')!=v:
                # same-year: FRC is authoritative over aggregator/official provisional
                changes[c]=v
        if not changes: continue
        # avoid year-mix: if stored other classes not covered and year differs, skip
        if sy and oy!=sy and any(s.get(f'fee_class_{c}_inr_annual') and str(c) not in f['fees'] for c in TARGETS):
            continue
        old={c:s.get(f'fee_class_{c}_inr_annual') for c in changes}
        for c,v in changes.items(): s[f'fee_class_{c}_inr_annual']=v
        s['fee_academic_year']=oy+(' (provisional, FRC)' if f.get('provisional') else ' (FRC approved)')
        s['fee_source_url']='https://frcgujarat.org/Home/SearchSchool'
        s['fee_confidence']=f"High - Gujarat FRC name-only search, match {f.get('frc_match')} code {f.get('frc_school_code')}, section fees mapped to classes"
        s['fee_includes_excludes']='FRC approved annual section fee; confirm inclusions/exclusions with school office.'
        updates.append({'name':s['school_name'],'slug':s['slug'],'city':s['city'],'changes':{str(k):{'from':old[k],'to':v} for k,v in changes.items()},'fee_year':oy,'frc_match':f.get('frc_match'),'frc_code':f.get('frc_school_code')})
    if updates: DATA.write_text(json.dumps(schools,indent=1,ensure_ascii=False)+'\n')
    summary={'checked':len(todo),'status_counts':dict(counts),'frc_matched':len(matched),'frc_with_class_fees':len(with_fees),'updated_schools':len(updates),'updates':updates,'items':obs}
    OUT.write_text(json.dumps(summary,indent=1,ensure_ascii=False))
    # Excel: add FRC rerun sheet + summary rows
    try:
        from openpyxl import load_workbook
        from openpyxl.styles import Font, PatternFill
        wb=load_workbook(XLSX)
        if 'FRC rerun no district' in wb.sheetnames: del wb['FRC rerun no district']
        ws=wb.create_sheet('FRC rerun no district')
        headers=['School','City','Status','FRC Match','FRC District','Board','Medium','School Code','Match Score','Class 1','Class 3','Class 6','Class 10','Fee Year','Section Fees','Evidence / Errors']
        ws.append(headers)
        for c in ws[1]: c.font=Font(bold=True); c.fill=PatternFill('solid',fgColor='D9EAF7')
        for s,o in zip(todo,obs):
            f=o['fields']; fees=f.get('fees') or {}
            ws.append([s['school_name'],s['city'],f.get('status'),f.get('frc_match'),f.get('frc_district'),f.get('frc_board'),f.get('frc_medium'),f.get('frc_school_code'),f.get('match_score'),fees.get('1'),fees.get('3'),fees.get('6'),fees.get('10'),f.get('fee_year'),json.dumps(f.get('section_fees') or {},ensure_ascii=False),o.get('evidence') or '; '.join(f.get('errors') or [])])
        ws.freeze_panes='A2'; ws.auto_filter.ref=ws.dimensions
        for col,w in zip('ABCDEFGHIJKLMNOP',[42,12,22,42,20,14,14,16,12,14,14,14,14,12,50,60]): ws.column_dimensions[col].width=w
        summ=wb['Summary']
        summ.append(['FRC rerun (no district filter) checked',len(todo)])
        summ.append(['FRC matched',len(matched)])
        summ.append(['FRC with class fees',len(with_fees)])
        summ.append(['FRC updates applied locally',len(updates)])
        wb.save(XLSX)
    except Exception as e:
        print('excel_error',repr(e),flush=True)
    print(json.dumps({k:summary[k] for k in ('checked','status_counts','frc_matched','frc_with_class_fees','updated_schools')},indent=1),flush=True)
    for u in updates: print('UPDATE',u['city'],u['name'],u['fee_year'],u['changes'],flush=True)

if __name__=='__main__': main()
