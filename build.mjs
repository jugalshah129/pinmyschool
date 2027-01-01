#!/usr/bin/env node
/* PinMySchool build: validates data/*.json and generates dist/ with the app
   plus SEO pre-rendered static pages. No dependencies. Node 18+. */
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const SITE = process.env.SITE_URL || 'https://jugalshah129.github.io/pinmyschool';
const NV = 'Not publicly verified';

const readJson = p => JSON.parse(readFileSync(join(root, p), 'utf8'));
const allSchools = readJson('data/schools.json');
const schools = allSchools.filter(s=>!s.hidden);
const preschools = readJson('data/preschools.json');
const quiz = readJson('data/quiz.json');
readJson('data/boards.json');

/* ---------- validation (fail build on violation) ---------- */
const errors = [];
const check = (cond, msg) => { if (!cond) errors.push(msg); };
check(Array.isArray(schools) && schools.length === 362 && allSchools.length===412, `visible schools must be 362 of 412 total, found ${schools?.length}/${allSchools?.length}`);
check(Array.isArray(preschools) && preschools.length === 298, `preschools.json must contain exactly 298 records, found ${preschools?.length}`);
const uniq = (arr, key, label) => {
  const seen = new Set();
  for (const r of arr) {
    const v = r[key];
    check(v != null && v !== '', `${label}: missing ${key}`);
    check(!seen.has(v), `${label}: duplicate ${key} "${v}"`);
    seen.add(v);
  }
};
uniq(schools, 'id', 'schools'); uniq(schools, 'slug', 'schools');
uniq(preschools, '_id', 'preschools'); uniq(preschools, 'slug', 'preschools');
for (const s of schools) for (const f of ['school_name', 'area', 'board_affiliation', 'pedagogy_audit'])
  check(s[f] != null && s[f] !== '', `school ${s.id}: missing ${f}`);
for (const p of preschools) for (const f of ['preschool_name', 'branch_area', 'pedagogy_tier'])
  check(p[f] != null && p[f] !== '', `preschool ${p._id}: missing ${f}`);
check(quiz?.quiz?.questions?.length === 14, 'quiz.json must contain 14 base questions');
if (errors.length) { console.error('BUILD FAILED:\n' + errors.slice(0, 30).join('\n')); process.exit(1); }

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = n => n == null ? NV : '₹' + Number(n).toLocaleString('en-IN');
const txt = v => (v == null || v === '') ? NV : esc(v);
const rating = r => r.google_rating == null ? NV : `★ ${r.google_rating} (${r.google_review_count ?? '?'} reviews)`;
const feeYear = raw => { if (!raw || /not stated|unspecified/i.test(String(raw))) return 'year not stated';
  const m = String(raw).match(/(20\d{2})\s*[-–/]\s*(\d{2,4})/); if (!m) return 'year not stated';
  return m[1] + '-' + (m[2].length === 4 ? m[2].slice(2) : m[2]) + (/provisional|proposed/i.test(String(raw)) ? ' provisional' : ''); };
