"""Deterministic fee extraction from official school pages/PDFs + Gujarat FRC.

No LLM. Nothing auto-publishes: observations are diffed vs stored fees and
only high-confidence, year-labelled, official-source values are marked
verified_for_update. FRC search requires a form POST with anti-forgery token
and cookies; implemented with stdlib, robots-checked, rate-limited by caller.
"""
import re, json, zlib
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse
from ..htmlutil import parse_html
from ..normalize import clean_text, similarity

ROMAN={'i':1,'ii':2,'iii':3,'iv':4,'v':5,'vi':6,'vii':7,'viii':8,'ix':9,'x':10,'xi':11,'xii':12}
YEAR_RE=re.compile(r'(20\d{2})\s*[-–/]\s*(20)?(\d{2})\b')
AMOUNT_RE=re.compile(r'(?:₹|Rs\.?|INR)\s*([0-9][0-9,]{3,})')
CLASS_RE=re.compile(r'\b(?:class|grade|std\.?|standard)\s*[-:]?\s*(XII|XI|X|IX|VIII|VII|VI|IV|V|III|II|I|\d{1,2})\b',re.I)
FEE_LINK=re.compile(r'fee|mandatory|public[- ]disclosure|disclosure|frc|prospectus',re.I)

def norm_year(raw):
    if not raw: return None
    m=YEAR_RE.search(str(raw))
    if not m: return None
    return f"{m.group(1)}-{m.group(3)}"

def years_in(text):
    out=[]
    for m in YEAR_RE.finditer(text or ''):
        y=f"{m.group(1)}-{m.group(3)}"
        if y not in out: out.append(y)
    return out

def latest_year(text):
    ys=years_in(text)
    return max(ys) if ys else None

def amounts(text):
    out=[]
    for m in AMOUNT_RE.finditer(text or ''):
        v=int(m.group(1).replace(',',''))
        if 3000 <= v <= 2000000: out.append(v)
    return out


PLAIN_NUM=re.compile(r'(?<![0-9])([0-9]{1,3}(?:,[0-9]{2,3})+|[0-9]{4,7})(?![0-9])')
def plain_amounts(text):
    out=[]
    for m in PLAIN_NUM.finditer(text or ''):
        v=int(m.group(1).replace(',',''))
        if 3000<=v<=2000000 and not (2020<=v<=2035): out.append(v)
    return out

def script_text(html):
    """Embedded JS/JSON fee data (Next.js, fee calculators, data blobs)."""
    if not html: return ''
    parts=[]
    for m in re.finditer(r'<script[^>]*>(.*?)</script>',html,re.S|re.I):
        blob=m.group(1)
        if not re.search(r'fee|tuition|class|grade',blob,re.I): continue
        blob=re.sub(r'//[^\n]*',' ',blob)
        blob=blob.replace('\\u20b9','₹').replace('\\u20B9','₹').replace('\\"','"').replace('&quot;','"')
        blob=re.sub(r'\\u([0-9a-fA-F]{4})',lambda x:chr(int(x.group(1),16)),blob)
        parts.append(blob)
    # JSON-ish key/value: "class1Fee":85000, grade_6: "92000"
    extra=[]
    for m in re.finditer(r'"?(?:class|grade|std)[_\- ]?(XII|XI|X|IX|VIII|VII|VI|IV|V|III|II|I|\d{1,2})[_\- ]?(?:fee|tuition|total|annual)?"?\s*[:=]\s*"?([0-9][0-9,]{3,})', ' '.join(parts), re.I):
        extra.append(f"Class {m.group(1)} fee ₹{m.group(2)}")
    return clean_text(' '.join(parts)+' '+' '.join(extra))[:120000]

SECTION_RANGES=[(re.compile(r'\bupper primary\b|\bmiddle school\b',re.I),(6,8)),
 (re.compile(r'\bsenior secondary\b|\bhigher secondary\b',re.I),(11,12)),
 (re.compile(r'\bsecondary\b',re.I),(9,10)),
 (re.compile(r'\bprimary\b',re.I),(1,5))]
