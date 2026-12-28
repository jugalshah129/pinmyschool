# PinMySchool — Website/Contact Audit (2026-12-28)

Rule applied (user, 2026-12-28): never use a marketing/landing page as a school's website — use the main parent organisation website. Where branch-specific contact/email is missing, use the main parent contact/email, labelled `contact_source = parent organisation …` with source URL. Nothing invented; aggregator contacts excluded.

## Counts before → after

| Dataset | Field | Before missing | Filled | After missing |
|---|---|---:|---:|---:|
| Schools (200) | email | 63 | 17 | 46 |
| Schools (200) | phone | 20 | 1 | 19 |
| Schools (200) | website | 26 | 1 | 25 |
| Preschools (198) | email | 86 | 49 | 37 |
| Preschools (198) | phone | 5 | 4 | 1 |
| Preschools (198) | website | 1 | 4 corrected* | 2 |

*Website corrections: SIS Prep ×2 landing page → main site; Kidzee Vaishnodevi Facebook → kidzee.com; Wonder Juniors Instagram removed as website (no official site verified, now null — hence missing count rises by 1 honestly).

## BLISS fix

- Website: `care.butterflylearnings.com/inclusive-school/` (marketing subdomain) → **https://www.butterflylearnings.com/bliss-preschool** (main parent site).
- Email filled: **info@butterflylearnings.com** (parent organisation, source butterflylearnings.com/contact-us). Branch phone already present, kept.

## Marketing/social website corrections

- SIS Prep Gulbai Tekra + Ambli: `sisprepahmedabad.com/landing-page/` → `https://sisprepahmedabad.com/`
- Kidzee Vaishnodevi Circle: Facebook page → `https://www.kidzee.com/`
- Wonder Juniors Ghodasar: Instagram → null (no official website verified)
- Full scan of all 398 website URLs for care/admissions/lp/go/apply/landing/campaign subdomains, campaign paths, utm/gclid parameters and aggregator domains found no other marketing-page websites. Branch subdomains on official parent domains (e.g. KV school subdomains, SSRVM campus subdomains, Kidzee centre page) were kept — they are official campus pages, not marketing pages.

## Parent-organisation fills (examples)

Preschools (49 emails, 4 phones): Kidzee care@kidzee.com, EuroKids feedback@eurokidsindia.com, Podar Jumbo admissions@jumbokids.com, Tree House contact@treehouseplaygroup.net, Little Millennium info@littlemillennium.com, Hello Kids info@hellokids.co.in, Bachpan, Shanti Juniors, Rangoli, Sanfort, Footprints, Makoons, Shemrock, JoyJumperz, H3, BLISS/Butterfly, GIIS, SEIL, HBK Kids. Each record carries `contact_source` with parent name + source URL.

Schools (17 emails, 1 phone, 1 website): GIIS, Kalorex (ex-DPS East — DPS Society contacts deliberately NOT used), Swaminarayan Gurukul Shantigram, Khyati Foundation, Hillwoods, Narayana, Shanti Asiatic/SEIL, H.B. Kapadia, Nirman, Hiramani, KVS HQ, Shree Narayana Cultural Mission, Nirma (labelled main-institution), Mount Carmel (main-school contact), VIP International (own-site), St. Mary Naroda website → MOSC diocese directory.

## Remaining gaps (honest)

- Preschools missing email (37): mostly independents (15) with no parent, FirstCry Intellitots (6 — parent publishes no general email on official site, enquiry form only), WonderWorld (3), eduMETA (2 — email masked on official site), KLAY (general email not published), plus single independents/local groups. Missing phone: 1 (FirstCry Chandkheda). Missing website: 2 (Wonder Juniors, KLF Ninos).
- Schools missing email (46) / phone (19) / website (25): 41 standalone local schools with no parent organisation (fill would need own-site/disclosure scrape or stays not publicly verified), plus parent-exists-but-no-official-general-contact cases: Divan Ballubhai, Apollo group, SDA Southern Asia Division, Catholic Diocese of Ahmedabad (St. Joseph Hatkeshwar, St. Aloysius), Redbricks (only a dated 2016 email found — not used).
- Name-alone traps avoided: Don Bosco Jivraj Park and St. Xavier Sardarnagar have no evidenced Salesian/Jesuit management — treated as standalone, no parent contact applied.

## Validation

- JSON valid; counts unchanged 200 schools / 198 preschools.
- `node build.mjs` passes: 200 school pages + 198 preschool pages + 4 landing pages + sitemap (403 URLs).
- Not pushed to GitHub (per instruction).

## Instagram links (2026-12-28)

Rule applied: branch Instagram account preferred; parent/chain official account only where no verified branch account, labelled `instagram_scope = parent`. Fields added to every record: `instagram_url`, `instagram_handle`, `instagram_source` (evidence), `instagram_scope` (`branch`/`parent`/null). Verified via official-website social links first, then Instagram profile evidence (display name, bio, bio-link domain vs official website, address/email, post captions). Handles never guessed; fan/confession/meme, wrong-city, empty/private and student-run accounts excluded.

| Dataset | Branch | Parent | Not found/unverified | Total with Instagram |
|---|---:|---:|---:|---:|
| Schools (200) | 77 | 11 | 112 | 88 |
| Preschools (198) | 112 | 69 | 17 | 181 |

Examples: Riverside @schoolriverside, Ahmedabad International @aischoolindia, MGIS @lifeatmgis, Anand Niketan separate campus handles, GD Goenka Ognaj @gdgoenkaahmedabad, Calorx Olive @kalorex_group (parent), Jaazzoo Joyland @jaazzoojoyland, EuroKids Shilaj @eurokidsshilaj, Kidzee Prahladnagar @kidzee_prahladnagar, EuroKids chain @eurokidsinternational_official (parent), Kidzee @kidzeeindia (parent), Bachpan @bachpanglobal (parent where no branch account).

Caveat / remaining gap: Instagram account-search hit a 429 rate limit during the schools idx 100–199 batch (hard stop for that provider in that attempt), so most of schools idx 136–199 plus ambiguous/NONE cases in 100–135 remain unverified rather than proven absent. A later retry after the limit lifts, not in parallel batches on the same account, should raise school coverage substantially. Preschool not-found (17) includes Little Millennium branches with no verifiable parent account and independents with no official account found; 4 were rate-limit-affected.

Validation: JSON valid, counts unchanged 200/198, `node build.mjs` passes (200 + 198 SEO pages, sitemap 403). Not pushed to GitHub (per instruction).
