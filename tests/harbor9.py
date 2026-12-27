from rig9 import rig,enter,click,root
with rig(auto=False) as (page,js,_):
    enter(page)
    page.click('[data-base=harbor9]')
    page.screenshot(path=root.parent/'test-output/harbor.jpg',quality=90)
    assert js("modal.scrollWidth<=modal.clientWidth+1")
    click(page,'port9-room6')
    click(page,'port9-tune7')
    page.wait_for_function('manifest.data.harbor?.radio===7')
    click(page,'menu')
    for practice in (True,False):
        js("""async practice=>{
          await manifest.flush();
          if(!await manifest.acquire())throw Error('lease');
          await start('raid',{id:uniqueId(),load:[],practice,seed:5,contract:0})
        }""",practice)
        assert js("state==='play'"),js('[panel,start.issue,content.innerText.slice(0,230)]')
        print(js('s.raid.tide.events.map(q=>q.name)'))
        js("""()=>{
          advance8(130);
          const q=s.raid.tide.events[0];p.pos.copy(q.pos);p.eye.copy(p.pos);p.eye.y+=1.52;input.use=true;
          for(let i=0;i<155;++i)undertow.interact(.01);
          if(!q.over||s.raid.pads.length!==3)throw Error('exfil');
          render(.016);display.getContext().finish();
          stow(makeItem('relic0'));s.time=27;s.raid.holding=s.raid.pads[2];settleRaid('撤离成功')
        }""")
        print(js('[panel,manifest.data.harbor,manifest.data.stock.map(o=>o.key)]'))
        assert js("panel==='debrief'")
        assert js('manifest.data.harbor.finds')==int(not practice)
        js('home()')
    print('PASS extra pad and practice isolation')