const schoolPed = s => s.pedagogy_audit?.new_tier === 'A' ? 'Unique pedagogy' : 'Mainstream';
const PED_RULES = [['Montessori',/montessori/i],['Reggio Emilia',/reggio/i],['Waldorf',/waldorf|steiner/i],['Finnish',/finnish/i],['HighScope',/highscope/i],['Multiple Intelligences',/multiple[ -]intelligence/i],['RIE',/\bRIE\b/],['Nature-based',/nature-based|forest|nature as classroom|nature-rooted/i],['Inclusive',/inclusive|neurodiverse/i],['EYFS',/eyfs/i],['Design thinking',/i can|design-thinking/i],['Play-based',/play-based|playway|play-way|play\/exploration|play experiential|play-centred|play centre|authentic play|play-led|play\/project|play & discovery|play blend/i]];
const FRANCHISE_PED = [[/heureka/i,'EuroKids Heureka'],[/pentemind/i,'Kidzee Pentemind'],[/\bsprout\b/i,'Bachpan SPROUT'],[/intelli-c/i,'FirstCry Intelli-C'],[/\bbloom\b/i,'Little Millennium BLOOM'],[/kiducation/i,'Podar Kiducation'],[/\be4\b/i,'Rangoli E4'],[/3h approach|h3 3h/i,'H3 3H'],[/shemedumax/i,'Shemrock ShemEduMAX'],[/klayedge/i,'KLAY KLAYEdge'],[/ican learning/i,'Kangaroo Kids iCan'],[/joyjumperz/i,'JoyJumperz'],[/acmes/i,'Makoons ACMES'],[/i-cube/i,'Shanti Juniors I-Cube'],[/edumeta/i,'eduMETA'],[/a-s-k/i,'Little Genius A-S-K'],[/e3 pedagogical/i,'Nurtureland E3']];
const prePed = p => { const t = (p.pedagogy || '') + ' ' + (p.curriculum_details?.curriculum_name || '');
  const labels = PED_RULES.filter(([, r]) => r.test(t)).map(([n]) => n);
  const fr = FRANCHISE_PED.find(([r]) => r.test(t))?.[1];
  const chips = labels.slice(0, 3); if (!chips.length && fr) chips.push(fr); if (!chips.length) chips.push('Others');
  return chips.join(' · '); };

