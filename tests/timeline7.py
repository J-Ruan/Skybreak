"""Retain the original 48 kHz tap. Map every compositor frame to the observed
audio clock using the actual action marks. No dubbing or pitch/speed edits to PCM."""
from pathlib import Path
import subprocess,sys,json,numpy as np
folder=Path(sys.argv[1])
d=json.loads((folder/'live.json').read_text())
frames=d['frames']
order=sorted(range(len(frames)),key=frames.__getitem__)
frames=[frames[i] for i in order]
offset=d['audioStart']/1000-frames[0]
assert offset>=0 and not d['errors']
pts=[[frames[0],0],[d['audioStart']/1000,offset]]
for a in d['actions']:
 if a[-2] and a[1]/1000>pts[-1][0] and a[-2]+offset>pts[-1][1]:
  pts.append([a[1]/1000,a[-2]+offset])
x,y=zip(*pts)
def align(t):
 return float(np.interp(t,x,y)) if t<=x[-1] else t-x[-1]+y[-1]
clock=[align(t) for t in frames]
end=max(clock[-1]+.2,offset+d['chunks']*2048/48000)
assert all(t<u for t,u in zip(clock,clock[1:]))
(folder/'mapped.json').write_text(json.dumps(dict(start=offset,frames=clock,order=order,marks=pts,duration=end,
 actions=[[a[0],align(a[1]/1000)]for a in d['actions']]),ensure_ascii=False))
(folder/'mapped.ffconcat').write_text('ffconcat version 1.0\n'+''.join(f"file {order[i]:05}.jpg\nduration {u-t:.6f}\n" for i,(t,u) in enumerate(zip(clock,clock[1:]+[end])))+f"file {order[-1]:05}.jpg\n")
print(folder,len(frames),frames[-1]-frames[0],offset,end,flush=True)
subprocess.run(['ffmpeg','-loglevel','error','-nostdin','-safe','0','-i','mapped.ffconcat','-i','tap.flac',
 '-af','adelay='+str(round(offset*1000))+':all=1,apad','-shortest','-c:v','libx264','-threads','2',
 '-pix_fmt','yuv420p','-vf','fps=20','-preset','veryfast','-crf','18','-c:a','aac','-b:a','192k',
 '-movflags','+faststart','aligned.mp4'],cwd=folder,check=True)
