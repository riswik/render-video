#!/usr/bin/env python3
import subprocess, os
import lostwave as lw
import foleykit as fk
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
import soundfile as sf
song = lw.compose("music_box_lullaby", seed=12, bars=34, bpm=138)
mix, _ = song.render()
sf.write("public/musik.wav", mix, 48000)
sfx = {"kabur": ("game.combo_1", 3), "lompat": ("game.buff_power", 5),
       "tomat": ("game.fireball_impact", 6), "timbang": ("game.combo_1", 7),
       "sandal": ("game.ice_shatter", 8), "jagung": ("game.buff_power", 9),
       "kaget": ("trailer.impact", 10), "menang": ("game.win", 11)}
for name, (preset, seed) in sfx.items():
    try:
        fk.save(fk.render(preset, seed=seed), f"public/{name}.wav"); print(name, "ok")
    except Exception as ex:
        print(name, "gagal", ex)
delays = {"kabur": 900, "lompat": 17800, "tomat": 21800, "timbang": 26800,
          "sandal": 33600, "jagung": 37800, "kaget": 49800, "menang": 54800}
inputs = ["-i", "public/narasi-tempo.mp3", "-i", "public/musik.wav"]
for n in sfx:
    if os.path.exists(f"public/{n}.wav"):
        inputs += ["-i", f"public/{n}.wav"]
parts = ["[0:a]adelay=1000|1000,volume=1.0[narr]",
         "[1:a]atrim=0:60,volume=0.16,afade=t=out:st=55:d=5[mus]"]
labels = "[narr][mus]"; idx = 2
for n in sfx:
    if os.path.exists(f"public/{n}.wav"):
        parts.append(f"[{idx}:a]adelay={delays[n]}|{delays[n]},volume=0.4[s{idx}]")
        labels += f"[s{idx}]"; idx += 1
fc = ";".join(parts) + f";{labels}amix=inputs={idx}:duration=longest:normalize=0,alimiter=limit=0.89[out]"
subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", fc,
                "-map", "[out]", "-t", "60", "public/audio.mp3"], check=True)
print("audio.mp3 selesai")
