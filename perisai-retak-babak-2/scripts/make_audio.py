#!/usr/bin/env python3
import subprocess, os
import lostwave as lw
import foleykit as fk
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
import soundfile as sf
song = lw.compose("ballad", seed=14, bars=34, bpm=100)
mix, _ = song.render()
sf.write("public/musik.wav", mix, 48000)
sfx = {"derit":("game.shield_block",21),"naga":("game.magic_fire_cast",22),
 "badai":("trailer.impact",23),"runtuh":("game.ice_shatter",24),
 "tancap":("game.fireball_impact",25),"akar":("game.mana_charge",26),
 "evolusi":("game.buff_power",27),"menang":("game.win",28),
 "kubah":("game.barrier_up",29)}
for name,(preset,seed) in sfx.items():
    try: fk.save(fk.render(preset, seed=seed), f"public/{name}.wav"); print(name,"ok")
    except Exception as e: print(name,"gagal",e)
delays={"derit":21200,"naga":24000,"badai":29200,"runtuh":30500,"tancap":35800,
 "akar":40200,"evolusi":48200,"menang":54000,"kubah":44500}
inputs=["-i","public/narasi-tempo.mp3","-i","public/musik.wav"]
for n in sfx:
    if os.path.exists(f"public/{n}.wav"): inputs+=["-i",f"public/{n}.wav"]
parts=["[0:a]adelay=1000|1000,volume=1.0[narr]","[1:a]atrim=0:68,volume=0.14,afade=t=out:st=63:d=5[mus]"]
labels="[narr][mus]"; idx=2
for n in sfx:
    if os.path.exists(f"public/{n}.wav"):
        parts.append(f"[{idx}:a]adelay={delays[n]}|{delays[n]},volume=0.42[s{idx}]")
        labels+=f"[s{idx}]"; idx+=1
fc=";".join(parts)+f";{labels}amix=inputs={idx}:duration=longest:normalize=0,alimiter=limit=0.89[out]"
subprocess.run(["ffmpeg","-y","-v","error",*inputs,"-filter_complex",fc,"-map","[out]","-t","68","public/audio.mp3"],check=True)
print("audio.mp3 selesai")
