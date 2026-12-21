"""Observed instrument paths and CSS hit tests, including each active bar.
Only the fixture state is injected. Measurements come from the real draw call."""
from rig8 import rig,root
from pathlib import Path
import hashlib,sys,json
out=Path(sys.argv[1]);out.mkdir(parents=True)
game=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
views=[(320,568),(568,320),(844,390),(360,800),(390,844),(768,1024),(1280,720),(1366,768),(1920,1080)]
sample="""([hand,size,alpha,caption,cut,custom])=>{
 const portrait=innerWidth<innerHeight,dir=portrait?'portrait':'landscape';
 const m=[8,14,12,26];['north','east','south','west'].forEach((k,i)=>document.documentElement.style.setProperty('--'+k,cut*m[i]+'px'));
 pref.layout7={[dir]:{hand,size,alpha,positions:custom?{aim:[.72,.45],fire:[.5,.5],reload:[.33,.39]}:{}}};
 pref.simple=!!cut;pref.captionSize=caption;pref.opaque=!!cut;
 touchPlan.mark();
 const scan=stable=>{
  const a=ctx,v=a.canvas.getBoundingClientRect(),sx=v.width/a.canvas.width,sy=v.height/a.canvas.height;
  const maps=[],texts=[],old={};let current=null,depth=0,clipped;
  function hook(name,read){const fn=a[name];old[name]=fn;a[name]=function(...args){read(...args);return fn.apply(a,args)}}
  function xy(x,y){const p=a.getTransform().transformPoint({x,y});return [v.left+p.x*sx,v.top+p.y*sy]}
  hook('beginPath',()=>current=null);
  hook('arc',(x,y,r,f,l)=>{if(Math.abs(l-f)>6.28)current=['circle',...xy(x,y),Math.hypot(a.getTransform().a,a.getTransform().b)*r*sx]});
  hook('rect',(x,y,w,h)=>current=['square',...xy(x,y),...xy(x+w,y+h)]);
  hook('save',()=>depth++);hook('restore',()=>{if(depth===clipped)clipped=null;depth--});
  hook('clip',()=>{if(current){maps.push(current);clipped=depth}});
  hook('fillText',(str,x,y)=>{
    if(clipped!=null||a.globalAlpha<.04)return;
    const b=a.measureText(str),l=xy(x-b.actualBoundingBoxLeft,y-b.actualBoundingBoxAscent),r=xy(x+b.actualBoundingBoxRight,y+b.actualBoundingBoxDescent);
    texts.push([String(str),...l,...r])
  });
  try{drawHUD();portUI.draw()}finally{for(const name in old)delete a[name]}
  const errors=[],buttons=[],covered=[];
  const id=e=>e?.dataset?.touch||e?.dataset?.key||e?.dataset?.car||e?.dataset?.do||e?.id;
  for(const el of $$('#overlay button,#pad')){
    const {left:x,top:y,right:u,bottom:z,width:w,height:h}=el.getBoundingClientRect();
    if(!w||!h||getComputedStyle(el).visibility!=='visible')continue;
    const key=id(el),min=['fire','aim','use','KeyF'].includes(key)?44:32;
    if(Math.min(w,h)<min-.01||x<-.1||y<-.1||u>innerWidth+.1||z>innerHeight+.1)errors.push(['bounds',key]);
    for(const [dx,dy] of [[w/2,h/2],[3,h/2],[w-3,h/2],[w/2,3],[w/2,h-3]]){
      const hit=document.elementFromPoint(x+dx,y+dy);
      if(!el.contains(hit))errors.push(['point',key,id(hit)])
    }
    for(const [tag,a,b,c,d] of buttons)if(a<u&&b<z&&x<c&&y<d)errors.push(['collision',key,tag]);
    for(const [tag,a,b,c,d] of texts)if(a<u&&b<z&&x<c&&y<d)covered.push([tag,key]);
    buttons.push([key,x,y,u,z])
  }
  for(let i=0;i<texts.length;i++){
    const [name,x,y,u,z]=texts[i];
    if(x<0||y<0||u>innerWidth||z>innerHeight)errors.push(['text-bounds',name]);
    for(const [tag,a,b,c,d] of texts.slice(i+1))
      if(a<u&&b<z&&x<c&&y<d)errors.push(['text-crossing',tag,name])
  }
  if(maps.length!==(s.lab?0:1))errors.push(['count',maps.length]);
  let samples=0;
  for(const [shape,x,y,r,b] of maps){
    const circle=shape==='circle',L=circle?x-r:x,U=circle?y-r:y,R=circle?x+r:r,D=circle?y+r:b;
    if(L<0||U<0||R>innerWidth||D>innerHeight||R-L<43)errors.push(['map-bounds',L,U,R,D]);
    for(const [key,l,t,a,z] of buttons){
      if(circle?Math.hypot(clamp(x,l,a)-x,clamp(y,t,z)-y)<r:l<R&&a>L&&t<D&&z>U)errors.push(['map',key])
    }
    if(stable)for(let i=L;i<=R;i++)for(let j=U;j<=D;j++){
      if(circle&&Math.hypot(i-x,j-y)>r)continue;
      samples++;
      const el=document.elementFromPoint(i,j)?.closest('button,#pad,[data-touch]');
      if(el&&!errors.some(e=>e[0]==='sample'))errors.push(['sample',id(el),i,j])
    }
  }
  return {maps,buttons,covered,errors,samples,texts:stable?texts:null,bar:overlay.dataset.control}
 };
 return [scan(false),scan(true)]
}"""
modes=sys.argv[3:] or 'classic raid range team defuse royale'.split()
data={'html':hashlib.sha256(game.read_bytes()).hexdigest(),'rows':[]}
def save():(out/'hud.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
with rig((844,390),True,game) as (t,js,_):
 for name in ['fixtures4','pilot5']:js(Path('tests/'+name+'.js').read_text())
 for mode in modes:
  t.set_viewport_size(dict(width=844,height=390))
  js("""mode=>{document.body.classList.add('touch');fresh5(mode,{n:mode==='royale'?32:10,seed:41,id:4,contract:0,mod:false,load:[],cfg:{}});advance8(20);render(.02)}""",mode)
  states=['air','walk','drive','observe'] if mode=='royale' else ['walk']
  for phase in states:
   if mode=='royale' and phase=='walk':js('s.match.me.air=0;s.match.me.actor.hidden=false;p.ground=true')
   if phase=='drive':
    js("""()=>{const car=fleet.cars[0];Object.assign(car,{x:222,z:110,yaw:-PI/2});fleet.publish(car);
    place4(s.match.me,fleet.transform(car,-1.62));p.ground=true;advance8(3);input.board=true;advance8(48);input.board=false}""")
    assert js('!!s.driver')
   if phase=='observe':
    js("""()=>{fleet.leave();s.match.me.dead=true;s.match.me.rank=2;s.match.follow(true)}""")
   for w,h in views:
    t.set_viewport_size(dict(width=w,height=h));js('resize()')
    for hand in ['left','right']:
     variants=[[1,.9,1,0,0]]
     if w in (320,568,844):variants+=[[1.15,.4,1.4,1,0],[.9,.63,1.2,0,1]]
     for v in variants:
      row=dict(mode=mode,phase=phase,view=[w,h],hand=hand,variant=v)
      a,b=js(sample,[hand,*v]);row.update(b)
      row['first']={k:a[k] for k in ('maps','errors','covered','bar')}
      if a['buttons']!=b['buttons'] or a['maps']!=b['maps']:row['errors'].append(['unstable'])
      if a['bar']!=phase or b['bar']!=phase:row['errors'].append(['phase',phase])
      data['rows'].append(row)
      if row['errors']:print(mode,phase,w,hand,v[:2],row['errors'][:4],flush=True)
      if w in (320,568,844) and hand=='left' and v[0]==1.15:
       js('render(.02)');t.screenshot(path=out/f'{mode}-{phase}-{w}.jpg',quality=95)
   print('scanned',mode,phase,len(data['rows']),flush=True);save()
  js('home()')
assert len(data['rows'])==30*sum(4 if k=='royale' else 1 for k in modes)
assert not any(r['covered'] or r['first']['covered'] or r['errors'] or r['first']['errors'] for r in data['rows'])
