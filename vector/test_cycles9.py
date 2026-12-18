from rig9 import *
with rig((844,390),touch=True) as (t,js,snap):
 js("""()=>{
   pref.mute=true;front.hidden=true;overlay.hidden=false;
   window.go9=j=>{
     const begin=[bins,walls,display,window.onkeydown,scene];
     const counts=[];
     for(const mode of ['royale','raid','defuse','team','classic','range']){
       state='play';resetGame(mode,{seed:11,practice:true,n:16,load:[],id:mode==='raid'?uniqueId():3,weather:7,yard:mode==='range'});
       tick(.01);
       if(s.mode!==mode||s.driver||p.reload||p.swap||s.board||s.surge||s.score||input.fire||flights.length||p.hp!==100||!!s.match!==expedition(mode))throw Error(mode+' stale input');
       if(s.match){
         if(s.raid||s.team||s.lab||s.skill||s.mission||s.wave||sites.length||s.match.events.length||s.match.players.length!==enemies.length+1)throw Error('port leakage');
         const o=portDamage.list[0];portDamage.hit(o,400)
       }else if(mode!=='range'&&portDamage.list.length!==(mode==='team'?4:47))throw Error('lost destructibles');
       if(j<=5||j===19||s.match)render(.01);
       counts.push([mode,scene.children.length,walls.length,bins.size]);
       input.fire=true;
       home();
       if(input.fire||s.driver||s.climate||s.match||s.raid||s.lab||s.team||s.mission||s.skill||fleet.cars.length||portDamage.list.length||flights.length||shots.length||enemies.length||$('#commands9')||begin.some((v,i)=>v!==[bins,walls,display,window.onkeydown,scene][i]))throw Error('teardown '+mode)
     }
     return [display.info.memory.geometries,display.info.memory.textures,display.info.programs.length,Sound.portNodes(),counts]
   }
 }""")
 for i in range(20):
  a=js('go9',i)
  print(i,a,flush=True)
  if i==5:bound=a[:4]
  if i==19:assert all(v<=n+3 for v,n in zip(a[:4],bound)),(a[:4],bound)
 print('PASS 120 starts')
