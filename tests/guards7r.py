"""Layout stress test. Fixed game clock, real DOM, touch and arrow events.
Supply a fresh output path. All profiles are anonymous."""
import sys,json,hashlib
from pathlib import Path
from rig8 import rig,root
sys.path.insert(0,'docs/handoff/beta-7-revision')
from probe import BUTTON,TEXT,visible,move
out=Path(sys.argv[1]);out.mkdir(parents=True)
game=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
keys='fire reload skill aim use'.split()
def selector(k):return '[data-move='+k+']'
def good(b):return visible(b) and min(b['rect'][2:])>=43.99
def dist(a,b):return max(abs(x-y) for x,y in zip(a,b))
report=dict(html=hashlib.sha256(game.read_bytes()).hexdigest(),edits=[],rows=[],failures=[])
def dump():(out/'data.json').write_text(json.dumps(report,ensure_ascii=False))
def check(v,condition):
 if not condition:report['failures'].append(v);print('FAIL',v,flush=True)
def assets():return js("()=>{const d=manifest.data;return [d.stock,d.coins,d.kit,d.insured,d.book.xp,d.operator,pref.volume,pref.music,pref.voice]}")
def button(k):return js(BUTTON,selector(k))
def edit(k):t.tap('[data-edit='+k+']')
def tap(k):t.tap('[data-do='+k+']')
with rig((844,390),True,game) as (t,js,_):
 report['initial']=assets()
 tap('settings');tap('layout')
 # Exercise the real editor. Find free *displayed* space via a grid search,
 # then verify actual position, persistence and independent DOM hit tests.
 for key in keys:
  a=button(key)
  target=js("""k=>{
   const r=touchPlan.compute(touchPlan.read('landscape')),q=r.points[k];
   const other=[...document.querySelectorAll('#layout7 .placed7')].filter(x=>x.dataset.move!==k).map(x=>x.getBoundingClientRect());
   for(let x=158;x<710;x+=8)for(let y=100;y<315;y+=8){
    const p={...q,x:x-r.left,y:y-r.top};
    if(r.reason(k,p)||r.reason(k,{...p,x:p.x+5}))continue;
    if(other.every(b=>Math.abs(x-b.left-b.width/2)>q.w+10||Math.abs(y-b.top-b.height/2)>q.h+10))return [x,y]
   }
   throw Error('no available position for '+k)
  }""",key)
  note=move(t,key,*target);b=button(key)
  t.locator(selector(key)).focus();t.keyboard.press('ArrowRight');c=button(key)
  edit('undo');d=button(key)
  item=dict(key=key,before=a,target=target,moved=b,right=c,undo=d,note=note)
  report['edits'].append(item);dump()
  check(key,all(map(good,[a,b,c,d])) and dist(target,b['center'])<1 and dist([target[0]+5,target[1]],c['center'])<1 and dist(d['center'],target)<1)
 edit('save');js('manifest.flush()');saved=report['saved']=js('pref.layout7')
 tap('layout');reopened=report['reopened']={k:button(k) for k in keys}
 for e in report['edits']:check('reopen '+e['key'],dist(reopened[e['key']]['center'],e['target'])<1)
 edit('reset')
 # Approach the exact warning edge from outside. One arrow crosses the boundary.
 edge=js("""()=>{
   const r=touchPlan.compute({hand:'right',size:1,positions:{}}),z=r.guards.find(b=>b.label==='警告字幕');
   return [r.left+z.x+(z.w+r.unit)/2+4,r.top+z.y]
 }""")
 note=move(t,'fire',*edge);pos=button('fire')
 t.locator(selector('fire')).focus();t.keyboard.press('ArrowLeft')
 rejected=button('fire')
 report['edge']=[edge,note,pos,rejected,t.inner_text('#layout7 output')]
 check('edge',dist(edge,pos['center'])<1 and dist(pos['center'],rejected['center'])<.1 and '撤回' in report['edge'][-1])
 edit('cancel');check('cancel',saved==js('pref.layout7'))
 tap('back')
 t.reload();t.tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
 js('async()=>{await manifest.refresh();pref.quality="low";await prepare();resize()}')
 report['after']=assets();check('assets',report['initial']==report['after'])
 check('persist',saved==js('pref.layout7'));dump()
 js(Path('tests/fixtures4.js').read_text())
 js("""()=>{const m=boot4(43);Sound.set(0,0,0);Sound.stopRadio();signal4(m,0,4.95);m.step(.01);render(.01)}""")
 def measure(tag):
  lines=js(TEXT)
  hits=[x for x in lines if '最后五秒' in x['text'] or ' / ' in x['text']]
  # Check the painted mini-map, status clock and real action string, in
  # addition to the original alert and ammunition glyphs.
  zones=js('''()=>{
    const {radar:q}=touchPlan.caption(),sc=instrumentScale(W,H),w=(W<H?282:408)*sc;
    const blocked=[],bounds={map:[q.x,q.y,q.size,q.size],clock:[W/2-w/2,13*sc,w,65*sc]};
    for(const e of $$('#overlay button,#pad')){
     const r=e.getBoundingClientRect(),css=getComputedStyle(e);
     if(!r.width||!r.height||css.visibility==='hidden'||css.opacity==='0')continue;
     for(const [k,[x,y,a,b]] of Object.entries(bounds))
      if(r.left<x+a&&r.right>x&&r.top<y+b&&r.bottom>y)blocked.push([k,e.dataset.touch||e.dataset.key||e.id||e.dataset.do])
    }
    return {bounds,blocked}
  }''')
  hint=[l for l in lines if '靠近干扰器' in l['text']]
  check(tag+' hint',len(hint)==1 and not hint[0]['hits'])
  check(tag+' instruments',not zones['blocked'])
  report.setdefault('protected',{})[tag]=dict(zones=zones,hint=hint)
  active={}
  for k in keys:
   s={'use':'#commands9 [data-key=KeyF]','skill':'#ability'}.get(k,'[data-touch='+k+']')
   if t.locator(s).count() and t.locator(s).is_visible():active[k]=js(BUTTON,s)
  check(tag+' HUD',any('最后五秒' in x['text'] for x in hits) and not any(x['hits'] for x in hits))
  check(tag+' active','fire' in active and all(map(good,active.values())))
  return active,hits
 report['game'],report['hud']=measure('reopen')
 for k,v in report['game'].items():check('play '+k,dist(v['center'],reopened[k]['center'])<1)
 for w,h in [(320,568),(360,800),(390,844),(568,320),(844,390),(768,1024),(1280,720),(1366,768),(1920,1080)]:
  t.set_viewport_size(dict(width=w,height=h));t.wait_for_timeout(180)
  for hand in ['left','right']:
   variants=[(1,1,.9,False)]
   if w in (844,568):variants+=[(.9,1.2,.45,False),(1.15,1.4,1,False),(1.15,1.4,1,True),(.9,1,.45,True),(1,1.2,.45,True)]
   for size,caption,alpha,cut in variants:
    tag=f'{w}-{hand}-{size}-{int(cut)}'
    row=dict(tag=tag,viewport=[w,h],hand=hand,size=size,caption=caption,alpha=alpha,insets=[8,14,12,26] if cut else [0]*4)
    r=row['plan']=js("""v=>{
      const dir=innerWidth<innerHeight?'portrait':'landscape';
      ['north','east','south','west'].forEach((k,i)=>document.documentElement.style.setProperty('--'+k,v.insets[i]+'px'));
      pref.layout7={[dir]:{hand:v.hand,size:v.size,alpha:v.alpha}};
      pref.simple=true;pref.captionSize=v.caption;pref.opaque=v.alpha===1;
      touchPlan.mark();resize();render(.01);
      const r=touchPlan.compute(touchPlan.read(dir));
      return [r.left,r.top,r.w,r.h,r.unit,r.caption]
    }""",row)
    row['play'],row['hud']=measure(tag)
    if w in (320,568,844) and (size==1 or cut and size>1):t.screenshot(path=out/(tag+'.png'))
    js('touchPlan.open()')
    row['editor']={k:button(k) for k in keys}
    row['bar']={k:js(BUTTON,'[data-edit='+k+']') for k in 'save cancel hand size alpha reset'.split()}
    check(tag+' tools',all(map(good,row['bar'].values())))
    check(tag+' key',all(map(good,row['editor'].values())))
    for k,v in row['play'].items():check(tag+' align '+k,dist(v['center'],row['editor'][k]['center'])<1)
    if cut and size>1:t.screenshot(path=out/(tag+'-editor.png'))
    edit('cancel');report['rows'].append(row);dump()
  print(w,len(report['rows']),len(report['failures']),flush=True)
assert not report['failures'],report['failures']
