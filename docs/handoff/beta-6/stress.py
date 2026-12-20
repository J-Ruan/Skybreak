"""Beta 5 practice fixtures, run at checkout root. Only writes a new JSON file."""
from pathlib import Path
import argparse,hashlib,json,sys
sys.path.insert(0,str(Path.cwd()/"tests"))
from rig8 import rig,root
sys.path.insert(0,str(Path.cwd()/"docs/handoff/beta-5"))
from boundary import SETUP

EXTRA="""()=>{
  const rows={};
  prep5(false);
  const m=s.match,me=m.me,bot=m.players[1],q=case5;
  const balances=[];
  for(const key of ['light','rifle','shell','precision','belt','aid','wrap','case']){
    const cap=catalog[key].stack;
    for(const free of [false,true])for(const gap of [1,cap-1])for(const n of [1,cap]){
      G.bag.fill(null);
      for(let i=0;i<G.bag.length-(free?1:0);i++)G.bag[i]=makeItem('dot');
      G.bag[0]=makeItem(key,cap-gap);q.items=[makeItem(key,n)];refreshGear();
      const snap=()=>[reserveOf(key),reserveOf(key,q.items),G.kg,burden()];
      const before=snap(),ok=m.take(me,q),after=snap(),twice=m.take(me,q);
      const final=snap();
      balances.push({key,cap,gap,n,free,ok,twice,before,after,final})
    }
  }
  rows.balances=balances;
  // A normal AI item transaction, then actual heal planning and consumption.
  keep4(m,[bot,me]);bot.air=0;bot.actor.hidden=false;
  place4(bot,q.pos.clone().add(point9(.4,.5)));
  place4(me,q.pos.clone().add(point9(0,-80)));
  q.items=[makeItem('w7'),makeItem('v5'),makeItem('h3'),makeItem('case',2)];
  if(!m.take(bot,q))throw Error('loot');
  bot.hp=bot.actor.hp=40;
  const mass=()=>({hp:bot.hp,kg:+bot.kg.toFixed(4),actual:+burden('kg',bot.bag,bot.slots).toFixed(4),drag:bot.drag,medicine:reserveOf('case',bot.bag)});
  const before=mass();
  m.goal(bot,()=>.5);
  if(!bot.heal)throw Error('heal');
  const duration=bot.heal-s.time;
  for(let i=0;i<Math.ceil(duration*100)+1;i++)step4(1);
  rows.load={before,after:mass(),duration};
  // Slow idle listener moves along a 2 m segment in 550 ms. No line of sight.
  rows.moving=[];
  for(const start of [12,14])for(const stop of [12,14]){
    const w=point9(0,0),a=m.players[1];
    s.time+=1;
    place4(me,w);place4(a,point9(0,start),0);
    Object.assign(a,{focus:null,source:null,expire:0,memory:null,heard:m.soundSerial,sense:0,lod:2});
    sense9(m,a,()=>0);
    const heard=[];m.audit=(event,u,id)=>{if(u===a&&event==='heard')heard.push(id)};
    m.noise(me.pos,13);
    const emitted=m.soundSerial;
    for(let i=1;i<=55;i++){
      place4(a,point9(0,start+(stop-start)*i/55),0);
      s.time+=.01;
      if(i%5===0)sense9(m,a,()=>0)
    }
    const once=heard.includes(emitted);
    s.time+=.56;sense9(m,a,()=>0);
    rows.moving.push({start,stop,once,n:heard.filter(id=>id===emitted).length,focus:a.focus?.id??null})
  }
  rows.serial=[];
  for(const n of [1,8,64,128,129]){
    const u=bot;
    s.time+=1;place4(me,point9(0,0));place4(u,point9(0,10),0);
    Object.assign(u,{heard:m.soundSerial,sense:0,lod:2});
    const heard=[];m.audit=(event,v,id)=>{if(event==='heard'&&v===u)heard.push(id)};
    for(let j=0;j<n;j++)m.noise(me.pos,32);
    s.time+=.60;sense9(m,u,()=>0);
    u.sense=0;sense9(m,u,()=>0);
    rows.serial.push({sent:n,seen:heard.length,unique:new Set(heard).size,focus:u.focus?.id??null})
  }
  return rows
}"""

DOOR="""()=>{
  prep5(true);
  const m=s.match,d=m.world.doors[0],b=d.b;
  keep4(m,[m.me,m.players[1]]);
  place4(m.me,point9(b.x,b.z+1.65));
  G.bag.fill(null);G.bag[0]=makeItem('light',24);refreshGear();
  m.discard(0);
  const q=m.sites.at(-1);
  for(let i=0;i<G.bag.length;i++)G.bag[i]=makeItem('dot');
  G.bag[0]=makeItem('light',177);refreshGear();
  window.testDoor=()=>[m.door===d,m.near===q,!!b.off,!!m.used,s.msg,reserveOf('light'),q.items.length];
  step4(1);return testDoor()
}"""

def run():
    with rig((800,450)) as (page,js,_):
        js(Path("tests/fixtures4.js").read_text())
        js(SETUP)
        d=js(EXTRA)
        d["html"]=hashlib.sha256((root/"Skybreak.html").read_bytes()).hexdigest()
        for r in d["balances"]:
            assert r["ok"]==(r["free"] or r["n"]<=r["gap"]) and not r["twice"],r
            a,b,c=r["before"],r["after"],r["final"]
            assert sum(a[:2])==sum(b[:2]) and b==c and abs(c[2]-c[3])<.00001,r
        d['door']=[js(DOOR)]
        for i in range(3):
            page.keyboard.down("f")
            js("step4(1)")
            d['door'].append(js('testDoor()'))
            page.keyboard.up("f")
            js("step4(2)")
        js("G.bag[17]=null;refreshGear()")
        for i in range(2):
            page.keyboard.down("f")
            js("step4(1)")
            d['door'].append(js('testDoor()'))
            page.keyboard.up("f")
            js("step4(2)")
        return d

if __name__=="__main__":
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out",type=Path,required=True)
    args=ap.parse_args()
    if args.out.exists():ap.error("choose a new path")
    data=run()
    args.out.parent.mkdir(parents=True,exist_ok=True)
    with args.out.open("x") as f:json.dump(data,f,ensure_ascii=False,indent=1)
    print(len(data.pop('balances')),data)