RANGE_RE=re.compile(r'\b(?:class|grade|std\.?|standard|classes|grades)?\s*(XII|XI|X|IX|VIII|VII|VI|IV|V|III|II|I|\d{1,2})\s*(?:to|-|–|—)\s*(XII|XI|X|IX|VIII|VII|VI|IV|V|III|II|I|\d{1,2})\b',re.I)
def class_range(text):
    m=RANGE_RE.search(text or '')
    if m:
        a,b=_class_no(m.group(1)),_class_no(m.group(2))
        if a and b and 1<=a<b<=12: return (a,b)
    for rx,rng in SECTION_RANGES:
        if rx.search(text or ''): return rng
    return None

class _Tables(HTMLParser):
    def __init__(self):
        super().__init__(); self.tables=[]; self.table=None; self.row=None; self.cell=None
    def handle_starttag(self,tag,attrs):
        if tag=='table': self.table=[]
        elif tag=='tr' and self.table is not None: self.row=[]
        elif tag in ('td','th') and self.row is not None: self.cell=[]
        elif tag=='br' and self.cell is not None: self.cell.append(' ')
    def handle_endtag(self,tag):
        if tag in ('td','th') and self.cell is not None:
            self.row.append(clean_text(' '.join(self.cell))); self.cell=None
        elif tag=='tr' and self.row is not None:
            if any(self.row): self.table.append(self.row)
            self.row=None
        elif tag=='table' and self.table is not None:
            if self.table: self.tables.append(self.table)
            self.table=None
    def handle_data(self,data):
        if self.cell is not None and data.strip(): self.cell.append(data.strip())

def parse_tables(html):
    p=_Tables()
    try: p.feed(html or '')
    except Exception: pass
    return p.tables

def pdf_text(raw_text):
    """Best-effort text from PDF bytes decoded latin-1 by fetcher: FlateDecode streams + Tj/TJ strings."""
    if not raw_text: return ''
    data=raw_text.encode('latin-1','ignore')
    chunks=[]
    for m in re.finditer(rb'stream\r?\n(.*?)\r?\nendstream',data,re.S):
        blob=m.group(1)
        try: blob=zlib.decompress(blob)
        except Exception: pass
        for s in re.findall(rb'\((?:\\.|[^\\()])*\)\s*(?:Tj|TJ|\')',blob):
            t=s[1:s.rfind(b')')].decode('latin-1','ignore')
            t=t.replace('\\(','(').replace('\\)',')').replace('\\\\','\\')
            chunks.append(t)
        # TJ arrays
        for arr in re.findall(rb'\[(.*?)\]\s*TJ',blob,re.S):
            parts=[x.decode('latin-1','ignore') for x in re.findall(rb'\((?:\\.|[^\\()])*\)',arr)]
            if parts: chunks.append(''.join(p[1:-1] for p in parts))
    return clean_text(' '.join(chunks))

def _class_no(tok):
    tok=str(tok).lower()
    return ROMAN.get(tok) or (int(tok) if tok.isdigit() else None)

COMPONENT_RE=re.compile(r'tuition|term\b|term fee|annual charge|development|activity|exam|lab|laboratory|library|smart|misc|composite|education fee|school fee',re.I)
EXCLUDE_COMP=re.compile(r'admission|one[- ]time|refundable|caution|transport|food|meal|hostel|boarding|optional|uniform|book|kit',re.I)
TOTAL_RE=re.compile(r'\btotal\b|annual fee|yearly fee|fee per annum|per annum|annual total',re.I)
PERIOD_RE=re.compile(r'per month|monthly|/month|per quarter|quarterly',re.I)

