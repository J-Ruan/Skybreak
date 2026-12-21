"""Observe text sent to the real HUD. Fixed clock, input pilot plus native keys and clicks."""
import sys,hashlib,json
from pathlib import Path
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
seed=int(sys.argv[2])
r=dict(sha=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),seed=seed,hud=[])
with rig((1280,720)) as (t,js,_):
 t.set_default_timeout(16000)
 def snap(k):
  x=js("""()=>{
    hudWords.length=0;render(.016);
    return {state,panel,at:p.pos.toArray(),time:s.time,lines:hudWords.slice(),caption:Sound.subtitle(),pick:G.counts.pick,
    near:!!s.raid.near,holding:!!s.raid.holding,pack:!!s.raid.packSeen,map:!!s.raid.mapSeen,coach:pref.coach,trigger:fieldGuide.hint(touch()),test:[!!p.supply,p.aim,s.msgT,!!s.driver,s.marker,p.pain]}
  }""")
  r['hud'].append([k,x])
  (out/'timeline.json').write_text(json.dumps(r,ensure_ascii=False))
  print(k,x['state'],round(x['time'],2),x['pick'],x['trigger'],x['caption'],[q for q in x['lines'] if any(w in q for w in ['搜索','背包','地图','接应'])],flush=True)
  t.screenshot(path=out/(k+'.jpg'))
  return x
 def do(k):t.locator('[data-do="'+k+'"]:visible').first.click()
 def key(k):t.keyboard.press(k)
 pilot=Path('src/test_raid_walk.js').read_text()
 js('void (window.walkRoute='+pilot+')')
 js("""()=>{
   window.hudWords=[];
   const text=ctx.fillText.bind(ctx);ctx.fillText=(s,...v)=>{hudWords.push(String(s));return text(s,...v)}
 }""")
 do('start');do('practice');t.click('.scenario summary');t.fill('#seed',str(seed));do('launchRaid');t.wait_for_function("state==='play'")
 r['begin']=js('manifest.data.coins')
 assert not snap('landing')['trigger']
 r['approach']=js("walkRoute({goal:'near',jog:true,stop:true})")
 js("advance8(8)")
 t.keyboard.down('f');js("advance8(20)")
 x=snap('search')
 assert any('搜索' in q for q in x['lines'])
 js("()=>{for(let i=0;i<400&&state==='play';i++)tick(.01)}")
 t.keyboard.up('f');assert js("panel==='pouch'")
 t.locator('.vicinity [data-cell^=n]').first.click();t.click('[data-bag=take]')
 assert js('G.counts.pick>0')
 key('Escape')
 js("""()=>{resetInput();p.yaw+=Math.PI;input.forward=true;for(let i=0;i<115&&state==='play';i++)tick(.01);resetInput();
  for(let i=0;i<500&&state==='play'&&!fieldGuide.hint(false);i++)tick(.01)}""")
 x=snap('bag');assert '按 B' in x['trigger'] and x['trigger'] in x['lines']
 key('p');do('guide');do('help-tips');key('Escape')
 if js("state==='paused'"):key('p')
 x=snap('off');assert not x['coach'] and not x['trigger']
 key('p');do('guide');do('help-tips');key('Escape')
 if js("state==='paused'"):key('p')
 assert snap('on')['coach']
 key('b');t.wait_for_selector('#pouch[open]');key('Escape');js('advance8(8)')
 x=snap('map');assert x['pack'] and '按 M' in x['trigger'] and x['trigger'] in x['lines']
 key('m');assert js("panel==='chart'");key('Escape');js('advance8(8)')
 x=snap('done');assert x['map'] and not x['trigger']
 r['escape']=js("walkRoute({goal:'normal',jog:true,heal:true,stop:true})")
 js("advance8(8)")
 x=snap('zone');assert x['near'] and not x['trigger']
 t.keyboard.down('f');js("advance8(38)");t.keyboard.up('f')
 x=snap('hold');assert x['holding'] and not x['trigger'] and any('接应中' in q for q in x['lines'])
 t.keyboard.down('w');js('advance8(175)');t.keyboard.up('w')
 x=snap('cancel');assert not x['holding'] and not x['trigger']
 assert js('manifest.data.coins')==r['begin']
