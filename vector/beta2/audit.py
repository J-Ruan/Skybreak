"""Validate packaged footage, hashes, paired camera metadata and numerical raw traces."""
from pathlib import Path
import hashlib,sys,subprocess,json,gzip,csv,zipfile
from PIL import Image,ImageStat
here=Path(__file__).resolve().parent
media=here/'media'
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
release=sha(here.parent/'Skybreak.html')
base='f49b620a6a5885a3e663a23fca2488024c3b332b9b18e56fc1c053c6df2a009f'
def read(f):return json.loads(f.read_text())
def movie(path,frames=None):
 info=json.loads(subprocess.check_output(['ffprobe','-loglevel','error','-count_frames','-show_streams','-of','json',path]))['streams']
 v=next(r for r in info if r['codec_type']=='video')
 assert v['codec_name']=='h264' and int(v['nb_read_frames'])>60
 if frames:
  audio=next(r for r in info if r['codec_type']=='audio')
  assert abs(float(v['duration'])-float(audio['duration']))<.08
  assert int(v['nb_read_frames'])==len(frames) and v['r_frame_rate']=='20/1'
  assert [r[0] for r in frames]==list(range(5,len(frames)*5+1,5))
  assert any(r[1]==14 for r in frames) and max(r[5] for r in frames)>.95
  assert all(any(r[3]>.88 and r[4]==b for r in frames) for b in (False,True))
 print(path.name,v['nb_read_frames'],v['duration'])
def check_pictures(paths):
 n=0
 for path in paths:
  with Image.open(path) as im:
   im.load();assert im.width>=640 and sum(ImageStat.Stat(im.convert('L')).stddev)>4,path
   n+=1
 print(n,'nonblank stills')
def samples():
 for q in ['low','high']:
  paired=[]
  for folder,expected in [('before-',base),('after-',release)]:
   at=media/(folder+q)
   log=read(at/'views.json')
   assert log['quality']==q and log['sha256']==expected and log['seed']==41
   assert len(log['views'])==24
   for rec in log['views']:assert sha(at/rec['file'])==rec.pop('sha256')
   paired.append(log['views'])
  assert paired[0]==paired[1],q
 for i in ['00','02','04','10']:
  sides=[]
  for folder,expected in [('old-film',base),('film',release)]:
   log=read(media/folder/(i+'.json'))
   assert log['sha256']==expected
   assert any(r[1]=='gun'+str(int(i)) for r in log['cues'])
   movie(media/folder/(i+'.mp4'),log['frames']);sides.append(log)
  assert sides[0]['frames']==sides[1]['frames']
  assert sides[0]['cues']==sides[1]['cues']
 print('PASS dual-quality metadata, paired motion and original cue sequences')
def audit():
 samples()
 for tag in ['team','distance','duo']:movie(media/(tag+'.mp4'))
 for i in range(15):
  a,b=[gzip.decompress((here/'logs'/'states'/f'{key}-{i:02d}.json.gz').read_bytes()) for key in ['d641b72','candidate']]
  assert a==b and len(a)>10000
  assert all((media/'people'/f'{i:02d}-{tag}.jpg').exists() for tag in ['field','load'])
 assert all((media/q/f'{i:02d}-{tag}.jpg').exists() for q in ['old-people','people'] for i in range(8) for tag in ['full','near'])
 poses=read(media/'gallery'/'frames.json')
 assert poses['bundle']==release and len(poses['records'])==225
 for r in poses['records']:
  assert (media/'gallery'/('%02d-%s.jpg'%(r['id'],r['tag']))).exists()
 paths=list(media.rglob('*.jpg'))+list((here/'rock').glob('*.jpg'))+list((here/'timing-photos').glob('*.jpg'))
 check_pictures(paths)
 assert 'PASS identical' in (here/'rock'/'measure.log').read_text()
 for name in ['before','after']:
  rows=read(here/'rock'/(name+'.json'))
  assert len(rows)==2088 and sum(r['tested'] for r in rows)==92474
  if name=='after':assert not any(r['leak'] or r['ghost'] for r in rows)
 assert (here/'rock'/'before-movement.json').read_bytes()==(here/'rock'/'after-movement.json').read_bytes()
 with zipfile.ZipFile(here/'review.zip') as z:
  assert z.testzip() is None and 'review.html' in z.namelist()
  for path in z.namelist():assert z.read(path)==(here/path).read_bytes()
 with (here/'checklist.csv').open(encoding='utf-8-sig') as f:
  checks=list(csv.reader(f))[1:]
 assert len(checks)==246 and all(row[3] in ('通过','失败','未测','不适用') and row[6] for row in checks)
 for row in checks:
  for path in row[6].split(' | '):assert (here/path).is_file(),path
 results=(here/'logs/core/status.tsv').read_text().splitlines()
 assert len(results)==len(set(results))==76
 for result in results:
  key,code,status=result.split()
  assert code=='0' and status=='PASS' and (here/'logs/core'/(key+'.log')).stat().st_size>0,key
 assert release in (here/'logs/core.log').read_text()
 assert len(list((here/'timing-photos').glob('*.jpg')))==28
 assert len(list((here/'media/stage').glob('*.jpg')))==44
 assert len(list((here/'media/weather').glob('*.jpg')))==12
 assert 'PASS review navigation' in (here/'logs/player.log').read_text()
 subprocess.run([sys.executable,here/'stats.py',here/'logs'/'timing.log'],check=True,stdout=subprocess.DEVNULL)
 print('PASS release evidence',release)
if __name__=='__main__':audit()
