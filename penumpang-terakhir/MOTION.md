# MOTION.md — Penumpang Terakhir

- Intent: cerita misteri/plot twist emosional orisinal, setting kereta terakhir
  di Jepang, tokoh pemuda perantau. Beda gaya dari "Pesan dari Ibu": karakter
  Ara realistis tampil muka medium shot + lip-sync, bukan siluet.
- Canvas: 720x1280, 30 fps, 63 detik (1890 frame). Narasi TTS bawaan Muse
  (bukan Deepgram), mulai detik 2. Caption karaoke Remocn dari alignment
  WhisperX Indonesia. Musik/SFX lostwave+foleykit prosedural CC0.
- Mood: sepi, dingin, hangat di akhir.

| Waktu | Shot | Isi |
|---|---|---|
| 0–9 | Wide gerbong | Judul "PENUMPANG TERAKHIR", jam 23:58, dua tokoh |
| 9–18 | Close pemuda | Kakek tahu namanya, ekspresi kaget |
| 18–28 | Close kakek | Tiket menguning bercahaya, tahun 2067, stinger |
| 28–38 | Two-shot | Lampu berkedip, papan stasiun berubah "PULANG" |
| 38–46 | Close kakek hangat | "Jangan jadi aku", piano masuk |
| 46–54 | Close pemuda | Pintu cahaya, melangkah turun |
| 54–63 | Wide, kakek memudar | Terbangun, tiket 2067 di tangan, teks penutup |

Render final di GitHub Actions (riswik/render-video), bukan lokal.
Varian kedua: ganti naskah di scripts/narasi.txt, regenerasi audio/cues/words,
sesuaikan beat di src/Video.jsx (KAKek lines + shot table).
