import numpy as np,wave
from pathlib import Path
d=Path('.build/v11');d.mkdir(parents=True,exist_ok=True);sr=48000
# Non-scale-like phrases: no final return required, rapid notes and repeated lower degrees.
h=[0,100,400,500,400,100,400,500,700,400,100,500,400,700]
b=[0,150,300,500,300,150,300,500,700,300,150,500,300,700]
def synth(phrases,seconds=.34,gap=.065):
 out=[]
 for root,seq in phrases:
  for cents in seq:
   f=440*2**((root+cents/100-69)/12);t=np.arange(round(sr*seconds))/sr
   env=np.minimum(1,t/.012)*np.minimum(1,(seconds-t)/.06)*np.exp(-1.4*t)
   out.extend([.46*env*(np.sin(2*np.pi*f*t)+.21*np.sin(4*np.pi*f*t+.2)+.10*np.sin(6*np.pi*f*t)),np.zeros(round(sr*gap))])
 return (np.concatenate(out)*32767).astype('<i2')
a=synth([(62,h),(62,b)])
(d/'rapid.pcm').write_bytes(a.tobytes())
(d/'rapid-same.pcm').write_bytes(synth([(62,h),(62,h)]).tobytes())
with wave.open(str(d/'DILCAN-Test-Phrases-Rapides.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(a.tobytes())
print('rapid',len(a)/sr,'switch',len(h)*(.34+.065))
