import subprocess, numpy as np, json, re
from faster_whisper import WhisperModel
raw = subprocess.check_output(["ffmpeg","-v","error","-i","public/narasi-tempo.mp3","-f","f32le","-ac","1","-ar","16000","-"])
audio = np.frombuffer(raw, dtype=np.float32)
m = WhisperModel("base", device="cpu", compute_type="int8")
segs, _ = m.transcribe(audio, language="id", word_timestamps=True)
heard = [w for s in segs for w in (s.words or [])]
script = open("scripts/naskah.txt").read().split()
print("heard", len(heard), "script", len(script))
# map script words onto heard timings proportionally
out = []
for i, w in enumerate(script):
    j = min(len(heard)-1, round(i * (len(heard)-1) / max(1, len(script)-1)))
    start = heard[j].start
    end = heard[min(len(heard)-1, j+1)].start if j+1 < len(heard) else heard[j].end
    out.append({"text": w, "startMs": round((start+1.0)*1000), "endMs": round((max(end, start+0.15)+1.0)*1000)})
json.dump(out, open("src/words.json","w"), ensure_ascii=False)
for o in out[::15]: print(o)