function page({ title, desc, path, body, jsonld }) {
  const url = `${SITE}/${path}`;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="robots" content="index,follow,noai,noimageai">
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="PinMySchool">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<link rel="stylesheet" href="${path.includes('/') ? '../../' : ''}src/style.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head><body><div class="wrap">
<header style="padding:18px 0"><a href="${path.includes('/') ? '../../' : ''}"><b>PinMySchool</b> — Find the right school near you</a></header>
${body}
<footer style="padding:28px 0" class="small">PinMySchool · 362 schools · 298 preschools · Verify fees, affiliation and admissions directly with the school. <a href="${path.includes('/') ? '../../' : ''}terms/">Terms</a> · No scraping or data mining.</footer>
</div></body></html>`;
}
const facts = rows => `<table>${rows.map(([k, v]) => `<tr><th style="text-align:left;padding:6px 12px 6px 0">${esc(k)}</th><td style="padding:6px 0">${v}</td></tr>`).join('')}</table>`;
const write = (rel, html) => { const p = join(dist, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, html); };

/* ---------- assemble dist ---------- */
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const item of ['index.html', 'src', 'data', 'assets', '.nojekyll'])
  if (existsSync(join(root, item))) cpSync(join(root, item), join(dist, item), { recursive: true });
// Basemap is stored base64-encoded so the repo stays text-only; decode for dist.
for (const f of readdirSync(join(dist,'assets','brand'))) if (f.endsWith('.b64')) { writeFileSync(join(dist,'assets','brand',f.slice(0,-4)), Buffer.from(readFileSync(join(dist,'assets','brand',f),'utf8').trim(),'base64')); rmSync(join(dist,'assets','brand',f)); }
if (existsSync(join(root,'favicon.ico.b64'))) writeFileSync(join(dist,'favicon.ico'), Buffer.from(readFileSync(join(root,'favicon.ico.b64'),'utf8').trim(),'base64'));
const b64Path = join(dist, 'assets', 'basemap-ahmedabad.png.b64');
if (existsSync(b64Path)) {
  writeFileSync(join(dist, 'assets', 'basemap-ahmedabad.png'),
    Buffer.from(readFileSync(b64Path, 'utf8').replace(/\s/g, ''), 'base64'));
  rmSync(b64Path);
}

const urls = [`${SITE}/`];

/* school pages */
for (const s of schools) {
  const name = s.school_name + (s.campus_branch ? `, ${s.campus_branch}` : '');
  const fee1 = s.fee_class_1_inr_annual;
  const contact = s.profile?.contact || {};
  const path = `schools/${s.slug}/`;
  urls.push(`${SITE}/${path}`);
  write(join(path, 'index.html'), page({
    title: `${name} ${s.area} Ahmedabad — Fees, Board, Admissions | PinMySchool`,
    desc: `${name} in ${s.area}, Ahmedabad. Board: ${s.board_affiliation}. Class 1 fee: ${fee1 == null ? NV.toLowerCase() : inr(fee1) + '/year (' + feeYear(s.fee_academic_year) + ')'}. Pedagogy: ${schoolPed(s)}. Rating, admissions and contact on PinMySchool.`,
    path,
    jsonld: {
      '@context': 'https://schema.org', '@type': 'School', name,
      address: s.full_address || `${s.area}, Ahmedabad`,
      ...(s.official_website || contact.website ? { url: s.official_website || contact.website } : {}),
      ...(contact.phone ? { telephone: contact.phone } : {}),
      ...(s.lat != null && s.lng != null ? { geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng } } : {}),
      ...(s.google_rating != null ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: s.google_rating, reviewCount: s.google_review_count || 1 } } : {}),
    },
    body: `<h1>${esc(name)}</h1>
<p>${esc(s.area)}, Ahmedabad · ${esc(s.classes_offered || NV)}</p>
${s.profile?.about_school ? `<p>${esc(s.profile.about_school)}</p>` : ''}
<h2>Key facts</h2>${facts([
      ['Board', txt(s.board_affiliation)],
      ['Pedagogy', esc(schoolPed(s))],
      ['Class 1 fee (annual)', fee1 == null ? NV : inr(fee1) + ` (${esc(feeYear(s.fee_academic_year))})`],
      ['Fee year (full source note)', txt(s.fee_academic_year)],
      ...(s.fee_source_label ? [['Fee source', esc(s.fee_source_label)]] : []),
      ...(s.fee_board_frc && !({GSHSEB:'gseb',CBSE:'cbse','ICSE / CISCE':'icse',IB:'intl',Cambrige:'intl',Cambridge:'intl'}[s.fee_board_frc] && (s.boards||[]).includes({GSHSEB:'gseb',CBSE:'cbse','ICSE / CISCE':'icse',IB:'intl',Cambrige:'intl',Cambridge:'intl'}[s.fee_board_frc])) ? [['Board as per FRC', esc(s.fee_board_frc)]] : []),
      ['Class 3 / 6 / 10 fees', [s.fee_class_3_inr_annual, s.fee_class_6_inr_annual, s.fee_class_10_inr_annual].map(v => v == null ? NV : inr(v) + ` (${esc(feeYear(s.fee_academic_year))})`).join(' / ')],
      ['Google rating', rating(s)],
      ['Address', txt(s.full_address)],
      ['Phone', txt(contact.phone)],
      ['Email', txt(contact.email)],
      ['Website', (s.official_website || contact.website) ? `<a href="${esc(s.official_website || contact.website)}" rel="noopener">${esc(s.official_website || contact.website)}</a>` : NV],
      ['Nursery available', s.profile?.admissions?.nursery_available === true ? 'Yes' : s.profile?.admissions?.nursery_available === false ? 'No' : NV],
    ])}
<p><a href="../../#school/${encodeURIComponent(s.id)}"><b>Open full profile, map and comparison on PinMySchool →</b></a></p>`,
  }));
}

/* preschool pages */
for (const p of preschools) {
  const path = `preschools/${p.slug}/`;
  urls.push(`${SITE}/${path}`);
  const fee = p.fees?.annual ?? p.fees?.monthly;
  write(join(path, 'index.html'), page({
    title: `${p.preschool_name} ${p.branch_area} Ahmedabad — Preschool Fees, Ratio, Programmes | PinMySchool`,
    desc: `${p.preschool_name} preschool in ${p.branch_area}, Ahmedabad. Programmes: ${(p.programmes || []).join(', ') || NV}. Pedagogy: ${prePed(p)}. Fees, teacher-student ratio, daycare and contact on PinMySchool.`,
    path,
    jsonld: {
      '@context': 'https://schema.org', '@type': 'Preschool', name: p.preschool_name,
      address: p.address || `${p.branch_area}, Ahmedabad`,
      ...(p.website ? { url: p.website } : {}),
      ...(p.phone ? { telephone: String(p.phone) } : {}),
      ...(p.coordinates?.lat != null ? { geo: { '@type': 'GeoCoordinates', latitude: p.coordinates.lat, longitude: p.coordinates.lng } } : {}),
      ...(p.google_rating != null ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.google_rating, reviewCount: p.google_review_count || 1 } } : {}),
    },
    body: `<h1>${esc(p.preschool_name)}</h1>
<p>${esc(p.branch_area)}, Ahmedabad · ${esc(p.age_groups_served || NV)}</p>
<h2>Key facts</h2>${facts([
      ['Programmes', txt((p.programmes || []).join(', '))],
      ['Pedagogy', esc(prePed(p))],
      ['Pedagogy detail', txt(p.pedagogy)],
      ['Fees', fee == null ? NV : inr(fee) + (p.fees?.annual ? '/year' : '/month') + ` (${esc(feeYear(p.fees?.year))})`],
      ['Teacher-student ratio', txt(p.teacher_student_ratio)],
      ['Class strength', txt(p.class_strength)],
      ['Timings', txt(p.session_timings)],
      ['Daycare', txt(p.daycare_hours)],
      ['Google rating', rating(p)],
      ['Address', txt(p.address)],
      ['Phone', txt(p.phone)],
      ['Website', p.website ? `<a href="${esc(p.website)}" rel="noopener">${esc(p.website)}</a>` : NV],
    ])}
<p><a href="../../#preschool/${encodeURIComponent(p._id)}"><b>Open full profile, map and comparison on PinMySchool →</b></a></p>`,
  }));
}

/* landing pages */
const schoolList = list => `<ul>${list.map(s => `<li><a href="../schools/${s.slug}/">${esc(s.school_name)}${s.campus_branch ? ', ' + esc(s.campus_branch) : ''}</a> — ${esc(s.area)} · Class 1 fee ${s.fee_class_1_inr_annual == null ? NV : inr(s.fee_class_1_inr_annual) + ' (' + esc(feeYear(s.fee_academic_year)) + ')'} · ${rating(s)}</li>`).join('')}</ul>`;
const landings = [
  {
    path: 'best-schools-in-ahmedabad/',
    title: 'Best Schools in Ahmedabad — 200 Schools Compared | PinMySchool',
    desc: 'Compare 362 schools (Ahmedabad 312, Surat 50) by board, Class 1 fees, pedagogy, rating and area, with an interactive map and board quiz.',
    body: `<h1>Best schools in Ahmedabad</h1><p>362 schools compared on board, fees, pedagogy and admissions.</p><p><a href="../"><b>Filter all 362 schools on the map →</b></a></p>${schoolList(schools.slice(0, 40))}`,
  },
  {
    path: 'best-cbse-schools-in-ahmedabad/',
    title: 'Best CBSE Schools in Ahmedabad — Fees & Admissions | PinMySchool',
    desc: 'CBSE schools in Ahmedabad compared: Class 1 fees, ratings, areas and pedagogy, with an interactive map and board guide.',
    body: `<h1>Best CBSE schools in Ahmedabad</h1><p><a href="../"><b>Filter CBSE schools on the map →</b></a></p>${schoolList(schools.filter(s => (s.boards || []).includes('cbse')))}`,
  },
  {
    path: 'best-preschools-in-ahmedabad/',
    title: 'Best Preschools in Ahmedabad — 198 Branches Compared | PinMySchool',
    desc: '298 Ahmedabad preschool branches compared: programmes, pedagogy, ratio, daycare and fees where published.',
    body: `<h1>Best preschools in Ahmedabad</h1><p>298 branches across Ahmedabad.</p><p><a href="../#preschools"><b>Filter all 298 preschools on the map →</b></a></p><ul>${preschools.map(p => `<li><a href="../preschools/${p.slug}/">${esc(p.preschool_name)}</a> — ${esc(p.branch_area)} · ${esc(prePed(p))}</li>`).join('')}</ul>`,
  },
  {
    path: 'board-guide/',
    title: 'Which Board? GSEB vs CBSE vs CISCE vs Cambridge vs IB vs NIOS | PinMySchool',
    desc: 'Board guide and 2-minute quiz: pedagogy, Ahmedabad fee medians, NEET/JEE fit, foreign-study alignment, pros and cons, switching boards and homeschooling with NIOS.',
    body: `<h1>Which board fits your child?</h1><p>GSEB, CBSE, CISCE (ICSE/ISC), Cambridge, IB and NIOS compared — pedagogy, fees, NEET/JEE, foreign study, pros and cons — plus a quiz where every point is explained and a switch plan if you would change boards mid-education.</p><p><a href="../#board"><b>Open the board guide and quiz →</b></a></p>`,
  },
];
for (const l of landings) { urls.push(`${SITE}/${l.path}`); write(join(l.path, 'index.html'), page(l)); }

/* sitemap + robots */
writeFileSync(join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(dist, 'robots.txt'), `# PinMySchool: search indexing of public pages welcome. Bulk harvesting prohibited by Terms: ${SITE}/terms/
User-agent: *
Allow: /
Disallow: /data/
Disallow: /trap/

User-agent: Googlebot
User-agent: Bingbot
Allow: /
Disallow: /trap/

# AI training crawlers: no access
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
User-agent: meta-externalagent
User-agent: Amazonbot
User-agent: Bytespider
Disallow: /

# AI search crawlers: public pages yes, bulk data files no
User-agent: OAI-SearchBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: ChatGPT-User
Allow: /
Disallow: /data/
Disallow: /trap/

Sitemap: ${SITE}/sitemap.xml
`);
/* Terms + honeypot trap (noindex; only automated crawlers following hidden links reach it) */
write(join('terms','index.html'), page({title:'Terms of Use | PinMySchool',desc:'PinMySchool terms: personal parent use only; automated scraping, spiders, data mining and bulk harvesting prohibited.',path:'terms/',body:`<h1>Terms of Use</h1><p>Last updated 29 December 2026.</p><h2>Personal use</h2><p>PinMySchool is provided free for parents and guardians researching schools and preschools for their own family. You may view, search, compare and save listings, and share links to individual pages.</p><h2>No scraping or data mining</h2><p>You must not, without prior written permission:</p><ul><li>use automated spiders, scrapers, crawlers, bots, data-mining tools or similar technology to access, copy, harvest or monitor any part of PinMySchool, including our school and preschool database, data files, pages, images or text;</li><li>bulk-download, reproduce, republish, resell or create a competing database, directory, API or product from PinMySchool content or compiled data;</li><li>use PinMySchool content or data to train, fine-tune or evaluate artificial-intelligence or machine-learning models;</li><li>circumvent rate limits, access controls or technical measures, or overload the service;</li><li>remove copyright, attribution or source notices.</li></ul><p>Search engines may index public pages in accordance with our robots.txt. That permission does not extend to bulk harvesting of the underlying database or data files.</p><h2>Our compilation</h2><p>Individual facts belong to their respective sources, but PinMySchool's selection, verification, classification, organisation, summaries, tags, scores and presentation are our compilation and intellectual property.</p><h2>Accuracy</h2><p>Fees, admissions, affiliation, ratings and facilities change. Verify directly with the school before deciding or paying. PinMySchool is not a school, board or admissions agent and does not guarantee admission.</p><h2>Enforcement</h2><p>We may block automated access, and pursue remedies available under Indian law, including the Information Technology Act, 2000 and the Copyright Act, 1957, for unauthorised bulk harvesting or reproduction.</p><h2>Licensing</h2><p>For data licensing, API access or partnership, contact PinMySchool through the Help / Report option on the home page.</p>`}));
write(join('trap','index.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow,noai,noimageai"><title>PinMySchool</title></head><body><p>Automated access to PinMySchool data is prohibited by our <a href="../terms/">Terms of Use</a>.</p><!-- canary: pms-trap-2026 --></body></html>`);

console.log(`Built dist/: app + ${schools.length} school pages + ${preschools.length} preschool pages + ${landings.length} landing pages + sitemap (${urls.length} URLs)`);