def _row_amount(row, header):
    """Return (amount, flag, reject_reason). Header-aware total/component/plain parsing."""
    joined=' | '.join(row)
    period=None
    if re.search(r'per month|monthly|/month',joined+' '+' '.join(header),re.I): period=('monthly',12)
    elif re.search(r'per quarter|quarterly',joined+' '+' '.join(header),re.I): period=('quarterly',4)
    # year columns: choose latest year column
    year_cols=[(i,norm_year(h)) for i,h in enumerate(header) if norm_year(h)]
    if len(year_cols)>=2 and len(row)>max(i for i,_ in year_cols):
        i,y=max(year_cols,key=lambda z:z[1])
        am=amounts(row[i]) or plain_amounts(row[i])
        if am: return am[0],f'latest_year_column:{y}',None
    # total column
    for i,h in enumerate(header):
        if i<len(row) and TOTAL_RE.search(h) and not EXCLUDE_COMP.search(h):
            am=amounts(row[i]) or plain_amounts(row[i])
            if am:
                if period:
                    if 'total' in h.lower(): return am[0]*period[1],f'annualised_{period[0]}_total',None
                    return None,None,'monthly_or_quarterly_not_total'
                return am[0],'total_column',None
    tot=re.search(r'total[^₹0-9]{0,30}(?:₹|Rs\.?|INR)\s*([0-9][0-9,]{3,})',joined,re.I)
    if tot:
        v=int(tot.group(1).replace(',',''))
        if period: return v*period[1],f'annualised_{period[0]}_total',None
        return v,'total_label',None
    # component columns sum (recurring only)
    comp=[]; has_tuition=False
    for i,h in enumerate(header):
        if i>=len(row) or i==0: continue
        if COMPONENT_RE.search(h) and not EXCLUDE_COMP.search(h):
            am=amounts(row[i]) or plain_amounts(row[i])
            if am:
                comp.append(am[0])
                if 'tuition' in h.lower(): has_tuition=True
    if len(comp)>=2 and has_tuition:
        if period: return None,None,'monthly_component_only'
        return sum(comp),'component_sum',None
    if len(comp)==1 and has_tuition and re.search(r'annual|per annum|yearly',header[comp and 0] if False else ' '.join(header),re.I):
        return comp[0],'tuition_annual_only',None
    # single amount in row (plain numbers allowed in table context)
    am=amounts(joined)
    if not am:
        # plain amounts only from cells after class cell, excluding class/range numbers
        cells=row[1:] if len(row)>1 else []
        am=[]
        for c in cells: am+=plain_amounts(c)
    am=[a for a in am if a>=3000]
    if period:
        return None,None,'monthly_or_quarterly_not_total'
    if len(am)==1: return am[0],'single_amount',None
    if len(am)>1:
        # repeated identical amounts are fine
        if len(set(am))==1: return am[0],'single_amount',None
        return None,None,'ambiguous_multiple_amounts'
    return None,None,'no_amount_in_row'


def dropdown_fees(html):
    """WordPress dropdown-content: <option value=X>Std. 1</option> -> panel div with TOTAL table.
    Also JS grade handlers: selectedGradeElement==1 { consolidated-fees html("1,70,100") }."""
    fees={}; flags={}
    if not html: return fees,flags
    opts=re.findall(r'<option[^>]+value="([^"]+)"[^>]*>(.*?)</option>',html,re.S|re.I)
    panels={}
    for m in re.finditer(r'data-dropdowncontent-value="([^"]+)"',html):
        seg=html[m.end():m.end()+6000]
        nxt=seg.find('data-dropdowncontent-value=')
        if nxt>0: seg=seg[:nxt]
        tot=re.search(r'TOTAL\s*(?:</[^>]+>\s*)*<td[^>]*>\s*(?:<[^>]+>\s*)*(?:Rs\.?|₹|INR)\s*([0-9][0-9,]{3,})',seg,re.I) or re.search(r'TOTAL[^0-9₹]{0,80}(?:Rs\.?|₹|INR)\s*([0-9][0-9,]{3,})',seg,re.I)
        if tot:
            v=int(tot.group(1).replace(',',''))
            opt=re.search(r'optional[^0-9₹]{0,40}(?:Rs\.?|₹|INR)\s*([0-9][0-9,]{2,})',seg,re.I)
            if opt: v-=int(opt.group(1).replace(',',''))
            panels[m.group(1)]=v
    for val,label in opts:
        label=clean_text(re.sub(r'<[^>]+>',' ',label))
        amt=panels.get(val) or panels.get(val.strip('”"'))
        if not amt:
            # value itself may encode range std-1-8 and panel key differs by quotes
            for k,v in panels.items():
                if k.strip('”"')==val.strip('”"'): amt=v;break
        if not amt: continue
        rng=class_range(val) or class_range(label)
        cm=CLASS_RE.search(label)
        if rng and (RANGE_RE.search(val) or RANGE_RE.search(label)):
            for cn in range(rng[0],rng[1]+1):
                if cn in (1,3,6,10): fees[cn]=amt; flags[str(cn)]='dropdown_panel_range'
        elif cm:
            cn=_class_no(cm.group(1))
            if cn: fees[cn]=amt; flags[str(cn)]='dropdown_panel'
    # JS grade handlers with consolidated/total fee (ignore enrichment/optional/admission)
    clean=re.sub(r'//[^\n]*',' ',html)
    for m in re.finditer(r'(?:selectedGrade\w*|grade|class)\s*==\s*(\d{1,2})\b(.*?)(?=(?:selectedGrade\w*|grade|class)\s*==\s*\d|</script>)',clean,re.S|re.I):
        cn=int(m.group(1)); seg=m.group(2)[:2500]
        tot=re.search(r'consolidated[-_ ]?fees?[^0-9]{0,60}([0-9][0-9,]{4,})',seg,re.I) or re.search(r'total[-_ ]?fees?[^0-9]{0,60}([0-9][0-9,]{4,})',seg,re.I)
        if tot and 1<=cn<=12:
            fees[cn]=int(tot.group(1).replace(',','')); flags[str(cn)]='js_grade_consolidated'
    return fees,flags

