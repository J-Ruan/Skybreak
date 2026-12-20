"""Add fixed-clock mute/voice defense, real keys and a collection to the existing 48 kHz capture rig."""
from pathlib import Path
code=Path('tests/film6.py').read_text()
def patch(a,b):
 global code
 assert code.count(a)==1,a
 code=code.replace(a,b)
patch('lengths.update(passage=68,sun=38)','lengths.update(passage=68,sun=38,muteA=73,voiceB=73,bag=51)')
patch("        if(name==='signal'){","""        if(name==='muteA'||name==='voiceB'){
          const silent=name==='muteA';
          const m=defense4(silent?0:1,0,4.95,true);
          p.ground=true;
          Sound.stopRadio()
        }else if(name==='signal'){""")
patch("        }else if(name==='exit'){","""        }else if(name==='bag'){
          const m=fresh5('royale',{n:16,seed:73});
          const r=m.world.rooms[1];
          keep4(m,[m.me,m.players[1]]);m.me.air=0;p.ground=true;
          place4(m.me,r.entry.clone().add(point9(0,2)));
          window.route7=[9,7.6,-2.2,-9].map(z=>point9(r.x,r.z+z));
          window.used7=new Set()
        }else if(name==='exit'){""")
patch('pref.mute=false;Sound.set(.85,0,.85)',"pref.mute=name==='muteA';Sound.set(pref.mute?0:.85,0,pref.mute?0:.85)")
patch('      if(state===\'play\')advance8(8);',"""      if(name==='bag'){
        for(let j=0;j<8;j++){
          const v=route7[0];
          input.use=false;input.forward=false;
          if(k===0&&!j)input.use=true;
          if(v&&k>=3){
            if(range(p.pos,v)>.22)walk5(v);
            else{
              if(route7.length===3||route7.length===2){input.use=true;used7.add(route7.length)}
              route7.shift()
            }
          }
          advance8(1)
        }
      }else if(state==='play')advance8(8);""")
patch('return [{name,k,index,clock,state,','return [{name,k,index,clock,state,subtitle:Sound.subtitle(),verdict:m?.history?.[0],target:m?.near?.label,primary:typeof G==="object"?G?.slots?.main?.key:null,bag:typeof G==="object"?G?.bag?.map(q=>q?.key):null,')
patch("    row,pic=js('nextFilm',[name,k])","""    if k==2 and name in ('muteA','voiceB'):page.keyboard.press('4')
    row,pic=js('nextFilm',[name,k])""")
exec(compile(code,'tests/film6.py','exec'))
