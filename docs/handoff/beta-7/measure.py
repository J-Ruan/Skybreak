"""Read 2ch/48k/16-bit mix.py WAVs without normalization. 0.2 s per 0.8 s slot."""
from pathlib import Path
import sys,wave,math,struct,json,hashlib
def measure(path):
 with wave.open(str(path),'rb') as f:
  assert (f.getnchannels(),f.getframerate(),f.getsampwidth(),f.getnframes())==(2,48000,2,192000)
  rows=[]
  for i,name in enumerate(['left','right','bothLR','bothRL','quiet']):
   f.setpos(38400*i)
   lr=list(struct.iter_unpack('<hh',f.readframes(9600)))
   rms=[math.sqrt(sum(a*a for a in ch)/len(lr))/32768 for ch in zip(*lr)]
   db=[20*math.log10(max(r,1e-12)) for r in rms]
   rows.append(dict(name=name,rms=rms,dBFS=db,leftMinusRight=db[0]-db[1]))
 return dict(sha256=hashlib.sha256(path.read_bytes()).hexdigest(),rows=rows,swapDelta=abs(rows[2]['leftMinusRight']-rows[3]['leftMinusRight']))
print(json.dumps([measure(Path(p)) for p in sys.argv[1:]],indent=1))
