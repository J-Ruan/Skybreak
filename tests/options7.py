"""UI preview channel isolation, persisted editor coordinates, independent orientation settings."""
from rig8 import rig,root
from pathlib import Path
from hashlib import sha256
import json,sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
src=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
data={'html':sha256(src.read_bytes()).hexdigest()}
with rig((844,390),True,src) as (t,js,_):
 t.set_default_timeout(13000)
 def tap(action):t.locator('[data-do="'+action+'"]:visible').first.tap()
 def edit(action):t.tap('[data-edit='+action+']')
 def read():return js("()=>({items:manifest.data.stock,coins:manifest.data.coins,operator:manifest.data.operator,xp:manifest.data.book.xp,kit:manifest.data.kit,insured:manifest.data.insured})")
 def rec(name,x):
  data[name]=x
  print(name,str(x)[:130],flush=True)
  (out/'options.json').write_text(json.dumps(data,ensure_ascii=False))
 def drag(sel,dx,dy):
  box=t.locator(sel).bounding_box()
  x=box['x']+box['width']/2;y=box['y']+box['height']/2
  t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+dx,y+dy,steps=3);t.mouse.up()
 rec('before',read());tap('settings')
 js("()=>{window.events7=[];Sound.audit(x=>events7.push(x))}")
 for i in ['left','right','voice']:
  tap('try-'+i)
  r=js("[Sound.audition(),Sound.subtitle(),Sound.stats().queued,events7.length,$('#audition').textContent]")
  rec(i,r)
  tap('try-stop');assert not js('Sound.audition()')
 t.tap('[data-opt=mute]');tap('try-voice')
 rec('muted',js("[Sound.audition(),pref.mute,events7,Sound.stats().queued,$('#audition').textContent]"))
 tap('reset-audio');assert not js('pref.mute')
 t.select_option('[data-opt=captionSize]','1.4')
 t.tap('[data-opt=opaque]');t.tap('[data-opt=simple]')
 t.screenshot(path=out/'sample.jpg')
 tap('layout');rec('initial',js("touchPlan.compute(touchPlan.read('landscape'))"))
 edit('hand');edit('alpha');edit('size');t.screenshot(path=out/'edit.jpg')
 drag('[data-move=fire]',0,-58);rec('blocked',t.inner_text('#layout7 output'))
 drag('[data-move=fire]',150,-60);rec('moved',t.inner_text('#layout7 output'))
 edit('undo');edit('cancel');rec('cancel',js("pref.layout7"))
 tap('layout');edit('hand');edit('alpha');drag('[data-move=fire]',135,-35)
 rec('move',t.inner_text('#layout7 output'));edit('save')
 js("manifest.flush()");rec('saved',js("pref.layout7"))
 t.set_viewport_size(dict(width=390,height=844));t.wait_for_timeout(160)
 tap('layout');drag('[data-move=skill]',500,-295);t.screenshot(path=out/'edge.jpg')
 rec('clamp',t.inner_text('#layout7 output'))
 edit('reset');edit('save');js("manifest.flush()")
 tap('back')
 t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
 js("manifest.refresh()");rec('restored',js("[pref.layout7,pref.captionSize,pref.simple,pref.opaque]"))
 rec('after',read())
 rec('extreme',js("""()=>{pref.layout7={portrait:{alpha:-8,size:90,hand:'invalid',positions:{fire:[9,-77],use:[.5,.5]}}};const v=touchPlan.read('portrait');return [v,touchPlan.compute(v)]}"""))
assert all(data[k][:4]==[True,'',0,0]for k in ('left','right','voice'))
assert data['muted'][:4]==[False,True,[],0]
assert data['before']==data['after'] and not data['cancel']
assert data['saved']['landscape']==data['restored'][0]['landscape'] and data['restored'][1:]==[1.4,True,True]
assert 'fire' in data['saved']['landscape']['positions'] and '撤回' in data['blocked']
assert data['extreme'][1]['invalid'] and data['extreme'][0]['alpha']==.4