def extract_fees_detailed(text, tables=None, html=''):
    fees={}; flags={}; rejects=[]
    _df,_dfl=dropdown_fees(html)
    fees.update(_df); flags.update(_dfl)
    def put(cn,amt,flag):
        if not cn or not (1<=cn<=12) or not amt or amt<8000 or amt>2000000: return
        if cn in fees and fees[cn]!=amt:
            rejects.append(f'conflict_class_{cn}'); return
        fees[cn]=amt; flags[str(cn)]=flag
    for table in (tables or []):
        if not table: continue
        header=table[0] if table else []
        # transposed: header has class labels, amount row below
        hclasses=[_class_no(m.group(1)) if (m:=CLASS_RE.search(h)) else None for h in header]
        if sum(1 for c in hclasses if c)>=2:
            for row in table[1:]:
                if not re.search(r'fee|total|tuition|annual',row[0] if row else '',re.I): continue
                if PERIOD_RE.search(' '.join(row),re.I) and not TOTAL_RE.search(row[0],re.I): continue
                for i,cn in enumerate(hclasses):
                    if cn and i<len(row):
                        am=amounts(row[i]) or plain_amounts(row[i])
                        if am: put(cn,am[0],'transposed_table')
            continue
        for ri,row in enumerate(table):
            joined=' | '.join(row)
            rng=class_range(row[0] if row else '') or (class_range(joined) if re.search(r'fee|tuition|total|annual|primary|secondary',joined,re.I) else None)
            cm=CLASS_RE.search(joined)
            # a range row also matches CLASS_RE on first number; prefer range
            is_range = rng and RANGE_RE.search(joined)
            if not cm and not rng: continue
            if ri==0 and re.search(r'class|grade|standard',joined,re.I) and not amounts(joined): continue
            amt,flag,rej=_row_amount(row,header)
            if rej:
                if cm or rng: rejects.append(rej)
                continue
            if is_range or (rng and not cm):
                for cn in range(rng[0],rng[1]+1):
                    if cn in (1,3,6,10): put(cn,amt,f'section_range_{rng[0]}-{rng[1]}:{flag}')
            elif cm:
                put(_class_no(cm.group(1)),amt,flag)
    t=text or ''
    for m in CLASS_RE.finditer(t):
        cn=_class_no(m.group(1))
        if not cn or cn>12 or cn in fees: continue
        window=t[m.start():m.end()+220]
        if re.match(r'\s*(?:to|-|–)\s*(?:[ivx]+|\d+)',t[m.end():m.end()+12],re.I):
            rng=class_range(t[m.start():m.end()+20])
            if rng and re.search(r'fee|tuition|total|annual',t[max(0,m.start()-80):m.end()+220],re.I):
                nxt=CLASS_RE.search(window,10)
                w=window[:nxt.start()] if nxt else window
                if PERIOD_RE.search(w,re.I): rejects.append('monthly_or_quarterly_not_total'); continue
                tot=re.search(r'total[^₹0-9]{0,30}(?:₹|Rs\.?|INR)\s*([0-9][0-9,]{3,})',w,re.I)
                am=[int(tot.group(1).replace(',',''))] if tot else amounts(w)
                if am:
                    for c2 in range(rng[0],rng[1]+1):
                        if c2 in (1,3,6,10): put(c2,am[0],f'section_range_{rng[0]}-{rng[1]}:text')
            continue
        if PERIOD_RE.search(window,re.I):
            if re.search(r'total',window,re.I):
                mult=12 if re.search(r'month',window,re.I) else 4
                tot=re.search(r'total[^₹0-9]{0,30}(?:₹|Rs\.?|INR)\s*([0-9][0-9,]{3,})',window,re.I)
                if tot: put(cn,int(tot.group(1).replace(',',''))*mult,'annualised_period_total:text'); continue
            rejects.append('monthly_or_quarterly_not_total'); continue
        if not re.search(r'fee|tuition|total|annual',t[max(0,m.start()-160):m.end()+220],re.I): continue
        nxt=CLASS_RE.search(window,10)
        if nxt: window=window[:nxt.start()]
        tot=re.search(r'total[^₹0-9]{0,30}(?:₹|Rs\.?|INR)\s*([0-9][0-9,]{3,})',window,re.I)
        am=[int(tot.group(1).replace(',',''))] if tot else amounts(window)
        if am and am[0]>=8000: put(cn,am[0],'text')
    return fees,flags,rejects

