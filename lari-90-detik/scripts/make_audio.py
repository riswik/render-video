#!/usr/bin/env python3
"""Musik tension lostwave + SFX foleykit, dimix dengan narasi via ffmpeg."""
import subprocess, os
import lostwave as lw
import foleykit as fk

os.chdir(os.path.join(os.path.dirname(__file__), ".."))
import soundfile as sf
song = lw.compose("tension_chase", seed=90, bars=24, bpm=150)
mix, _ = song.render()
sf.write("public/musik.wav", mix, 48000)
sfx = {
    "whoosh1": ("trailer.whoosh", 3), "whoosh2": ("trailer.whoosh", 7),
    "impact": ("trailer.impact", 7), "slide": ("trailer.whoosh", 11),
    "bike": ("mecha.train_pass", 17), "riser": ("trailer.riser", 8),
    "door": ("mecha.subway_doors", 9), "brake": ("mecha.train_brake_squeal", 10),
}
for name, (preset, seed) in sfx.items():
    try:
        fk.save(fk.render(preset, seed=seed), f"public/{name}.wav")
        print(name, "ok")
    except Exception as e:
        print(name, "gagal", preset, e)
# mix: narasi mulai 1.5s, musik -16dB, sfx di beat aksi
inputs = ["-i", "public/narasi.mp3", "-i", "public/musik.wav"]
for n in sfx:
    if os.path.exists(f"public/{n}.wav"):
        inputs += ["-i", f"public/{n}.wav"]
delays = {"whoosh1": 2800, "whoosh2": 6800, "impact": 7600, "slide": 10800,
          "bike": 16500, "riser": 30000, "door": 33500, "brake": 38000}
parts = ["[0:a]adelay=1500|1500,volume=1.0[narr]",
         "[1:a]atrim=0:45,volume=0.16,afade=t=out:st=41:d=4[mus]"]
labels = "[narr][mus]"
idx = 2
for n in sfx:
    if os.path.exists(f"public/{n}.wav"):
        parts.append(f"[{idx}:a]adelay={delays[n]}|{delays[n]},volume=0.5[s{idx}]")
        labels += f"[s{idx}]"; idx += 1
fc = ";".join(parts) + f";{labels}amix=inputs={idx}:duration=longest:normalize=0,alimiter=limit=0.89[out]"
subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", fc,
                "-map", "[out]", "-t", "45", "public/audio.mp3"], check=True)
print("audio.mp3 selesai")
