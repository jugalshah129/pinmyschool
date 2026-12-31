import re
from html.parser import HTMLParser
from urllib.parse import urljoin
from .normalize import clean_text

class _P(HTMLParser):
    def __init__(self):
        super().__init__(); self.text=[]; self.links=[]; self.skip=0; self.cur=None
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if tag in ("script","style","noscript"): self.skip+=1
        if tag=="a" and d.get("href"): self.cur=[d["href"],""]
    def handle_endtag(self,tag):
        if tag in ("script","style","noscript") and self.skip: self.skip-=1
        if tag=="a" and self.cur: self.links.append(tuple(self.cur)); self.cur=None
    def handle_data(self,data):
        if self.skip: return
        if data.strip(): self.text.append(data.strip())
        if self.cur: self.cur[1]+=data.strip()+" "

def parse_html(html,base=""):
    p=_P()
    try: p.feed(html or "")
    except Exception: pass
    links=[(urljoin(base,h),clean_text(t)) for h,t in p.links if not h.startswith(("mailto:","tel:","javascript:","#"))]
    return clean_text(" ".join(p.text)), links

def sitemap_locs(xml):
    return re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", xml or "")

def snippet_around(text,pattern,width=220):
    m=re.search(pattern,text or "",re.I)
    if not m: return ""
    return clean_text(text[max(0,m.start()-width//2):m.end()+width//2])[:width]
