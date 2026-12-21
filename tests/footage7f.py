"""Verify original bus, mux, frame order and in-game evidence independently of file extensions."""
from pathlib import Path
import subprocess,hashlib,json,sys
p=Path(sys.argv[1])
def probe(q):
 stream=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(q)]))
 data={s['codec_type']:{k:s[k] for k in ('codec_name','width','height','sample_rate','channels','duration','nb_frames') if k in s}for s in stream['streams']}
 print(q.name,hashlib.sha256(q.read_bytes()).hexdigest(),data)
 subprocess.run(['ffmpeg','-v','error','-xerror','-threads','2','-i',str(q),'-f','null','-'],check=True)
 return data
for name in ('before','after','repeat'):
 ref='39487e0'if name=='before'else'2b9e511'
 sha=hashlib.sha256(subprocess.check_output(['git','show',ref+':dist/Skybreak.html'])).hexdigest()
 f=p/name
 d=json.loads((f/'live.json').read_bytes());m=json.loads((f/'mapped.json').read_bytes())
 assert d['html']==sha and not d['errors']and d['chunks']>0
 assert len(m['frames'])==len(m['order'])==len(d['frames'])>100 and sorted(m['order'])==list(range(len(d['frames'])))
 assert all(a<b for a,b in zip(m['frames'],m['frames'][1:]))
 print(name,sha,len(m['frames']),d['chunks'],m['duration'],m['start'])
 clip=probe(f/'aligned.mp4');original=probe(f/'tap.flac')['audio']
 assert original['sample_rate']=='48000'and original['channels']==2 and abs(float(original['duration'])-d['chunks']*2048/48000)<.0002
 assert clip['audio']['sample_rate']=='48000' and clip['audio']['channels']==2 and clip['video']['codec_name']=='h264'
 assert abs(float(clip['video']['duration'])-m['duration'])<.25
 if name=='repeat':
  assert d['actions'][-1][0]=='home' and d['actions'][-1][2]=='menu'
  continue
 assert d['outcome'][0]==('paused'if name=='before'else 'play') and d['outcome'][2:]==[0,False,False]
 assert next(r[6] for r in d['actions'] if r[0]=='fire')==1
 q=p/(name+'-warning')
 w=json.loads((q/'events.json').read_bytes());s=probe(q/'warning.mp4')
 assert w['html']==sha and len(w['checks'])==6 and all(w['checks'].values()) and all(row['mute']for row in w['rows'])
 assert set(s)=={'video'}and int(s['video']['nb_frames'])==len(w['rows'])==28
print('PASS three continuous clips, three source buses and two silent warning sequences')
