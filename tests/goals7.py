"""Anonymous fixtures only. Verify the current archive chapter, real pose actions and sampled UI colors."""
from rig8 import rig,root
import sys,hashlib,json
from pathlib import Path
out=Path(sys.argv[1]);out.mkdir(parents=True)
data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
with rig((1366,768),True) as (t,js,_):
 js("""async()=>{
   for(let i=0;i<10;i++){
     lobby.frame(performance.now()+1000);
     await new Promise(r=>setTimeout(r,130));
     if(front.classList.contains('live')&&!portraits.pending.size&&i)break
   }
   await manifest.refresh();lobby.update();
   window.org7=structuredClone(manifest.data);
   window.info7=()=>({task:$('#identity .next7')?.textContent,attention:$('#identity .signal7')?.textContent,
     coins:manifest.data.coins,op:manifest.data.operator,stock:manifest.data.stock.length,story:manifest.data.book.story,
     caption:Sound.subtitle(),coach:pref.coach,panel,state})
 }""")
 def row(k):
  x=js('info7()');data[k]=x;print(k,x,flush=True)
  t.screenshot(path=out/(k+'.jpg'),quality=93)
  (out/'cases.json').write_text(json.dumps(data,ensure_ascii=False));return x
 def tap(k):t.locator('[data-do="'+k+'"]:visible').first.tap()
 row('fresh')
 for k in ['turn','inspect','portrait','reset']:
  t.tap('#pose [data-base='+k+']')
  js("""()=>{for(let i=0;i<4;i++)lobby.frame(performance.now()+2000+i*60)}""")
  row(k)
 tap('skipWarmup');assert not row('skip')['coach']
 tap('guide');tap('showWarmup');assert row('restored')['coach']
 tap('d7:fold');row('fold');tap('d7:fold')
 js("()=>{const b=manifest.data.book;b.story=3;b.track=4;for(let i=1;i<=3;i++)b.claims['c'+i]=true;lobby.update()}")
 assert '3/6' in row('story')['task']
 js("()=>{const b=manifest.data.book;b.story=6;b.track=0;lobby.update()}")
 x=row('complete');assert '待领取' in x['attention'] and '恢复通航' in x['task']
 js("()=>{const d=manifest.data;d.inbox=[makeItem('aid')];lobby.update()}")
 assert '待接收' in row('inbox')['attention']
 js("()=>{const d=manifest.data;d.inbox=[];d.stock=Array.from({length:d.capacity},()=>makeItem('aid'));lobby.update()}")
 assert '仓库已满' in row('full')['attention']
 tap('attention');row('attention');t.keyboard.press('Escape')
 js("()=>{Object.assign(manifest.data,structuredClone(org7));lobby.update()}")
 data['colors']=js("""()=>{
  const rows=[];
  for(const s of ['#start','#ruleSummary','#pose button','#navigation button','.signal7','#modes button','.next7 p','#warmup b']){
    const e=$(s);if(!e)continue;const st=getComputedStyle(e);
    rows.push([s,st.color,st.backgroundColor,st.backgroundImage,st.fontSize])
  }return rows
 }""")
 row('restoredBase')
