"""Extra sustained player fire and geometry refresh checks, outside timing runs."""
from listen6 import session, save, pcm
from pathlib import Path
import sys
out=Path(sys.argv[1])
out.mkdir(parents=True)
with session() as (_,js):
    data=js("""async()=>{
      const m=boot4(41),ids=[4,11,12,13,13],ac=listen6(16);
      const seq=await slots6(1500,.01,i=>{
        const index=Math.floor(i/300),k=i%300,id=ids[index];
        s.time=.01*(i+1);
        if(!k){
          m.gun(m.me,id);
          Object.assign(p,{pitch:0,yaw:0,delay:0,swap:0,wall:0,kick:0,finger:0,chain:0,heat:0,burst:0,ground:true});
          if(index===4)burstMode()
        }
        const before=p.ammo[id],carry=p.delay>0?max(0,.01-p.delay):0;
        input.fire=k<210;
        p.delay=max(0,p.delay-.01);tickMagazine(.01);updateHandling(.01);
        flights.length=0;trigger(.01,carry);Sound.update();
        return {id,k,index,ammo:p.ammo[id],delta:before-p.ammo[id],flight:flights.length,rapid:p.rapid}
      });
      return seq
    }""")
    save(out/'belt',data,pcm(js))
for index in range(5):
    rows=[x for x in data['actions'] if x['index']==index]
    shots=[x for x in rows if x['delta']]
    ids=[e['id'] for e in data['events'] if e['type']=='event' and e['kind']=='shot' and rows[0]['clock']<=e['clock']<=rows[-1]['clock']]
    main=[v for v in data['events'] if v['type']=='voice' and v['id'] in ids and v['name'].startswith('report')]
    print(index,rows[0]['id'],rows[0]['rapid'],len(shots),len(ids),len(main),flush=True)
    assert len(shots)>=20 and all(x['delta']==x['flight']==1 for x in shots)
    assert len(shots)==len(ids)==len(main)==len({x['id'] for x in main})

with session() as (_,js):
    data=js("""async()=>{
      resetGame('royale',{practice:true,weather:0,n:32,seed:73});
      const ac=listen6(5),m=s.match,u=m.players[1],car=fleet.cars[0];
      Object.assign(car,{x:222,z:110,yaw:-PI/2});fleet.publish(car);
      let o,at,to;
      return await slots6(200,.02,i=>{
        const test=Math.floor(i/40),k=i%40;
        s.time=.02*(i+1);
        if(!k){
          Sound.quiet();
          if(test<3){
            o=portDamage.list.find(v=>v.type===test);
            at=o.pos.clone();at.z+=1.5;to=o.pos.clone();to.z-=1.5
          }else{
            at=new V(222,.8,112.5);to=new V(222,.8,107.5);
            if(test===4){car.x-=12;fleet.publish(car)}
          }
          p.eye.copy(at);p.yaw=0;
          Sound.fire({mode:10,gun:derive(10,{})},to,u)
        }
        if(k===6&&test<3)portDamage.hit(o,180);
        Sound.update();
        return {test,k,rev:navVersion}
      })
    }""")
    save(out/'refresh',data,pcm(js))
for test in range(5):
    first=test*40
    end=data['actions'][first+40]['first'] if test<4 else len(data['events'])
    events=data['events'][data['actions'][first]['first']:end]
    initial=next(x for x in events if x['type']=='path')
    refresh=[x['clock']-data['actions'][first+6]['clock'] for x in events if x['type']=='refresh' and x['id']==initial['id'] and x['kind'] is None]
    print(test,initial['kind'],refresh)
    if test<3:
        assert initial['kind'] and refresh and 0<=refresh[0]<.15
    else:
        assert initial['kind']==('car' if test==3 else None)
