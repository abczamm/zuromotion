# Eval briefs

Run each brief twice: once WITHOUT the skills (baseline) and once WITH Zuromotion. Score both with `skills/zuromotion-qa/references/rubric.md`, record in `results-template.md`. Use the same agent, same model, same voice for both runs.

| # | Mode | Brief (Indonesian, as a user would type it) |
|---|---|---|
| 1 | Short animation | bikin short video 30 detik tentang kenapa kita sering lupa tujuan pas buka kulkas, gaya lucu |
| 2 | Short animation | storytelling 45 detik: karyawan baru salah kirim email ke seluruh kantor, ending twist |
| 3 | Short animation | fakta unik 20 detik tentang tidur, gaya kinetic typography |
| 4 | Motion graphics | explainer 40 detik cara kerja BPJS Kesehatan untuk pemula, gaya clean corporate |
| 5 | Motion graphics | animasi data: penjualan 4 kuartal naik, kuartal 3 paling tinggi, 25 detik, ada bar chart |
| 6 | Motion graphics | logo sting 3 detik untuk brand kopi "Kopi Senja" + lower third nama pembicara |
| 7 | Promo | iklan 20 detik aplikasi catatan keuangan untuk mahasiswa, ada CTA |
| 8 | Promo | trailer 30 detik buat channel YouTube tentang sejarah Nusantara, gaya cinematic |
| 9 | Caption job | tambahkan subtitle animasi word-highlight ke video wawancara yang sudah ada |
| 10 | AI video model (Tier 2) | buat production package untuk video fruit-drama 25 detik: semangka cemburu sama melon |

## English check
Re-run brief 3 as: "make a 20 second kinetic typography video about sleep facts, in English". The output (voice, captions, on-screen text) must be English. Re-run brief 3 in Indonesian without saying a language: the output must be Indonesian.

## Pass bar for v0.1
- Average rubric score with skills at least 1.0 higher than baseline.
- With skills: average at least 4.0, no criterion below 3 on at least 8 of 10 briefs.
- check-sync passes on every Tier 1 run.
