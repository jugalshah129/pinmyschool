# Instagram Photos Carousel — Feasibility for PinMySchool (static GitHub Pages)

Date: 2026-12-28. Question: show last 3–5 photos from each school's Instagram live feed as a carousel on the detail page.

## Short answer

Yes, but not as a true "live feed carousel" of raw photos. The compliant, token-free, static-site way is **Instagram's official embeds**:

1. **Profile embed** (recommended default): one blockquote per school detail page; Instagram renders profile header + grid of most recent posts, live, no token, no API.
2. **Post embeds carousel**: 3–5 blockquotes with stored post permalinks, swipeable; permalinks refreshed periodically (weekly/monthly) via the Instagram connector into JSON. Heavier, more moving parts.

Do **not** hotlink Instagram CDN image URLs, do not scrape, and do not build on Basic Display API (dead) or Graph API Business Discovery (App Review + Business Verification + professional-account-only) for this use case.

## What was tested in this environment (2026-12-28)

### Instagram connector / CLI
- Linked account exists; `instagram-cli posts --username schoolriverside,jaazzoojoyland,lifeatmgis --limit 5` returned latest public posts/reels with: permalink URL, media_type (image/carousel/video), caption, date, likes/comments, author name/bio, follower count, profile picture CDN URL.
- **It does not return post thumbnail/media URLs.** So the CLI can supply *permalinks* for embeds, not photo files/URLs for a custom carousel.
- Caveats: results can include collaborator/tagged posts from other accounts (filter by `username` == target handle); order is not guaranteed profile-grid order; rate limits apply (429 = hard stop; earlier audit hit 429 during bulk school search). Bulk-refreshing ~269 handles must be batched (≤10 usernames/call), throttled, and spread out — a weekly job, not a page-load call. This connector is for our research/refresh pipeline, **not** something the public website can call.

Sample permalinks retrieved (illustrative, will age):
- @schoolriverside: instagram.com/p/DhIVMaqBBz4, /p/Dgj9nqwR8eL, /reel/Dhce3KCB86o
- @jaazzoojoyland: instagram.com/p/Dhakm6kmJAW, /p/Dgr2rrSDYV-, /reel/DhfXDT6K9_k
- @lifeatmgis: instagram.com/p/DhWx4inRfv5, /p/DgUDGggEe_M, /reel/DhenzdrxdrH

### Official embed (blockquote + embed.js)
- Public post/reel/profile embeds are free, need no developer account/token/plugin, work for other people's public posts, script loaded once per page: `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/<handle>/" data-instgrm-version="14">` + `<script async src="https://www.instagram.com/embed.js">`.
- Profile embed shows header + grid of recent posts (tested by third parties Dec 2026: six most recent). This is the closest thing to a live feed Instagram officially offers without API access.
- Limits: account must be public with embeds enabled; private/age-restricted/Stories never embed; post embed min-width ~326px (mobile layout must accommodate); embed appearance is Instagram-controlled (header, likes, caption optional for posts); each embed is an iframe — 3–5 per page is heavy (performance, layout shift, tracking cookies from Meta).
- Reliability: depends on Instagram availability and account settings; if embeds disabled/deleted, fallback link must show.

### oEmbed endpoint
- `instagram_oembed` returns embed HTML for one public post URL per call; since 2026-05-15 callable without token (1,000 req/hr), but since 2025-11-03 no longer returns thumbnail_url/author_name. Meta prohibits using returned metadata for anything except front-end display. Our direct test call returned 403 from this environment. Conclusion: oEmbed adds nothing over hand-built blockquote embeds for a static site; skip it.

### Graph API / Basic Display
- **Basic Display API: dead.** Announced Sep 2024, switched off 4 Dec 2024; all requests fail. Personal accounts have no feed API replacement.
- **Instagram API (Instagram/Facebook/Unified Login):** professional (Business/Creator) accounts only; reading *other* accounts = Business Discovery (Facebook/Unified Login), requires Meta app, own professional account, Advanced Access = App Review + Business Verification to serve accounts we don't manage; platform rate limit 200×app-users/hr; returned media can't be fetched individually. Disproportionate for a school directory; revisit only if PinMySchool becomes a registered business product with school partnerships.
- Hashtag Search: 30 hashtags/7 days, recent = last 24h only, needs Public Content Access review. Irrelevant here.

