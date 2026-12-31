import hashlib, json, time, urllib.request, urllib.error, urllib.robotparser, urllib.parse, http.cookiejar
from pathlib import Path
from urllib.parse import urlparse

UA="PinMySchoolBot/0.1 (+https://jugalshah129.github.io/pinmyschool/terms/; data-refresh; respects robots)"

class Fetcher:
    """Cached, robots-respecting, per-host rate-limited fetcher (stdlib only)."""
    def __init__(self, cache_dir, delay=1.0, ttl_hours=24*7, timeout=20, max_bytes=3_000_000, offline=False):
        self.cache=Path(cache_dir); self.cache.mkdir(parents=True,exist_ok=True)
        self.delay=delay; self.ttl=ttl_hours*3600; self.timeout=timeout; self.max_bytes=max_bytes; self.offline=offline
        self.last={}; self.robots={}; self.cj=http.cookiejar.CookieJar(); self.opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.cj)); self.stats={"network":0,"cache":0,"robots_blocked":0,"errors":0}
    def _key(self,url): return hashlib.sha256(url.encode()).hexdigest()
    def allowed(self,url):
        p=urlparse(url); origin=f"{p.scheme}://{p.netloc}"
        if origin not in self.robots:
            rp=urllib.robotparser.RobotFileParser(); rp.set_url(origin+"/robots.txt")
            try:
                if self.offline: raise OSError("offline")
                req=urllib.request.Request(origin+"/robots.txt",headers={"User-Agent":UA})
                with urllib.request.urlopen(req,timeout=10) as r:
                    rp.parse(r.read(200_000).decode("utf-8","ignore").splitlines())
            except Exception:
                rp.parse([])  # no robots retrievable -> allowed, still rate-limited
            self.robots[origin]=rp
        return self.robots[origin].can_fetch(UA,url)
    def get(self,url,use_cache=True):
        """Return dict {url,status,text,from_cache,error}. Never raises."""
        key=self._key(url); body=self.cache/f"{key}.body"; meta=self.cache/f"{key}.json"
        if use_cache and body.exists() and meta.exists():
            try:
                m=json.loads(meta.read_text())
                if time.time()-m.get("fetched_at",0) < self.ttl:
                    self.stats["cache"]+=1
                    return {"url":url,"status":m.get("status"),"text":body.read_text(errors="ignore"),"from_cache":True,"error":m.get("error")}
            except Exception: pass
        if self.offline:
            return {"url":url,"status":None,"text":"","from_cache":False,"error":"offline_no_cache"}
        if not self.allowed(url):
            self.stats["robots_blocked"]+=1
            return {"url":url,"status":None,"text":"","from_cache":False,"error":"robots_disallowed"}
        host=urlparse(url).netloc
        wait=self.delay-(time.time()-self.last.get(host,0))
        if wait>0: time.sleep(wait)
        self.last[host]=time.time(); self.stats["network"]+=1
        try:
            req=urllib.request.Request(url,headers={"User-Agent":UA,"Accept":"text/html,application/xhtml+xml,application/xml,text/plain"})
            with self.opener.open(req,timeout=self.timeout) as r:
                raw=r.read(self.max_bytes); status=r.status; final=r.geturl()
            text=raw.decode("utf-8","ignore"); err=None
        except urllib.error.HTTPError as e:
            status=e.code; final=url
            try: text=e.read(200_000).decode('utf-8','ignore')
            except Exception: text=''
            err=f'http_{e.code}'
            self.stats["errors"]+=1
        except Exception as e:
            status=None; final=url; text=""; err=f"{type(e).__name__}:{e}"; self.stats["errors"]+=1
        try:
            body.write_text(text); meta.write_text(json.dumps({"url":url,"final_url":final,"status":status,"error":err,"fetched_at":time.time()}))
        except Exception: pass
        return {"url":final,"status":status,"text":text,"from_cache":False,"error":err}


    def post(self,url,data=None,json_body=None,referer=None):
        """POST form or JSON, cookies retained, robots + rate limit enforced. Never raises."""
        if self.offline:
            return {"url":url,"status":None,"text":"","from_cache":False,"error":"offline_no_cache"}
        if not self.allowed(url):
            self.stats["robots_blocked"]+=1
            return {"url":url,"status":None,"text":"","from_cache":False,"error":"robots_disallowed"}
        host=urlparse(url).netloc
        wait=self.delay-(time.time()-self.last.get(host,0))
        if wait>0: time.sleep(wait)
        self.last[host]=time.time(); self.stats["network"]+=1
        if json_body is not None:
            body=json.dumps(json_body).encode(); ctype="application/json; charset=utf-8"
        else:
            body=urllib.parse.urlencode(data or {}).encode(); ctype="application/x-www-form-urlencoded"
        headers={"User-Agent":UA,"Content-Type":ctype,"Accept":"text/html,application/json"}
        if referer: headers["Referer"]=referer
        try:
            req=urllib.request.Request(url,data=body,headers=headers)
            with self.opener.open(req,timeout=self.timeout) as r:
                raw=r.read(self.max_bytes); status=r.status; final=r.geturl()
            text=raw.decode("utf-8","ignore"); err=None
        except urllib.error.HTTPError as e:
            status=e.code; final=url; text=e.read(200_000).decode("utf-8","ignore"); err=f"http_{e.code}"; self.stats["errors"]+=1
        except Exception as e:
            status=None; final=url; text=""; err=f"{type(e).__name__}:{e}"; self.stats["errors"]+=1
        return {"url":final,"status":status,"text":text,"from_cache":False,"error":err}
