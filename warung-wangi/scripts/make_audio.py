import subprocess, os
import lostwave as lw
import foleykit as fk
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
import soundfile as sf
song = lw.compose("ballad", seed=31, bars=30, bpm=112)
mix, _ = song.render()
sf.write("public/musik.wav", mix, 48000)
sfx = {"api":("game.magic_fire_cast",41),"lari":("game.dash",42),
 "naik":("ui.coin",43),"antre":("props.desk_bell",44),
 "papan":("props.door_knock",45),"protes":("game.shield_block",46),
 "deal":("game.win",47),"dua":("ui.coin",48)}
for name,(preset,seed) in sfx.items():
    try: fk.save(fk.render(preset, seed=seed), f"public/{name}.wav"); print(name,"ok")
    except Exception as e: print(name,"gagal",e)
delays={"api":15400,"lari":17600,"naik":23400,"antre":26200,"papan":31400,"protes":35800,"deal":41200,"dua":55200}
inputs=["-i","public/narasi.mp3","-i","public/musik.wav"]
for n in sfx:
    if os.path.exists(f"public/{n}.wav"): inputs+=[ "-i",f"public/{n}.wav"]
parts=["[0:a]adelay=1000|1000,volume=1.0[narr]","[1:a]atrim=0:60,volume=0.13,afade=t=out:st=55:d=5[mus]"]
labels="[narr][mus]"; idx=2
for n in sfx:
    if os.path.exists(f"public/{n}.wav"):
        parts.append(f"[{idx}:a]adelay={delays[n]}|{delays[n]},volume=0.4[s{idx}]")
        labels+=f"[s{idx}]"; idx+=1
fc=";".join(parts)+f";{labels}amix=inputs={idx}:duration=longest:normalize=0,alimiter=limit=0.89[out]"
subprocess.run(["ffmpeg","-y","-v","error",*inputs,"-filter_complex",fc,"-map","[out]","-t","60","public/audio.mp3"],check=True)
print("audio.mp3 selesai")
