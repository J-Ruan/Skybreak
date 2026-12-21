"""A new browser profile, old preference writer, new reader, real UI cancellation.
Compare archive payload incl. legal sibling, orientation and read-only safeguards."""
import sys,hashlib,json
from pathlib import Path
from rig8 import sync_playwright,which,root
sys.path.insert(0,'docs/handoff/beta-7-revision')
from probe import move,BUTTON,TEXT,clear,visible
out=Path(sys.argv[1]);out.mkdir(parents=True)
old=Path(sys.argv[2])
new=Path(sys.argv[3]) if len(sys.argv)>3 else root/'Skybreak.html'
report=dict(old=hashlib.sha256(old.read_bytes()).hexdigest(),new=hashlib.sha256(new.read_bytes()).hexdigest())
def save():(out/'record.json').write_text(json.dumps(report,ensure_ascii=False))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 c=b.new_context(offline=True,has_touch=True,viewport=dict(width=844,height=390))
 src=old;url='https://anon.test/'
 c.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=src.read_bytes()))
 t=c.new_page();js=t.evaluate;t.set_default_timeout(90000)
 err=report['errors']=[];t.on('pageerror',lambda e:err.append(str(e)))
 def enter():
  t.goto(url);t.tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
  js('manifest.refresh()')
 def tap(k):t.tap('[data-do='+k+']')
 def edit(k):t.tap('[data-edit='+k+']')
 def archive():return js("archive.parse(localStorage.getItem(manifest.key))")
 def snap():return js("touchPlan.compute(touchPlan.read('landscape'))")
 enter();tap('settings');tap('layout')
 report['moves']=[move(t,*a) for a in [('fire',394,115),('reload',450,115),('aim',605,182)]]
 edit('save');js('manifest.flush()')
 t.set_viewport_size(dict(width=390,height=844));t.wait_for_timeout(420)
 tap('layout');edit('hand');edit('save');js('manifest.flush()')
 oldsave=report['oldsave']=archive();save()
 t.set_viewport_size(dict(width=844,height=390))
 src=new;enter()
 def invariant(d):return [d[k] for k in ('coins','book','kit','insured','operator','stock','inbox','workshop','settings')]
 report['first']=snap()
 tap('settings');tap('layout');t.screenshot(path=out/'preview.png')
 report['preview']=t.inner_text('#layout7 output')
 t.set_viewport_size(dict(width=390,height=844));t.wait_for_timeout(550)
 report['portrait']=js("touchPlan.read('portrait')")
 t.set_viewport_size(dict(width=844,height=390));t.wait_for_timeout(550)
 edit('cancel');js('manifest.flush()')
 report['cancel']=archive();save()
 assert invariant(oldsave)==invariant(report['cancel'])
 # Reimport via the same validator, backup and lock used in the archive panel.
 js('async v=>{await manifest.restore(manifest.preview(archive.pack(v)),manifest.data.rev)}',oldsave)
 report['reimport']=snap();report['restored']=archive()
 assert invariant(oldsave)==invariant(report['restored'])
 assert report['first']==report['reimport']
 assert set(report['first']['rejected'])=={'fire','reload'}
 assert report['portrait']['hand']=='left'
 tap('layout');edit('save');js('manifest.flush()')
 repaired=report['repaired']=archive();save()
 original=oldsave['settings']['layout7'];now=repaired['settings']['layout7']
 assert now['portrait']==original['portrait'] and now['landscape']['positions']=={'aim':original['landscape']['positions']['aim']}
 assert all(repaired['settings'][k]==v for k,v in oldsave['settings'].items() if k!='layout7')
 assert invariant(repaired)[:-1]==invariant(oldsave)[:-1]
 enter();report['stable']=snap()
 assert not report['stable']['invalid'] and report['first']['points']==report['stable']['points']
 js("""async()=>{
  const clone=structuredClone(manifest.data);
  Object.assign(clone.settings.layout7.landscape,{hand:'?',size:9,alpha:-2,positions:{use:[1,-3],fire:[.5,.5],aim:['4','x'],skill:null,reload:[.55,.33,0]}});
  await manifest.restore(manifest.preview(archive.pack(clone)),manifest.data.rev)
 }""")
 report['badValue']=js("touchPlan.read('landscape')");report['badPlan']=snap();save()
 assert report['badValue']==dict(hand='right',size=1,alpha=.4,positions={'fire':[.5,.5]})
 assert report['badPlan']['invalid']
 future=js("""()=>{
  const v={...manifest.data,schemaVersion:99};
  const str=JSON.stringify(v);localStorage.setItem(manifest.key,str);return str
 }""")
 enter()
 report['readonly']=js("""async()=>{
    const blocked=manifest.blocked,status=manifest.status();
    manifest.preferences();await manifest.flush();
    return {blocked,status,raw:localStorage.getItem(manifest.key)}
 }""")
 save();assert report['readonly']['blocked'] and report['readonly']['raw']==future and not err
 print(report['preview'],report['readonly']['status'],flush=True)
 b.close()
