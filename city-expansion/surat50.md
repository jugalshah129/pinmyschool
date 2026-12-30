# Surat 50 - counts and gaps

Checked 2026-12-30. File: `surat50.json` - exactly 50 records, unique `surat-` slugs/ids, `city=Surat` on every record, schema keys matching `data/schools.json` sample plus `city`.

## Selection order (Cambridge, then IB, then CBSE; CISCE not needed)

- Cambridge: 1 - P. P. Savani Cambridge International School (Abrama/Kamrej). No other Surat school was verified as Cambridge-authorised on official sources in this pass; aggregator Cambridge claims for Fountainhead, P. P. Savani Chaitanya Vidya and Bhagwan Mahavir Concept School were left untagged with gap notes.
- IB / IB candidate: 4 - Fountainhead Kunkni (PYP/MYP/DP), Fountainhead Malgama (IB candidate, Jr KG 2027-28), Aarth Universal (PYP/MYP, DP candidate), Bhagwan Mahavir Concept School Vesu (PYP; authorised-vs-candidate wording conflict flagged).
- CBSE: 45 - all verified against CBSE SARAS affiliation records (affiliation number, level, period, trust, principal, website, address in each record). 44 Senior Secondary level, 1 Secondary level (Podar Jahangirabad).
- CISCE: 0 - not needed to reach 50.

## Counts

- boards: {('intl',): 5, ('cbse',): 45}
- zones: {'Outskirts': 18, 'West': 26, 'East': 3, 'Central': 2, 'North': 1}
- admissions 2027-28 status: {'no_info': 43, 'open': 7} (open = official notice found; no_info = no notice found in sources checked, NOT closed)
- with verified Instagram: 1 (Aarth Universal branch handle from its official website; all others null - no guessed handles)
- with phone: 10; with email: 9; with official website: 50
- fees / Google ratings / coordinates: 0 filled - all null by design in this pass (no invented fees/ratings/coords).

## Admissions 2027-28 open (official evidence in record)

- Fountainhead School (Kunkni, Rander-Dandi Road): Junior KG (2027-2028 highlighted); Jr KG to Grade 12 listed - Official school site: Junior KG admissions for Academic Year 2027-2028 at both Surat campuses; process Enquire, Apply, Interaction, Enrolment.
- Fountainhead School (Malgama): Junior KG, AY 2027-28 - Official campus page: Admissions are open for Junior KG, AY 2027-28; campus opens in phases from 2027-28.
- Aarth Universal School (Malgama): classes not specified - Official website banner: Admissions Open - Academic Year 2027-28, limited seats.
- Bhagwan Mahavir Concept School (Vesu (BMU Campus, VIP Road)): Playgroup to Grade 6 - School LinkedIn post 2026-12-03: IB Authorised School, Admissions Open 2027-28. Official FAQ gives age criteria (Playgroup 2/2.5+, Nursery 3+, Jr KG 4+, Sr KG 5+, Grade I 6+).
- Delhi Public School (Dumas (Gavier)): Class 11 (non-DPS Surat students) schedule published; other classes not verified in this pass - Official DPS Surat admissions page: Class 11 2027-28 schedule as listed; fee structure shared during admission process.
- Podar International School (Simada): Nursery age norms published (3 years by 31 Mar 2027); full class range via online application - Official Podar branch page: School Admission Process 2027-28, online application for 2027-2028, first-come-first-served.
- Euro School (Kosmada, Kamrej): Pre-primary highlighted; Surat listed among EuroSchool campuses - EuroSchool network announcement Aug 2026: admissions open AY 2027-28 across campuses including Surat (parent-network scope, not branch page).

## Gaps and verification limits