def extract_fees(text, tables=None):
    return extract_fees_detailed(text,tables)[0]

def fee_candidates(links, base):
    host=urlparse(base).netloc
    out=[]
    for url,text in links:
        if urlparse(url).netloc!=host: continue
        if FEE_LINK.search(url+' '+text) and url not in out: out.append(url)
    # PDFs first (mandatory disclosure), then fee pages
    return sorted(out,key=lambda u:(0 if u.lower().endswith('.pdf') else 1))[:5]

COMMON_PATHS=['/fee-structure/','/fees/','/fee/','/admissions/fee-structure/','/mandatory-disclosure/','/public-disclosure/','/disclosure/','/admissions/fees/']
def check_school_fees(fetcher,school):
    site=school.get('official_website')
    base={'source':'school_official_site','kind':'fees','name':school.get('school_name'),'slug':school.get('slug'),'city':school.get('city')}
    if not site:
        return {**base,'url':None,'fields':{'fees':{},'fee_year':None,'checked_urls':[],'reason':'no_website'},'evidence':''}
    r=fetcher.get(site)
    if r.get('error') or not r.get('text'):
        return {**base,'url':site,'fields':{'fees':{},'fee_year':None,'checked_urls':[site],
                'reason':'robots_disallowed' if r.get('error')=='robots_disallowed' else 'site_unreachable',
                'error':r.get('error'),'status':r.get('status')},'evidence':''}
    text,links=parse_html(r['text'],site)
    pages=[(site,text+' '+script_text(r['text']),r['text'])]
    cands=fee_candidates(links,site)
    # admissions links often lead to fee pages
    adm=[u for u,t in links if re.search(r'admission',u+' '+t,re.I) and urlparse(u).netloc==urlparse(site).netloc][:2]
    seen={site}
    queue=list(dict.fromkeys(cands+adm))
    if not cands:
        # sitemap discovery
        origin=f"{urlparse(site).scheme}://{urlparse(site).netloc}"
        sm=fetcher.get(origin+'/sitemap.xml')
        if sm.get('text'):
            locs=re.findall(r'<loc>\s*([^<\s]+)\s*</loc>',sm['text'])
            queue+= [u for u in locs if FEE_LINK.search(u) and urlparse(u).netloc==urlparse(site).netloc][:5]
        if not queue:
            queue=[urljoin(origin,cp) for cp in COMMON_PATHS]
    hops=0
    while queue and len(pages)<9:
        u=queue.pop(0)
        if u in seen: continue
        seen.add(u); hops+=1
        r2=fetcher.get(u)
        if not r2.get('text') or (r2.get('status') and r2['status']>=400): continue
        if u.lower().endswith('.pdf') or 'pdf' in u.lower():
            pages.append((u,pdf_text(r2['text']),r2['text']))
        else:
            t2,l2=parse_html(r2['text'],u)
            pages.append((u,t2+' '+script_text(r2['text']),r2['text']))
            for u2 in fee_candidates(l2,u)[:3]:
                if u2 not in seen and u2 not in queue: queue.append(u2)
    best=None; all_rejects=[]
    for url,t,html in pages:
        fees,flags,rejects=extract_fees_detailed(t,parse_tables(html),html)
        all_rejects+=rejects
        if not fees: continue
        yms=[norm_year(m.group(1)) for m in re.finditer(r'(?:fee|fees|academic year|session)[^.]{0,90}?(20\d{2}\s*[-–/]\s*(?:20)?\d{2})',t,re.I)]
        yms+=[norm_year(m.group(1)) for m in re.finditer(r'(20\d{2}\s*[-–/]\s*(?:20)?\d{2})[^.]{0,90}?(?:fee|fees)',t,re.I)]
        yms=[y for y in yms if y and '2023'<=y[:4]<='2028']
        year=max(yms) if yms else None
        # latest-year-column flag carries year
        for f in flags.values():
            if 'latest_year_column:' in f: year=f.split(':')[-1]
        if not year:
            ys=[y for y in years_in(url+' '+t[:2000]) if '2023'<=y[:4]<='2028']
            year=max(ys) if ys and re.search(r'fee',url+t[:500],re.I) else None
        target=sum(1 for c in fees if c in (1,3,6,10))
        score=(target,len(fees),1 if year else 0,1 if 'fee' in url.lower() else 0)
        if best is None or score>best[0]: best=(score,url,fees,year,t,flags)
    checked=[p[0] for p in pages]
    if not best:
        reason='no_fee_page_found' if len(pages)<=1 else ('monthly_component_only' if 'monthly_component_only' in all_rejects or 'monthly_or_quarterly_not_total' in all_rejects else 'fee_page_no_class_amounts')
        if 'ambiguous_multiple_amounts' in all_rejects: reason='ambiguous_multiple_amounts'
        return {**base,'url':site,'fields':{'fees':{},'fee_year':None,'checked_urls':checked,'reason':reason,
                'reject_reasons':sorted(set(all_rejects))},'evidence':''}
    _,url,fees,year,t,flags=best
    ev=''
    m=CLASS_RE.search(t)
    if m: ev=clean_text(t[max(0,m.start()-120):m.start()+260])[:380]
    reason=None if year else 'amounts_no_year'
    if year and not any(c in (1,3,6,10) for c in fees): reason='no_target_classes'
    return {**base,'url':url,'fields':{'fees':{str(k):v for k,v in sorted(fees.items())},'fee_year':year,
            'flags':flags,'reason':reason,'reject_reasons':sorted(set(all_rejects)),
            'provisional':bool(re.search(r'provisional|proposed',t,re.I)),'checked_urls':checked},
            'evidence':ev}

