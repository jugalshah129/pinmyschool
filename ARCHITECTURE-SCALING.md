# PinMySchool — Architecture Assessment & Scaling Plan to 10,000 Schools

Date: 2026-12-28. Assessed as senior software architect against current repo state.

## Current architecture (verified)

- Static site on GitHub Pages (Actions build): `index.html` shell (144 KB), `src/app.js` (114 KB), `src/maps.js` (1.3 MB MapLibre), `src/style.css`.
- Data as JSON: `data/schools.json` (200 records, 47 fields, ~8 KB/record, 1.7 MB), `data/preschools.json` (198, ~5 KB/record, 1.1 MB), boards/quiz JSON.
- `build.mjs` zero-dependency Node: validates counts/slugs/fields, pre-renders one SEO page per school/preschool + landing pages + sitemap (403 URLs), copies app+data to `dist/`.
- Client fetches full JSON, filters/searches/maps in browser. Hash routing for app; real URLs for SEO pages.

## What breaks at 10,000 schools (the maths)

| Layer | Today (398) | At 10,000 schools (+preschools) | Verdict |
|---|---|---|---|
| JSON payload | 2.7 MB total | ~80 MB schools alone (10k × 8 KB) | Breaks: mobile download/parse, memory |
| Client filtering | Instant | 10k-record scans + DOM render jank | Breaks without pagination/index |
| Map pins | 296 points | 10k markers | Breaks: need clustering/vector tiles |
| Build time | Seconds, 403 pages | 10k+ pages, sitemap >50k URL limit eventually | Works, needs sitemap index + incremental build |
| Data editing | Edit JSON in Git | Concurrent editors, conflicts, no audit trail | Breaks organisationally |
| Search | Substring scan | Typo tolerance, ranking, facets at scale | Needs real search index |
| Images/media | Basemap only | School photos ×10k | Needs object storage + CDN + resizing |
| Freshness | Manual research commits | Fees/admissions change yearly ×10k | Needs ingestion pipeline + verification workflow |

Conclusion: current architecture is right for launch and one city. It is not a 10k architecture, and pretending otherwise would be dishonest. The good news: JSON data model + static SEO pages are the correct foundation to evolve from; nothing needs throwing away.

## Target architecture (10k+)

### 1. Data layer
- PostgreSQL + PostGIS as system of record (schools, campuses, fees by year, admissions cycles, contacts, media, sources, verification status). One school ≠ one campus: model organisation → campus → programmes.
- Every field carries provenance: source URL, verified_at, confidence. Fees/admissions are time-series rows (academic year), never overwritten.
- JSON in Git becomes export/seed, not the database.

### 2. Ingestion & data quality (the real moat)
- Pipelines: official websites, CBSE SARAS/UDISE, state FRC fee orders, Google Places; scheduled re-verification with change detection and human review queue.
- Validation service: schema, geo sanity, duplicate detection (name+geo fuzzy), stale-data flags. Data quality score per school shown internally, verification badges externally.
- Admin/CMS for editors with roles, audit log, approval workflow. No direct DB edits.

### 3. API layer
- Read-optimised API (REST or GraphQL) behind CDN cache: list with cursor pagination, facets (city/area/board/fee band/tier), geo radius search (PostGIS), school detail, compare (ids[]).
- Response shaping: list payloads are summaries (~300 B/school), detail payloads full. Never ship 80 MB to a phone.
- Rate limiting, API keys for partners later.

### 4. Search
- Dedicated index (Typesense/Meilisearch self-hosted, or Algolia): typo-tolerant, faceted, geo-sorted, synonyms (CBSE/Central Board, playschool/preschool/nursery). Index rebuilt from DB via change events.

### 5. Frontend
- SSG/SSR framework (Astro or Next.js) with incremental static regeneration: school/area/board/city pages pre-rendered, regenerated on data change, not full rebuilds.
- App shell hydrates filters/map/quiz; list virtualisation; skeleton states.
- Map: vector tiles + clustering (MapLibre cluster / supercluster), server-side bbox queries at high zoom, blue-dot/green-highlight interaction preserved.
- Images: object storage (S3/R2) + CDN + on-the-fly resize/WebP; lazy loading.

### 6. Platform
- CDN in front of everything (Cloudflare): static, API GETs, images. Cache invalidation on publish.
- CI/CD: preview deploys per PR, data validation gates, Lighthouse budgets, e2e smoke tests.
- Observability: error tracking (Sentry), analytics (privacy-respecting), uptime, build/data-pipeline alerts.
- Backups, staging environment, secrets management. GitHub Pages is replaced by CDN hosting (Cloudflare Pages/Vercel) once API/SSR arrives.

### 7. Product systems that appear at scale
- Parent accounts, shortlists, compare, alerts (admission dates/fees), enquiry/lead routing to schools with consent + spam controls.
- School claim-your-profile flow with verification; moderated reviews with abuse controls.
- SEO system: programmatic city×area×board×fee pages with genuine unique content rules, sitemap index, structured data, internal linking graph.

## Phased roadmap (do not build 10k architecture for 398 schools)

**Phase 0 — now (398, 1 city):** current static JSON+JS+pre-render. Add: analytics, Search Console, uptime check. Cost ~₹0.

**Phase 1 — ~1,000–2,000 (2–4 cities):** shard JSON by city (fetch only user's city), summary/detail JSON split, Pagefind or Typesense search index at build, map clustering, sitemap index, image CDN. Still static, still cheap. Trigger: JSON >5 MB or second city.

**Phase 2 — ~5,000 (multi-city, editors):** Postgres+PostGIS, admin CMS, ingestion pipelines, read API + CDN, Astro/Next ISR frontend. Trigger: multiple data editors, weekly data changes, lead/enquiry product.

**Phase 3 — 10,000+ (national):** search service, geo API, accounts/shortlists/alerts, school portal, review moderation, partner API, observability/SRE. Trigger: national coverage, revenue-bearing leads.

## Key risks / honest warnings

- Data freshness, not code, is the scaling bottleneck: 10k schools × fees/admissions yearly is an operations business.
- Scraping at scale has legal/ToS limits; official sources + school-claimed profiles are the sustainable supply.
- Programmatic SEO pages without unique value get deindexed; quality gates per page.
- Premature microservices would slow a small team; modular monolith API first.

## Recommendation

Keep current architecture for launch. Next engineering step when expanding beyond Ahmedabad: Phase 1 sharding + search index + clustering (days, not months). Design data model now with campus/programme/fee-year separation in mind so Phase 2 migration is mechanical.
