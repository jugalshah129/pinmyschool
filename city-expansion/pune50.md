# Pune 50 - PinMySchool city expansion

Checked: 2026-12-30. Exactly **50** records in `pune50.json`, schema matching `data/schools.json` plus `city: "Pune"`. IDs/slugs unique, all prefixed `pune-`.

## Composition (priority order)

- Cambridge/IB priority block: **29** schools (incl. St Mary's CISCE+IBDP; incl. 4 Cambridge-register centres whose own sites name no Cambridge courses - flagged, see caveats).
- CBSE-only: **19**. CISCE-only: **2** (Pawar Public Hadapsar, Vidya Valley Sus - both initially assumed CBSE, corrected on evidence; CISCE used only at the tail as instructed).
- Board overlaps (a school can count twice): Cambridge (courses evidenced) 18, IB 13, CISCE (any) 3, CBSE (any) 27, Cambridge register centre, courses not evidenced 4.
- Boards encoding: cbse 19, cbse/intl 8, icse 2, icse/intl 1, intl 20 (`intl`=Cambridge/IB, distinguished in tags).

## Zones
- Central: 4
- East: 12
- East & South: 7
- North: 3
- Outskirts: 13
- West: 11

Zone taxonomy reuses Ahmedabad values (West/East/Central/North/East & South/Outskirts). Wagholi, Hinjawadi, Mulshi, Manjari-side and Lexicon Wagholi counted Outskirts; Chinchwad/Nigdi/Rahatani counted North (Pimpri-Chinchwad side); Undri/NIBM/Kondhwa/Mohammadwadi counted East & South.

## Admissions 2027-28
- no_info: 32
- open: 18

`open` only where an official page or a flagged register-check/school-post summary explicitly said 2027-28 open/enquiring, with scope in the evidence field (e.g. St Mary's = IBDP Grade 11 only; Wellington = rolling + boarding Grades 6-12; Amanora = enquiry-open). `no_info` = no official 2027-28 notice found; generic enquiry pages were not treated as open. Several `open` statuses rest on register-check summaries and are flagged in-record for official confirmation before publishing.

## Sources and method

- Official school/campus websites first; CBSE SARAS affiliation pages cited directly for CBSE schools where retrieved; Cambridge official news for Bramhapriya (1000th Cambridge school in South Asia, 23 Jul 2025).
- Skolbera Pune register-check used only as discovery lead and, where flagged in-record, admissions-status lead - never sole authority for board claims.
- LIMITATION: direct IB directory and Cambridge directory school pages were not retrieved in usable form in this pass (site-restricted search returned nothing usable). Cambridge/IB authorisation therefore rests on official school sites (+ codes where published, e.g. Symbiosis IB 002798 / CIE IN469) pending directory re-verification.
- LIMITATION: no systematic UDISE portal verification. UDISE codes recorded only where printed on school documents (City Pride Nigdi 27252002412, Sanskriti Bhukum 27251007123, Lexicon Wagholi 27250508634) or flagged secondary-cited (Indira, Millennium).
- Parent/group contact fallback used only where labelled in the email/phone field itself (Podar admissions@podar.org, SNBP Rahatani info@snbpinstitutes.com). Marketing landing pages avoided; campus/parent main sites used and labelled.
- Instagram: only 2 verified branch handles (@mitgurukulofficial, @elpro_international_school); all others null, not guessed.

## Gaps (deliberate nulls, nothing invented)

- Fees: all class-fee fields null for all 50 - secondary fee snippets seen but not recorded without official grade-wise verification.
- Google ratings/review counts: null for all 50. Coordinates lat/lng: null for all 50. Area elite score: null (no Pune rubric).
- Awards, play/sports/infrastructure, teacher feedback, parent reviews, vision/mission, age criteria, admission steps/documents: null/empty unless evidenced above - not verified in this pass.
- Pedagogy audit: `is_unique_strict=false` for all 50; Avasara (Leadership/Entrepreneurship/India Studies supplement) and Victorious Kidss (Vedantic fusion) noted in-record but not judged unique-strict.

## Conflicts and caveats to resolve before publishing

- Cambridge register centre but no Cambridge courses on own site: VIBGYOR High NIBM, Dhruv Global Undri, Crimson Anisha Undri, SNBP Handewadi. Do not market these as Cambridge-stream schools without course evidence.
- Universal Wisdom: school site says IB DP candidate; register-check said DP authorised. Recorded as candidate.
- Grade-range restrictions: UWC Mahindra Grades 11-12 only (UWC selection routes, no direct application); Avasara girls Grades 6-12; Bramhapriya early-years/primary only currently; Tree House/EuroSchool Wakad CBSE/Podar Wakad to Grade 10; SNBP Handewadi to Grade 8 currently.
- Address/PIN conflicts preserved in-record: Sanskriti Bhukum (SARAS 411042 vs school 412115), Crimson Undri (411060 vs SARAS 411028), DPS Pune (411060 vs SARAS 411028), SNBP Rahatani (411017 vs 411027), Boston World School address variant, Indira PIN variant.
- Class-range conflict: Dhruv Global Undri (school Grades 1-10 vs SARAS senior-secondary).
- Excluded: Finland International School Pune (conflicting/closed, authorisation unverified); Podar Wakad Cambridge claim (aggregators only, recorded CBSE).

## All 50

| # | School (branch) | Area | Zone | Boards | Tags (board) | Admissions 2027-28 | Slug |
|---|---|---|---|---|---|---|---|
| 1 | Wellington College International School Pune (Wagholi) | Wagholi | Outskirts | intl | Cambridge, Cambridge IGCSE, IB, IB Diploma | open | `pune-wellington-college-international-school-pune-wagholi` |
| 2 | Symbiosis International School (Viman Nagar) | Viman Nagar | East | intl | IB, IB PYP, IB MYP, IB Diploma, Cambridge, Cambridge IGCSE | no_info | `pune-symbiosis-international-school-viman-nagar` |
| 3 | Mahindra International School (Hinjawadi) | Hinjawadi | Outskirts | intl | IB, IB PYP, IB MYP, IB Diploma | open | `pune-mahindra-international-school-hinjawadi` |
| 4 | Indus International School Pune (Bhukum) | Bhukum, Mulshi | Outskirts | intl | IB, IB PYP, IB MYP, IB Diploma, IB Career-related Programme | no_info | `pune-indus-international-school-pune-bhukum` |
| 5 | Victorious Kidss Educares (Kharadi) | Kharadi | East | intl | IB, IB PYP, IB MYP, IB Diploma | open | `pune-victorious-kidss-educares-kharadi` |
| 6 | BLISS International School (Hinjawadi) | Hinjawadi | Outskirts | intl | IB, IB PYP, IB MYP, IB Diploma | no_info | `pune-bliss-international-school-hinjawadi` |
| 7 | MIT Vishwashanti Gurukul World School (Loni Kalbhor) | Loni Kalbhor | Outskirts | intl | IB, IB PYP, IB MYP, IB Diploma, IB Career-related Programme | no_info | `pune-mit-vishwashanti-gurukul-world-school-loni-kalbhor` |
| 8 | UWC Mahindra College (Khubavali, Mulshi) | Khubavali/Paud, Mulshi | Outskirts | intl | IB, IB Diploma | no_info | `pune-uwc-mahindra-college-khubavali-mulshi` |
| 9 | St Mary's School (Camp) | Camp | Central | icse,intl | CISCE, ICSE, ISC, IB, IB Diploma | open | `pune-st-mary-s-school-camp` |
| 10 | Elpro International School (Chinchwad) | Chinchwad | North | cbse,intl | CBSE, Cambridge, Cambridge IGCSE, IB, IB Diploma, IB Career-related Programme | open | `pune-elpro-international-school-chinchwad` |
| 11 | Universal Wisdom School (Balewadi/Mahalunge) | Balewadi | West | intl | IB, IB PYP, IB Diploma candidate (school-stated), Cambridge, Cambridge IGCSE, Cambridge AS/A Level | open | `pune-universal-wisdom-school-balewadi-mahalunge` |
| 12 | Chatrabhuj Narsee School (Amanora, Hadapsar) | Amanora, Hadapsar | East | intl | Cambridge, Cambridge IGCSE, IB, IB Diploma | no_info | `pune-chatrabhuj-narsee-school-amanora-hadapsar` |
| 13 | Sanjay Ghodawat International School (Pune (Rawade, Mulshi)) | Rawade, Mulshi | Outskirts | intl | Cambridge, Cambridge IGCSE, Cambridge AS/A Level, IB, IB Diploma | open | `pune-sanjay-ghodawat-international-school-pune-rawade-mulshi` |
| 14 | Billabong High International School (Amanora, Hadapsar) | Amanora, Hadapsar | East | cbse,intl | Cambridge, Cambridge IGCSE, Cambridge AS/A Level, CBSE | open | `pune-billabong-high-international-school-amanora-hadapsar` |
| 15 | Bharati Vidyapeeth Rabindranath Tagore School of Excellence (Balewadi) | Balewadi | West | intl | Cambridge, Cambridge IGCSE, Cambridge AS/A Level | open | `pune-bharati-vidyapeeth-rabindranath-tagore-school-of-excellence-balewadi` |
| 16 | C P Goenka International School (Pune (Wagholi)) | Wagholi | Outskirts | intl | Cambridge, Cambridge IGCSE, Cambridge AS/A Level | open | `pune-c-p-goenka-international-school-pune-wagholi` |
| 17 | Avasara Academy (Lavale/Bavdhan) | Lavale, Bavdhan | Outskirts | intl | Cambridge, Cambridge IGCSE, Cambridge AS/A Level | no_info | `pune-avasara-academy-lavale-bavdhan` |
| 18 | Crimson Anisha Global School (Marunji) | Marunji, Hinjawadi | Outskirts | cbse,intl | CBSE, Cambridge, Cambridge IGCSE | open | `pune-crimson-anisha-global-school-marunji` |
| 19 | Kothari International School (Kharadi) | Kharadi | East | cbse,intl | CBSE, Cambridge, Cambridge Primary, Cambridge Lower Secondary | open | `pune-kothari-international-school-kharadi` |
| 20 | Bramhapriya World School (New Kalyani Nagar) | New Kalyani Nagar, Wadgaon Sheri | East | intl | Cambridge, Cambridge Primary | open | `pune-bramhapriya-world-school-new-kalyani-nagar` |
| 21 | Boston World School (Undri) | Undri | East & South | intl | Cambridge, Cambridge IGCSE, Cambridge AS/A Level | no_info | `pune-boston-world-school-undri` |
| 22 | Daffodil International School (Balewadi) | Balewadi, Baner Road | West | intl | Cambridge, Cambridge IGCSE, Cambridge AS/A Level | no_info | `pune-daffodil-international-school-balewadi` |
| 23 | Tree House High School (Kondhwa) | Kondhwa Khurd | East & South | intl | Cambridge, Cambridge IGCSE | no_info | `pune-tree-house-high-school-kondhwa` |
| 24 | SNBP World School (Rahatani) | Rahatani, Pimple Saudagar | North | intl | Cambridge, Cambridge IGCSE, Cambridge AS/A Level | no_info | `pune-snbp-world-school-rahatani` |
| 25 | RIMS International School and Junior College (NIBM, Kondhwa) | NIBM, Kondhwa | East & South | intl | Cambridge, Cambridge IGCSE, Cambridge A Level | no_info | `pune-rims-international-school-and-junior-college-nibm-kondhwa` |
| 26 | VIBGYOR High (NIBM) | Mohammedwadi, NIBM | East & South | cbse,intl | CBSE, Cambridge register centre - courses not evidenced | no_info | `pune-vibgyor-high-nibm` |
| 27 | Dhruv Global School (Undri) | Handewadi, Undri | East & South | cbse,intl | CBSE, Cambridge register centre - courses not evidenced | open | `pune-dhruv-global-school-undri` |
| 28 | Crimson Anisha Global School (Undri) | Undri, NIBM Road | East & South | cbse,intl | CBSE, Cambridge register centre - courses not evidenced | open | `pune-crimson-anisha-global-school-undri` |
| 29 | SNBP School (Handewadi) | Handewadi, Hadapsar | East | cbse,intl | CBSE, Cambridge register centre - courses not evidenced | open | `pune-snbp-school-handewadi` |
| 30 | DAV Public School (Aundh) | Aundh | West | cbse | CBSE | no_info | `pune-dav-public-school-aundh` |
| 31 | Vikhe Patil Memorial School (Patrakar Nagar) | Patrakar Nagar, Senapati Bapat Road | Central | cbse | CBSE | no_info | `pune-vikhe-patil-memorial-school-patrakar-nagar` |
| 32 | Air Force School (Viman Nagar) | Viman Nagar | East | cbse | CBSE | no_info | `pune-air-force-school-viman-nagar` |
| 33 | Army Public School (Southern Command) | Southern Command, Camp | Central | cbse | CBSE | no_info | `pune-army-public-school-southern-command` |
| 34 | PM SHRI Kendriya Vidyalaya (Southern Command) | Southern Command, Camp | Central | cbse | CBSE | no_info | `pune-pm-shri-kendriya-vidyalaya-southern-command` |
| 35 | Podar International School (Wakad/Tathawade) | Wakad, Tathawade | West | cbse | CBSE | no_info | `pune-podar-international-school-wakad-tathawade` |
| 36 | The Orchid School (Baner) | Baner | West | cbse | CBSE | no_info | `pune-the-orchid-school-baner` |
| 37 | Akshara International School (Wakad) | Wakad | West | cbse | CBSE | no_info | `pune-akshara-international-school-wakad` |
| 38 | Indira National School (Wakad/Tathawade) | Wakad, Tathawade | West | cbse | CBSE | no_info | `pune-indira-national-school-wakad-tathawade` |
| 39 | City Pride School (Nigdi) | Nigdi, Pradhikaran | North | cbse | CBSE | no_info | `pune-city-pride-school-nigdi` |
| 40 | Sanskriti School (Bhukum) | Bhukum, Lavale, Mulshi | Outskirts | cbse | CBSE | no_info | `pune-sanskriti-school-bhukum` |
| 41 | The Kalyani School (Manjari Budruk) | Manjari Budruk, near Hadapsar | East | cbse | CBSE | no_info | `pune-the-kalyani-school-manjari-budruk` |
| 42 | Amanora School (Amanora Park Town, Hadapsar) | Amanora, Hadapsar | East | cbse | CBSE | open | `pune-amanora-school-amanora-park-town-hadapsar` |
| 43 | The Lexicon International School (Wagholi) | Wagholi | Outskirts | cbse | CBSE | no_info | `pune-the-lexicon-international-school-wagholi` |
| 44 | Pawar Public School (Hadapsar) | Amanora Park Town, Hadapsar | East | icse | CISCE, ICSE | no_info | `pune-pawar-public-school-hadapsar` |
| 45 | Millennium National School (Karvenagar) | Karvenagar | West | cbse | CBSE | no_info | `pune-millennium-national-school-karvenagar` |
| 46 | Vidya Valley School (Sus) | Sus Village, Mulshi | Outskirts | icse | CISCE, ICSE | no_info | `pune-vidya-valley-school-sus` |
| 47 | Global Indian International School (Hadapsar) | Hadapsar | East | cbse | CBSE | no_info | `pune-global-indian-international-school-hadapsar` |
| 48 | EuroSchool (Wakad (CBSE)) | Wakad | West | cbse | CBSE | open | `pune-euroschool-wakad-cbse` |
| 49 | Blossom Public School (Tathawade) | Tathawade | West | cbse | CBSE | no_info | `pune-blossom-public-school-tathawade` |
| 50 | Delhi Public School (Pune (Mohammadwadi)) | Mohammadwadi | East & South | cbse | CBSE | no_info | `pune-delhi-public-school-pune-mohammadwadi` |