# ---- Gujarat FRC (frcgujarat.org) ----
FRC='https://frcgujarat.org'
def parse_frc_search(html):
    m=re.search(r'var jsonModel\s*=\s*(\[.*?\]);',html or '',re.S)
    if not m: return []
    try: return json.loads(m.group(1))
    except Exception: return []

def parse_frc_fees(rows):
    """GetFeesList rows -> section fees by academic year.

    Live JS fields (inspected 2026-12-30): SanctionName (sic), ProposedYearFee,
    CurrentProposedYearFee, Fee201920 ... Fee202728. Older field names retained.
    """
    out={}
    for r in rows or []:
        if not isinstance(r,dict): continue
        label=(r.get('SanctionName') or r.get('SectionName') or r.get('ClassName') or
               r.get('Standard') or r.get('Section') or '')
        def num(k):
            try:
                v=float(str(r.get(k)).replace(',','')); return int(v) if v>0 else None
            except Exception: return None
        years={}
        for k,v in r.items():
            m=re.fullmatch(r'Fee(20\d{2})(\d{2})',str(k))
            if m and num(k): years[f"{m.group(1)}-{m.group(2)}"]=num(k)
        latest=max(years) if years else norm_year(r.get('AcademicYear') or r.get('Year') or '')
        out[str(label).strip()]={'previous_year_fee':num('PreviousYearFee'),
                         'proposed_fee':num('ProposedFee') or num('ProposedYearFee'),
                         'current_proposed_year_fee':num('CurrentProposedYearFee'),
                         'fees_by_year':years,'latest_year':latest,
                         'latest_fee':years.get(latest) if latest else None,'year':latest}
    return out

