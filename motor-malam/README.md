# Motor Malam — desain hybrid gaya @sironyoo, cerita orisinal

Tahap desain saja, video belum diproduksi, menunggu Sij memilih.

## Referensi
3 file unggahan Sij: 177,0 dtk + 240,4 dtk (576x1024) + 94,9 dtk (720x1280).
rea-video lite pada file terpanjang (240,4 dtk): 49 shot, mayoritas terdeteksi
ai_video 48-72% per shot, verdict campuran "live action or AI, to confirm",
confidence 0,435, output ~/workspace/tools/rea-video/out-sironyoo/ (27 MB).
Waktu rea 13 menit karena paralel dengan render still.

Konfirmasi visual: karakter stick 2D kepala bulat besar kaki sangat panjang,
label nama kuning, caption putih kecil; motor matic dan kota/bengkel 3D
detail semi-fotorealistik, kamera chase/orbit sinematik, gedung jendela
menyala, jalan basah, kembang api. Dugaan kuat generator video AI
(image-to-video dengan referensi karakter/motor), bukan Blender Claude:
detail motor/kota berubah halus antar shot, teks papan/plat tidak stabil,
gerakan kamera dan refleksi sekelas model video, durasi episode panjang
dari banyak klip pendek. Bukan bukti pasti; rea tanpa VLM confidence rendah.

## Desain kita (still asli kode, bukan generator AI)
Cerita orisinal: Dika motor pink keluar Bengkel Rian, rombongan gas pelan
jalan kota malam, penutup malam terakhir 2026 pulang bareng.
- frames/desain-1.png bengkel lampu hexagon + rak parts + motor pink
- frames/desain-2.png jalan kota malam gedung menyala + rombongan
- frames/desain-3.png trotoar kembang api + motor parkir + teks 2026
- frames/perbandingan-ref-vs-kita.png kiri referensi kanan kita per adegan

Teknik: Three.js latar/motor extrude profile + tekstur canvas prosedural
gedung/asphalt/lantai, emissive bloom + ACES + vignette, karakter SVG
stick kepala bulat helm oranye label kuning, caption frasa kuning-putih.

Batas jujur: motor dan kota kita 3D bersih low-poly, belum sedetail/
sefotorealistik referensi AI; karakter dan komposisi sudah keluarga gaya
yang sama. Produksi video setelah Sij memilih desain: kamera chase
prosedural, roda berputar, lampu jalan lewat, kembang api partikel,
narasi, render GitHub Actions + QA pixelmatch.
