# PinMySchool — CBSE / board-tag corrections research

Checked 2026-12-29 against `data/schools.json` (300 entries). **No data was edited.**
Official sources first: CBSE SARAS, school official sites/disclosure PDFs, IB/Cambridge
claims cross-checked against registries as reported by secondary sources where the
IB/Cambridge public register pages were not directly retrievable. Secondary sources
are labelled as such and never used alone for a verdict.

## Summary of recommended corrections

| # | Item | Verdict |
|---|------|---------|
| 1 | Cosmos Castle SG Road + Doon Castle | **Duplicate — merge.** Same campus, affiliation 430140. Keep Doon Castle as canonical name, Cosmos Castle as alias. Green Campus Godhavi (430336) is separate, keep. |
| 2 | SSRVM Satellite vs Godhavi | Godhavi = CBSE 430205 verified. Satellite CBSE claim **unverified** — no SARAS record; flag/remove `cbse` tag for Satellite. |
| 3 | R.P. Vasani Sargasan | **Gandhinagar district** (not Ahmedabad). CBSE curriculum claimed; campus affiliation **not verified** — SARAS record 430285 is Naroda only. Keep `cbse` only with explicit flag. |
| 4 | New LDR International | **Add `intl` tag.** Cambridge-affiliated (official site + register reporting) alongside CBSE 430585. |
| 5 | Udgam | IB **CP only** (Grades 11–12), authorised. No PYP/MYP/DP. Add `intl` only with a "CP-only, Grades 11–12" qualifier. |
| 6 | Geneva Liberal | IB **PYP authorised**; **DP candidate** (official site); MYP status unresolved/conflicting. Current "PYP/MYP/DP proposed/candidate" wording is wrong in both directions. |
| 7 | MGIS | `intl` tag correct. IB MYP/DP/CP + Cambridge Primary supported; exact grade boundaries and CP listing need a verification flag. No IB PYP. |
| 8 | GEMS Genesis | `intl` tag justified by **Cambridge**, not IB. IB/PYP claim **not in IB register** — flag/qualify. CBSE 430333 stands. |
| 9 | Alpha International | Keep `icse` with flag: school claims CISCE, Nursery–X, but **no CISCE affiliation code retrieved**; no ISC/Class 12 evidence; "International" name ≠ international board. |
| 10 | IDP 430664 | = **IDP School, South Bopal**. Senior Secondary, 01/04/2026–31/03/2031. Distinct from Motera 430201. Update South Bopal entry; remove "affiliation unverified" gap. |

---

## 1. Cosmos Castle / Doon Castle — duplicate merge evidence

Current data has three relevant entries:

- `cosmos-castle-international-school-green-campus-godhavi-...` — Green Campus, Godhavi, CBSE 430336
- `cosmos-castle-international-school-sg-road-makarba-campus-...` — SG Road/Makarba, CBSE 430140
- `doon-castle-international-school-makarba-sg-highway-opp-ymca` — Makarba/SG Highway, CBSE 430140

The SG Road Cosmos entry and the Doon Castle entry are the **same school**:

- Identical address: Survey No. 598/1, right turn to Makarba Cross Roads, next to
  Vrindavan Farms, opposite YMCA Club, SG Highway, Ahmedabad 380058.
- Identical coordinates in the data (23.00517741, 72.49346733) and identical
  CBSE affiliation number **430140**, senior secondary, 01/04/2026–31/03/2031.
- CBSE SARAS current record for 430140 names the institution
  **DOON CASTLE INTERNATIONAL SCHOOL**, website www.dooncis.edu.in, principal
  Priyanka Saxena: https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/430140
- The CBSE extension letter hosted on the school's own site is addressed to
  "Doon Castle International School / COSMOS CASTLE INTERNATIONAL SCHOOL" at the
  same Survey No. 598/1 address, affiliation 430140, school no. 10148, period
  01.04.2026–31.03.2031 — i.e. both names attach to one affiliation/address:
  https://dooncis.edu.in/wp-content/uploads/2026/02/EXTENSION-LETTER.pdf
- Secondary corroboration: older SARAS-derived listings show 430140 under the
  Cosmos Castle name at the same address/trust, consistent with a rename/rebrand
  rather than two campuses.

**Green Campus is genuinely separate** and must not be merged: SARAS record
430336, "COSMOS CASTLE INTERNATIONAL SCHOOL, GREEN CAMPUS", Survey No. 684,
Godhavi, Bopal, senior secondary 01/04/2026–31/03/2031, different principal
(Tanu Mangla per SARAS) and website ccis.edu.in:
https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/430336 and
mandatory disclosure https://ccis.edu.in/pdf/cbse-mandatory-disclosure-gc/Appendix-IX-for-GC.pdf