def _frc_queries(school):
    name=re.sub(r'\([^)]*\)',' ',school.get('school_name',''))
    name=re.sub(r'[^A-Za-z0-9& ]+',' ',name); name=re.sub(r'\s+',' ',name).strip()
    words=[w for w in name.split() if w.lower() not in ('the','school','international','academy','vidyalaya','high','secondary','primary','english','medium')]
    qs=[]
    for q in [' '.join(words[:3]),' '.join(words[:2]),name,' '.join(words[:4])]:
        q=q.strip()
        if len(q)>=3 and q.lower() not in [x.lower() for x in qs]: qs.append(q)
    return qs

def _frc_token(fetcher,force=False):
    tok=getattr(fetcher,'_frc_token',None)
    if tok and not force: return tok
    # Anti-forgery token is paired with session cookie: never use cached page.
    page=fetcher.get(FRC+'/Home/SearchSchool',use_cache=False)
    m=re.search(r'__RequestVerificationToken[^>]+value="([^"]+)"',page.get('text') or '')
    tok=m.group(1) if m else ''
    fetcher._frc_token=tok; fetcher._frc_page_error=page.get('error')
    return tok

def _frc_score(school,row):
    score=similarity(school.get('school_name',''),row.get('SchoolName',''))
    district=str(row.get('DistrictName') or '').lower(); city=str(school.get('city') or '').lower()
    if city and city in district: score+=0.08
    if district in ('gandhinagar','ahmedabad corporation','surat corporation'): score+=0.04
    area=' '.join(str(school.get(k) or '') for k in ('area','campus_branch','full_address')).lower()
    rowtext=' '.join(str(row.get(k) or '') for k in ('SchoolName','SchoolAddress','BlockName')).lower()
    hits=sum(1 for w in set(re.findall(r'[a-z]{4,}',area)) if w in rowtext)
    return min(score+hits*0.02,1.0)

def _section_classes(label):
    t=str(label).lower()
    rng=class_range(t)
    if rng: return list(range(rng[0],rng[1]+1))
    if 'pre' in t and 'primary' in t: return []
    if 'upper primary' in t or 'middle' in t: return [6,7,8]
    if 'higher secondary' in t or 'senior secondary' in t: return [11,12]
    if 'secondary' in t: return [9,10]
    if 'primary' in t: return [1,2,3,4,5]
    if re.fullmatch(r'\d{1,2}',t.strip()): return [int(t.strip())]
    m=re.search(r'\b(?:std|class|grade)\s*[-:]?\s*(\d{1,2})\b',t)
    return [int(m.group(1))] if m else []

