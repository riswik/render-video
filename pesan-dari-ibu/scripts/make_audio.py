import numpy as np, wave, struct
sr=44100; dur=63.0; n=int(sr*dur); t=np.arange(n)/sr
rng=np.random.default_rng(7)
mix=np.zeros((n,2))
def add(sig,start,vol=1.0,pan=0.0):
    i=int(start*sr); m=min(len(sig),n-i)
    if m<=0: return
    mix[i:i+m,0]+=sig[:m]*vol*(1-max(pan,0)*0.6)
    mix[i:i+m,1]+=sig[:m]*vol*(1+min(pan,0)*0.6)
def piano(freq,length=2.8,vol=0.16):
    tt=np.arange(int(sr*length))/sr
    env=np.exp(-tt*1.7)*(1-np.exp(-tt*90))
    s=sum(a*np.sin(2*np.pi*freq*k*tt)*np.exp(-tt*(1.2+k*0.7)) for k,a in [(1,1),(2,0.45),(3,0.18),(4,0.07)])
    return s*env*vol
def pad(freq,length,vol=0.035):
    tt=np.arange(int(sr*length))/sr
    env=np.sin(np.pi*np.minimum(tt/length,1))**1.5
    return (np.sin(2*np.pi*freq*tt)+0.4*np.sin(2*np.pi*freq*2.003*tt))*env*vol
# Am - F - C - G emotional, sparse mystery early, fuller after 42
chords=[(110,[220,261.63,329.63]),(87.31,[174.61,220,261.63]),(130.81,[261.63,329.63,392]),(98,[196,246.94,293.66])]
for bar in range(16):
    start=bar*4.0
    root,notes=chords[bar%4]
    swell=0.55 if start<34 else 1.0
    if start<59:
        add(piano(root,3.6,0.13*swell),start,pan=-0.2)
        for j,f in enumerate(notes):
            add(piano(f*2,2.6,0.055*swell),start+0.5+j*0.85,pan=0.25)
            add(pad(f,4.2,0.028*swell),start)
# final resolve Am
for f in [220,261.63,329.63,440]: add(piano(f,4.5,0.07),59.0)
# rain: filtered noise
noise=rng.standard_normal(n)
rain=np.convolve(noise,np.ones(180)/180,mode='same')*0.55
rain_env=np.clip(t/3,0,1)*np.clip((63-t)/4,0,1)
add(rain*rain_env,0,vol=0.10)
# clock ticks early
for s in np.arange(0.5,9,1.0):
    tt=np.arange(int(sr*0.05))/sr
    add(np.sin(2*np.pi*1800*tt)*np.exp(-tt*90),s,vol=0.045,pan=0.4)
# notifications: two-tone chime
def notif(start,vol=0.16):
    for j,f in enumerate([1046.5,1568]):
        tt=np.arange(int(sr*0.35))/sr
        add(np.sin(2*np.pi*f*tt)*np.exp(-tt*9),start+j*0.13,vol=vol)
for s in [4.6,16.9,31.6,54.6]: notif(s,0.15 if s<50 else 0.18)
# door creak ~37.5: descending saw-ish chirp with AM
tt=np.arange(int(sr*1.6))/sr
f=320-140*tt+35*np.sin(2*np.pi*7*tt)
phase=2*np.pi*np.cumsum(f)/sr
creak=(np.sin(phase)+0.35*np.sin(2*phase))*np.sin(np.pi*tt/1.6)**2
add(creak,37.4,vol=0.055,pan=-0.3)
# wardrobe creak lower
tt=np.arange(int(sr*1.3))/sr
f=210-70*tt+22*np.sin(2*np.pi*5*tt)
phase=2*np.pi*np.cumsum(f)/sr
add((np.sin(phase)+0.3*np.sin(2*phase))*np.sin(np.pi*tt/1.3)**2,40.2,vol=0.05,pan=0.3)
# footsteps hallway
for s in np.arange(35.2,38.2,0.55):
    tt=np.arange(int(sr*0.14))/sr
    add(np.sin(2*np.pi*75*tt)*np.exp(-tt*22),s,vol=0.11)
# paper rustle
for s in [43.2,44.6]:
    seg=rng.standard_normal(int(sr*0.7))
    seg=np.convolve(seg,np.ones(24)/24,mode='same')
    env=np.sin(np.pi*np.arange(len(seg))/len(seg))**2
    add(seg*env,s,vol=0.20)
# heartbeat at twist reveal
for s in [51.6,52.4]:
    tt=np.arange(int(sr*0.22))/sr
    add(np.sin(2*np.pi*58*tt)*np.exp(-tt*14),s,vol=0.22)
mix=np.tanh(mix*1.15)*0.82
pcm=(mix*32767).astype(np.int16)
with wave.open('public/musik.wav','wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr)
    wf.writeframes(pcm.tobytes())
print('musik.wav written', dur)