- Cambridge and IB directory pages themselves were not directly retrieved (directory search returned no Surat pages); Cambridge/IB stages rest on official school sites plus register listings, flagged per record. Re-check on Cambridge Find a School and IB Find a School before publishing as directory-verified.
- UDISE: no per-school UDISE codes were verified from UDISE+ in this pass (district-level UDISE+ counts only); UDISE codes are therefore absent, not guessed. Aggregator UDISE codes seen for a few schools were not used.
- Branch phone/email: only filled where an official school/branch page published them. Ryan Adajan uses the parent organisation website, labelled as parent fallback in contact_source; Podar branches use branch pages on the parent site, labelled as such. All other CBSE contacts are SARAS-listed branch websites with phone/email null.
- SARAS data-quality flags kept in records: DPS Dumas pin conflict, Ryan Adajan pin, Agarwal Vidya Vihar pin, Divine Child pin, KV ONGC No 4 name vs ongcno3 website, Radiant English Academy trust name as listed in SARAS, Riverdale street address missing in SARAS.
- Affiliation periods ending 31/03/2027 (Lancers Army, Shri Swami Narayan Academy, Radiant International, Radiant English Academy, Deep Darshan, Bhartiya Vidya Bhavan GIPCL) will need renewal checks during 2027-28 admissions.
- Classes offered: CBSE entry class/nursery availability is unverified for most CBSE records (SARAS gives level only); nursery_available is null there, true only where officially evidenced.
- Facilities, awards, reviews, teacher feedback, vision/mission, chairman/founder: null/not verified in this pass.
- Zone is a coarse Surat grouping (West/Central/North/East/Outskirts) from area, not a measured boundary; area_elite_score is null (no Surat rubric).

## Records

