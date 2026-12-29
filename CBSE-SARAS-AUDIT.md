# CBSE SARAS audit — Ahmedabad district vs PinMySchool DB

**Date checked:** 29 Dec 2026 (IST) · **DB:** `data/schools.json` (300 records, not edited) · **Source:** CBSE SARAS 7.0 Schools Directory, live State-wise search (Gujarat; District = Ahmedabad / Gandhinagar), plus SARAS detail pages for every missing/ambiguous affiliation below.

Directory: https://saras.cbse.gov.in/saras/AffiliatedList/ListOfSchdirReportNew
(SARAS labels the result count “Total No Of DisAffiliated Schools” even on an affiliated search — the rows themselves are the affiliated list; e.g. Ahmedabad search returned 102 rows, Gandhinagar 41, Gujarat 768, all-India header 33,399.)

## Answer in one page

- **SARAS Ahmedabad district = 102 exactly** (user's figure is correct). **SARAS Gandhinagar district = 41.**
- DB has **130 CBSE-touching records** (`boards` contains `cbse`): 113 CBSE-only + 17 dual/multi-board. That is **not** 130 Ahmedabad CBSE schools — see classification below.
- DB primary affiliation numbers cover **89 of the 102** Ahmedabad SARAS affiliations. **Raw missing in Ahmedabad district = 13 affiliations** (102 − 89).
- Of those 13, only **3 are missing, current, Class-1-entry, Ahmedabad-city schools**:
  1. **United Valley International School, Vastral — 430584**
  2. **Apollo International School, Zundal (Tragad–IOC Road) — 430646**
  3. **Apollo International School, New Science City — 430658** (distinct from Apollo Gota, which is in the DB as `other`/conflict; Apollo's own campus list separates Gota and New Science City)
- The other 10 Ahmedabad-district missing affiliations are: 6 far-taluka (Viramgam ×4, Sanand, Detroj-Rampura), 1 no-Class-1 (Adani Vidya Mandir, Class 3/4–12), 1 Class-VI-entry JNV Hathijan, and 2 stale/expired SARAS records (Shayona 430144, period ended 31 Mar 2013, already in DB as GSEB; MSM International Residential 430039, period ended 31 Mar 2004, Middle Class).
- **Gandhinagar:** DB covers 34 of 41 SARAS affiliations (33 DB records; Tapovan is one record with two affiliations). Raw missing = 7. Current, Class-1, corridor missing = **4**: KV No. 3 Gandhinagar Cantt (400034), Puna International Zundal (430248), New Life International Sector 25 (430573), Ved School for Excellence Pethapur (430620). Excluded: BAPS Randesan girls' residential 430498 (Class 5–12), JNV Dahegam 440015 (Class VI entry), Ahmedabad Public School International Dahegam 430665 (far Dahegam taluka; current/Class-1 if district-complete scope is wanted).
- **“Total missing 13” reconciliation:** 13 is exact as the *raw Ahmedabad-district* missing count. It is also exact as *current Class-1 missing across Ahmedabad district (9, incl. far talukas) + Gandhinagar corridor (4, excl. Dahegam)*. It is **not** the raw Ahmedabad+Gandhinagar total (20), and not the city/corridor Class-1 total (3 + 4 = **7**). Scope must be stated before using any of these numbers.

## Why 130 in DB vs 102 on SARAS — classification of the 130

| Classification | Records | Unique aff. nos. | Notes |
|---|---:|---:|---|
| SARAS district = Ahmedabad | 90 | 89 | One duplicate pair shares 430140 (below) |
| SARAS district = Gandhinagar | 33 | 34 | Tapovan Vatsalyadham: one DB record, two SARAS affs. 430592 + 430594 |
| SARAS district = Rajkot (label error) | 1 | 1 | VIP International Pardhol 430478 — postal address Pardhol, Ta. Daskroi, Ahmedabad |
| No SARAS primary affiliation — unverified CBSE claim | 6 | 0 | Listed below |
| **Total CBSE-touching DB records** | **130** | **124** | 124 records have a SARAS primary aff.; 6 do not |

By board combination: `cbse` only 113; `cbse+gseb` 8; `gseb+cbse` 3; `cbse+intl` 5; `cbse+icse+intl` 1. **Dual/multi-board = 17** (full list in Appendix C, `boards` column).

### Unverified (6) — in DB as CBSE, no SARAS affiliation for that campus
| School | DB address | Problem |
|---|---|---|
| DV Montessori School, Chandkheda | 05 Buddhi Sagar Society, near Chandkheda Railway Station, Ahmedabad 382470 | “CBSE curriculum” claim, UDISE only, no aff. no. |
| Shree Swaminarayan Gurukul International School, Shantigram | Shantigram, S.G. Highway, Ahmedabad 382423 | CBSE claimed, no aff. no.; not in SARAS Gujarat list (Puna Zundal 430248 is a different Gurukul campus) |
| Sri Sri Ravishankar Vidya Mandir, Satellite | Mayurpankh Society, Shivranjani, Satellite, Ahmedabad 380015 | Only Godhavi SSRVM 430205 is on SARAS |
| Swarrnim International School, Adalaj | Uvarsad Cross Road, Adalaj, Gandhinagar 382421 | CBSE+Cambridge claimed, no aff. no. |
| R. P. Vasani International School, Sargasan | Sargasan, Gandhinagar 382421 | Only Naroda Vasani 430285 is on SARAS |
| Narayana Schools (eTechno), Vavol | Vavol, Gandhinagar 382016 | CBSE curriculum claim, campus aff. not verified; only Tragad Narayana 430655 is on SARAS |

### Duplicate / stale-name (not extra schools)
- **Duplicate:** Cosmos Castle International School SG Road/Makarba **and** Doon Castle International School Makarba — both aff. **430140**, same campus/renamed. Count once.
- **Stale name:** DB “Nirman High School, Vasna” aff. **430281** — SARAS now names 430281 **Apollo International School**, Apollo Education Trust, postal address “139, Nirman High School, B/H Yogeshwar Nagar, Opp. Dharnidhar Derasar, Vasna, Ahmedabad 380007”, period 01/04/2025–31/03/2030. DB's separate Apollo Vasna 430551 is the Narayannagar/Paldi campus. So 430281 is covered, but under a stale DB name.
- **Aff. found in audit:** IDP School South Bopal is SARAS **430664** (Senior Secondary, 01/04/2026–31/03/2031, Final Plot 196/2, Behind Blue Bell, Nr. Marigold Circle, Off VIP Road, South Bopal 380058) — DB text had no aff. no. It is **not** missing.
- **Present but not counted CBSE in DB:** Apollo Gota (`other`, Vandemataram Road, Gota 382481, State-Board UDISE conflict) is a different campus from Apollo New Science City 430658; New Shayona Ghatlodia (`gseb`) is Shayona 430144 with expired CBSE period — DB treatment is correct.

## Missing Ahmedabad district — all 13, classified

| Aff. no. | School | SARAS address | Status / period (SARAS detail) | Classification |
|---|---|---|---|---|
| 430584 | United Valley International School | FP-45/2, Near Somnathnagar, Vastral RTO to Suryam Green Road, Vastral, Ahmedabad 382418 | Senior Secondary, 01/04/2027–31/03/2032; Class 1–10 in UDISE-derived record | **Missing — add (city, Class 1)** |
| 430646 | Apollo International School, Zundal | Opp. Maple Parmeshwar, Tragad–IOC Road, Zundal 382470 | Senior Secondary, 01/04/2026–31/03/2031; opened 18 Dec 2025 | **Missing — add (city/corridor, new campus; distinct from Apollo Tragad 430544)** |
| 430658 | Apollo International School, New Science City | Near Oxygen Park, New Science City, Ahmedabad 380060 | Secondary, 01/04/2026–31/03/2031; opened 13 Jan 2026 | **Missing — add (city, new campus; distinct from Apollo Gota)** |
| 430132 | Adani Vidya Mandir | B/h Adani CNG Pump, Off S.G. Highway, Makarba 380051 | Senior Secondary, 01/04/2025–31/03/2030 | Missing but **no Class 1** (Class 3/4–12, free/EWS) — add only if scope widens beyond Class-1 entry |
| 440030 | Jawahar Navodaya Vidyalaya, Hathijan | Hathijan, Dist. Ahmedabad | Senior Secondary, 01/04/2027–31/03/2032 | **No Class 1** (JNV Class VI entry) |
| 400031 | Kendriya Vidyalaya, Viramgam | IOC Colony, Viramgam 382150 | Senior Secondary, 01/04/2027–31/03/2032 | Far taluka (Viramgam) |
| 430406 | Indian Public School, Viramgam | Nilki Cross Road, Bahuchraji Highway, Viramgam 382150 | Secondary, 01/04/2022–31/03/2027 | Far taluka |
| 430447 | Tripada Gurukulam School, Viramgam | At-Bhojva, Viramgam–Mandal Road, Viramgam 382150 | Secondary, 01/04/2024–31/03/2029 | Far taluka |
| 430683 | Sat Krishna School, Viramgam | Dasiana, SKH Residency, Viramgam 382150 | Secondary, 01/04/2026–31/03/2031 | Far taluka |
| 430411 | New Era School, Sanand | Opp. Police Station, Sanand 382110 | Senior Secondary, 01/04/2023–31/03/2028 | Far taluka (Sanand town; note DB already includes some Sanand-taluka schools, e.g. Apple Global Telav 430296) |
| 430455 | The Suman Nirmal Minda School | Village Hathipura, Ta. Detroj-Rampura 382120 | Senior Secondary, 01/04/2027–31/03/2032 | Far taluka |
| 430144 | Shayona International School | Shayona Study Campus, Shayona City, Ghatlodia 380061 | Secondary, **01/04/2010–31/03/2013 (expired)**, no school code | Stale SARAS record; already in DB as GSEB — do not add as CBSE |
| 430039 | MSM International Residential School | Village Naj, Taluka Daskroi | Middle Class, **01/04/2001–31/03/2004 (expired)** | Stale SARAS record — do not add |

Sources: SARAS detail page per aff. no. (Appendix A links); Adani lowest class Class 3/4–12 — https://yellowslate.com/blog/best-cbse-schools-in-ahmedabad and https://english.bharatexpress.com/business/gujarat-governor-acharya-devvrat-to-visit-adani-vidya-mandir-232285 ; Apollo campus separation (Gota vs New Science City vs Zundal) — https://aiszundal.edu.in/our-campuses/ ; United Valley Class 1 start — https://www.icbse.com/schools/united-valley-international-school-24071205533-3orqgz

## Missing Gandhinagar district — all 7, classified

| Aff. no. | School | SARAS address | Status / period | Classification |
|---|---|---|---|---|
| 400034 | PM SHRI Kendriya Vidyalaya No. 3, Gandhinagar Cantt | Gandhinagar Cantt, PO CRPF, Gandhinagar 382042 | Senior Secondary, to 31/03/2029; Balvatika-3/Class 1 in KVS list | **Missing — add if Gandhinagar corridor in scope** |
| 430248 | Puna International School, Zundal | Shree Swaminarayan Gurukul, At & PO Zundal 382421 | Senior Secondary, 01/04/2024–31/03/2029; Nursery–XI admission | **Missing — add (corridor)** |
| 430573 | New Life International School, Sector 25 | GIDC Electronics Estate, Sector 25, Gandhinagar 382024/382027 | Senior Secondary, 01/04/2025–31/03/2030; Nursery–Grade 12 | **Missing — add** |
| 430620 | Ved School for Excellence, Pethapur | Opp. Modi Samaj Wadi, Pethapur–Randheja Road, Pethapur 382610 | Senior Secondary, 01/04/2025–31/03/2030; Grade I–VIII fees published | **Missing — add (north Gandhinagar)** |
| 430665 | Ahmedabad Public School International, Dahegam | Nehru Chokdi to Untadiya Mahadev Road, Dahegam–Kapadwanj Road 382305 | Secondary, 01/04/2026–31/03/2031 | Far taluka (Dahegam); distinct from APSI Bhat 430170 in DB |
| 430498 | BAPS Swaminarayan Vidyamandir, Secondary Girls Residential, Randesan | City Pulse Cinema Lane, Koba–Gandhinagar Highway, Randesan 382007 | Senior Secondary, to 31/03/2029; Class 5–12 girls residential | **No Class 1** |
| 440015 | PM SHRI Jawahar Navodaya Vidyalaya, Gandhinagar | PO Sametri, Nr. Rakhiyal, Ta. Dahegam 382315 | Senior Secondary, 01/04/2027–31/03/2032 | **No Class 1** (Class VI entry) |

Sources: SARAS detail per aff. no. (Appendix B); KV No. 3 Class 1 — https://admission.kvs.gov.in/screen/kvs-list ; Puna Nursery–XI — http://punainternationalschool.com/page/admission-procedure ; New Life Nursery–12 — https://www.newlifeinternationalschool.com/admissions-2027-28.html ; Ved Grade I–VIII — https://vedschoolforexcellence.com/assets/disclosure/Fee-Structure.pdf ; BAPS Randesan Class 5–12 — https://www.baps.org/svm/randesan.aspx

## Method / caveats

1. Live SARAS State-wise search: Gujarat (state 4), District Ahmedabad (01) → 102 rows; Gandhinagar (10) → 41 rows; Gujarat all-district → 768 rows, used to check unverified DB claims against the whole state list. Detail pages opened for all 20 missing affiliations plus 430281/430478/430551/430664.
2. DB primary aff. no. = first 6-digit affiliation in `board_affiliation`, with manual overrides for IDP South Bopal (430664, found), SSRVM Satellite and Vasani Sargasan (aff. in text belongs to another campus), Tapovan (two affs.). Aff. numbers merely *mentioned* for another campus (e.g. Nirman Vastrapur mentioning Panchwati 430604, Amrutam typo 430623 which is a Vadodara school) were not counted as coverage.
3. SARAS district is CBSE's field, not geography: VIP Pardhol is labelled Rajkot; several DB “Ahmedabad” schools are SARAS-Gandhinagar (Anand Niketan Bhadaj 430341, Khyati 430344, Aavishkar 430319, Bright 430211, Divine Child 430128, APSI Bhat 430170, Mount Litera Raipur 430445, etc. — see Appendix C).
4. SARAS list includes stale records with expired periods (Shayona, MSM). “102” is the directory count, not 102 currently-affiliated Class-1 schools. Affiliation period must be checked per school before adding.
5. No DB data was edited in this audit.

## Appendix A — SARAS Ahmedabad district, all 102

| Aff. no. | SARAS name | Status | SARAS postal address | In DB (primary aff.)? | Source |
|---|---|---|---|---|---|
| 400001 | Pm Shri Kendriya Vidyalaya No 1 | Senior Secondary Level | M R Campus Shahi Bagh Ahmedabad Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/400001) |
| 400003 | Pm Shri Kendriya Vidyalaya No 2 | Senior Secondary Level | Aerodrame Road Ahmedabad Cantt Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/400003) |
| 400018 | Kendriya Vidyalaya (S A C) | Senior Secondary Level | Vastrapur D O S Colony Iim Road Polytechnic P.O. Ahmedabad Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/400018) |
| 400031 | Kendriya Vidyalaya | Senior Secondary Level | Ioc Colony Viramgam Ahmedabad Gujarat | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/400031) |
| 400032 | Pm Shri Kendriya Vidyalaya | Senior Secondary Level | New Railway Colony Sabarmati Ahmedabad Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/400032) |
| 400037 | Kendriya Vidyalaya | Senior Secondary Level | O N G C Chandkheda Sabarmati Ahmedabad, Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/400037) |
| 430001 | Prakash Sr Sec School | Senior Secondary Level | Near Sandesh Press Bodakdev Ahmedabad Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430001) |
| 430017 | Rachana School | Senior Secondary Level | Shahibag Ahmedabad Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430017) |
| 430020 | Maharaja Agrasan Vidyalaya | Senior Secondary Level | Mem Nagar Opp. Gurukul Ahmedabad Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430020) |
| 430025 | Central English School | Secondary Level | Ram Rajya Nagar Odhar Ahmedabad Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430025) |
| 430036 | Delhi Public School | Senior Secondary Level | Bopal Nr. Bopal Ambli Rly Crossing Ahmedabad Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430036) |
| 430039 | Msm International Residential School | Middle Class | Village Naj Taluka Dashkroi Distt Ahmedabad Gujarat | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430039) |
| 430104 | Amrita Vidyalayam | Senior Secondary Level | Plot No.83 Near Revamani Hall Janata Nagar Road Ghatlodia, Distt Ahmedabad, Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430104) |
| 430108 | The New Tulip International School | Senior Secondary Level | Sterling City, Bopal, Ahmedabad (Gujarat) | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430108) |
| 430121 | Sattva Vikas School | Senior Secondary Level | Near Sindhu Bhuvan, Thaltej, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430121) |
| 430122 | Nirman High School | Senior Secondary Level | Opp. Shabri Appt. Nr. Indraprastha Bungalows | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430122) |
| 430125 | St. Kabir School, Drive In , Ahmedabad | Senior Secondary Level | Opp Aditya Complex, Nr Goyal Intercity, Surdhara Circle, Drive-In Road | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430125) |
| 430127 | Udgam School For Children | Senior Secondary Level | Opp: Sardar Patel Institute, Thaltej Tekra, Ahmedabad - 380054 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430127) |
| 430132 | Adani Vidya Mandir | Senior Secondary Level | B/H Adani Cng Pump, Off. S. G. Highway, Makarba | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430132) |
| 430133 | Airport School | Senior Secondary Level | Aai Residential Quarters, Sardarnagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430133) |
| 430137 | Vedant International School | Senior Secondary Level | Jaykrishna Society, Near Isanpur Civic Centre, Isanpur, Ahmedabad-382443 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430137) |
| 430140 | Doon Castle International School | Senior Secondary Level | Survey No. 598/1, Right Turn To Makarba Cross Roads, Next To Vrindavan Farms, Opp. Ymca Club, S G Highway | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430140) |
| 430144 | Shayona International School | Secondary Level | Shayona Study Campus, Shayona City, Ghatlodia, Distt. Ahmedabad, Gujarat-380061 | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430144) |
| 430157 | Shanti Asiatic School | Senior Secondary Level | Shanti Asiatic School, Opp, Vraj Gardens, Off 200 Ft Ring Road, Shela, Bopal, Ahmedabad- 380058 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430157) |
| 430163 | Podar International School, Ahmedabad | Senior Secondary Level | Near Trishala Complex Cross Road, New Cg Road, Chandkheda | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430163) |
| 430167 | Shree Narayana Central School | Senior Secondary Level | Opp: Isro, Sac, Near : Ramdevnagar, Ahmedabad -15 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430167) |
| 430169 | Anand Niketan Badodara Dascroi Ahmedabad Guj | Senior Secondary Level | Anand Niketan, Opp. Bhaktidham Temple, Jashodanagar Highway, Ahmedabad. | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430169) |
| 430174 | Firdaus Amrut Centre School | Senior Secondary Level | 15 - Cantonment, Shahibaug, Ahmedabad - 3 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430174) |
| 430175 | Nirma Vidya Vihar | Senior Secondary Level | Chharodi Campus, S.G. Highway, Chharodi | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430175) |
| 430179 | St.Ann'S School | Senior Secondary Level | Block No.185,Sterling City,Bopal | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430179) |
| 430183 | D.A.V International School, Ahmedabad | Senior Secondary Level | Plot No.F.P. 3 & 6. T.P.S. No: 84B, Off Prahladnagar Corporate Road, Ahead Of Vodafone Corporate House, Adj. Adani Vidya Mandir, Makarba, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430183) |
| 430196 | Zydus School For Excellence | Senior Secondary Level | Survey No. 766 & 767 , Near Village Godhavi, Ahmedabad 382115 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430196) |
| 430201 | I D P School | Senior Secondary Level | Opp. Motera Village Tal. Daskoi, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430201) |
| 430202 | Kalorex Future School | Senior Secondary Level | B/H. Shivanand Flats, K.K Nagar Road. Ghatlodia | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430202) |
| 430205 | Sri Sri Ravishankar Vidya Mandir | Senior Secondary Level | Near Godhavi Lake, Opp: Jain Temple, At Bopal Manipur Road | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430205) |
| 430207 | Shiv Ashish World School | Senior Secondary Level | Inside Sterling City ,Bopal, Distt Ahmedabad, Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430207) |
| 430213 | Global Mission School | Senior Secondary Level | Sanshakardham Po Godhavi, Ta-Sanad Distt. Ahmedabad. | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430213) |
| 430221 | Sheth C N English Medium School | Senior Secondary Level | Dr Vikram Sarabhai Marg, Ambawadi, Ellisbridge | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430221) |
| 430226 | Kenalily School For Children | Senior Secondary Level | Via Thaltej Hebatpur Village, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430226) |
| 430245 | Satyameva Jayate International School | Senior Secondary Level | E-1/41, Sterling City, Bopal | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430245) |
| 430260 | Asia English School | Senior Secondary Level | Asia Campus Drive In Road | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430260) |
| 430281 | Apollo International School | Senior Secondary Level | 139, Nirman High School, B/H. Yogeshwar Nagar, Opp. Dharnidhar Derasar, Vasna, Ahmedabad. | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430281) |
| 430285 | R.P.Vasani International School | Senior Secondary Level | Near Suyog-99, Opp.Shyam Kutir Bungalows,B/H.Radheyshyam Residency, Off. Nikol-Naroda Road,Nava Naroda, Ahmedabad (Gujarat) | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430285) |
| 430292 | Zebar School For Children | Senior Secondary Level | Zis Road,B/H Copper Stone Building ,Thaltej Shilaj Road,Thaltej ,Ahmedabad. | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430292) |
| 430296 | Apple Global School | Senior Secondary Level | No. 859 / 2 , Village : Sanand, | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430296) |
| 430300 | Global Indian International School | Senior Secondary Level | Global Indian International School, Godrej Garden City, Po – Jagatpur, S.G. Highway. Ahmedabad, Gujarat. | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430300) |
| 430314 | Lakshaya International School | Senior Secondary Level | Opp. Applewoods Township,Shantipura Cross Road, Sardar Patel Ring Road, Sarkhej, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430314) |
| 430322 | Podar International School Vastral | Senior Secondary Level | Fp No.781/1, Chandrawati Farm, Nr. Raf Camp, Vastral Ring Road, Vastral, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430322) |
| 430326 | Academic Heights Public School | Senior Secondary Level | P.D Pandya College Campus , Po:Vatva G.I.D.C , Ghodasar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430326) |
| 430327 | Shree Swaminarayan International School | Secondary Level | Near G.S.T.Crossing Ranip Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430327) |
| 430333 | Gems Genesis School | Senior Secondary Level | Khodiyar Gam, Near Khodiyar Mata Mandir, Vaishnodevi Circle, S.P. Patel Ring Road, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430333) |
| 430336 | Cosmos Castle International School, Green Campus | Senior Secondary Level | Green Campus, Survey No. 684, Godhavi, Bopal, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430336) |
| 430367 | Divya Jyot School | Senior Secondary Level | S.P.Ring Road, Beside Bopal-Shilaj Bridge, Nr.Bopal Circle | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430367) |
| 430376 | Nirma Vidyavihar Bodakdev | Senior Secondary Level | Plot No. 390, Bodakdev | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430376) |
| 430392 | Vishvaniketan Shanti Asiatic School | Senior Secondary Level | Vishwaniketan Campus Near Swaminarayan Museum, Pujya Dhaaramsinhji Marh, Naranpura | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430392) |
| 430405 | The H. B. Kapadia New High School | Senior Secondary Level | Opp. Tirth Nagar Vibhagi, Memnagar, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430405) |
| 430406 | Indian Public School | Secondary Level | Nilki Cross Road Bahuchraji Highway Viramgam | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430406) |
| 430411 | New Era School | Senior Secondary Level | Opp.Police Station Ni Same,Sanand Ta:Sanand Dist:Ahmedabad | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430411) |
| 430419 | Atmiya Vidya Niketan | Senior Secondary Level | Atmiya Sanskar Dham, Arjun Ashram Road,Nirnay Nagar, Amedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430419) |
| 430430 | Tapovan Vidhyalay | Secondary Level | Near Shubhlaxmi Appt., Vijay Nagar Road, Naranpura | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430430) |
| 430432 | Ananda Global School | Secondary Level | Nr. Vastraour Railway Station, Vejalpur, Ahmedabad Nr. Vastrapur Railway Station, Vejalpur | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430432) |
| 430436 | Shanti Asiatic School | Senior Secondary Level | B/H Raf Camp,Opp.Gram Panchayat Office,Near Baliyadev Temple,Vastral,Ahemdabad-382418 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430436) |
| 430438 | Ankur School | Secondary Level | Fatehpura Paldi Ahmedabad Pin 380007 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430438) |
| 430447 | Tripada Gurukulam School | Secondary Level | At-Bhojva, Viramgam-Mandal Road, Viramgam | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430447) |
| 430451 | Smt K N Patel International School | Senior Secondary Level | Smt K N Patel International School, Vodafone Tower Lane, Opp. Agastya Party Launge Gota, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430451) |
| 430455 | The Suman Nirmal Minda School | Senior Secondary Level | At.Village: Hathipura, Ta : Detroj - Rampura, Dist : Ahmedabad. | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430455) |
| 430462 | Shreeji Image Public School | Senior Secondary Level | Jashodanagar Mehmdabad Road, Hathijan Ahmedabad Gujarat ,Ahmedabad , 382445 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430462) |
| 430464 | Tripada English School | Senior Secondary Level | K.K Nagar Road, , Near Madhuvrund Water Tank, Madhuvrund Society, Ghatlodia, Ahmedabad, Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430464) |
| 430473 | Swastik School | Secondary Level | Opp. Nava Wadaj Post Office, Near Juhu Park Society, Nava Wadaj | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430473) |
| 430474 | Som-Lalit School | Senior Secondary Level | Hindu Colony Opp. Sadhana Colony Nr.Sardar Patel Stadium, Navrangpura, Ahmedabad. | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430474) |
| 430482 | Divine Gurukulam The Traditional School | Senior Secondary Level | Beside Nayara Petrol Pump, Near Viva Party Plot, Hathijan Circle Vinzol | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430482) |
| 430544 | Apollo International School | Senior Secondary Level | Opp. Anand Vihar Flat, Tragad, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430544) |
| 430545 | Apollo International School | Senior Secondary Level | Near Marrygold Circle,, Ghuma Daskroi, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430545) |
| 430546 | A.E.S.-A.G. School | Secondary Level | Navrangpura, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430546) |
| 430551 | Apollo International School | Secondary Level | Nr. Bansidhar, Narayan Nagar Road, Vasna | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430551) |
| 430552 | Sakar English School | Senior Secondary Level | Opp. Swagat Bungalow-Iii,, Chandkheda, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430552) |
| 430555 | St Kabir High School | Secondary Level | Navrangpura, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430555) |
| 430566 | Maruti Suzuki Podar Learn School | Senior Secondary Level | Village- Sitapur, Taluka- Mandal, , Behind Japanese Dormitory | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430566) |
| 430567 | Divyapath School | Senior Secondary Level | Beside Sp Girls Hostel,Bhagirath Society, Aec Flyover Bridge Memnagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430567) |
| 430568 | Lotus School | Senior Secondary Level | Jodhpur Gam Cross Road, Ahmedabad-380015 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430568) |
| 430579 | Asian Global School | Senior Secondary Level | Tp 44, Opposite Param 22, Chandkheda | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430579) |
| 430581 | H3 World School | Secondary Level | Sub Plot 2 & 3, Fp No. 54, Tp. No. 233, Tragad, Near Dutt Parisar, Tragad Gam Rd, Ahmedabad, Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430581) |
| 430584 | United Valley International School | Senior Secondary Level | Fp-45/2, Near Somnathnagar, Vastral Rto To Suryam Green Road, Vastral,Ahmedabad | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430584) |
| 430585 | New Ldr International School | Senior Secondary Level | Opp. Maher Homes, Vip Road, South Bopal, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430585) |
| 430595 | Shashwat School | Secondary Level | Fp-10, Near Sampad Residency , Opposite Dev Prayag, , Motera-Bhat Link Road | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430595) |
| 430604 | Nirman High School | Senior Secondary Level | Opp. Havmor Parlour, Sheth C. G. Road, Panchwati, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430604) |
| 430609 | Geneva Liberal School | Senior Secondary Level | Near Cliantha Research Ltd, Opp Applewood Township, Sp Ring Road | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430609) |
| 430624 | Amrutam International School | Senior Secondary Level | Opp. Royal Arcade,Nr. Maruti Shine,, New Sahibaug Nana Chiloda (Naroda), Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430624) |
| 430636 | Devasya International Public School | Secondary Level | Bh Dharati Parisar Bunglows, Nr. Madhav Farm , S. P. Ring Road, Odhav, Vastral | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430636) |
| 430646 | Apollo International School | Senior Secondary Level | Opp. Maple Parmeshwar, Tragad - Ioc Road, Zundal | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430646) |
| 430647 | Divine Life School | Senior Secondary Level | Nr. Swaminayan Mandir, Haridarshan Cross Road , Nava Naroda | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430647) |
| 430654 | Shreemad School Of Education | Senior Secondary Level | Bharkunda, Huka-Vahelal Road, Post Vahelal, Ta. Daskroi | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430654) |
| 430655 | Narayana E-Techno School | Senior Secondary Level | Survey No -224,Tp No -233,Plot No -53, Nr. Spandan Heights, Tragad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430655) |
| 430656 | Doon Blossom Academy | Senior Secondary Level | New C.G. Road, Chandkheda, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430656) |
| 430658 | Apollo International School | Secondary Level | Near Oxygen Park, New Science City, Ahmedabad | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430658) |
| 430664 | Idp School | Senior Secondary Level | Final Plot No 196/2, Behind Blue Bell, Nr. Marigold Circle, Off. Vip Road, South Bopal | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430664) |
| 430666 | Ankur International School | Senior Secondary Level | Opp. Ashirvad Flora, New Maninagar, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430666) |
| 430667 | Gd Goenka International School | Senior Secondary Level | Near Vaishnodevi Circle, Sardar Patel Ring Road, Ognaj | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430667) |
| 430672 | Ankur International School | Senior Secondary Level | Opposite Agarwal Hall Sardar Patel Chowk, Krishnanagar, Ahmedabad | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430672) |
| 430683 | Sat Krishna School | Secondary Level | Dasiana, At Skh Residency Block No.1007, Near 121 Feet Hanumanji Idol,Viramgam,, Gujarat,Viramgam Ahmedabad | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430683) |
| 440030 | Jawahar Navodaya Vidyalaya | Senior Secondary Level | Hathijan, Distt. Ahmedabad, Gujarat | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/440030) |
| 480004 | Army Public School | Senior Secondary Level | Shahibagh C/O 11 Inf.Div C/O 56 Apo Ahmedabad Cantt. Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/480004) |

