# Warung Wangi — analisa referensi @upikirin + desain orisinal

Status: SELESAI diproduksi atas permintaan Sij "buat sama persis sama dia ubah cerita nya", narasi TTS bawaan Muse (bukan Deepgram). out/sambal-bu-lastri.mp4 60,0 dtk 720x1280 30fps 22,3 MB. Render GitHub Actions run 53086877065, langkah Render 51 dtk. QA pixelmatch 60 still: satu flag LOMPAT t=58 end card disengaja.

## Referensi
File unggahan Sij (tanpa watermark), disalin ke
`~/workspace/video-projects/reference-upikirin/ref.mp4`.
72,8 detik, 720x1280, 30 fps, HEVC+AAC, 7,8 MB.

## rea-video lite
Perintah skill rea_video_breakdown (--no-vlm --no-ocr --no-asr
--no-speakers --no-stems --no-packaging): selesai 136 detik,
output 6,7 MB di `~/workspace/tools/rea-video/out-upikirin/`.
7 shot panjang: 0-6,8 / 6,8-15,6 / 15,6-30,1 / 30,1-47,7 /
47,7-55,7 / 55,7-62,4 / 62,4-72,8 detik. Klasifikasi mentah
ai_video 40-59% per shot, verdict "live action or AI, to confirm",
confidence 0,515 — tanpa VLM ini hanya statistik piksel.
Konfirmasi visual agen dari contact sheet + storyboard: ini animasi
karakter 2D flat di latar warung 3D-ish detail, BUKAN live action.
Kamera hampir selalu bergerak (pan/push-in/roll, terasa handheld),
cut keras sedikit; transisi banyak berupa gerakan kamera menyapu
antar framing, jadi shot terasa panjang tapi framing berganti
tiap 2-4 detik mengikuti frasa narasi. 37 kandidat SFX terdeteksi.

## Transkrip (faster-whisper small, id)
Mak Ijah cuma jual nasi putih tanpa lauk, warungnya penuh. Bang Oji
bakar sate 20 ribu, wanginya sampai ujung gang tapi sepi. Mak Ijah
kasih kipas angin. Pelanggan makan nasi sambil menghirup asap sate
sebagai lauk. Oji pasang papan CIUM WANGI 2.000, dibayar bunyi
uang receh dikocok di kuping ("cring cring, kedengeran bang?").
Besoknya kipas diputar, asap kabur, nasi Mak Ijah hambar, semua
pergi. Oji joget menunggu, tetap sepi; ternyata semua duduk di
seberang jalan, piring di tangan hidung ke atas, Mak Ijah
menyendok nasi 7.000: "kipasnya kencengin bang".

## Gaya & ritme
- Karakter 2D flat: wajah oval putih, outline hitam tebal, mata
  garis sederhana, pipi merona, badan warna blok, lengan garis.
- Latar jauh lebih detail dari karakter: warung 3D-ish bertekstur
  kayu, rak botol, atap genteng, gang, pohon, langit; depth blur.
- Caption besar per frasa di bawah, putih + kata kunci kuning,
  outline hitam tebal, berganti mengikuti narasi (bukan karaoke
  per kata). Hook teks di atas di detik awal.
- Narasi satu suara bercerita cepat ±150 kata/73 detik, dialog
  pendek disisipkan, SFX komik (receh cring) jadi punchline.
- Struktur: hook paradoks -> dua tokoh kontras -> sebab tersembunyi
  (kipas/asap) -> konflik harga -> balas dendam -> twist akhir.

## Bisa / tidak dengan stack kita
BISA: karakter SVG flat konsisten persis desain-video (parameter
ekspresi/arm), latar warung 2.5D parallax SVG berlapis atau
Three.js low-poly, kamera push/pan/roll prosedural per frasa,
caption frasa kuning-putih, narasi Deepgram, SFX foleykit,
render 2D cepat di GitHub Actions (patokan babak 2: 1m20d).
TIDAK sama persis: tekstur latar referensi sekelas render AI/3D
kaya (kayu, genteng, depth blur halus); versi kode kita lebih
bersih/flat. Morphing antar adegan ala AI tidak ditiru; kita
pakai cut + gerakan kamera, hasilnya lebih rapi dan tidak tembus.

## Desain orisinal (cerita beda)
"Sambal Bu Lastri": sambal 3.000 seujung sendok bikin pelanggan
kepedesan lari ke warung es kelapa Pak Bimo di seberang; es
kelapa naik harga; ujungnya dua warung kerjasama paket
"sambal + penawar". Karakter: Bu Lastri hijab ungu, Dimas kaos
hijau, Pak Bimo kaos oranye.
- frames/desain-1.png — close-up warung sambal pagi, caption hook.
- frames/desain-2.png — wide gang dua warung berhadapan, kerumunan.
- frames/desain-3.png — malam warung tenda lampu gantung, reaksi pedas.
Still asli render Remotion SVG 720x1280 (src/Design.jsx),
bukan generator AI. Sudah dilihat; api desain 3 digeser agar
tidak menutup papan, dinding desain 2 dipanjangkan ke bawah.

## Rencana produksi setelah dipilih
60-75 detik, 12-16 framing mengikuti frasa narasi orisinal,
karakter SVG berparameter ekspresi, latar 2.5D parallax,
caption frasa, narasi Deepgram, SFX komik, QA pixelmatch,
render GitHub Actions.

## Perbaikan hybrid (2027-01-01, Sij: "Gak mirip")
Beda ditemukan vs referensi: karakter kita kecil full-body flat, referensi kepala oval raksasa close-up;
latar kita flat tanpa tekstur/depth, referensi warung 3D-ish bertekstur kayu/genteng/toples/lampu,
pencahayaan hangat + vignette, tanah basah; caption referensi besar di bawah kata kunci kuning.
Perbaikan: src/Hybrid.jsx — latar Three.js (tekstur prosedural kayu/dinding/genteng/awning/tanah basah,
rak toples, lampu emissive bloom, papan harga, palem, rumah latar, fog, ACES+vignette) + karakter SVG
flat besar wajah oval putih outline tebal bergradasi, caption frasa kuning-putih.
Still: frames/hybrid-1/2/3.png, perbandingan frames/perbandingan-ref-lama-baru.png.
Video penuh BELUM dirender ulang, menunggu persetujuan desain Sij. Cerita tetap Sambal Bu Lastri, suara TTS Muse.
