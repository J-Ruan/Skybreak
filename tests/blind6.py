"""Build an anonymous listening reel from raw event windows. Does not fill listener responses."""
import csv,json,random,subprocess,sys
from pathlib import Path
source,dest=map(Path,sys.argv[1:3]);dest.mkdir(parents=True)
rng=random.Random(738241)
def ff(args,data=None):
 return subprocess.run(['ffmpeg','-v','error','-nostdin',*args],input=data,stdout=subprocess.PIPE,check=True).stdout
table=list(csv.reader(open('docs/handoff/beta-6/listening.csv',encoding='utf-8-sig')))
data={};answers=[];stream=bytearray()
def trial(name,n,answer):
 if name not in data:
  a=json.loads((source/(name+'.json')).read_text())
  assert a['hz']==48000
  data[name]=a,ff(['-i',str(source/(name+'.flac')),'-f','s32le','pipe:'])
 a,pcm=data[name]
 t=a['actions'][n]['clock']
 begin=round(t*48000)*8
 # The first .76 s of each .8 s cell are unchanged. Silence spaces the answers.
 clip=pcm[begin:begin+36480*8]
 assert len(clip)==36480*8
 return (answer,name,n,t,clip)
groups=[
 [trial('geometry',n,ans) for n,ans in [(6,'左'),(2,'右')] for _ in range(6)],
 [trial('distance2',i+k,ans) for i,ans in [(1,'近 5m'),(11,'中 30m'),(51,'远 60m')] for k in range(4)],
 [trial('geometry',n,ans) for n,ans in [(11,'关'),(12,'开')] for _ in range(6)],
 [trial('distance'+str(g),6+k,ans) for g,ans in [(2,'AKM'),(7,'AA12'),(14,'K9'),(10,'M24')] for k in range(3)],
 [trial('geometry',n,ans) for n,ans in [(30,'左'),(31,'右'),(24,'两侧'),(25,'两侧'),(30,'左'),(31,'右')]]]
for group in groups:
 rng.shuffle(group)
 for answer,name,n,t,clip in group:
  i=len(answers)+1
  start=(i-1)*3
  table[i][2]=data[name][0]['html'];table[i][5]=f'{start//60}:{start%60:02d}'
  answers.append((i,answer,name,n,t))
  stream+=clip+bytes((144000-36480)*8)
assert len(answers)+1==len(table)
for name,rows in [('listening',table),('key',[['试次','答案','来源','从零起的事件序号','原时钟'],*answers])]:
 with (dest/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as fp:csv.writer(fp,lineterminator='\n').writerows(rows)
path=dest/'trials.flac'
ff(['-f','s32le','-ar','48000','-ac','2','-i','pipe:0','-c:a','flac','-sample_fmt','s32',str(path)],stream)
assert ff(['-i',str(path),'-f','s32le','pipe:'])==stream