### Hotlinking CDN URLs / scraping
- CDN URLs (`scontent.cdninstagram.com/...&oe=<expiry>`) are signed and expire; hotlinking breaks within days/weeks, violates Instagram ToS/platform terms, and risks IP/account blocks. Scraping profile HTML/`?__a=1` endpoints is against ToS and brittle (login walls, rate limits, 429s already observed). **Rejected.**

### Third-party feed widgets (Juicer, Tagembed, Elfsight, etc.)
- Work on static sites, auto-refresh, custom carousel layouts. Costs: free tiers limited (accounts/posts/branding), they hold the Instagram connection (usually to *your* account, not 269 school accounts — multi-account aggregation of third-party schools is typically a paid/business feature and still ToS-grey), added JS weight, vendor dependency, privacy/consent implications. Not recommended as core architecture; possible stopgap for a few featured schools only.

## Recommended implementation (static, no tokens exposed)

### Phase 1 — Profile embed, lazy-loaded (ship now)
On school/preschool detail page, if `instagram_handle` present:
- Section: "Latest on Instagram" with @handle link (branch handle primary, parent labelled).
- Lazy-load official profile embed only when section scrolls into view (IntersectionObserver), embed.js loaded once. Fixed-height container to avoid layout shift; fallback = styled link card to profile if embed fails/blocked (ad-blockers commonly block embed.js — fallback is essential).
- No photos stored, no tokens, always live, Instagram-attributed. This satisfies "see latest photos" with least risk.
- Honest UI copy: photos are the school's Instagram posts; PinMySchool doesn't verify them.

### Phase 2 — Curated post-embed carousel (optional, if Phase 1 feels too Instagram-branded)
- Weekly refresh job (our pipeline, not the website): instagram-cli batches ≤10 handles, filter username==handle, take latest 3–5 POST/CAROUSEL permalinks (skip reels or include with poster behaviour of embed), store in data JSON.
- Frontend: horizontal snap-scroll carousel, each slide = official post embed (caption off), lazy-loaded one at a time. Accept iframe weight; cap at 3 on mobile.
- Refresh cadence weekly; stale permalinks still work (posts rarely deleted); deleted/embeds-off posts fall back to profile link.

### Sample data structure
```json
{
  "instagram_handle": "jaazzoojoyland",
  "instagram_url": "https://www.instagram.com/jaazzoojoyland/",
  "instagram_scope": "branch",
  "instagram_posts": [
    {"permalink": "https://www.instagram.com/p/Dhakm6kmJAW/", "media_type": "carousel", "posted_at": "2026-12-26", "fetched_at": "2026-12-28"},
    {"permalink": "https://www.instagram.com/p/Dgr2rrSDYV-/", "media_type": "carousel", "posted_at": "2026-12-08", "fetched_at": "2026-12-28"}
  ]
}
```
No thumbnail_url field — intentionally; embeds render media. Do not store CDN URLs.

### Fallback ladder
1. Branch handle + posts → carousel/profile embed.
2. Parent handle only → embed labelled "Parent organisation on Instagram".
3. Handle but embeds blocked/private → link card only.
4. No handle → section omitted entirely (no empty box).

### Performance/privacy notes
- embed.js + iframes load Meta tracking; disclose in privacy note; lazy-load keeps initial page clean and fast.
- Reserve aspect-ratio space; test mobile 360px width (326px min embed + padding).
- Accessibility: section heading, link text with handle, iframe title via embed, keyboard-scrollable carousel.

## Limits stated honestly
- No official way to get raw latest-photo URLs for 269 third-party accounts into a custom carousel without App Review/Business Verification (Business Discovery) or ToS-violating scraping/hotlinking.
- Embeds are Instagram-controlled UI; we cannot restyle photos, remove branding, or guarantee availability.
- CLI refresh is rate-limited and account-dependent; treat post permalinks as best-effort, refreshed weekly, never fetched at page load.
- Children's photos: schools post them publicly, but PinMySchool amplifying them should include a takedown/contact note and respect school requests to remove embeds.

## Sources checked 2026-12-28
- Instagram connector doc + live CLI test (3 handles).
- Meta platform changes via secondary reporting checked Dec 2026: Basic Display shutdown 2024-12-04; oEmbed token-free 2026-05-15, thumbnail removal 2025-11-03, 1,000 req/hr; Business Discovery/App Review requirements; embed.js profile/post embed behaviour tested by third parties 27 Dec 2026.
