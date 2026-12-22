"""Reproduce the lead response CSV before evaluating the three new pairs."""
from pathlib import Path
import hashlib, subprocess as sp, json, csv, sys
R=Path('docs/reports/player-experience-revision')
D=Path('docs/handoff/player-experience-revision')
def sha(ref):return hashlib.sha256(sp.check_output(['git','show',ref+':dist/Skybreak.html'])).hexdigest()
labels=['进基地','首声调用','设置冷两帧','设置暖两帧','切黑潮到下一次准备点击','切黑潮后两帧','点击准备至出发页检测','点击准备至练习编号录入','部署至实战','背包冷两帧','背包暖两帧','最长任务']
def values(f,pin,practice):
 d=json.loads(f.read_bytes())
 assert d['html']==pin
 m={r[0]:r[1] for r in d['marks']}
 assert 'home' in m and 'resume1' in m
 def events(k):return [r for r in d['events'] if r[0] in ('click','keydown') and r[1]==k]
 assert len(events('start'))==len(events('launchRaid'))==1
 if practice:assert len(events('practice'))==1 and 'scenarioAt' in d
 def at(k,i=0):return events(k)[i][2]
 def raf(k,i=0):return events(k)[i][5]-at(k,i)
 return [m['base']-at('enterGame'),d['starts'][0][0]-at('settings'),raf('settings'),raf('settings',1),at('start')-at('mode-raid'),raf('mode-raid'),d['outfitAt']-at('start'),m['plan']-at('start'),m['ready']-at('launchRaid'),raf('b'),raf('b',1),max(r[1] for r in d['tasks'])]
def calc(folder,game,old):
 for ref,tag in [('2b9e511','Skybreak'),('39487e0','394')]+([] if old else [('2ce317c','px')]):
  before=sha(ref)
  for speed in ['raf','rapid']:
   rows=[values(folder/'native'/tag/'response'/speed/f'{side}-{i}.json',pin,side=='after' or tag=='px') for side,pin in [('before',before),('after',game)] for i in range(3)]
   for k,nums in zip(labels,zip(*rows)):
    diff=[b-a for a,b in zip(nums,nums[3:])]
    yield [ref,speed,k,*[round(v,1) for v in [*nums,*diff]],min(diff)>0]
with (D/'baseline/response.csv').open(encoding='utf-8-sig') as f:
 head,*orig=csv.reader(f)
prev=list(calc(R.parent/'player-experience',sha('2ce317c'),True))
assert len(prev)==len(orig)
for row,ref in zip(prev,orig):
 assert row[:3]==ref[:3] and str(row[-1])==ref[-1] and all(abs(a-float(b))<.01 for a,b in zip(row[3:-1],ref[3:-1])),(row,ref)
print('matched all',len(prev),'historical rows')
if '--historical' in sys.argv:sys.exit()
rows=list(calc(R,hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest(),False))
with (R/'response.csv').open('x',encoding='utf-8-sig',newline='')as f:csv.writer(f,lineterminator='\n').writerows([head,*rows])
for r in rows:
 if r[-1]:print(*r[:3],*r[-4:-1])
