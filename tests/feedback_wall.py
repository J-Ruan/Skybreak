"""Controlled low cover, fresh seeded inputs. The modified barrier exists only in this page."""
from rig8 import rig,root
import json,hashlib
with rig((800,450),auto=False) as (t,js,_):
 t.add_init_script('window.seed3=41;Math.random=()=>((seed3=Math.imul(1664525,seed3)+1013904223>>>0)/4294967296)')
 t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
 data=js("""async()=>{
  pref.mute=true;pref.assist=false;pref.quality='low';await manifest.refresh();await prepare();resize();
  front.hidden=true;overlay.hidden=false;state='play';resetGame('range',{practice:true,id:2,seed:41,cfg:{}});
  const results=[],labels=[],fixture={pos:new V(0,1.72,8.1),type:'bag'};
  indexLoot(fixture);
  const shooter=new V(0,1.72,6);
  function run(shake,action){
    pref.shake=shake;s.time=0;s.lab.cover=2;resetLab();
    Object.assign(labWorld.barrier,{h:1.55,z:9,w:2,d:.1});
    advance8(68);input.aim=true;advance8(60);
    if(action==='moving'){input.right=true;advance8(8)}
    if(action==='landing'){jump();advance8(10);for(let i=0;i<150&&!p.ground;i++)advance8(1)}
    if(action==='left'||action==='right'||action==='crouch'){
      if(action==='crouch')toggleCrouch();
      input[action==='left'?'leanL':'leanR']=true;advance8(46)
    }
    const ai=fleet.visible(shooter),loot=chooseLoot()===fixture;
    camera.fov=67;const gap=sightGap(400),eye=p.eye.toArray(),flight=[];
    const push=flights.push;flights.push=function(f){flight.push([f.pos.toArray(),f.vel.toArray()]);return push.call(this,f)};
    seed3=41;p.shot=true;advance8(12);delete flights.push;
    if(!flight.length||ai!==(action!=='crouch')||loot!==ai)throw Error(JSON.stringify({action,ai,eye,loot,flight}));
    return {action,eye,ai,loot,gap,flight,marks:s.lab.marks,hpLoss:s.lab.total}
  }
  for(const action of ['moving','landing','left','right','crouch']){
    const off=run(false,action),on=run(true,action);
    if(JSON.stringify(off)!==JSON.stringify(on))throw Error(JSON.stringify({off,on}));
    results.push({off,on})
  }
  for(const cleanHUD of [false,true]){
    s.lab.cleanHUD=cleanHUD;s.lab.cover=0;resetLab();advance8(70);
    p.safe=0;hurt(5,p.pos.clone().add(new V(5,0,0)));advance8(70);playerLanding(12);
    const fill=ctx.fillText,drawn=[];
    ctx.fillText=function(label,...args){if(String(label).includes('坠落'))drawn.push(label);return fill.call(this,label,...args)};
    drawHUD();ctx.fillText=fill;
    if(drawn.length!==1||drawn[0].includes('20')===cleanHUD)throw Error(JSON.stringify(drawn));
    labels.push([cleanHUD,...drawn])
  }
  return {results,labels}
 }""")
 data['html']=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()
 print('PASS',data['labels'],[q['on']['hpLoss'] for q in data['results']])
 (root.parent/'test-output'/'wall.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