def frc_search(fetcher,school,city=None):
    """Search FRC by school name only: district/medium/board left blank (Select).

    District filtering hid Ahmedabad Corporation / Surat Corporation / Gandhinagar
    campuses. City is used only to rank candidates, never as a form filter.
    """
    base={'source':'gujarat_frc','kind':'fees','name':school.get('school_name'),
          'slug':school.get('slug'),'city':school.get('city') or city,'url':FRC+'/Home/SearchSchool'}
    if not hasattr(fetcher,'post'):
        return {**base,'fields':{'fees':{},'fee_year':None,'status':'post_not_supported'},'evidence':''}
    rows=[]; queries=_frc_queries(school); errors=[]
    for attempt in range(2):
        tok=_frc_token(fetcher,force=attempt>0)
        if not tok:
            errors.append(getattr(fetcher,'_frc_page_error',None) or 'token_not_found'); continue
        for query in queries:
            r=fetcher.post(FRC+'/Home/SearchSchool_new',
                {'__RequestVerificationToken':tok,'fisrtLoad':'0','currentDistrict':'',
                 'currentMedium':'','currentBoard':'','SearchString':query,'search':'searchNew'},
                referer=FRC+'/Home/SearchSchool')
            if r.get('error'): errors.append(r['error'])
            found=parse_frc_search(r.get('text') or '')
            seen={(x.get('Id'),x.get('SchoolCode'),x.get('MediumID'),x.get('BoardId')) for x in rows}
            rows += [x for x in found if (x.get('Id'),x.get('SchoolCode'),x.get('MediumID'),x.get('BoardId')) not in seen]
            scored=sorted(((_frc_score(school,x),x) for x in rows),key=lambda z:-z[0])
            if scored and scored[0][0]>=0.82: break
        if rows: break
    scored=sorted(((_frc_score(school,x),x) for x in rows),key=lambda z:-z[0])
    if not scored or scored[0][0]<0.62:
        return {**base,'fields':{'fees':{},'section_fees':{},'fee_year':None,
                'status':'no_match' if rows or not errors else 'fetch_error','queries':queries,
                'errors':sorted(set(str(e) for e in errors if e)),
                'candidates':[x.get('SchoolName') for _,x in scored[:5]]},'evidence':''}
    score,match=scored[0]
    r2=fetcher.post(FRC+'/Home/GetFeesList',json_body={'schholdetails':match},referer=FRC+'/Home/SearchSchool')
    try: fee_rows=json.loads(r2.get('text') or '[]')
    except Exception: fee_rows=[]
    section_fees=parse_frc_fees(fee_rows if isinstance(fee_rows,list) else [])
    years=[v['latest_year'] for v in section_fees.values() if v.get('latest_year')]
    fee_year=max(years) if years else None
    class_fees={}; flags={}
    for label,v in section_fees.items():
        amt=(v.get('fees_by_year') or {}).get(fee_year) if fee_year else None
        if not amt: continue
        for cls in _section_classes(label):
            if cls in (1,3,6,10) and cls not in class_fees:
                class_fees[str(cls)]=amt; flags[str(cls)]='frc_section:'+label
    return {**base,'fields':{'fees':class_fees,'section_fees':section_fees,'fee_year':fee_year,
                      'flags':flags,'provisional':match.get('FeeStatus')==1,
                      'frc_match':match.get('SchoolName'),'frc_school_code':match.get('SchoolCode'),
                      'frc_district':match.get('DistrictName'),'frc_board':match.get('Board'),
                      'frc_medium':match.get('Medium'),'match_score':round(score,3),
                      'fee_status':match.get('FeeStatus'),'queries':queries,
                      'status':'matched_with_fees' if class_fees else 'matched_no_class_fees'},
            'evidence':f"FRC name-only search match {match.get('SchoolName')} ({match.get('DistrictName')}, {match.get('Board')}, {match.get('Medium')}, code {match.get('SchoolCode')}) score {score:.2f}; district filter blank"}

def run(fetcher,schools,limit=25,use_frc=False,city='Ahmedabad',workers=12,cache_dir=None):
    todo=schools[:limit] if limit else schools
    if use_frc or workers<=1:
        return [o for o in ((frc_search(fetcher,s,city) if use_frc else check_school_fees(fetcher,s)) for s in todo) if o]
    from concurrent.futures import ThreadPoolExecutor
    from ..fetcher import Fetcher
    def work(s):
        f=Fetcher(cache_dir or fetcher.cache,delay=fetcher.delay,offline=fetcher.offline)
        o=check_school_fees(f,s); o['_stats']=f.stats; return o
    with ThreadPoolExecutor(max_workers=workers) as ex:
        out=list(ex.map(work,todo))
    for o in out:
        st=o.pop('_stats',{})
        for k in fetcher.stats: fetcher.stats[k]+=st.get(k,0)
    return out
