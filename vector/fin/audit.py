"""Offline verification of this specific revision, including the paired measurements."""
from pathlib import Path
import gzip, hashlib, json, sys, subprocess, zipfile
here=Path(__file__).resolve().parent
log=here/'logs'
def data(file):return json.loads(file.read_bytes())
def sha(file):return hashlib.sha256(file.read_bytes()).hexdigest()
def txt(file):return (log/(file+'.log')).read_text()
release=(here/'SHA256SUMS').read_text().split()[0]
old='0e515fb84a0b87fd9444f5298a34107d64b81486df960860b0b64a2c6cbbe471'
media=here/'media'
for i in range(15):
 a,b=[gzip.decompress((here/f'states/{tag}-{i:02d}.json.gz').read_bytes()) for tag in ['d641b72','candidate']]
 assert a==b
print('PASS 15 paired state and flight traces')
assert 'PASS 84 pixel-identical pairs' in txt('aperture')
door=[list(map(float,line.replace('False','0').replace('True','1').split())) for line in txt('aperture').splitlines()[2:-1]]
assert len(door)==84 and all(row[-2:]==[0,0] for row in door)
assert sum(row[10]-row[12] for row in door)>0
print('PASS portal',sum(row[8]>0 for row in door),'active,',sum(row[8]==0 for row in door),'fallback,',sum(row[10]>row[12] for row in door),'reduced')
rock=here/'rock'
a,b=[data(rock/(k+'.json')) for k in ['before','after']]
assert len(a)==len(b)==2088
for x,y in zip(a,b):
 assert {k:v for k,v in x.items() if k!='depth'}=={k:v for k,v in y.items() if k!='depth'}
 assert not y['ghost'] and not y['leak']
assert (rock/'before-movement.json').read_bytes()==(rock/'after-movement.json').read_bytes()
assert sum(x['tested'] for x in b)==92474 and 'PASS identical samples' in txt('rock')
assert max(abs(f) for x in b for f in x['depth'])<.12
assert float(txt('rock').split('87 error ')[-1].splitlines()[0])<.002
print('PASS rock')
contacts=[]
for stage,digest in [('before',old),('after',release)]:
 trials=data(log/f'{stage}-contact.json')
 assert txt(stage+'-contact').startswith(digest)
 assert len(trials)==52 and all(len(rows)==401 for rows in trials.values())
 assert {int(k.split('-')[0]) for k in trials}==set(range(15))
 assert all(x[0]==i/4 for rows in trials.values() for i,x in enumerate(rows))
 contacts.append(trials.keys())
 depth=[max(row[1:])[0] for rows in trials.values() for row in rows]
 print(stage,'intersecting poses',sum(d>0 for d in depth),'/',len(depth),'max signed depth',max(depth))
 assert max(depth)<=0 if stage=='after' else max(depth)>.1
assert contacts[0]==contacts[1]
assert 'PASS original graph' in txt('voice') and release in txt('voice')
for tag in ('before','after'):
 samples=[line for line in txt('voice').splitlines() if line.startswith(tag+' ') and len(line.split())==6]
 assert len(samples)==17 and all(.005<float(line.split()[4])<.999 for line in samples)
assert 'PASS paired states and flights' in txt('states')
assert 'PASS first build' in txt('cursors')
assert 'PASS restored serial after refresh' in txt('upgrade')
assert txt('modes').count('PASS')==7
print('PASS voices, saves, RNG, modes')
for quality in ['high','low']:
 meta=[]
 for tag,digest in [('before',old),('after',release)]:
  folder=media/(tag+'-'+quality)
  d=data(folder/'views.json')
  assert d['sha256']==digest and d['msaa']==(quality=='high') and len(d['views'])==24
  for view in d['views']:assert view['sha256']==sha(folder/view['file'])
  meta.append([{k:v for k,v in view.items() if k!='sha256'} for view in d['views']])
 assert meta[0]==meta[1]
a,b=[data(p/'gallery/frames.json') for p in [here.parent/'beta2/media',media]]
assert a['bundle']==old and b['bundle']==release
assert a['records']==b['records'] and len(a['records'])==225
print('PASS matched gallery and MSAA/low captures')
def check_video(path,frames):
 r=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames,r_frame_rate','-of','json',path])
 entry=json.loads(r)['streams'][0]
 assert int(entry['nb_frames'])==frames and entry['r_frame_rate']=='20/1'
count=0
for i in [2,0,4,10]:
 x,y=[data(p/f'film/{i:02d}.json') for p in [here.parent/'beta2/media',media]]
 assert x['sha256']==old and y['sha256']==release and x['frames']==y['frames'] and x['cues']==y['cues']
 check_video(media/f'film/{i:02d}.mp4',len(y['frames']))
 count+=len(y['frames'])
check_video(media/'reload.mp4',count)
for k in ['87','room']:
 d=data(media/(k+'.json'))
 assert d['before']['sha256']==old and d['after']['sha256']==release
 assert d['before']['poses']==d['after']['poses'] and len(d['before']['poses'])==72
 check_video(media/(k+'.mp4'),72)
with zipfile.ZipFile(here/'review.zip') as z:
 assert z.testzip() is None and len(z.namelist())==505 and 'review.html' in z.namelist()
print('PASS movies, cues, review archive')
status=(log/'core/status.tsv').read_text().splitlines()
assert len(status)==16 and all(row.endswith('0\tPASS') for row in status)
print('PASS 16 selected regression suites')
stats=subprocess.check_output([sys.executable,here/'stats.py',log/'timing.log']).decode()
assert stats==(here/'STATS.md').read_text()
print('PASS timing records recompute. See STATS.md for budget verdicts.')
