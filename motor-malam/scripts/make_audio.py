import subprocess, os
import lostwave as lw
import soundfile as sf
os.chdir(os.path.join(os.path.dirname(__file__),".."))
song=lw.compose("ballad",seed=77,bars=34,bpm=104)
mix,_=song.render(); sf.write("public/musik.wav",mix,48000)
# engine hum synth + fireworks pops via ffmpeg sources in final mix
fc=("[0:a]adelay=1000|1000,volume=1.0[narr];"
 "[1:a]atrim=0:72,volume=0.12,afade=t=out:st=66:d=6[mus];"
 "[2:a]atrim=0:3,volume=0.20,afade=t=in:d=0.4,afade=t=out:st=2.2:d=0.8,adelay=16200|16200[eng];"
 "[3:a]atrim=0:1.2,volume=0.35,adelay=52600|52600[fw1];"
 "[4:a]atrim=0:1.2,volume=0.28,adelay=58200|58200[fw2];"
 "[narr][mus][eng][fw1][fw2]amix=inputs=5:duration=longest:normalize=0,alimiter=limit=0.89[out]")
subprocess.run(["ffmpeg","-y","-v","error","-i","public/narasi.mp3","-i","public/musik.wav",
 "-f","lavfi","-i","sine=frequency=58:sample_rate=48000",
 "-f","lavfi","-i","anoisesrc=color=pink:sample_rate=48000:amplitude=0.7",
 "-f","lavfi","-i","anoisesrc=color=pink:sample_rate=48000:amplitude=0.6",
 "-filter_complex",fc,"-map","[out]","-t","72","public/audio.mp3"],check=True)
print("audio.mp3 selesai")
