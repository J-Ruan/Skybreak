"""Boundary tests: isolated snapshots, touch layouts and repeated redeployment."""
from rig9 import rig, enter, root
with rig((915,480),touch=True,auto=False) as (page,js,_):
    enter(page)
    js("""()=>{
      const check=(ok,k)=>{if(!ok)throw Error(k)};
      check(clarity.check({}),'legacy');
      for(const x of [{ads4:0},{lowLife:2},{hudAlpha:.1},{bindings:{KeyA:'KeyF'}},{bindings:{Escape:'KeyF',KeyF:'Escape'}}])
        check(!clarity.check(x),'bad settings');
      const d=structuredClone(manifest.data),w=mint('w1',1);
      const locked=mint('rifle',15);locked.locked=true;
      const fav=mint('wrap',1);fav.favorite=true;
      d.stock.push(w,locked,fav);
      const cmd={op:'replenish',ids:[w.pid]};
      for(const bad of [{...d,coins:0},{...d,stock:[...d.stock,...Array.from({length:d.capacity-d.stock.length},()=>mint('chip',1))]}]){
        let reason='';
        try{applyDeal(structuredClone(bad),cmd)}catch(e){reason=e.message}
        check(/余额不足|仓库还缺/.test(reason),reason||'should refuse');
      }
      const q=applyDeal(d,cmd);
      check(q.delta<0&&d.stock.includes(locked)&&d.stock.includes(fav)&&locked.n===15&&fav.n===1,'protected');
      check(applyDeal(d,{...cmd,ids:d.kit}).delta===0,'double charge');
      let fresh=structuredClone(manifest.data);
      check(fresh.stock.length===0&&fresh.coins===10000,'live data mutated');
      const original=JSON.stringify(manifest.data);
      for(let i=0;i<8;i++){
        const cfg={op:'replenish',ids:[]};const q=quoteDeal(cfg);q.rev++;
        let err=false;
        try{manifest.outfitUpdate(q)}catch(e){err=true}
        check(err&&JSON.stringify(manifest.data)===original,'stale')
      }
    }""")
    print('PASS limits, funds, overflow, protected stock, invalid settings')
    js("""async()=>{
      await manifest.flush();
      await manifest.acquire();
      await start('raid',{id:uniqueId(),practice:true,contract:0,seed:9,load:[]})
    }""")
    assert js("state==='play'")
    for w,h,z in [(915,480,1.25),(390,844,.75),(844,390,1)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_function("([w,h])=>W===w&&H===h",arg=[w,h])
        js("""z=>{pref.hudZoom=z;document.body.classList.add('touch');touchPlan.clear();resize();advance8(6);render(.016);display.getContext().finish()}""",z)
        assert js("""touch()&&!display.getContext().getError()&&['fire','aim','reload'].every(k=>{
          const v=$('[data-touch='+k+']').getBoundingClientRect();
          return v.left>=-1&&v.top>=-1&&v.right<=innerWidth+1&&v.bottom<=innerHeight+1&&v.width>=30
        })"""),(w,h)
        assert js("ctx.getImageData(0,0,hud.width,hud.height).data.some(v=>v>0)")
        page.screenshot(path=root.parent/'test-output'/('touch10-'+str(w)+'.jpg'),quality=90)
    print('PASS 3 touch layouts')
    js("s.raid.holding=s.raid.pads[0];settleRaid('撤离成功')")
    page.tap('[data-do=again10]')
    page.wait_for_function("state==='play'&&s.raid?.practice")
    assert js('!manifest.data.flight&&manifest.data.coins===10000&&!manifest.data.stock.length')
    print('PASS free practice replay')
