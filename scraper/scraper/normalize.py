import re, unicodedata
from difflib import SequenceMatcher

STOP = {"the","school","schools","international","academy","vidyalaya","vidya","mandir","public","english","medium","ahmedabad","gandhinagar","campus","branch","pre","primary","secondary","higher","senior","junior","kids","kidz","play","preschool","pre-school"}
ALIASES = {"st":"saint","st.":"saint","intl":"international","sr":"senior","jr":"junior","shri":"shree","sri":"shree"}

def norm_name(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii","ignore").decode().lower()
    s = re.sub(r"[^a-z0-9]+"," ",s)
    toks=[ALIASES.get(t,t) for t in s.split()]
    return " ".join(toks).strip()

def core_tokens(s):
    return [t for t in norm_name(s).split() if t not in STOP and len(t)>1]

def slug_to_name(slug):
    slug=re.sub(r"-(ahmedabad|gandhinagar|gujarat)$","",slug.strip("/").split("/")[-1])
    return " ".join(w.capitalize() for w in slug.replace("-"," ").split())

def similarity(a,b):
    na,nb=norm_name(a),norm_name(b)
    if not na or not nb: return 0.0
    if na==nb: return 1.0
    ca,cb=set(core_tokens(a)),set(core_tokens(b))
    jac=len(ca&cb)/len(ca|cb) if ca|cb else 0
    return max(SequenceMatcher(None,na,nb).ratio(), jac)

def affiliation_numbers(text):
    return sorted(set(re.findall(r"\b(?:43|44|40|42|48)\d{4}\b", text or "")))

def clean_text(s):
    return re.sub(r"\s+"," ",s or "").strip()
