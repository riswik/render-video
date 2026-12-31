# Render video di GitHub Actions

Template workflow untuk merender proyek video Remotion kita di GitHub
Actions runner (4 vCPU, 16 GB RAM, tanpa GPU) sebagai ganti VM Muse
(4 core, 8 GB RAM, tanpa GPU). Harapan: concurrency render lebih tinggi,
2-3x lebih cepat. Perlu dibuktikan dengan satu render pembanding.

## Isi

- `.github/workflows/render-video.yml` — workflow manual
  (workflow_dispatch) dengan input folder proyek, ID komposisi, nama
  output, dan concurrency. Hasil MP4 jadi artifact (retensi 7 hari).
- `.gitignore` — node_modules dan out/ tidak ikut ter-push.

## Cara pakai

1. Buat repo GitHub (publik = Actions gratis tanpa batas menit;
   privat = jatah menit gratis terbatas). Ingat: repo publik berarti
   kode dan aset video terlihat semua orang.
2. Salin folder proyek video (mis. `pesan-dari-ibu/`, tanpa
   node_modules) dan folder `.github/` ini ke repo, lalu push.
   Aset publik proyek saat ini ±12 MB, aman.
3. Buka tab Actions -> "Render video (Remotion)" -> Run workflow.
4. Setelah selesai, unduh MP4 dari artifact di halaman run.
5. Catat waktu render dari log langkah Render untuk dibandingkan
   dengan render lokal.

## Keamanan

- Jangan pernah commit API key (Deepgram dll). Narasi digenerate di
  Muse, file audionya saja yang ikut ter-push. Bila suatu saat perlu
  key di workflow, pakai GitHub Secrets.
- Workflow ini untuk build artifact proyek video di repo ini, bukan
  komputasi umum di luar repo.

## Catatan

- Lisensi Remotion tetap berlaku (free-license untuk individu).
- Fase 2 bila render tunggal masih lambat: pecah frame dengan matrix
  job (`--frames=awal-akhir`) lalu gabung dengan ffmpeg.
