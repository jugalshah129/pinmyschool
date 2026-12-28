# PinMySchool

Find the right school near you.

PinMySchool helps parents in Ahmedabad choose schools and preschools with
structured, verified-or-flagged data:

- 200 schools with home pages, fees, pedagogy tiers, admissions, management, contacts
- 198 preschools, franchise branches listed separately, plus unique-pedagogy additions
- Board guide + quiz: GSEB, CBSE, CISCE (ICSE/ISC), Cambridge, IB, NIOS, board-switching, homeschooling
- Interactive filter-synced maps, searchable tags, strict pedagogy classification
- Unpublished data marked "Not publicly verified" rather than estimated

## Structure

```
index.html                  App shell (loads JSON at runtime)
data/schools.json           200 school records
data/preschools.json        198 preschool records
data/boards.json            Board list
data/quiz.json              Quiz questions, scoring, switching branch
src/app.js                  App logic (filters, map, quiz, routing)
src/style.css               Styles
src/maps.js, map-helpers.js Map library + helpers
assets/                     Basemap image, MapLibre CSS
build.mjs                   Validates data, generates dist/ + SEO pages
.github/workflows/pages.yml Build + deploy to GitHub Pages on push to main
dist/                       Generated output (gitignored, built by Actions)
```

## Edit data

Edit the JSON files in `data/`. Keep counts exact (200 schools / 198
preschools) and `id`/`slug` unique — `build.mjs` fails the build otherwise.
Leave unknown facts `null`; the site shows "Not publicly verified".

## Build & run locally

```bash
node build.mjs            # generates dist/
python3 -m http.server -d dist 8000
# open http://localhost:8000
```

The app also runs from the repo root with any static server
(`python3 -m http.server 8000`), since it fetches `data/*.json` relatively.
It will not work from `file://` because browsers block JSON fetch there.

## Deploy (GitHub Pages)

Push to `main`. GitHub Actions runs `node build.mjs` and deploys `dist/`.
One-time setting: repo **Settings → Pages → Source: GitHub Actions**.
Live URL: https://jugalshah129.github.io/pinmyschool/
