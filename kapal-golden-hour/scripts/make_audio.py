#!/usr/bin/env python3
import subprocess, os
import lostwave as lw, foleykit as fk, soundfile as sf
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
song = lw.compose("ballad", seed=31, bars=26, bpm=92)
mix, _ = song.render(); sf.write("public/musik.wav", mix, 48000)
for name, preset, seed in [("laut","nature.ocean",41),("camar","nature.seagull_cry",42),("angin","nature.wind",43)]:
    try: fk.save(fk.render(preset, seed=seed), f"public/{name}.wav"); print(name,"ok")
    except Exception as e: print(name,"gagal",e)
fc = ("[0:a]adelay=1000|1000,volume=1.0[narr];"
      "[1:a]atrim=0:54,volume=0.13,afade=t=out:st=49:d=5[mus];"
      "[2:a]aloop=loop=-1:size=480000,atrim=0:54,volume=0.20,afade=t=in:d=2,afade=t=out:st=50:d=4[sea];"
      "[3:a]adelay=6000|6000,volume=0.25[gull];"
      "[4:a]aloop=loop=-1:size=480000,atrim=0:54,volume=0.05[wind];"
      "[narr][mus][sea][gull][wind]amix=inputs=5:duration=longest:normalize=0,alimiter=limit=0.89[out]")
subprocess.run(["ffmpeg","-y","-v","error","-i","public/narasi.mp3","-i","public/musik.wav",
  "-i","public/laut.wav","-i","public/camar.wav","-i","public/angin.wav",
  "-filter_complex",fc,"-map","[out]","-t","54","public/audio.mp3"],check=True)
print("audio.mp3 selesai")
