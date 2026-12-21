"""Cold native document. Only count events, never change a game function."""
import hashlib,json,sys
from pathlib import Path
from rig8 import sync_playwright,which,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
content=(root/'Skybreak.html').read_bytes()
r=dict(html=hashlib.sha256(content).hexdigest(),runs=[])
url='https://cold.test/'
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 for method in ['mouse','touch','Enter','Space','double']:
  t=b.new_page(offline=True,viewport=dict(width=844,height=390),has_touch=method=='touch')
  req=[];errors=[]
  t.on('request',lambda q:req.append(q.url[:90]) if q.url!=url and not q.url.startswith(('blob:','data:')) else None)
  t.on('pageerror',lambda e:errors.append(e.stack))
  t.route(url,lambda q:q.fulfill(content_type='text/html;charset=utf-8',body=content))
  t.add_init_script("""(()=>{
    const log=window.traceIntro={writes:0,sources:0,locks:0,loops:0,enters:0,inputs:[]};
    const hook=(o,k,name)=>{const fn=o[k];if(fn)o[k]=function(...args){log[name]++;return fn.apply(this,args)}};
    hook(Storage.prototype,'setItem','writes');
    hook(AudioScheduledSourceNode.prototype,'start','sources');
    hook(Element.prototype,'requestPointerLock','locks');
    const raf=requestAnimationFrame;let main;
    window.requestAnimationFrame=fn=>{
     if(fn.name==='loop'&&!main){log.loops++;main=fn}
     return raf(fn)
    };
    for(const k of ['click','keydown','pointerdown'])addEventListener(k,e=>log.inputs.push([e.timeStamp,k,e.key,e.target.id,e.isTrusted]),true);
    new MutationObserver(list=>{for(const v of list)for(const n of v.removedNodes)if(n.id==='introGate')log.enters++}).observe(document,{childList:true,subtree:true})
  })()""")
  t.goto(url);t.wait_for_selector('#enterGame');t.wait_for_timeout(550)
  before=t.evaluate("({...traceIntro,inert:front.inert,logo:$('#enterGame').innerText,storage:localStorage.length,live,lock:!!document.pointerLockElement})")
  assert before['inert'] and before['logo'].strip()=='进入游戏'
  assert not any(before[k] for k in ['writes','storage','sources','locks','loops','enters','live','lock'])
  assert not req and not errors
  if method=='mouse':t.click('#enterGame')
  elif method=='touch':t.tap('#enterGame')
  elif method=='double':t.dblclick('#enterGame')
  else:t.keyboard.press(method)
  t.wait_for_selector('#introGate',state='detached')
  t.wait_for_selector('#front.live',timeout=90000)
  after=t.evaluate("({...traceIntro,state,menuMode,inert:front.inert,live3D:!!lobby.view?.actor,panel,locked:!!document.pointerLockElement})")
  print(method,after,flush=True)
  r['runs'].append(dict(method=method,before=before,after=after,requests=req,errors=errors))
  (out/'cold.json').write_text(json.dumps(r,ensure_ascii=False))
  assert after['enters']==after['loops']==1 and after['state']=='menu' and after['menuMode']=='raid' and after['live3D']
  assert not any(after[k]for k in ('inert','panel','locked')) and not req and not errors
  t.close()
 b.close()
