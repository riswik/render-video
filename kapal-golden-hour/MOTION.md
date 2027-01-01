# MOTION.md — Kapal Titip Rindu (desain 3 senja ungu berkabut)

Referensi: TikTok @dikdoang189 kapal Blender. Dipinjam: teknik grafik
bertahap + komposisi golden hour. Orisinal: kapal, nama, naskah, label.
Canvas 720x1280 30fps 54 detik. Narasi Deepgram Dewi mulai detik 1.

Teknik wajib Sij: procedural noise, roughness map, ambient occlusion
(baked aoMap), directional shadow (PCFSoft 1024), subsurface scattering
(pendekatan translucency+rim shader layar), planar reflection (Reflector
512 di bawah ocean shader semi-transparan), fresnel rim (lambung/layar/air),
distance fog (FogExp2), emissive bloom (jendela/lentera + bloom),
ACES tone mapping (postprocessing, renderer NoToneMapping).

| Waktu | Kamera | Isi |
|---|---|---|
| 0-8 | haluan desain 3 | judul TITIP RINDU |
| 8-22 | orbit ke samping | MODELING KAYU, OCEAN + REFLEKSI |
| 22-39 | orbit ke buritan | PBR + ROUGHNESS, GOLDEN HOUR |
| 39-54 | buritan mundur naik | FOAM + HAZE, penutup pulang |

Varian kedua: ganti variant 1/2, naskah, label tahap.
