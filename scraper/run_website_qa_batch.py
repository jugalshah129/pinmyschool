#!/usr/bin/env python3
"""Batch website-Q&A over PinMySchool records. Deterministic, zero tokens.

Reads schools.json, runs the website Q&A extractor per official website,
and writes a REVIEW QUEUE only -- nothing is published or auto-applied.
Candidates are split by confidence so one batched approval can cover the
clean set later:
  single_candidate : exactly one Instagram handle found, record has none
  multi_candidate  : several handles found (branch vs parent must be picked)
  existing_differs : record already has a handle, site shows a different one
                     (usually branch vs parent; kept for review, never replaced)

Usage:
  python3 run_website_qa_batch.py --offline          # cache only, no network
  python3 run_website_qa_batch.py --cities Ahmedabad,Surat
"""
import argparse, csv, json, sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from scraper.fetcher import Fetcher
from scraper.adapters.website_qa import answer

DATA = ROOT.parent / "data" / "schools.json"
OUT = ROOT / "output"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--offline", action="store_true", help="cache only, zero network")
    ap.add_argument("--cities", default="Ahmedabad,Surat")
    ap.add_argument("--tag", default="2026-12-31")
    args = ap.parse_args()
    cities = {c.strip() for c in args.cities.split(",") if c.strip()}

    schools = json.loads(DATA.read_text())
    rows = [s for s in schools if s.get("city") in cities and s.get("official_website")]
    fetcher = Fetcher(ROOT / "cache", delay=0 if args.offline else 1.0,
                      offline=args.offline)

    results = []
    for s in rows:
        a = answer(fetcher, s["official_website"])
        existing = (s.get("instagram_url") or "").rstrip("/").split("/")[-1] or None
        found = a["instagram"]
        if found and not existing:
            kind = "single_candidate" if len(found) == 1 else "multi_candidate"
        elif found and existing and existing.lower() not in {h.lower() for h in found}:
            kind = "existing_differs"
        elif found and existing:
            kind = "existing_confirmed"
        else:
            kind = "none_found"
        results.append({
            "id": s.get("id"), "slug": s.get("slug"), "name": s.get("school_name"),
            "city": s.get("city"), "website": s["official_website"],
            "existing_instagram": existing, "found_instagram": found,
            "kind": kind, "pages_read": a["pages_read"],
            "email": a["email"], "phone": a["phone"],
            "fees": a["fees"], "fee_year": a["fee_year"],
            "admissions": a["admissions"], "principal": a["principal"],
        })

    OUT.mkdir(exist_ok=True)
    stem = OUT / f"website-qa-batch-{args.tag}"
    stem.with_suffix(".json").write_text(json.dumps(results, indent=1, ensure_ascii=False))

    review = [r for r in results if r["kind"] in
              ("single_candidate", "multi_candidate", "existing_differs")]
    with open(str(stem) + "-review.csv", "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["city", "school", "kind", "existing_instagram",
                    "found_instagram", "website", "pages_read"])
        for r in review:
            w.writerow([r["city"], r["name"], r["kind"], r["existing_instagram"] or "",
                        ";".join(r["found_instagram"]), r["website"],
                        ";".join(r["pages_read"])])

    kinds = Counter(r["kind"] for r in results)
    summary = {
        "cities": sorted(cities), "offline": args.offline,
        "schools_with_website": len(rows),
        "unique_websites": len({r["website"] for r in results}),
        "schools_with_cached_pages": sum(1 for r in results if r["pages_read"]),
        "kinds": dict(kinds),
        "single_candidate_by_city": dict(Counter(
            r["city"] for r in results if r["kind"] == "single_candidate")),
        "fetcher": fetcher.stats,
    }
    (str(stem) + "-summary.json") and Path(str(stem) + "-summary.json").write_text(
        json.dumps(summary, indent=1))
    print(json.dumps(summary, indent=1))


if __name__ == "__main__":
    main()
