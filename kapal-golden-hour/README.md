# Kapal Golden Hour — tahap desain

Tiga desain still 720×1280 hasil render lokal `remotion still` dari adegan
Remotion + Three.js yang sama (`src/Ship.jsx`, komposisi DesainKapal1/2/3).
Bukan gambar generator AI: adegan terpilih dianimasikan apa adanya.

- `frames/desain-kapal-1.png` — buritan golden hour, layar tembus matahari,
  papan nama TITIP RINDU, jendela kabin menyala.
- `frames/desain-kapal-2.png` — samping siang biru jernih, detail kayu PBR.
- `frames/desain-kapal-3.png` — senja ungu-oranye, kabut, jendela menyala.

Teknik: lambung loft geometri Three.js, tekstur kayu/dek/layar prosedural
canvas (PBR roughness + bump), ocean shader custom (gelombang vertex,
fresnel, specular glint matahari, crest foam) + foam wake/buritan, langit
shader gradien + sun glow, fog haze, bloom + vignette + ACES
(postprocessing, renderer NoToneMapping).

Video belum diproduksi, menunggu pilihan Sij.

## Video final (desain 3 dipilih Sij)
KapalVideo 54 detik: kamera orbit haluan->samping->buritan->mundur naik,
narasi Deepgram Dewi, caption karaoke, musik lostwave + laut foleykit.
Teknik: procedural noise, roughness map, baked AO, directional shadow,
SSS pendekatan layar, planar reflection Reflector, fresnel rim,
distance fog, emissive bloom, ACES tone mapping.
