#!/usr/bin/env python3
import subprocess, os
import lostwave as lw
import foleykit as fk
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
import soundfile as sf
song = lw.compose("ballad", seed=9, bars=36, bpm=96)
mix, _ = song.render()
sf.write("public/musik.wav", mix, 48000)
sfx = {"tawa":("game.combo_1",3),"lentera":("game.fireball_impact",5),
 "pecah1":("game.ice_shatter",6),"satu1":("game.buff_power",7),
 "runtuh":("trailer.impact",8),"pecah2":("game.shield_block",9),
 "naga":("game.magic_fire_cast",10),"api":("game.fireball_throw",11),
 "retakS":("game.barrier_break",12),"ledak":("game.mana_charge",13),
 "kubah":("game.barrier_up",14),"menang":("game.win",15)}
for name,(preset,seed) in sfx.items():
    try: fk.save(fk.render(preset, seed=seed), f"public/{name}.wav"); print(name,"ok")
    except Exception as e: print(name,"gagal",e)
delays={"tawa":10800,"lentera":16500,"pecah1":19800,"satu1":21500,"runtuh":25800,
 "pecah2":30500,"naga":39200,"api":40800,"retakS":43000,"ledak":50500,"kubah":54500,"menang":58500}
inputs=["-i","public/narasi-tempo.mp3","-i","public/musik.wav"]
for n in sfx:
    if os.path.exists(f"public/{n}.wav"): inputs+=["-i",f"public/{n}.wav"]
parts=["[0:a]adelay=1000|1000,volume=1.0[narr]","[1:a]atrim=0:67,volume=0.15,afade=t=out:st=62:d=5[mus]"]
labels="[narr][mus]"; idx=2
for n in sfx:
    if os.path.exists(f"public/{n}.wav"):
        parts.append(f"[{idx}:a]adelay={delays[n]}|{delays[n]},volume=0.45[s{idx}]")
        labels+=f"[s{idx}]"; idx+=1
fc=";".join(parts)+f";{labels}amix=inputs={idx}:duration=longest:normalize=0,alimiter=limit=0.89[out]"
subprocess.run(["ffmpeg","-y","-v","error",*inputs,"-filter_complex",fc,"-map","[out]","-t","67","public/audio.mp3"],check=True)
print("audio.mp3 selesai")
