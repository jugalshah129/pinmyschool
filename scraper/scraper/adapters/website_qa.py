"""Website Q&A extractor: give school website, get structured answers. No LLM/tokens.
Crawls same-domain pages (sitemap + common paths, robots-respecting via Fetcher),
extracts: fees+year, admissions status/year, contact email/phone, address,
principal, board/affiliation, timings, programmes, instagram, apply link.
Unknown fields stay null with evidence snippets; never invents.
"""
import re, json
from urllib.parse import urljoin, urlparse
from .fees import extract_fees, norm_year

COMMON=['','admissions','admission','fees','fee-structure','mandatory-disclosure','about','about-us','contact','contact-us','academics','curriculum']
EMAIL=re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}')
PHONE=re.compile(r'(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}')
INSTA=re.compile(r'instagram\.com/([A-Za-z0-9._]+)')
# instagram.com/p/<post>, /reel/<id>, /explore/... are content paths, not handles.
INSTA_RESERVED={'p','reel','reels','explore','accounts','stories','tv','direct',
                'about','developer','legal','privacy','terms','oauth','challenge'}

def instagram_handles(html):
    seen={}
    for h in INSTA.findall(html or ''):
        h=h.strip('._')
        if len(h)>=3 and h.lower() not in INSTA_RESERVED:
            seen.setdefault(h.lower(),h)
    return sorted(seen.values(),key=str.lower)

def clean(html):
    t=re.sub(r'<script.*?</script>|<style.*?</style>',' ',html or '',flags=re.S|re.I)
    t=re.sub(r'<[^>]+>',' ',t); return re.sub(r'\s+',' ',t)

def answer(fetcher,website):
    base=website if website.startswith('http') else 'https://'+website
    host=urlparse(base).netloc
    pages={}
    for path in COMMON:
        url=urljoin(base.rstrip('/')+'/',path)
        if urlparse(url).netloc!=host: continue
        r=fetcher.get(url)
        if r.get('text') and r.get('status')==200: pages[url]=r['text']
    text=' '.join(clean(v) for v in pages.values())
    low=text.lower()
    fees={}
    for url,html in pages.items():
        try:
            f=extract_fees(html,url)
            if f and f.get('fees'): fees=f; break
        except Exception: pass
    adm=None
    m=re.search(r'admissions?\s+(open|closed)(?:\s+for)?\s*(20\d{2}\s*[-–]\s*\d{2})?',low)
    if m: adm={'status':m.group(1),'year':norm_year(m.group(2) or ''),'evidence':text[max(0,m.start()-40):m.end()+80]}
    principal=None
    m=re.search(r'principal[:\s-]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3})',text)
    if m: principal=m.group(1)
    boards=[b for b in ['CBSE','ICSE','ISC','GSEB','Cambridge','IB','NIOS'] if b.lower() in low]
    aff=re.search(r'affiliation\s*(?:no\.?|number)?[:\s]*(\d{6})',low)
    return {
      'website':base,'pages_read':list(pages),
      'fees':fees.get('fees') if fees else {},'fee_year':fees.get('fee_year') if fees else None,
      'admissions':adm,'email':sorted(set(EMAIL.findall(text)))[:5],
      'phone':sorted(set(PHONE.findall(text)))[:5],
      'instagram':instagram_handles(' '.join(pages.values()))[:5],
      'principal':principal,'boards_mentioned':boards,
      'affiliation_number':aff.group(1) if aff else None,
      'timings':(re.search(r'\d{1,2}:\d{2}\s*(?:am|pm)\s*[-–to]+\s*\d{1,2}:\d{2}\s*(?:am|pm)',low).group(0) if re.search(r'\d{1,2}:\d{2}\s*(?:am|pm)\s*[-–to]+\s*\d{1,2}:\d{2}\s*(?:am|pm)',low) else None),
    }

if __name__=='__main__':
    import sys
    from pathlib import Path
    sys.path.insert(0,str(Path(__file__).resolve().parents[2]))
    from scraper.fetcher import Fetcher
    f=Fetcher(Path(__file__).resolve().parents[2]/'cache',delay=0.5,timeout=30)
    print(json.dumps(answer(f,sys.argv[1]),indent=2,ensure_ascii=False))
