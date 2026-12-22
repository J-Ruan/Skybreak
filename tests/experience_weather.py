"""Compare visible contracts/weather with deployment. Separate anonymous, controlled story preview."""
from pathlib import Path
from rig8 import rig,root
import sys,json,hashlib
dest=Path(sys.argv[1]);dest.mkdir(parents=True)
g=root/'Skybreak.html'
rows={'sha':hashlib.sha256(g.read_bytes()).hexdigest(),'samples':[]}
with rig((844,390),True,g,auto=False) as (t,js,_):
 t.set_default_timeout(20000)
 def do(k):t.tap('[data-do="'+k+'"]:visible')
 def summary(name):
  s=t.locator('#modal details>summary',has_text=name)
  if not s.evaluate('e=>e.parentElement.open'):s.tap()
  return s.evaluate('e=>e.parentElement.innerText')
 def save(label,value):
  print(label,value,flush=True);rows['samples'].append([label,value])
  (dest/'samples.json').write_text(json.dumps(rows,ensure_ascii=False))
 def ledger():return js('()=>{const d=manifest.data;return [d.coins,d.stock,d.kit,d.book.xp,d.book.serial,!!d.flight]}')
 t.tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
 do('start');t.wait_for_selector('#uxWeather')
 baseline=ledger()
 assert not t.locator('#weather8,#seed').count()
 for i in range(3):
  summary('额外任务');do('job'+str(i))
  v=summary('额外任务');save('formal'+str(i),v)
  assert js('i=>contracts[i][0]',i)in v and js('i=>catalog[contracts[i][2]].name',i)in v
 do('practice');t.select_option('#weather8','7')
 summary('额外任务');do('job1')
 assert '练习不发放奖励' in summary('额外任务')
 v=summary('天气过程');save('forecast',v)
 assert t.inner_text('#uxWeather')=='夜间 · 雷暴' and '夜间 · 雷暴' in v
 t.screenshot(path=dest/'preview.jpg')
 do('launchRaid');t.wait_for_function("state==='play'",timeout=90000)
 js('advance8(6);render(.03)')
 actual=js('[s.raid.contract,s.raid.practice,s.climate.id,s.climate.rain,s.raid.left]')
 save('deployed',actual);assert actual[:3]==[1,True,7] and actual[3]>.5 and 599<actual[4]<=600
 do('pause');do('menu');do('abandonRun');do('outfit');assert baseline==ledger()
 do('official');assert not t.locator('#weather8,#seed').count()
 save('reset',summary('天气过程'))
 t.keyboard.press('Escape');t.wait_for_function('!modal.open')
 # As in goals7, inspect the display for a tracked chapter in memory only.
 # No transaction, persistence or gameplay result is inferred from this fixture.
 js("()=>{let b=manifest.data.book;b.story=3;b.track=4;for(let i=1;i<=3;i++)b.claims['c'+i]=true;lobby.update()}")
 do('start');v=summary('额外任务');save('controlled',v)
 assert not t.locator('[data-do=job0],[data-do=job1],[data-do=job2]').count()
 assert '已匹配主线' in v and '猎隼行动' in v
 t.screenshot(path=dest/'story.jpg')
