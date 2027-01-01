#!/usr/bin/env python3
"""Dialog Deepgram 4 suara + musik/SFX lostwave-foleykit -> public/audio.mp3, src/words.json, src/lines.json"""
import json, os, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
os.chdir(ROOT)
lines = json.load(open("scripts/dialog.json"))
DG = os.path.expanduser("~/workspace/custom-connectors/custom.deepgram/bin/deepgram.py")
os.makedirs("public/voice", exist_ok=True)

def dur(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))

for i, ln in enumerate(lines):
    raw = f"public/voice/{i:02d}-raw.mp3"
    if not os.path.exists(raw):
        r = subprocess.run([sys.executable, DG, "speak", "--model", ln["voice"], "--text", ln["text"], "--out", raw],
                           capture_output=True, text=True)
        print(i, ln["who"], r.returncode, (r.stdout + r.stderr)[-200:])
        assert r.returncode == 0 and os.path.getsize(raw) > 2000, (i, r.stdout, r.stderr)
    d = dur(raw)
    nxt = lines[i+1]["start"] if i+1 < len(lines) else 80.0
    slot = nxt - ln["start"] - 0.35
    tempo = max(1.0, d / slot) if d > slot else 1.0
    pitch = ln.get("pitch", 1.0)
    out = f"public/voice/{i:02d}.mp3"
    af = []
    if pitch != 1.0:
        af.append(f"asetrate=44100*{pitch},aresample=44100,atempo={1/pitch:.3f}")
    if tempo > 1.01:
        af.append(f"atempo={tempo:.3f}")
    af.append("loudnorm=I=-16:TP=-2")
    subprocess.run(["ffmpeg","-y","-v","error","-i",raw,"-af",",".join(af),out], check=True)
    ln["dur"] = round(dur(out), 2)
    print(i, ln["who"], "start", ln["start"], "dur", ln["dur"], "slot", round(slot,2))

# words.json proporsional per baris (teks persis naskah)
words = []
for ln in lines:
    ws = ln["text"].replace("...", " ").split()
    step = ln["dur"] / max(1, len(ws))
    for j, w in enumerate(ws):
        words.append({"text": w, "startMs": round((ln["start"] + j*step)*1000),
                      "endMs": round((ln["start"] + (j+1)*step)*1000)})
json.dump(words, open("src/words.json","w"), ensure_ascii=False)
json.dump([{k: ln[k] for k in ("start","who","text","dur")} for ln in lines],
          open("src/lines.json","w"), ensure_ascii=False)

# musik + sfx
sys.path.insert(0, os.path.expanduser("~/workspace/tools/repo-tests/audio/venv/lib/python3.12/site-packages"))
try:
    import lostwave as lw, foleykit as fk, soundfile as sf
    song = lw.compose("dark_ambient", seed=13, bars=42, bpm=92)
    mix, _ = song.render(); sf.write("public/musik.wav", mix, 48000)
    sfx = {"ketuk": ("props.door_knock", 21), "brak": ("trailer.impact", 22),
           "tangkap": ("game.combo_1", 23), "kunci": ("game.ice_shatter", 24),
           "buka": ("game.buff_power", 25), "sting": ("trailer.impact", 26)}
    for name,(preset,seed) in sfx.items():
        try:
            fk.save(fk.render(preset, seed=seed), f"public/{name}.wav"); print(name,"ok")
        except Exception as ex:
            print(name,"gagal",ex)
except Exception as ex:
    print("musik gagal", ex)

DUR = 84
inputs, parts, labels, idx = [], [], "", 0
for i, ln in enumerate(lines):
    inputs += ["-i", f"public/voice/{i:02d}.mp3"]
    ms = int(ln["start"]*1000)
    parts.append(f"[{idx}:a]adelay={ms}|{ms},volume=1.0[v{idx}]"); labels += f"[v{idx}]"; idx += 1
if os.path.exists("public/musik.wav"):
    inputs += ["-i","public/musik.wav"]
    parts.append(f"[{idx}:a]atrim=0:{DUR},volume=0.20,afade=t=in:d=2,afade=t=out:st=79:d=5[mus]")
    labels += "[mus]"; idx += 1
delays = {"ketuk": [29000, 29800, 30600], "brak": [46800], "tangkap": [49800],
          "kunci": [54300], "buka": [63200], "sting": [74200, 80500]}
for name, ds in delays.items():
    if os.path.exists(f"public/{name}.wav"):
        for ms in ds:
            inputs += ["-i", f"public/{name}.wav"]
            parts.append(f"[{idx}:a]adelay={ms}|{ms},volume=0.5[s{idx}]"); labels += f"[s{idx}]"; idx += 1
fc = ";".join(parts) + f";{labels}amix=inputs={idx}:duration=longest:normalize=0,alimiter=limit=0.89[out]"
subprocess.run(["ffmpeg","-y","-v","error",*inputs,"-filter_complex",fc,"-map","[out]","-t",str(DUR),"public/audio.mp3"], check=True)
print("audio.mp3", dur("public/audio.mp3"))