1. P. P. Savani Cambridge International School - Abrama, Kamrej | intl | Outskirts | surat-p-p-savani-cambridge-international-school-abrama-kamrej
2. Fountainhead School - Kunkni, Rander-Dandi Road | intl | Outskirts | surat-fountainhead-school-kunkni-rander-dandi-road
3. Fountainhead School - Malgama | intl | Outskirts | surat-fountainhead-school-malgama
4. Aarth Universal School - Malgama | intl | Outskirts | surat-aarth-universal-school-malgama
5. Bhagwan Mahavir Concept School - Vesu (BMU Campus, VIP Road) | intl | West | surat-bhagwan-mahavir-concept-school-vesu-bmu-campus-vip-road
6. Delhi Public School - Dumas (Gavier) | cbse | West | surat-delhi-public-school-dumas-gavier
7. Delhi Public School - Veluk, Narthan (DPS Tapi) | cbse | Outskirts | surat-delhi-public-school-veluk-narthan-dps-tapi
8. Reliance Foundation School - Vesu Char Rasta | cbse | West | surat-reliance-foundation-school-vesu-char-rasta
9. G.D. Goenka International School - Bharthana-Vesu, New City Light | cbse | West | surat-g-d-goenka-international-school-bharthana-vesu-new-city-light
10. Ryan International School - Adajan (Katyark Nagar) | cbse | West | surat-ryan-international-school-adajan-katyark-nagar
11. Lancers Army School - Vesu, Dumas Road | cbse | West | surat-lancers-army-school-vesu-dumas-road
12. Tapti Valley International School - Narthan | cbse | Outskirts | surat-tapti-valley-international-school-narthan
13. Agarwal Vidya Vihar - Vesu | cbse | West | surat-agarwal-vidya-vihar-vesu
14. S D Jain Modern School - Vesu Char Rasta | cbse | West | surat-s-d-jain-modern-school-vesu-char-rasta
15. L. P. Savani Academy - Vesu | cbse | West | surat-l-p-savani-academy-vesu
16. L P Savani Vidhyabhavan - Pal-Adajan Road | cbse | West | surat-l-p-savani-vidhyabhavan-pal-adajan-road
17. L.P. Savani International School - Pal, Adajan | cbse | West | surat-l-p-savani-international-school-pal-adajan
18. White Lotus International School - Vesu | cbse | West | surat-white-lotus-international-school-vesu
19. Podar International School - Simada | cbse | East | surat-podar-international-school-simada
20. Podar International School - Jahangirabad, Adajan | cbse | West | surat-podar-international-school-jahangirabad-adajan
21. Euro School - Kosmada, Kamrej | cbse | Outskirts | surat-euro-school-kosmada-kamrej
22. Countryside International School - Malgama | cbse | Outskirts | surat-countryside-international-school-malgama
23. Scholar English Academy - Gavier, Surat-Dumas Road | cbse | West | surat-scholar-english-academy-gavier-surat-dumas-road
24. T.M. Patel International School - Piplod, Vesu Road | cbse | West | surat-t-m-patel-international-school-piplod-vesu-road
25. Bhagwan Mahavir International School - Vesu-Bharthana | cbse | West | surat-bhagwan-mahavir-international-school-vesu-bharthana
26. Hills High School - Vesu | cbse | West | surat-hills-high-school-vesu
27. Shri Swami Narayan Academy - Adajan, New Rander Road | cbse | West | surat-shri-swami-narayan-academy-adajan-new-rander-road
28. Nanduba English Academy - New City Light, Bharthana | cbse | West | surat-nanduba-english-academy-new-city-light-bharthana
29. The Radiant International School - Jahangirabad | cbse | West | surat-the-radiant-international-school-jahangirabad
30. The Mindcrest School - Narthan | cbse | Outskirts | surat-the-mindcrest-school-narthan
31. P P Savani Chaitanya Vidya - Mota Varachha-Abrama Road | cbse | Outskirts | surat-p-p-savani-chaitanya-vidya-mota-varachha-abrama-road
32. Atmiya Vidya Mandir - Koli Bharthana, Kamrej | cbse | Outskirts | surat-atmiya-vidya-mandir-koli-bharthana-kamrej
33. PM Shri Kendriya Vidyalaya No 1 - Ichhanath | cbse | Central | surat-pm-shri-kendriya-vidyalaya-no-1-ichhanath
34. Kendriya Vidyalaya No 4 - ONGC Nagar, Magdalla | cbse | West | surat-kendriya-vidyalaya-no-4-ongc-nagar-magdalla
35. Sri Sri Ravishankar Vidya Mandir - Abhwa, Vesu-Abhwa Road | cbse | West | surat-sri-sri-ravishankar-vidya-mandir-abhwa-vesu-abhwa-road
36. Mount Litera Zee School Surat - Veluk, Narthan | cbse | Outskirts | surat-mount-litera-zee-school-surat-veluk-narthan
37. Shreeya Devi Bhagirath Rathi Maheshwari Vidyapeeth - Dumas Road | cbse | West | surat-shreeya-devi-bhagirath-rathi-maheshwari-vidyapeeth-dumas-road
38. Shri Ramkrishna Hari Ram Krishna Academy - Valak Patiya, Surat-Kamrej Road | cbse | East | surat-shri-ramkrishna-hari-ram-krishna-academy-valak-patiya-surat-kamrej-road
39. Genius Educational Academy - Mohni, Sania-Chalthan Road | cbse | Outskirts | surat-genius-educational-academy-mohni-sania-chalthan-road
40. Shree Vashishtha Vidhyalaya - Vav, Kamrej | cbse | Outskirts | surat-shree-vashishtha-vidhyalaya-vav-kamrej
41. Radiant English Academy - Piplod | cbse | West | surat-radiant-english-academy-piplod
42. Alchemy School - Ladvi, Kamrej | cbse | Outskirts | surat-alchemy-school-ladvi-kamrej
43. Divine Child High School - Ghod Dod Road | cbse | Central | surat-divine-child-high-school-ghod-dod-road
44. Riverdale Academy School - Adajan | cbse | West | surat-riverdale-academy-school-adajan
45. K7 International High School - Palanpur, Adajan | cbse | West | surat-k7-international-high-school-palanpur-adajan
46. L.P. Savani Riverside School - Ved-Dabholi Road | cbse | North | surat-l-p-savani-riverside-school-ved-dabholi-road
47. Deep Darshan Vidhya Sankul - Deladava, Choryasi | cbse | Outskirts | surat-deep-darshan-vidhya-sankul-deladava-choryasi
48. Atharv International School - Dindoli | cbse | East | surat-atharv-international-school-dindoli
49. Vibrant International Academy - Kamrej | cbse | Outskirts | surat-vibrant-international-academy-kamrej
50. Bhartiya Vidya Bhavan's - GIPCL Academy | cbse | Outskirts | surat-bhartiya-vidya-bhavan-s-gipcl-academy
