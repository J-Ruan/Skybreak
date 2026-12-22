"""Loaded only by revision_response.py --trace."""
inject('   def act(k):', '''   def act(k):
    lookup=monotonic()
    if '--fixed' in sys.argv and k in ['mode-classic','mode-raid','start']:
     t.touchscreen.tap(*points[k])
     host.append([k,(monotonic()-lookup)*1000,None,None])
     return''')
inject('    timed(k,target.tap)', '''    host.append(['resolve-'+k,(monotonic()-lookup)*1000,None,None])
    timed(k,target.tap)''')
if '--fixed' in sys.argv:
 inject("   print('chosen',js(", "   if '--fixed' not in sys.argv:print('chosen',js(")
if not free:inject("   act('mode-classic')", """   if '--fixed' in sys.argv:
    points=js('''()=>Object.fromEntries(['mode-classic','mode-raid','start'].map(k=>{
     const r=document.querySelector('[data-do="'+k+'"]').getBoundingClientRect();
     return [k,[r.x+r.width/2,r.y+r.height/2]]
    }))''')
   act('mode-classic')""")
inject("   js(\"pref.quality='low'\")", """   js('''()=>{
     const f=survey7;
     f.stacks=[];f.loaf=[];f.available=[];f.trusted=[];
     for(const name of ['pointerdown','pointerup','click'])addEventListener(name,e=>{
       f.trusted.push([name,e.timeStamp,performance.now(),e.isTrusted,e.clientX,e.clientY,e.target.closest('button')?.dataset.do]);
     },true);
     if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame'))
      new PerformanceObserver(list=>{for(const r of list.getEntries())f.loaf.push([r.startTime,r.duration,r.renderStart,r.styleAndLayoutStart,
        r.scripts.map(s=>[s.invoker,s.sourceFunctionName,s.sourceCharPosition,s.startTime,s.duration,s.forcedStyleAndLayoutDuration])])}).observe({type:'long-animation-frame'});
     function trace(fn,name){
       return function(...a){
        const at=performance.now();
        try{return fn.apply(this,a)}
        finally{
         const end=performance.now();
         if(end-at>4||name==='paintPack')f.stacks.push([name,at,end,new Error().stack.slice(0,600)])
        }
       }
     }
     makeHangar=trace(makeHangar,'makeHangar');lobby.frame=trace(lobby.frame,'lobby.frame');
     createRig=trace(createRig,'createRig');lighting=trace(lighting,'lighting');
     resetGame=trace(resetGame,'resetGame');paintPack=trace(paintPack,'paintPack');
     render=trace(render,'render');openPack=trace(openPack,'openPack');
     function test(){
       const b=document.querySelector('#start'),r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
       const hit=!b.disabled&&!b.closest('[inert]')&&b.contains(document.elementFromPoint(x,y));
       const key=[menuMode,hit,x,y,b.innerText].join('|');
       if(f.available.at(-1)?.[1]!==key)f.available.push([performance.now(),key]);
       requestAnimationFrame(test)
     }
     requestAnimationFrame(test)
   }''')
   js("pref.quality='low'")""")
