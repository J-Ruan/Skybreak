"""Check the embedded inventory art and its binding to real inventory controls."""
from sys import argv
from test_bundle import bundle, root

with bundle() as t:
    js=t.evaluate
    def capture(name):
        if '--capture' in argv:
            t.screenshot(path=str(root/'phase4'/(name+'.jpg')),quality=94)

    js("""()=>{
      requestAnimationFrame=()=>{};pref.quality='high';build();live=true;
      bench.save(3,{sight:'x4',muzzle:'suppress',magazine:'combo',rail:'laser',grip:'angle',stock:'fixed',skin:'camo'});
      isolate();proceed();s.time=8;fieldTick(.01);render(.016);
      input.use=true;for(let i=0;i<120&&state==='play';i++)fieldTick(.01)
    }""")
    js('document.fonts.ready')
    assert js("""pouch.open && G.focus && $$('.gridBag .empty').length===13 &&
        $$('.gridBag .empty .itemPicture').length===0 && $$('.worn .empty .itemPicture').length===2""")
    assert js("""async()=>{
      const img=new Image(),ctx=document.createElement('canvas').getContext('2d');
      img.src=getComputedStyle($('.cell .itemPicture')).backgroundImage.slice(5,-2);
      await img.decode();
      if(img.width!==1792||img.height!==896||!img.src.startsWith('data:image/webp'))return false;
      const pictures=new Set(),names=Object.keys(catalog);
      if(itemTiles.size!==names.length||tileKeys.length!==names.length)return false;
      const button=document.createElement('div');
      pouch.append(button);
      for(const key of names){
        button.innerHTML=renderCell('b0',makeItem(key));
        const cell=button.firstChild,icon=cell.querySelector('.itemPicture'),css=getComputedStyle(icon);
        if(icon.dataset.item!==key||!cell.ariaLabel.includes(catalog[key].name))return false;
        const x=Math.round(parseFloat(css.backgroundPositionX)*.07),y=Math.round(parseFloat(css.backgroundPositionY)*.07);
        if(tileKeys[y*8+x]!==key)return false;
        ctx.clearRect(0,0,224,112);ctx.drawImage(img,x*224,y*112,224,112,0,0,224,112);
        const bytes=ctx.getImageData(0,0,224,112).data;
        let opaque=0,hash=0;
        for(let i=0;i<bytes.length;i++){
          if(i%4===3&&bytes[i]>100)opaque++;
          hash=(Math.imul(hash,31)+bytes[i])|0
        }
        if(opaque<500)return false;
        pictures.add(hash)
      }
      button.remove();return pictures.size===names.length
    }""")
    print('PASS distinct, populated, offline inventory tiles', js('itemTiles.size'),flush=True)
    t.click('.vicinity .cell:has([data-item=v2])')
    assert js("$('.selection .itemPicture').dataset.item==='v2'")
    t.mouse.move(0,0)
    capture('inventory')
    t.click('[data-bag=take]')
    assert js("$('.gridBag [data-item=v2]')!==null && !$('.vicinity [data-item=v2]')")
    t.drag_and_drop('[data-cell=b2]','[data-cell=b12]')
    assert js("!$('[data-cell=b2] .itemPicture')&&$('[data-cell=b12] .itemPicture').dataset.item==='wrap'")
    t.click('[data-bag=off-sight]')
    assert js("$('.gridBag [data-item=x4]')!==null&&$('[data-bag=off-sight]').disabled")
    t.click('.gridBag .cell:has([data-item=x4])')
    t.click('[data-bag=fit]')
    assert js("!$('.gridBag [data-item=x4]')&&$('[data-bag=off-sight] .itemPicture').dataset.item==='x4'")
    print('PASS icons follow pickup, dragging, detaching and refitting',flush=True)
    # Deliberately fill the backpack and wear a partly damaged plate for layout checks.
    js("""()=>{
      const keys=['light','rifle','shell','wrap','aid','drink','case','repair','plate','h2','v3','file','laser','dot','x6','extended','vertical','chip'];
      G.bag=keys.map((k,i)=>makeItem(k,[42,60,12,3,2,1][i]||1));
      G.slots.plate=makeItem('plate');G.slots.plate.hp=19;G.slots.second=makeItem('w0');
      refreshGear();selectedCell='b4';paintPack()
    }""")
    t.mouse.move(0,0)
    assert js("""$$('.gridBag .itemPicture').length===18&&$('.picked strong').textContent==='×2'&&
        $('.gridBag .mismatch').textContent==='不适配'&&$('[data-cell=eplate] strong').textContent==='19/42'&&
        $('.selection .itemPicture').dataset.item==='aid'&&$('[data-cell=b14] em').textContent==='6×'""")
    capture('pack')
    for width,height in [(1600,900),(1366,768),(1280,720),(1024,768),(1920,1080),(844,390),(390,844),(360,720)]:
        t.set_viewport_size(dict(width=width,height=height))
        assert js("""()=>{
          const q=$('.packBody');
          return q.scrollWidth<=q.clientWidth && (innerWidth<=1020||q.scrollHeight<=q.clientHeight)
           && [...$$('.cell .caption b,.cell .caption strong,.sockets span')].every(n=>n.scrollWidth<=n.clientWidth)
           && [...$$('.cell .itemPicture')].every(n=>n.clientHeight>=32&&n.clientWidth<=n.parentElement.clientWidth)
        }"""),(width,height)
        print('PASS full inventory',width,height,flush=True)
