# Pesan dari Ibu yang Sudah Meninggal

Animasi sinematik vertikal 720×1280, 30 fps, 63 detik, dari cerita pengguna
(misteri + plot twist emosional "pesan terjadwal"). Avatar baru: pemuda dewasa
sebagai siluet punggung/tangan gemetar, ibu hanya foto kenangan siluet cahaya
lembut. Bukan karakter Raka/Nara, bukan kartun lucu.

## Cara render ulang

```bash
npm run render   # Remotion, concurrency 4, lisensi free-license nonkomersial
```

## Teknik

- **Sculta** (`assets-src/*.sculta` → `public/*.glb`): lemari pakaian (rak,
  gantungan, baju), pintu lemari, tempat tidur, meja nakas, lampu tidur,
  pintu kamar, kotak kecil + tutupnya. Semua watertight `WT=ok NM=0`,
  eval 46–71 ms per aset.
- **Three.js + Remotion**: interior kamar malam (jendela hujan + bulan, foto
  kenangan, debu melayang, fog), tekstur prosedural canvas (kayu, dinding,
  surat, foto), cahaya lampu amber vs biru malam, kamera deterministik
  `useCurrentFrame` + micro-shake, color grade sinematik + vignette.
  Render internal 540×960 di-upscale demi SwiftShader (tanpa GPU);
  UI chat, caption, dan teks tetap tajam karena DOM.
- **UI chat orisinal** gaya aplikasi pesan (tanpa logo/merek dagang): banner
  notifikasi, bubble masuk satu-satu dengan indikator mengetik, kartu profil
  "terakhir dilihat 3 tahun lalu", tangan/frame gemetar setelah pesan kedua.
- **Narasi**: Deepgram Flux suara Dewi (`flux-dewi-id`) lewat konektor
  `custom.deepgram`, naskah pengguna persis (tempo disesuaikan 1,13× agar
  pas ±60 detik). Caption kata-per-kata dari faster-whisper word timestamps,
  teks disesuaikan ke naskah (141 kata selaras).
- **Audio**: piano minor sintesis (Am–F–C–G) yang membengkak emosional,
  notifikasi, derit pintu/lemari, hujan, detak jam, langkah, gesekan kertas,
  detak jantung di plot twist. Semua sintesis kode (`scripts/make_audio.py`).

## Keterbatasan jujur

- Realisme terbatas tanpa GPU: figur pemuda siluet kapsul berproporsi dewasa
  (tanpa wajah), material PBR-ish sederhana, tanpa shadow map real-time
  (bayangan kontak), render 3D internal 540×960 sehingga latar agak lembut.
- Render penuh jauh di atas target 8 menit di SwiftShader (±20 menit untuk
  1.890 frame) meski geometri ringan dan concurrency 4.
- Lisensi Remotion bersyarat (gratis individu/nirlaba/for-profit ≤3 karyawan/
  evaluasi nonkomersial; lebih besar butuh Company License).