## Appendix B — SARAS Gandhinagar district, all 41

| Aff. no. | SARAS name | Status | SARAS postal address | In DB (primary aff.)? | Source |
|---|---|---|---|---|---|
| 400002 | Pm Shri Kendriya Vidyalaya No 1 | Senior Secondary Level | Sect 30 Gandhi Nagar Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/400002) |
| 400013 | Pm Shri Kendriya Vidyalaya | Senior Secondary Level | Air Fce Station Wadsar Teh Kalol Distt Gandhi Nagar Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/400013) |
| 400019 | Pm Shri Kendriya Vidyalaya | Senior Secondary Level | Crpf Group Centre Gandhi Nagar Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/400019) |
| 400034 | Pm Shri Kendriya Vidyalaya No 3 | Senior Secondary Level | Gandhi Nagar Cantt Po C R P F Gandhi Nagar Gujarat | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/400034) |
| 420101 | Air Force School Gandhinagar | Senior Secondary Level | Air Force School Gandhinagar, C/O Hq Swac(U), Air Force, Air Force Station, Vayu Shakti Nagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/420101) |
| 430007 | Shree Swaminarayan Public School | Senior Secondary Level | Sector 23 Gandhi Nagar Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430007) |
| 430041 | Hill Woods School | Senior Secondary Level | Sec 25 Gandhi Nagar Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430041) |
| 430064 | Mahapragya Vidya Niketan | Senior Secondary Level | Koba Patia Distt Gandhi Nagar Gurjrat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430064) |
| 430081 | Delhi Public School | Senior Secondary Level | Ambapur Koba Adalaj Link Road Near Koba Circle Distt Gandhi Nagar Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430081) |
| 430128 | Divine Child International School | Senior Secondary Level | Sabarmati-Adalaj Road, Beside Narmada Canal, Adalaj - 382421 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430128) |
| 430129 | Om Landmark School | Senior Secondary Level | Motachiloda Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430129) |
| 430151 | Aadharshila School | Senior Secondary Level | Nr. Pancheshwar Mahadev, Ahmedabad- Himmatnagar N.H No. 8, Valad Gandhinagar-382355 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430151) |
| 430170 | Ahmedabad Public School International | Senior Secondary Level | Nr. Airpt, Opp. Mother Dairy, On River Bank ( Indira Bridge)Gandhi Nagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430170) |
| 430193 | Chaitanya School | Senior Secondary Level | 181, Village Lekawada, Gandhinagar. | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430193) |
| 430203 | New Era Academy | Secondary Level | Chinmay Pharmacy Campus, Gozariya Road, Opp. Premnagar, Village Boru, Ta. Mansa. | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430203) |
| 430211 | Bright International School | Senior Secondary Level | Karai Gam Road,Sardar Patel Ring Road,At.Post- Valad, Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430211) |
| 430232 | Pinnacle Public School | Senior Secondary Level | 105/A, Limbadia, N.H. 8, Narmada Canal, Gandhinagar. | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430232) |
| 430248 | Puna International School | Senior Secondary Level | Shree Swaminarayan Gurukul, At & Po. Zundal | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430248) |
| 430266 | Kameshwar International School | Senior Secondary Level | Beside Ved International School, Opp Dlf, At & Post Sargasan | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430266) |
| 430302 | Kapadia High School | Senior Secondary Level | Near Chhatral Railway Station, Pratappura, Near Kalol, Chhatral | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430302) |
| 430319 | Aavishkar School | Senior Secondary Level | Nr. Vadsar Canal, Ognaj Circle, S.P. Ring Road, Santej, Ta. Kalol, Dist. Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430319) |
| 430330 | Podar International School | Senior Secondary Level | Shurshti Farm,Opp Khakhria Prajapati Wadi, Por Kudasan Road | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430330) |
| 430335 | Anand Niketan Sughad | Senior Secondary Level | Airport-Gandhinagar Road,Rajasthan Hospital Circle,Sp Ring Road,B/H Sandesh Farm, Sugadh Village,Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430335) |
| 430341 | Anand Niketan Bhadaj | Senior Secondary Level | Near Ahmedabad Dental College, Bhadaj, Ranchhodpura Road, Santejm T.A.Kalol, Dist.Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430341) |
| 430344 | Khyati World School | Senior Secondary Level | Shilaj-Rancharda Road,] Near Nandoli Bus Stand, Nandoli, Ahmedabad, Gujarat -382115 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430344) |
| 430351 | Rangoli International School, Gandhinagar | Senior Secondary Level | On Ganhinagar Chiloda Highway, Besides Bsf Campus, Alampur Village, Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430351) |
| 430359 | Ananya Vidyalaya | Senior Secondary Level | Kirc Campus,Ahmedabad-Mehsana Highway,Kalol(N.G) | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430359) |
| 430445 | Mount Litera Zee School | Senior Secondary Level | Plot No. 224, Raipur, Naroda - Dehgam Road, T/D : Gandhinagar, Ahmedabad - 382330, Gujarat | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430445) |
| 430465 | Samarpan Public School | Senior Secondary Level | Samarpan Education & Research Campus,Samarpan Circle,Kh-7,Sector-28 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430465) |
| 430466 | Green Valley School For Children | Senior Secondary Level | Lekawada - Dharampur Road, At & Post : Lekawada, Taluka And Dist. : Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430466) |
| 430498 | Baps Swaminarayan Vidyamandir, Secondary Girls Residential School | Senior Secondary Level | City Pulse Cinema Lane, Koba Gandhinagar Highway, Randesan Road, Randesan, Gandhinagar | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430498) |
| 430503 | Ananya Vidyalaya | Senior Secondary Level | Opp. Kumkum Residency, B/H Shyam Bunglows, Chandkheda (New Zundal), Ta. Dist. Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430503) |
| 430573 | New Life International School | Senior Secondary Level | Gidc Electronics Estate, Sector 25 Gandhinagar | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430573) |
| 430578 | Baps Swaminarayan Vidyamandir | Senior Secondary Level | B/H, Ioc Petrol Pump, Koba -Gandhinagar, Gandhinagar Highway Road, Raysan Village, Gujarat - 382007 | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430578) |
| 430592 | Tapovan Vatsalyadham School (English Medium) | Senior Secondary Level | Amiyapur, Post-Sughad, Dist-Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430592) |
| 430594 | Tapovan Vatsalyadham School(English Medium) | Senior Secondary Level | Amiyapur, Post-Sughad, Dist-Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430594) |
| 430601 | Shree Saraswati Vidhyalay | Senior Secondary Level | Plot No-219, Sector 3 B, Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430601) |
| 430620 | Ved School For Excellence | Senior Secondary Level | Opp. Modi Samaj Wadi, Pethapur - Randheja Road, Pethapur | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430620) |
| 430626 | Ved International School | Senior Secondary Level | Nr Prasang Party Plot, Opp- Aashka Hospital, Sargasan , Gandhinagar | Yes | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430626) |
| 430665 | Ahmedabad Public School International | Secondary Level | Nehru Chokdi To Untadiya Mahadev Road, Harkhji Na Muvada,, Dahegam To Kapadwanj Road | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/430665) |
| 440015 | Pm Shri School Jawahar Navodaya Vidyalaya | Senior Secondary Level | Gandhi Nagar Po Sametri Near Rakhiyal Ta Dahegam Gandhi Nagar Gujarat | **No** | [SARAS](https://saras.cbse.gov.in/saras/AffiliatedList/AfflicationDetails/440015) |

## Appendix C — DB 130 CBSE-touching records, classified

| # | DB school (branch) | boards | Primary aff. no. | SARAS district | DB address | Note |
|---|---|---|---|---|---|---|
| 1 | PM SHRI Kendriya Vidyalaya No. 1 Shahibaug (Shahibaug (M R Campus)) | cbse | 400001 | AHMEDABAD | M R Campus, near Police Commissioner Office, Shahibaug, Ahmedabad 380004, Gujarat |  |
| 2 | PM SHRI Kendriya Vidyalaya No. 2 (Ahmedabad Cantonment (Aerodrome Road)) | cbse | 400003 | AHMEDABAD | Aerodrome Road, Ahmedabad Cantt, Ahmedabad, Gujarat 380003 |  |
| 3 | Kendriya Vidyalaya SAC (SAC Vastrapur (KV Code 1001)) | cbse | 400018 | AHMEDABAD | Kendriya Vidyalaya SAC, DOS Colony, IIM Road, Vastrapur, Ahmedabad 380015, Gujarat |  |
| 4 | PM SHRI Kendriya Vidyalaya Sabarmati (Sabarmati (New Railway Colony, KV Code 1005)) | cbse | 400032 | AHMEDABAD | New Railway Colony, D-Cabin Road, Sabarmati, Ahmedabad 380019, Gujarat |  |
| 5 | Kendriya Vidyalaya ONGC Chandkheda (ONGC Campus, Chandkheda (Project sector KV, KV code 1004)) | cbse | 400037 | AHMEDABAD | ONGC Campus, near Avani Bhavan, Eastern Block, Chandkheda, Ahmedabad - 382424 |  |
| 6 | Prakash Higher Secondary School (Bodakdev campus (CBSE Sr. Sec., affiliation 430001); verified Bodakdev, not a separate Vastrapur campus — a Vastrapur-address place listing was marked permanently closed and a Sattadhar listing appears to be a different/related listing, so neither was used for rating) | cbse | 430001 | AHMEDABAD | Near Sandesh Press, Aurobindo Society Road, Bodakdev, Ahmedabad, Gujarat 380054 |  |
| 7 | Rachana School (Shahibaug campus (single campus identified)) | cbse | 430017 | AHMEDABAD | Tarlaniketan Complex, Opp. Rita Park Society, Near Sujata Flats, Shahibaug, Ahmedabad, Gujarat 380004 |  |
| 8 | Maharaja Agrasen Vidyalaya (Memnagar (single campus; also spelled Maharaja Agrasan Vidyalaya in CBSE records)) | cbse | 430020 | AHMEDABAD | Gurukul Road, Near Sterling Hospital, Memnagar, Ahmedabad, Gujarat 380052 |  |
| 9 | Central English School (Odhav (Ramrajyanagar)) | cbse | 430025 | AHMEDABAD | Ramrajyanagar, National Highway, Odhav, Ahmedabad, Gujarat 382415 |  |
| 10 | Delhi Public School Bopal (Bopal campus) | cbse | 430036 | AHMEDABAD | Bopal Square, Near Bopal Railway Crossing, Bopal, Ahmedabad, Gujarat 380058 |  |
| 11 | Amrita Vidyalayam (Ghatlodia) | cbse | 430104 | AHMEDABAD | Plot No. 83, Near Revamani Hall, Janata Nagar Road, Ghatlodia, Ahmedabad, Gujarat 380061 |  |
| 12 | The New Tulip International School (Bopal campus (Sterling City); not Satellite - some aggregators mislabel location as Satellite) | cbse+icse+intl | 430108 | AHMEDABAD | Sterling City, Opp. Sales India, Bopal-Ghuma Road, Bopal, Ahmedabad, Gujarat 380058 |  |
| 13 | Sattva Vikas School (Sindhu Bhavan Road, Thaltej) | cbse | 430121 | AHMEDABAD | Sindhu Bhavan Road, near Sindhu Bhavan, Thaltej, Ahmedabad - 380059 |  |
| 14 | Nirman High School (Vastrapur (not Panchwati/Ambawadi or Vasna branches)) | cbse | 430122 | AHMEDABAD | Opp. Shabri Apartment, near Indraprastha Bungalows, Vastrapur, Ahmedabad 380015, Gujarat |  |
| 15 | St. Kabir School (Drive-In Road campus (CBSE, affiliation 430125; A and B blocks). Separate Navrangpura and Naranpura branches exist under different board arrangements and were not used for this record except to distinguish them.) | cbse | 430125 | AHMEDABAD | Opp. Aditya Complex, Near Goyal Intercity, Surdhara Circle, Drive-In Road, Ahmedabad, Gujarat 380054 |  |
| 16 | Udgam School for Children (Thaltej campus) | cbse | 430127 | AHMEDABAD | Opp. Sardar Patel Institute, Thaltej, Ahmedabad, Gujarat 380054 |  |
| 17 | Airport School (Sardarnagar (AAI Residential Quarters)) | cbse | 430133 | AHMEDABAD | AAI Residential Quarters, Opp. SVP International Airport, Sardarnagar, Ahmedabad - 382475 |  |
| 18 | Vedant International School (Isanpur (near Maninagar)) | cbse | 430137 | AHMEDABAD | Jai Krishna Society, Opposite/Near Isanpur Civic Centre, Isanpur, Ahmedabad, Gujarat 382443 (official site also shows 380028 in places) |  |
| 19 | Cosmos Castle International School (SG Road / Makarba campus (distinct from Green Campus, Godhavi)) | cbse | 430140 | AHMEDABAD | Survey No. 598/1, right turn to Makarba Cross Roads, next to Vrindavan Farms, opposite YMCA Club, SG Highway, Ahmedabad - 380058 | Duplicate pair: Cosmos Castle SG Road / Doon Castle Makarba, same aff./campus |
| 20 | Doon Castle International School (Makarba / SG Highway (opp. YMCA)) | cbse | 430140 | AHMEDABAD | Survey No. 598/1, Right turn to Makarba Cross Road, Next to Vrindavan Farm, Opp. YMCA, S.G. Road, Ahmedabad, Gujarat 380058 | Duplicate pair: Cosmos Castle SG Road / Doon Castle Makarba, same aff./campus |
| 21 | Shanti Asiatic School (Shela/Bopal) | cbse | 430157 | AHMEDABAD | Opposite Vraj Gardens, Off 200 Ft Ring Road (S P Ring Road), Shela, Bopal, Ahmedabad, Gujarat 380058 |  |
| 22 | Podar International School (Chandkheda, Ahmedabad) | cbse | 430163 | AHMEDABAD | Behind Vitthal Complex, Near Trishala Complex Cross Road, New C.G. Road, Chandkheda, Ahmedabad, Gujarat 382424 |  |
| 23 | Shree Narayana Central School (Satellite (Ramdevnagar/Jodhpur Tekra)) | cbse | 430167 | AHMEDABAD | Opp. ISRO-SAC, Jodhpur Tekra, Ramdevnagar, Satellite, Ahmedabad - 380015 |  |
| 24 | Anand Niketan School (Maninagar Campus (Badodara/Jashodanagar)) | cbse | 430169 | AHMEDABAD | Opp. Bhaktidham Temple, Badodara Village, Jashodanagar-Mehmedabad Highway, Taluka Daskroi, Ahmedabad, Gujarat 382445 |  |
| 25 | Firdaus Amrut Centre School (Shahibaug/Cantonment (CBSE vertical; Amrut School GSEB vertical shares campus)) | cbse | 430174 | AHMEDABAD | 15 Cantonment, Shahibaug, Ahmedabad, Gujarat 380003 |  |
| 26 | Nirma Vidyavihar (Chharodi Campus (Bodakdev campus is separate)) | cbse | 430175 | AHMEDABAD | Chharodi Campus, Opp. Balaji Temple, S.G. Highway, Chharodi, Ahmedabad, Gujarat 382481 |  |
| 27 | St. Ann's School (Bopal (Sterling City; distinct from St. Ann's Sabarmati/Gurukul)) | cbse | 430179 | AHMEDABAD | Block No. 185, Sector F2, Lane 27, Near Nilkanth Orchid Flats, Sterling City, Bopal, Ahmedabad, Gujarat 380058 |  |
| 28 | DAV International School (Ahmedabad (Makarba)) | cbse | 430183 | AHMEDABAD | Plot No. F.P. 3 & 6, T.P.S. No. 84B, Off Prahladnagar Corporate Road, Ahead of Vodafone Corporate House, Adj. Adani Vidya Mandir, Makarba, Ahmedabad, Gujarat 380051 |  |
| 29 | Zydus School for Excellence (Godhavi (CBSE campus; Vejalpur campus is ICSE and separate)) | cbse | 430196 | AHMEDABAD | Survey No. 766 & 767, Near Village Godhavi, Bopal-Sanand Road, Ahmedabad, Gujarat 382115 |  |
| 30 | IDP School (Motera) | cbse | 430201 | AHMEDABAD | Opp. Motera Village, Taluka Daskroi, Ahmedabad - 380005 |  |
| 31 | Kalorex Future School (Ghatlodia) | cbse | 430202 | AHMEDABAD | B/H Shivanand Apartments, Lane Next to HP Petrol Pump, K.K. Nagar Road, Ghatlodia, Ahmedabad, Gujarat 380061 |  |
| 32 | Sri Sri Ravishankar Vidya Mandir (SSRVM) (Godhavi (Bopal-Manipur Road, Sanand taluka)) | cbse | 430205 | AHMEDABAD | Near Godhavi Lake, Opp. Jain Temple, At Bopal Manipur Road, Godhavi, Ahmedabad/Sanand, Gujarat (CBSE SARAS pin 385421; Places pin 382115 - pin conflict in sources) |  |
| 33 | Shivashish World School (Bopal (Shiv Ashish School / Shiv Ashish World School, Sterling City)) | cbse | 430207 | AHMEDABAD | Inside Sterling City, Bopal, Ahmedabad, Gujarat 380058 |  |
| 34 | Global Mission International School (Sanskardham, Godhavi) | cbse+gseb | 430213 | AHMEDABAD | At Sanskardham, Bopal-Ghuma Road, Ta. Sanand, Ahmedabad 382115, Gujarat |  |
| 35 | Sheth C.N. Vidyalaya / Sheth C N Vidyavihar (Class 1 via Shishuvihar-Vishist Varg into Sheth C N English Medium School) (Ambawadi (C N Vidyavihar campus)) | gseb+cbse | 430221 | AHMEDABAD | Dr Vikram Sarabhai Marg, Ambawadi, Ellisbridge, Ahmedabad - 380006 |  |
| 36 | Kenalily School for Children (formerly EuroSchool Ahmedabad) (Hebatpur/Thaltej (Science Park) — renamed from EuroSchool Ahmedabad c.2022, Udgamverse-managed) | cbse | 430226 | AHMEDABAD | Science Park, Hebatpur, near Thaltej, Ahmedabad 380059 (S.No.28 Hebatpur Village via Thaltej) |  |
| 37 | Satyameva Jayate International School (Sterling City, Bopal) | cbse | 430245 | AHMEDABAD | Lane 11C, E-1/41, Sterling City, Bopal, Ahmedabad 380058 |  |
| 38 | Asia English School (Drive-In Road, Thaltej) | cbse | 430260 | AHMEDABAD | Asia Campus, Drive-In Road, opposite Indraprasth Tower, Thaltej, Ahmedabad - 380054 |  |
| 39 | Nirman High School (Vasna (distinct from Vastrapur existing 100 and Panchwati branch)) | cbse | 430281 | AHMEDABAD | 139, Nirman High School, B/h Yogeshwar Nagar, Opp. Dharnidhar Derasar, Vasna, Ahmedabad, Gujarat 380007 | SARAS now names this Apollo International School (Apollo Education Trust) at Nirman Vasna address — DB name stale/takeover |
| 40 | R.P. Vasani International School (Nava Naroda (Naroda campus; distinct from Sargasan Gandhinagar campus)) | cbse | 430285 | AHMEDABAD | Vasani School Road, Near Radhe Shyam Residency, Off Nikol-Naroda Road, Nava Naroda, Ahmedabad, Gujarat 382345 |  |
| 41 | Zebar School for Children (Thaltej (single campus)) | cbse | 430292 | AHMEDABAD | Opp. Suyog Apartments, B/h Copper Stone, Off Thaltej-Shilaj Road, Thaltej, Ahmedabad, Gujarat 380059 |  |
| 42 | Apple Global School (Telav, Sanand) | cbse+intl | 430296 | AHMEDABAD | Plot No. 859/2, Post Telav, Village Sanand, Ahmedabad, Gujarat 382210 (some listings 382110) |  |
| 43 | Global Indian International School Ahmedabad (Ahmedabad (Godrej Garden City, Jagatpur/Chharodi)) | cbse | 430300 | AHMEDABAD | Godrej Garden City, Behind Nirma University, Off S.G. Highway, Jagatpur, Ahmedabad, Gujarat 382470 |  |
| 44 | Lakshaya International School (Sarkhej / SP Ring Road (opp. Applewoods Township, Shantipura Cross Road)) | cbse | 430314 | AHMEDABAD | Opp. Applewoods Township, Shantipura Cross Road, Sardar Patel Ring Road, Sarkhej, Ahmedabad, Gujarat 382210 |  |
| 45 | Podar International School (Vastral (distinct from Podar Chandkheda already included)) | cbse | 430322 | AHMEDABAD | FP No. 781/1, Chandravati Farm, near RAF Camp and Ramol Toll Booth, Vastral Ring Road, Vastral, Ahmedabad, Gujarat 382418 |  |
| 46 | Academic Heights Public School (Ghodasar) | cbse | 430326 | AHMEDABAD | P.D. Pandya College Campus, Near Smruti Mandir, PO Vatva GIDC, Ghodasar, Ahmedabad - 382445 |  |
| 47 | Shree Swaminarayan International School (Ranip (CBSE secondary unit plus GSEB English/Gujarati units - confirm stream)) | cbse+gseb | 430327 | AHMEDABAD | Near GST Railway Crossing, Balol Nagar Cross Road, Ranip, Ahmedabad, Gujarat 382480 |  |
| 48 | GEMS Genesis International School (GGIS) (Khodiyar / Vaishnodevi Circle) | cbse+intl | 430333 | AHMEDABAD | Khodiyar Gam, Near Khodiyar Mata Mandir, Vaishnodevi Circle, S.P. Patel Ring Road, Ahmedabad, Gujarat 382421 |  |
| 49 | Cosmos Castle International School (Green Campus, Godhavi (separate from SG Road/Makarba campus; evidence is Green Campus only)) | cbse | 430336 | AHMEDABAD | Survey No.684, Godhavi, Bopal, near Manipur bus station, Ahmedabad 382115 |  |
| 50 | Divya Jyot School (Shilaj campus (S.P. Ring Road)) | cbse | 430367 | AHMEDABAD | Behind Kaveri Soham Vistara, S.P. Ring Road, near Taj, beside Shilaj Flyover, Divya Jyot School Road, Shilaj, Ahmedabad 380059 |  |
| 51 | Nirma Vidyavihar (Bodakdev Campus (distinct from Chharodi campus already included)) | cbse | 430376 | AHMEDABAD | Plot No. 390, Beside Galaxy Tower, Bodakdev, Ahmedabad, Gujarat 380054 |  |
| 52 | Vishvaniketan Shanti Asiatic School (Naranpura) | cbse | 430392 | AHMEDABAD | Vishwaniketan Campus, near Swaminarayan Museum, Pujya Dharamsinhji Marg, Naranpura, Ahmedabad - 380013 |  |
| 53 | The H.B. Kapadia New High School (Memnagar Campus (CBSE English-medium; group also has Shahibaug/Prernatirth GSEB campuses)) | cbse+gseb | 430405 | AHMEDABAD | Opp. Tirthnagar Vibhag-1, Gurukul Road, Memnagar, Ahmedabad, Gujarat 380052 (SARAS pin 380053) |  |
| 54 | Atmiya Vidya Niketan (Nirnay Nagar (Ranip)) | cbse | 430419 | AHMEDABAD | Atmiya Sanskar Dham, Arjun Ashram Road, Nirnay Nagar Sector VIII, Nirnay Nagar, Ahmedabad, Gujarat 382481 |  |
| 55 | Tapovan Vidhyalay (Naranpura) | cbse | 430430 | AHMEDABAD | Near Shubhlaxmi Apartment, Vijay Nagar Road, Naranpura, Ahmedabad - 380013 |  |
| 56 | Ananda Global School (Vejalpur (listed as Thaltej in brief; verified address is Vejalpur near Vastrapur station)) | cbse | 430432 | AHMEDABAD | Near Butbhavani Mandir Cross Road, Vastrapur Railway Station Road, Apexa Society, Vejalpur, Ahmedabad, Gujarat 380051 |  |
| 57 | Shanti Asiatic School (Vastral (distinct from Shela/Bopal campus in existing 100)) | cbse | 430436 | AHMEDABAD | B/h RAF Camp, Opp. Gram Panchayat Office, Near Baliyadev Temple, Vastral, Ahmedabad, Gujarat 382418 |  |
| 58 | Ankur School (Paldi (Fatehpura)) | cbse | 430438 | AHMEDABAD | Late Smt Frenyben Desai Marg, Fatehpura, Paldi, Ahmedabad - 380007 |  |
| 59 | Smt. K. N. Patel International School (Gota) | cbse | 430451 | AHMEDABAD | Vodafone Tower Lane, Behind Shayona Green Flats, Devnagar Road, Gota, Ahmedabad, Gujarat 382481 |  |
| 60 | Shreeji Image Public School (SIPS) (Hathijan) | cbse | 430462 | AHMEDABAD | Jashodanagar-Mehmedabad Road, Hathijan, Ahmedabad, Gujarat 382445 |  |
| 61 | Tripada English School (Ghatlodia) | cbse | 430464 | AHMEDABAD | K.K. Nagar Road, Near Madhuvrund Water Tank, Madhuvrund Society, Ghatlodia, Ahmedabad - 380061 |  |
| 62 | Swastik School (Nava Wadaj (CBSE unit; distinct from Swastik Education Campus Motera and Swastic Higher Secondary GSEB unit)) | cbse | 430473 | AHMEDABAD | Opp. Nava Wadaj Post Office, Near Juhu Park Society, Nava Wadaj, Ahmedabad, Gujarat 380013 |  |
| 63 | Som-Lalit School (Navrangpura campus (single school campus; college is separate)) | cbse | 430474 | AHMEDABAD | 49A, Hindu Colony, Opp. Sadhana Colony, Near Sardar Patel Stadium, Navrangpura, Ahmedabad, Gujarat 380009 |  |
| 64 | Divine Gurukulam The Traditional School (Vinzol / Hathijan Circle) | cbse | 430482 | AHMEDABAD | Beside Nayara Petrol Pump, Near Viva Party Plot, Hathijan Circle, Vinzol, Ahmedabad, Gujarat 382445 |  |
| 65 | Apollo International School (Tragad (distinct from Apollo Gota already included)) | cbse | 430544 | AHMEDABAD | Tragad-IOC Road, Opp. Anand Vihar Flat, Tragad, Ahmedabad - 382470 |  |
| 66 | Apollo International School (South Bopal / Ghuma (AIS Ghuma; distinct from Apollo Gota/Tragad in existing 100)) | cbse | 430545 | AHMEDABAD | TP-03, Survey No. 654, Near Marigold Circle, Opp. SkySol Flats, South Bopal/Ghuma Road, Ghuma, Ahmedabad, Gujarat 380058 |  |
| 67 | AES-AG School (A.G. Primary School and A.G. High School) (Navrangpura (University Road)) | cbse | 430546 | AHMEDABAD | Opp. Dada Saheb Flats, University Road, Navrangpura, Ahmedabad, Gujarat 380009 |  |
| 68 | Apollo International School (Vasna (AIS Vasna; distinct from Apollo Gota/Tragad/South Bopal)) | cbse | 430551 | AHMEDABAD | Near Bansidhar, Narayan Nagar Road, Opp. Uplav Society, Vasna, Ahmedabad, Gujarat 380007 |  |
| 69 | Sakar English School (Chandkheda) | cbse | 430552 | AHMEDABAD | New C.G. Road, Opp. Swagat Bungalow-III, Chandkheda, Ahmedabad - 382424 |  |
| 70 | St. Kabir School (Navrangpura (St. Kabir High School; distinct from Drive-In CBSE campus already included)) | cbse+gseb | 430555 | AHMEDABAD | St. Kabir High School, Behind H.L. College of Commerce, SV Desai Marg, Navrangpura, Ahmedabad, Gujarat 380009 |  |
| 71 | Maruti Suzuki Podar Learn School (Sitapur, Mandal Taluka, Ahmedabad district) | cbse | 430566 | AHMEDABAD | Survey No. 1239, Old Plot No. 715/2, B/h Japanese Dormitory, NH-7, Village Sitapur, Taluka Mandal, Ahmedabad district, Gujarat - 382130 |  |
| 72 | Divyapath School (Memnagar) | cbse | 430567 | AHMEDABAD | Beside SP Girls Hostel, Bhagirath Society, AEC Flyover Bridge, Memnagar, Ahmedabad - 380052 |  |
| 73 | Lotus School (Satellite, Jodhpur Gam Road (substitute for Navkar Public School - see substitutions)) | cbse | 430568 | AHMEDABAD | 2, Jodhpur Gam Road, Satellite, near Nandanavan Flat-2, Ahmedabad, Gujarat 380015 |  |
| 74 | Asian Global School (Chandkheda) | cbse | 430579 | AHMEDABAD | Opposite Param-22, TP-44, Chandkheda, Ahmedabad, Gujarat 382424 |  |
| 75 | H3 World School (Tragad, Ahmedabad) | cbse | 430581 | AHMEDABAD | Sub Plot 2 & 3, FP 54, TP 233, Tragad Gam Road, Near Dutt Parisar, Tragad, Ahmedabad, Gujarat 382470 |  |
| 76 | New LDR International School (South Bopal / Ghuma) | cbse | 430585 | AHMEDABAD | Karnavati Club Road, near Vishvanath Sarathya and Maher Homes, South Bopal, Ahmedabad, Gujarat 380058 (also listed Opp. Krishna Shalby Hospital, Ghuma) |  |
| 77 | Shashwat School (Motera (distinct from Shashwat International School Vatva-Narol)) | cbse | 430595 | AHMEDABAD | FP-10, Bhat-Motera Link Road, Near Sampad Residency, Opposite Dev Prayag, Motera, Ahmedabad, Gujarat 380005 |  |
| 78 | Nirman High School (Panchwati, C.G. Road (distinct from Vastrapur campus in existing 100 and Vasna branch)) | cbse | 430604 | AHMEDABAD | Opp. Havmor Parlour, Sheth C.G. Road, Panchwati, Ahmedabad, Gujarat 380006 |  |
| 79 | Geneva Liberal School (S.P. Ring Road (listed as Vastrapur in brief; official address is Sarkhej/Applewoods, not Vastrapur)) | cbse+intl | 430609 | AHMEDABAD | Nr Cliantha Research Limited, Opp Applewoods Township, S.P. Ring Road, Ahmedabad, Gujarat 380058 |  |
| 80 | Amrutam International School (Nana Chiloda (Naroda), New Shahibaug) | cbse | 430624 | AHMEDABAD | Opp. Royal Arcade, near Maruti Shine, New Shahibaug, Nana Chiloda (Naroda), Ahmedabad - 382330 |  |
| 81 | Devasya International Public School (Odhav-Vastral, S.P. Ring Road) | cbse+gseb | 430636 | AHMEDABAD | B/h. Dharti Parisar Bungalows, Nr. Madhav Farm Party Plot, Opp. Takshashilla Complex, S.P. Ring Road, Odhav-Vastral, Ahmedabad, Gujarat - 382415 |  |
| 82 | Divine Life International School (Naroda) | gseb+cbse | 430647 | AHMEDABAD | Nr. Swaminarayan Mandir, Haridarshan Cross Road, Kathwada Road, Nava Naroda, Ahmedabad 382330 |  |
| 83 | Shreemad School of Education (Huka, Daskroi (East Ahmedabad)) | cbse | 430654 | AHMEDABAD | Huka Vahelal Road, Huka, Taluka Daskroi, Ahmedabad, Gujarat 382330 |  |
| 84 | Narayana e-Techno School (Tragad) | cbse | 430655 | AHMEDABAD | Survey No.224, Plot No.53, TP No.233, Sardar Patel Ring Road, opposite Hillock Hotel, Tragad, Ahmedabad 382470, Gujarat |  |
| 85 | Doon Blossom Academy (Chandkheda, New CG Road (single campus)) | cbse | 430656 | AHMEDABAD | New CG Road, near Chanakya Plaza, Shrinath Bungalows-I, Nigam Nagar, Chandkheda, Ahmedabad, Gujarat 382424 |  |
| 86 | IDP School (South Bopal campus (Udgamverse; distinct from IDP Motera)) | cbse | 430664 | AHMEDABAD | Final Plot No 196/2, Behind Blue Bell, Near Marigold Circle, Off VIP Road, South Bopal, Ahmedabad 380058 | Aff. no. found in this audit; not in DB text |
| 87 | Ankur International School (New Maninagar) | cbse | 430666 | AHMEDABAD | Opp. Ashirwad Flora, New Maninagar, Ahmedabad, Gujarat - 382449 |  |
| 88 | GD Goenka International School (Ognaj (Ahmedabad)) | cbse | 430667 | AHMEDABAD | Near Vaishno Devi Circle, Sardar Patel Ring Road, Ognaj, Ahmedabad, Gujarat 380060 |  |
| 89 | Ankur International School (Krishnanagar, Nava Naroda) | cbse | 430672 | AHMEDABAD | Opposite Agarwal Hall, Sardar Patel Chowk, Krishnanagar, Nava Naroda, Ahmedabad, Gujarat - 382346 |  |
| 90 | Army Public School (Ahmedabad Cantonment, Shahibaug) | cbse | 480004 | AHMEDABAD | Army Public School, Near Hanuman Temple/Camp, Cantonment, Shahibaug, Ahmedabad 380004, Gujarat (CBSE SARAS postal address: Shahibagh C/o 11 Inf. Div C/o 56 APO, Ahmedabad Cantt; PIN shown 380003 there) |  |
| 91 | PM SHRI Kendriya Vidyalaya No. 1 (Sector 30, Gandhinagar (Gandhinagar-edge, labelled honestly)) | cbse | 400002 | GANDHINAGAR | Kendriya Vidyalaya No. 1, Sector 30, Gandhinagar, Gujarat 382030 |  |
| 92 | PM SHRI Kendriya Vidyalaya AFS Wadsar (AFS Wadsar, Kalol) | cbse | 400013 | GANDHINAGAR | Air Force Station Wadsar, Taluka Kalol, Gandhinagar, Gujarat 382721 |  |
| 93 | PM SHRI Kendriya Vidyalaya CRPF (CRPF Group Centre, Lekawada, Gandhinagar (substitute for Calorx Public School Ghatlodia - duplicate of Kalorex Future School Ghatlodia already in existing 100)) | cbse | 400019 | GANDHINAGAR | PM SHRI Kendriya Vidyalaya, CRPF Lekawada, Gandhinagar, Gujarat 382042 |  |
| 94 | Air Force School Gandhinagar (Vayu Shakti Nagar, Lekawada (assigned alternate named Vadsar; official address is Lekawada - substitute for BAPS Randesan, Classes 5-12 only, no Class 1)) | cbse | 420101 | GANDHINAGAR | C/O HQ SWAC(U), Air Force Station Vayu Shakti Nagar, Lekawada, Gandhinagar, Gujarat 382042 |  |
| 95 | Shree Swaminarayan Public School (Sector 23, Gandhinagar (Swaminarayan Gurukul campus; substitute for Ryan International Gandhinagar/Ahmedabad - no verifiable campus found)) | cbse | 430007 | GANDHINAGAR | Sector 23, near GH-5, Gandhinagar, Gujarat 382023 |  |
| 96 | Hillwoods School (Hill Woods School) (Sector 25, Electronic Estate, Gandhinagar (alternate replacing Navdeep Vidyalaya)) | cbse | 430041 | GANDHINAGAR | 101, K Road, GIDC Electronic Estate, Sector 25, Gandhinagar - 382044 (some listings print 382025) |  |
| 97 | Mahapragya Vidya Niketan (Koba, Gandhinagar) | cbse | 430064 | GANDHINAGAR | Koba Patia, Gandhinagar, Gujarat 382009 |  |
| 98 | Delhi Public School Gandhinagar (Ambapur/Koba-Adalaj, Gandhinagar (honestly labelled Gandhinagar, not Ahmedabad city)) | cbse | 430081 | GANDHINAGAR | Ambapur, Koba-Adalaj Link Road, near Koba Circle, Gandhinagar 382421 |  |
| 99 | Divine Child International School (Adalaj (Gandhinagar district, Ahmedabad-Gandhinagar corridor) — CBSE + Cambridge tracks) | cbse+intl | 430128 | GANDHINAGAR | Sabarmati-Adalaj Highway, near DCIS Circle, off S.P. Ring Road, beside Narmada Canal, Adalaj, Gandhinagar 382421 |  |
| 100 | Om Landmark School (Mota Chiloda, Gandhinagar (NH-8 Ahmedabad-Himmatnagar corridor, c. 20 km from Ahmedabad per official site; labelled honestly as Gandhinagar district)) | cbse+gseb | 430129 | GANDHINAGAR | Om Education Campus, Mota Chiloda, Gandhinagar, Gujarat - 382355 |  |
| 101 | Aadharshila School (Valad, Gandhinagar (Ahmedabad-Himmatnagar NH-8 corridor; labelled honestly as Gandhinagar district, not Ahmedabad city)) | cbse+gseb | 430151 | GANDHINAGAR | Near Pancheshwar Mahadev, Ahmedabad-Himmatnagar N.H. No. 8, Valad, Gandhinagar, Gujarat - 382355 |  |
| 102 | Ahmedabad Public School International (Bhat, Indira Bridge-Gandhinagar Road (Gandhinagar district; ranked in EW Ahmedabad city list; distinct from same-name Dahegam school)) | cbse | 430170 | GANDHINAGAR | Near Airport, opposite Mother Dairy, on river bank, Indira Bridge-Gandhinagar Road, Bhat, Gandhinagar, Gujarat 382428 |  |
| 103 | Chaitanya School (Lekawada, Gandhinagar (main campus Nursery-XII; Junior pre-primary Sector 21 separate)) | cbse | 430193 | GANDHINAGAR | Survey No. 181, Village Lekawada, Gandhinagar, Gujarat 382042 (Gandhinagar edge, Ahmedabad corridor - labelled honestly) |  |
| 104 | New Era Academy (Boru, Mansa) | cbse | 430203 | GANDHINAGAR | Chinmay Pharmacy Campus, Gozariya Road, Opp. Premnagar, Village Boru, Taluka Mansa, Gandhinagar, Gujarat 382845 |  |
| 105 | Bright International School (Nana Chiloda, S.P. Ring Road (Gandhinagar district edge; assigned 'Bright School' identified as this CBSE school - other Bright units are small GSEB primaries)) | cbse | 430211 | GANDHINAGAR | Gujarat Police Academy Road, Karaigam, S.P. Ring Road, Nana Chiloda, Gandhinagar, Gujarat 382355 (Ahmedabad-Gandhinagar corridor, labelled honestly) |  |
| 106 | Pinnacle Public School (Limbadia, Nana Chiloda (Gandhinagar district, Ahmedabad corridor)) | cbse | 430232 | GANDHINAGAR | Limbadia, National Highway No. 8, Near Narmada Canal, Nana Chiloda Circle, Gandhinagar, Gujarat 382330 |  |
| 107 | Kameshwar International School (Sargasan, Gandhinagar) | cbse | 430266 | GANDHINAGAR | Beside Ved International School, Opp. Aashka Hospital, Sargasan, Gandhinagar, Gujarat 382421 |  |
| 108 | Kapadia High School (H. B. Kapadia) (Chhatral, Kalol) | cbse | 430302 | GANDHINAGAR | Near Chhatral Railway Station, Pratappura, Chhatral, Kalol, Gandhinagar, Gujarat 382729 |  |
| 109 | Aavishkar School (Ognaj / Lapkaman (Santej, Gandhinagar-district edge - labelled honestly)) | cbse | 430319 | GANDHINAGAR | Ognaj-Vadsar Road, Lapkaman, Ahmedabad, Gujarat 380060 (SARAS: Nr. Vadsar Canal, Ognaj Circle, S.P. Ring Road, Santej, Ta. Kalol, Dist. Gandhinagar - Gandhinagar-district edge of Ahmedabad corridor) |  |
| 110 | Podar International School (Gandhinagar (Kudasan, Por-Kudasan Road; distinct from Podar Chandkheda/Vastral)) | cbse | 430330 | GANDHINAGAR | Shrushti Farm, Opp. Khakhria Prajapati Wadi, Por-Kudasan Road, Gandhinagar, Gujarat 382421 |  |
| 111 | Anand Niketan School (Sughad, Gandhinagar) | cbse | 430335 | GANDHINAGAR | Airport-Gandhinagar Road, Rajasthan Hospital Circle, SP Ring Road, B/h Sandesh Farm, Sughad, Gandhinagar, Gujarat 382424 |  |
| 112 | Anand Niketan School (Bhadaj Campus (distinct from Satellite/Maninagar/Shilaj)) | cbse | 430341 | GANDHINAGAR | Near Hare Krishna Mandir / Ahmedabad Dental College, Bhadaj, Ranchhodpura Road, Ahmedabad, Gujarat 380060 (disclosure pin 382722; Gandhinagar district) |  |
| 113 | Khyati World School (Shilaj-Rancharda Road, Nandoli (Rancharda)) | cbse | 430344 | GANDHINAGAR | Shilaj-Rancharda Road, near Nandoli Bus Stand, Nandoli, Ahmedabad/Gandhinagar - 382115 |  |
| 114 | Rangoli International School (Alampur, Gandhinagar) | cbse | 430351 | GANDHINAGAR | GJ SH 141, Near BSF Campus, Alampur, Gandhinagar-Chiloda Highway, Gandhinagar, Gujarat 382045 |  |
| 115 | Ananya Vidyalaya (Kalol) | cbse | 430359 | GANDHINAGAR | KIRC Campus, Ahmedabad-Mehsana Highway, Kalol, Gandhinagar, Gujarat 382721 |  |
| 116 | Mount Litera Zee School (Raipur, Naroda-Dehgam Road (Gandhinagar district, Ahmedabad corridor - labelled honestly)) | cbse | 430445 | GANDHINAGAR | Plot No. 224, Raipur, Naroda-Dehgam Road, Ta./Dist. Gandhinagar, Ahmedabad, Gujarat 382330 |  |
| 117 | Samarpan Public School (Sector 28, Gandhinagar) | cbse | 430465 | GANDHINAGAR | Samarpan Education & Research Campus, Samarpan Circle, KH-7, Sector-28, Gandhinagar, Gujarat 382028 |  |
| 118 | Green Valley School for Children (Lekawada, Gandhinagar (Ahmedabad-Gandhinagar corridor; labelled honestly as Gandhinagar district, not Ahmedabad city)) | cbse | 430466 | GANDHINAGAR | Near Airforce Campus, Lekawada-Dharampur Road, Lekawada, Gandhinagar, Gujarat - 382042 |  |
| 119 | Ananya Vidyalaya (New Zundal, Gandhinagar) | cbse | 430503 | GANDHINAGAR | Opp. Kumkum Residency, B/h Shyam Bungalows, Chandkheda (New Zundal), Gandhinagar, Gujarat |  |
| 120 | BAPS Swaminarayan Vidyamandir (Raysan, Gandhinagar) | gseb+cbse | 430578 | GANDHINAGAR | B/h IOC Petrol Pump, Koba-Gandhinagar Highway, Raysan, Gandhinagar, Gujarat 382007 |  |
| 121 | Tapovan Vatsalyadham School (English Medium) (Amiyapur, Post Sughad, Gandhinagar (Tapovan Sanskarpith campus; boys-only residential/gurukul units on campus)) | cbse | 430592+430594 | GANDHINAGAR | Amiyapur, Post-Sughad, Dist. Gandhinagar, Gujarat 382424 | One DB record covering two SARAS affs., same campus |
| 122 | Shree Saraswati Vidhyalay (Sector 3B, Gandhinagar) | cbse | 430601 | GANDHINAGAR | Plot 219, Sector 3B, Gandhinagar, Gujarat 382006 |  |
| 123 | Ved International School (Sargasan, Gandhinagar) | cbse+gseb | 430626 | GANDHINAGAR | Near Prasang Party Plot, Opp. Aashka Hospital, Sargasan, Gandhinagar, Gujarat 382421 |  |
| 124 | VIP International School (Pardhol, Nava Naroda (CBSE campus; distinct from VIP Education Campus Nikol)) | cbse | 430478 | RAJKOT | Mandakini Farm, Behind Enasan Village, Pardhol, Nava Naroda, Ahmedabad, Gujarat 382330 | SARAS district field says RAJKOT; postal address is Pardhol, Ta. Daskroi, Ahmedabad |
| 125 | DV Montessori School (Chandkheda) | cbse | — | — unverified | 05 Buddhi Sagar Society, near Chandkheda Railway Station, Chandkheda, Ahmedabad, Gujarat 382470 |  |
| 126 | Narayana Schools (eTechno) (Vavol, Gandhinagar) | cbse | — | — unverified | Survey 521 & 522/1, Near Indian Oil Petrol Pump, Vavol, Gandhinagar, Gujarat 382016 |  |
| 127 | R. P. Vasani International School (Sargasan, Gandhinagar) | cbse | — | — unverified | Sikshapatri Road, near Swamev Imperia, Opp. Polaris Casarica, Sargasan, Gandhinagar, Gujarat 382421 | 430285 in DB text is Naroda campus; no Sargasan SARAS record — unverified |
| 128 | Shree Swaminarayan Gurukul International School (Shantigram (CBSE)) | cbse | — | — unverified | Shree Swaminarayan Gurukul, Shantigram, S.G. Highway, Nr. Narmada Canal, Ahmedabad, Gujarat 382423 (campus site also lists Bh. Container Depot, Dantali, 382501) |  |
| 129 | Sri Sri Ravishankar Vidya Mandir (SSRVM) (Satellite) | cbse | — | — unverified | Plot No 272/B, Mayurpankh Society, In Pintoo's Lane, Behind Shaligram Flats, Shivranjani Char Rasta, Satellite, Ahmedabad-380015, Gujarat, India | 430205 in DB text is Godhavi campus; no separate Satellite SARAS record — unverified |
| 130 | Swarrnim International School (Uvarsad Cross Road, Adalaj (SG Highway)) | cbse+intl | — | — unverified | At Uvarsad Cross Road, Sarkhej-Gandhinagar Highway, Adalaj, Gandhinagar, Gujarat 382421 |  |