**Recommendation:** merge the SG Road Cosmos entry into Doon Castle (canonical
name per current SARAS), retain "Cosmos Castle International School (SG Road)"
as an alias/former name so search still finds it, keep one pin. Keep Green
Campus Godhavi as its own entry. Total school count drops by one — update any
displayed counts accordingly. Residual flag: confirm with the school which name
is used operationally for admissions in 2027–28, since both names still circulate.

## 2. SSRVM Satellite vs Godhavi — CBSE affiliation

- **Godhavi (verified):** SARAS 430205, SRI SRI RAVISHANKAR VIDYA MANDIR,
  Near Godhavi Lake, Opp. Jain Temple, Bopal–Manipur Road, district Ahmedabad,
  website godhavi.ssrvm.org, senior secondary, 01/04/2022–31/03/2027:
  https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/430205
  Current entry is correct; note affiliation expires 31/03/2027 — renewal check due.
- **Satellite (unverified):** the official Satellite site claims "being a CBSE
  Affiliated school" with an NCERT-based curriculum
  (https://satellite.ssrvm.org/school-curriculum), but a SARAS search for SSRVM
  returns the Godhavi record (430205) as the only Ahmedabad-district SSRVM
  affiliation; **no separate Satellite affiliation number/record was found**.
  CBSE affiliation is granted per school/address — Godhavi's number does not
  cover Satellite. Existing data already notes Classes 1–8 (UDISE-derived), i.e.
  no board-exam classes at Satellite itself.

**Recommendation:** keep Godhavi `boards: ['cbse']` as verified. For Satellite,
either remove the `cbse` tag or keep it only with a prominent flag:
"School states CBSE affiliation; no separate CBSE SARAS record found for the
Satellite campus (Godhavi holds 430205). Confirm affiliation number and the
Class 9 pathway in writing." Do not present Satellite as CBSE-affiliated without
that qualifier.

## 3. R.P. Vasani, Sargasan — district and board

- **District: Gandhinagar.** The school's own site consistently places the
  campus at "Sargasan, Gandhinagar" (Sikshapatri Road, 382421), distinct from
  Naroda, Ahmedabad: https://www.rpvis.org/gandhinagar/admissions and
  https://www.rpvis.org/ . Government corroboration: a GUDA environmental-clearance
  filing locates Sargasan at "Tal & Dist.: Gandhinagar":
  https://environmentclearance.nic.in/state/Form_8A_PDF.aspx?pid=209342&prono=SIA/GJ/MIS/285334/2022
  Current data already labels it Gandhinagar — correct; ensure it is never
  counted/labelled as Ahmedabad city.
- **Board: CBSE curriculum claimed, campus affiliation unverified.** The school
  markets Sargasan as a "CBSE school"/"CBSE-affiliated" (Nursery–Grade 8 in
  2027–28, upgrading yearly), but its own footer attaches "CBSE Affiliation
  No. 430285" to the **Naroda** campus only. SARAS confirms 430285 is the
  Nava Naroda, Ahmedabad-district school, senior secondary, 01/04/2024–31/03/2029:
  https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/430285
  No SARAS record for a Sargasan/Gandhinagar R.P. Vasani campus was found.

**Recommendation:** keep `boards: ['cbse']` only as "CBSE curriculum (school-stated);
Sargasan campus CBSE affiliation number not verified — 430285 belongs to Naroda."
If the tag is meant to mean "board-affiliated", downgrade to `other`/proposed
until the school produces a Sargasan affiliation letter. Flag remains necessary
either way; parents should ask for the affiliation letter before Class 9 planning.

## 4. New LDR International School — international tag

Current data: `boards: ['cbse']`, while `board_affiliation` already records
Cambridge Lower Secondary/IGCSE/AS-A Level. The tag is missing, not the evidence.

- Official site: "New LDR International School is affiliated with Cambridge
  Assessment International Education": https://newldrschool.org/about-us/about_us
- CBSE side verified: SARAS 430585, NEW LDR INTERNATIONAL SCHOOL, South Bopal,
  senior secondary, 01/04/2026–31/03/2031:
  https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430585
- Secondary register reporting (Skolbera) states the school is listed in the
  Cambridge register for Lower Secondary, IGCSE and AS/A Level, with Cambridge
  Checkpoint Grades 6–8, IGCSE 9–10, AS/A Level 11–12, alongside CBSE/GSEB/NIOS
  pathways: https://skolbera.com/school/new-ldr-international-school

**Recommendation:** change `boards` to `['cbse', 'intl']`. Keep the existing
caveat that Cambridge starts at Lower Secondary (no Cambridge Primary evidenced),
and keep GSEB/NIOS as text-level pathways unless the tag taxonomy expands.
Chronology flag in current data (2019 Cambridge claim vs later CBSE record)
can stay.

## 5. Udgam School for Children — IB tag, CP only?

Yes — **CP only.**

- Official site: "now an IB World School, authorised by the International
  Baccalaureate … offering the … IB Career-related programme for classes XI
  and XII": https://www.udgamschool.com/ibcp-landing-page/ ; repeated on
  https://www.udgamschool.com/about-us/
- Contemporaneous reporting of the authorisation announcement (Feb 2023,
  IB Recognition & Development Manager present) confirms IBCP from 2023–24,
  Classes 11–12: https://www.ahmedabadmirror.com/udgam-school-gets-ib-world-school-affiliation/81850711.html
- No evidence of IB PYP, MYP or DP authorisation; Grades 1–10 are CBSE
  (SARAS 430127: https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/430127).
  Secondary register reporting likewise lists IB · CP only.
- Note: a Bhaskar English piece listing "Gujarat's 11 authorised IB schools"
  from the IBO directory omits Udgam (and GEMS Genesis) entirely — that list
  appears incomplete for CP-only schools and should not be used to deny Udgam's
  CP status: https://www.bhaskarenglish.in/local/gujarat/news/gujarat-international-school-label-scrutiny-ib-cambridge-affiliation-138146159.html

**Recommendation:** current `boards: ['cbse']` under-tags the school. Add `intl`
**only** with an explicit qualifier wherever the tag renders, e.g.
"International: IB Career-related Programme (CP) only, Grades 11–12 — no
PYP/MYP/DP; primary/middle years are CBSE." Without the qualifier, an `intl`
filter hit would mislead Class 1 parents. If the UI cannot show the qualifier,
keep `['cbse']` and surface IBCP in text only.

## 6. Geneva Liberal School — IB authorised status

Current data ("IB PYP/MYP/DP proposed/candidate") is out of date. Programme by
programme:

- **PYP: authorised.** The school announced IB PYP authorisation after its
  verification visit (school LinkedIn, Aug 2026:
  https://www.linkedin.com/company/geneva-liberal-school), and the Bhaskar/IBO-directory
  list above includes "Geneva Liberal School, Ahmedabad (PYP)" — PYP only.
  Secondary reporting dates IB authorisation to 10 August 2026.
- **DP: candidate, not authorised.** Official curriculum page, checked
  2026-12-29: "currently a candidate school for the IB Diploma Programme (DP)
  and is pursuing authorization": https://genevaliberalschool.com/curriculum.html
  The boarding admissions form likewise says "IB (Candidate School)":
  https://genevaliberalschool.com/gls-boarding/
- **MYP: unresolved.** Aggregators conflict — some claim PYP/MYP/DP authorised
  (Skolbera), ISA lists PYP+MYP authorised, while the IBO-directory list shows
  PYP only and the school still calls itself a "Proposed IB Continuum School".
  No official MYP authorisation statement was found.
- CBSE side is solid: SARAS 430609, senior secondary, 01/04/2025–31/03/2030:
  https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/430609

**Recommendation:** rewrite board text to: "CBSE (430609) + IB PYP authorised;
IB DP candidate school (not yet authorised); MYP authorisation not verified —
school describes itself as a proposed IB continuum. Cambridge IGCSE option
Grades 9–10 (school-stated)." Keep `boards: ['cbse', 'intl']` — justified by
authorised PYP. Flag: ask school for IB school code and per-programme
authorisation letters, especially before relying on MYP/DP for Grades 6–12.

## 7. MGIS — verification flag

Current data: `boards: ['intl']`; Cambridge Primary (K–5), IB MYP/DP/CP
(Grades 6–12, "school-stated"), BTEC, MLF option. Tag is correct; flag wording
can be tightened.

- Official site documents MYP, DP (Grades 11–12) and CP (first IBCP batch
  July 2019, with BTEC career-related studies):
  https://www.mgis.in/international-baccalaureate/
- IB's own archive (2012) already described MGIS as Gujarat's first IB World
  School with a DP coordinator: https://www.ibo.org/ib-world-archive/september-2012/what-does-global-mean/
- The Bhaskar/IBO-directory list includes MGIS but as "(PYP, MYP, DP)" — the
  PYP element conflicts with the school's own Cambridge Primary description,
  and CP is omitted (same CP-omission pattern as Udgam). Secondary register
  reporting (Skolbera) says MGIS is "not in the IB register we hold" while
  listing it in the Cambridge register, and puts Cambridge in Grades 1–8 with
  MYP in Grades 9–10 (FRC order: MYP from Grade 8) — conflicting with the
  K–5/6–10 split in current data.

**Recommendation:** keep `intl`. Replace the generic flag with:
"IB MYP/DP/CP and Cambridge Primary per school; no IB PYP. Exact Cambridge→MYP
grade boundary (Grade 6 vs 8/9) and current IB register listing to confirm
with school/IB directory before admission." Do not add PYP on the basis of the
newspaper list.

## 8. GEMS Genesis International School — verification flag

Current data: `boards: ['cbse', 'intl']`; "CBSE (430333) + Cambridge (CAIE);
IB PYP claimed in listings, not confirmed in IB register."

- Official site claims two curricula — "IB and Cambridge (CUPA)" — while its
  boards page is titled "CBSE & Cambridge (CUPA / IGCSE)":
  https://www.theggis.com/card/boards . The IB claim is not accompanied by a
  programme stage, IB school code, or authorisation statement.
- Secondary register reporting: listed in the Cambridge register (IGCSE,
  AS/A Level); "not in the IB register we hold" for the IB claim. GEMS Genesis
  is also absent from the Bhaskar/IBO-directory list of Gujarat IB schools.
- CBSE 430333 in current data stands (SARAS record already cited in entry).

**Recommendation:** keep `['cbse', 'intl']` — `intl` is justified by Cambridge
alone. Downgrade IB wording to: "School states an IB (PYP) element in
Grades 1–5; IB authorisation not confirmed in IB register/directory listings
checked — treat as unverified and ask for IB school code/authorisation letter."
Do not market the school as an IB World School in PinMySchool copy.

## 9. Alpha International School (Ognaj) — verification flag

Current data: `boards: ['icse']`; "CISCE (ICSE) per school/aggregator
descriptions; affiliation number not retrieved."

- Official site (checked 2026-12-29) calls itself "one of the most esteemed
  CISCE-affiliated schools", title "Best ICSE Alpha International School,
  Ognaj", with events listed for Nursery–Std. X:
  https://alphaschoolahmedabad.com/
- No CISCE affiliation/school code was retrieved: CISCE-site search returned
  nothing for this school, and aggregators repeat the ICSE claim without a code.
  Class range evidence supports Nursery–X; aggregator claims of Nursery–12/ISC
  are unsupported. Established-year claims also conflict (2015/2016 vs entity 2022).

**Recommendation:** keep `icse` with flag: "CISCE affiliation school-stated;
affiliation code not verified in CISCE directory — confirm code and whether
ICSE (Class 10) examinations are conducted under its own centre. Classes
evidenced Nursery–X only; no ISC." Despite the name, do **not** add `intl` —
no IB/Cambridge programme is evidenced.

## 10. IDP School affiliation 430664 — identity

**430664 is IDP School, South Bopal** — the entry currently carrying
"affiliation number/period not retrieved" as a data gap.

- SARAS: IDP SCHOOL, affiliation 430664, Final Plot No. 196/2, Behind Blue Bell,
  Nr. Marigold Circle, Off VIP Road, South Bopal, Ahmedabad 380058, website
  www.idpschool.com, year of foundation 2024, senior secondary (affiliated),
  01/04/2026–31/03/2031, trust Santosh Foundation:
  https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430664
- Address/website match the existing South Bopal entry exactly. It is distinct
  from IDP Motera, SARAS 430201, senior secondary 01/04/2024–31/03/2029:
  https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/430201
- School site now states CBSE-affiliated, pre-primary to Grade 11 (2027–28
  admissions), senior school extending to Grades 11–12:
  https://idpschool.com/about-idp-school/
- Minor flag: SARAS names principal Rashmi Mohite, while the school's mandatory
  disclosure PDF names Puloma Gandhi and still shows blank affiliation/school-code
  fields — disclosure is stale relative to SARAS:
  https://idpschool.com/wp-content/uploads/2025/12/appendix-ix.pdf

**Recommendation:** update South Bopal entry to "CBSE affiliation 430664, senior
secondary, 01/04/2026–31/03/2031 (SARAS)"; delete the affiliation data-gap and
the "unverified" watchout; keep the very-new-campus caveat (foundation 2024,
small founding cohorts, no board-results track record yet). Keep Motera as a
separate entry under 430201.

---

## Method / limits

- SARAS records were read via search-indexed copies of the official pages
  (crawled within the last few days); affiliation numbers, periods and addresses
  above are quoted from those records.
- IB and Cambridge public register pages for individual schools were not
  directly retrievable in this pass; programme authorisation verdicts therefore
  rest on official school statements plus register reporting by secondary
  sources, cross-checked against the IBO-directory list reported by Bhaskar
  English. Where those conflict (Geneva MYP, MGIS grade boundary/CP listing),
  the item is flagged unresolved rather than decided.
- "No record found" means no record surfaced in SARAS/CISCE searches on
  2026-12-29; it is not proof a school holds no affiliation — hence
  "unverified/confirm in writing" wording rather than "not affiliated".
