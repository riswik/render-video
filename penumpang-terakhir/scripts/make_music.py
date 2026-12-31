import lostwave as lw, numpy as np, soundfile as sf
# dark ambient bed ~66s + piano lament overlay, train-ish rumble via stinger/rain low
song = lw.compose("dark_ambient", seed=7, bars=32)
mix, stems = song.render()
print(type(mix), getattr(mix,'shape',None), getattr(song,'duration',None))
sf.write("/tmp/dark.wav", mix, 48000)
song2 = lw.compose("piano_lament", seed=11, bars=24)
mix2, _ = song2.render()
sf.write("/tmp/piano.wav", mix2, 48000)
for name, seed in [("stinger",3),("rain",5)]:
    try:
        a = lw.make(name, seed)
        arr = a[0] if isinstance(a, tuple) else a
        sf.write(f"/tmp/{name}.wav", arr, 48000)
        print(name, getattr(arr,'shape',None))
    except Exception as e:
        print(name, "ERR", e)
