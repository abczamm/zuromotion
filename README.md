# Zuromotion

**Skill suite untuk bikin video yang kelihatan profesional, bukan template.**
Animasi short, motion graphics, explainer, promo, subtitle, dan voiceover. Dibuat untuk **Remotion** (video dari code) dan juga bisa dipakai untuk agent video AI seperti **Muse**. Format Agent Skills (`SKILL.md`), jadi jalan di Claude Code, Antigravity, dan agent lain yang membaca skill.

> English version below. [Jump to English](#english)

---

## Masalah yang diselesaikan

| Keluhan | Penyebab biasanya | Solusi Zuromotion |
|---|---|---|
| Animasi kaku | interpolate linear, semua muncul bersamaan, spring default | palet motion (`smooth`, `snappy`, `pop`, `bouncy`, `heavy`), stagger, easing bezier, idle motion |
| Subtitle tidak sinkron | timing ditebak atau dibagi rata | **audio-first**: transkripsi audio asli per kata, timeline dari durasi audio, `check-sync` mengukur selisih |
| Kamera membosankan | scene statis | `CameraRig` di setiap scene, gerakan berbeda tiap scene, parallax, punch di kata penting |
| Voiceover datar | naskah tertulis, tanpa arahan | naskah untuk telinga, tag emosi, aturan bahasa lisan Indonesia, jeda sebelum twist |
| Terlihat generik | tanpa gaya konsisten | 6 style pack + style lock untuk model video AI |

## Isi

| Skill | Fungsi |
|---|---|
| `zuromotion` | Sutradara dan router: mendeteksi kemampuan agent, memilih mode, menjalankan pipeline |
| `zuromotion-story` | hook, struktur cerita, `scenes.json` |
| `zuromotion-voice` | arahan suara, bahasa lisan, generate voiceover per scene |
| `zuromotion-captions` | transkripsi kata-per-kata, `timeline.json`, cek sinkron, SRT |
| `zuromotion-motion` | bahasa gerak, kinetic typography |
| `zuromotion-camera` | kamera virtual, parallax, transisi |
| `zuromotion-graphics` | chart, counter, lower third, logo sting |
| `zuromotion-prompting` | production package dan prompt per shot untuk model video AI |
| `zuromotion-styles` | 6 style pack |
| `zuromotion-qa` | lint, deteksi frame beku, contact sheet, rubrik, loop perbaikan |
| `zuromotion-deliver` | render per platform, loudness, thumbnail, SRT |
| `zuromotion-kit` | komponen Remotion (TypeScript) yang dipakai skill lain |

## Alur (Tier 1: agent yang bisa menjalankan kode)

```
brief -> story (scenes.json) -> voice (mp3 per scene) -> transcribe (kata per kata)
      -> build-timeline (durasi dari audio) -> check-sync -> compose (kit + style)
      -> lint + motion-check + contact sheet + rubrik -> perbaiki (maks 3x) -> deliver
```

Agent tanpa eksekusi kode (misalnya chat atau Muse) mendapat **Production Package**: konsep, naskah dengan arahan suara, shotlist, prompt per shot, catatan edit, checklist QA.

## Bahasa
Default **Bahasa Indonesia** (narasi, caption, teks di layar, laporan). Berganti ke **English hanya jika kamu meminta**. Instruksi di dalam skill ditulis dalam English supaya konsisten dipatuhi berbagai agent.

## Instalasi

```bash
git clone https://github.com/<abczamm>/zuromotion
cd zuromotion

# pilih agent kamu (folder proyek saat ini)
node scripts/install.mjs --agent claude        # .claude/skills
node scripts/install.mjs --agent antigravity   # .agent/skills
node scripts/install.mjs --agent agents        # .agents/skills (layout Agent Skills generik)

# atau global untuk semua proyek
node scripts/install.mjs --agent claude --global
```
Lokasi folder bisa berbeda antar versi agent, cek dokumentasi agent kamu. Opsi `--dest <folder>` untuk lokasi bebas. Untuk Muse, ikuti halaman bantuan Meta tentang menambah skill, lalu unggah folder skill yang dibutuhkan (mulai dari `zuromotion` dan `zuromotion-prompting`).

### Proyek Remotion
```bash
npx create-video@latest
node <folder-skill>/zuromotion-kit/scripts/install-kit.mjs --project . --with-example
npm i @remotion/captions
```

## Pemakaian cepat
Cukup bilang ke agent:

> bikin short video 30 detik tentang kenapa kita sering lupa tujuan pas buka kulkas, gaya lucu, pakai Remotion

Skill `zuromotion` otomatis aktif, menanyakan maksimal 3 hal jika perlu, lalu menjalankan pipeline.

Env yang dibutuhkan untuk voice dan transkripsi otomatis:
```bash
export ELEVENLABS_API_KEY=...
export ELEVENLABS_VOICE_ID=...     # atau isi meta.voice.voiceId di scenes.json
```
TTS lain? Taruh `public/audio/<id>.mp3` sendiri dan lewati `vo.mjs`.

## Status (jujur)

**Sudah diverifikasi di sandbox:**
- 22 unit test lolos (`npm test`), validator repo lolos (`npm run validate`)
- Kit TypeScript lolos `tsc --strict` terhadap Remotion 4.0.549
- Pipeline captions end-to-end pada audio dummy: build timeline, check-sync, export SRT
- `motion-check` dan `contact-sheet` pada video hasil ffmpeg (termasuk deteksi frame beku)
- Installer dan `install-kit` pada folder sementara

**Belum diverifikasi (kamu perlu mencoba):**
- Render Remotion sungguhan dan tampilan visualnya (browser tidak bisa diunduh di sandbox)
- Panggilan API ElevenLabs di `vo.mjs` dan `transcribe.mjs` (ditulis dari dokumentasi, belum dijalankan dengan API key). Nama model STT (`scribe_v2`) bisa diganti lewat `ELEVENLABS_STT_MODEL`
- Provider Whisper lokal
- Kualitas intonasi Indonesia dari TTS pilihanmu
- Upload skill di Muse dan lokasi folder Antigravity

Silakan jalankan `evals/briefs.md` dan isi `evals/results-template.md`. Hasil nyata itu bahan portofolio terbaik.

## Roadmap
- v0.1 (sekarang): pipeline short animation, QA, kit, 6 style
- v0.5: hasil eval nyata, tambahan komponen grafis (chart garis, peta, UI mockup), transisi
- v1.0: teruji di minimal 3 agent, contoh video before/after, style pack dari kontributor

## Kontribusi
Lihat `CONTRIBUTING.md`. Kontribusi paling berharga: kasus gagal beserta perbaikannya.

## Lisensi
MIT

---

# English

**A skill suite for making professional-looking video, not templates.** Animated shorts, motion graphics, explainers, promos, captions and voiceover. Built for **Remotion** (code-driven video) and usable with AI video agents such as **Muse**. Standard Agent Skills format (`SKILL.md`): works in Claude Code, Antigravity and other agents that read skills.

## What it fixes
Stiff animation (motion palette, stagger, easing), subtitles out of sync (audio-first word-level timing with a drift check), boring camera (a camera rig on every scene, parallax, word-triggered punches), flat voiceover (script for the ear, emotion tags, pacing), generic look (style packs), and unverified output (lint, frozen-frame detection, contact sheet, rubric).

## Language
Default output language is Indonesian. English only when the user asks. Skill instructions are in English.

## Install
```bash
git clone https://github.com/<abczamm>/zuromotion && cd zuromotion
node scripts/install.mjs --agent claude|antigravity|agents [--global]
```
Remotion project: `node <skills>/zuromotion-kit/scripts/install-kit.mjs --project . --with-example && npm i @remotion/captions`.

## Use
Ask your agent: "make a 30 second storytelling short about X with Remotion". The `zuromotion` router detects what the agent can do (run code, or only chat), plans the pipeline, and hands off to the specialist skills.

## Status
Verified in a sandbox: 22 tests, strict type-check of the kit against Remotion 4.0.549, caption and timeline pipeline on dummy audio, QA scripts on generated video. **Not yet verified**: real Remotion renders, live ElevenLabs API calls, local Whisper, TTS intonation quality, Muse upload flow. Run `evals/briefs.md` and record results.

## License
MIT
