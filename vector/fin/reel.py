"""Synchronise existing original takes and new takes with no frame interpolation."""
import subprocess,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
films=root/'fin/media/film'
segments=[]
for i in ['02','00','04','10']:
 paths=[root/'beta2/media/film'/i,films/i]
 a,b=[json.loads(p.with_suffix('.json').read_text()) for p in paths]
 assert a['sha256']=='0e515fb84a0b87fd9444f5298a34107d64b81486df960860b0b64a2c6cbbe471'
 assert b['sha256']==(root/'fin/SHA256SUMS').read_text().split()[0]
 assert a['frames']==b['frames'] and a['cues']==b['cues']
 print(i,'PASS',len(b['frames']),len(b['cues']),flush=True)
 segments.extend(sum((['-i',str(p.with_suffix('.mp4'))] for p in paths),[]))
filters=[]
for k in range(4):
 f=json.loads((films/(('02','00','04','10')[k]+'.json')).read_text())['frames']
 filters.append(f'[{k*2}:v][{k*2+1}:v]hstack=inputs=2[v{k}]')
 filters.append(f'[{k*2+1}:a]atrim=end_sample={len(f)*1200},asetpts=PTS-STARTPTS[a{k}]')
filters.append(''.join(f'[v{k}][a{k}]' for k in range(4))+'concat=n=4:v=1:a=1[v][a]')
subprocess.run(['ffmpeg','-v','error','-y','-threads','2',*segments,'-filter_complex',';'.join(filters),'-map','[v]','-map','[a]','-c:v','libx264','-preset','fast','-threads','3','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',films.parent/'reload.mp4'],check=True)
print('PASS split reel')
