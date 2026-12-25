"""Generate original synthetic monophonic test signals (48 kHz signed little-endian PCM)."""
import numpy as np, wave
from pathlib import Path
d=Path('.build/v10');d.mkdir(parents=True,exist_ok=True);sr=48000
h=[0,100,400,500,700,800,1000,1200,1000,800,700,500,400,100,0]
b=[0,150,300,500,700,800,1000,1200,1000,800,700,500,300,150,0]
def synth(phrases):
    parts=[]
    for m,steps in phrases:
        for cents in steps:
            f=440*2**((m+cents/100-69)/12);t=np.arange(round(sr*.82))/sr
            env=np.minimum(1,t/.02)*np.minimum(1,(.82-t)/.10)*np.exp(-1.2*t)
            sig=.52*env*(np.sin(2*np.pi*f*t)+.23*np.sin(4*np.pi*f*t+.2)+.13*np.sin(6*np.pi*f*t+.38)+.05*np.sin(8*np.pi*f*t))
            parts.extend([sig,np.zeros(round(sr*.14))])
    parts.append(np.zeros(sr//4))
    return (np.clip(np.concatenate(parts),-1,1)*32767).astype('<i2')
fixture=synth([(62,h),(62,b)])
for name,arr in [('fixture',fixture),('same',synth([(62,h),(62,h)])),('silence',np.zeros(sr*4,dtype='<i2')),('weak',(fixture*.017).astype('<i2')),('transposed',synth([(62,h),(67,b)]))]:
    (d/(name+'.pcm')).write_bytes(arr.tobytes())
with wave.open(str(d/'DILCAN-Test-Hijaz-Bayati.wav'),'wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(fixture.tobytes())
