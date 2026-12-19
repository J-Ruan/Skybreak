"""Base, operators and purchase paths on isolated ledger snapshots, plus symmetric engagement control."""
from rig8 import rig,root
from pathlib import Path
import json,sys,hashlib
out=Path(sys.argv[1])
with rig((800,450)) as (t,js,_):
 js(Path(__file__).with_name('fixtures4.js').read_text())
 rows=js("""()=>{
   const d=structuredClone(manifest.data),start=d.coins,roster=[];
   for(let id=0;id<8;id++){
     applyDeal(d,{op:'operator',id});
     roster.push([operators[d.operator][0],d.operator]);
     if(d.operator!==id)throw Error('operator')
   }
   applyDeal(d,{op:'buy',key:'aid',n:2});
   const cost=d.coins,asset=d.stock.find(o=>o.key==='aid');
   if(cost!==start-600||!asset)throw Error('buy');
   const icon=itemPicture(asset.key);
   applyDeal(d,{op:'equip',pid:asset.pid});
   if(!d.kit.includes(asset.pid))throw Error('equip');
   applyDeal(d,{op:'equip',pid:asset.pid});
   applyDeal(d,{op:'sell',pid:asset.pid,n:1});
   if(d.coins<=cost||manifest.data.coins!==start)throw Error('sale');
   return {roster,start,cost,after:d.coins,icon:icon.slice(0,220),xp:career.level(d.book.xp)}
 }""")
 # Both sides lose the same role in this *additional* isolated scrimmage.
 # Never use this bench as performance evidence or to replace the default eight full games.
 rows['symmetric']=js("""()=>{
   const runs=[];
   for(const seed of [41,43,73,79,83,97,101,113]){
     closeModal();const m=boot4(seed),rounds=[];
     for(let i=0;i<140000&&!m.ends;i++){
       if(m.live&&rounds.length<m.round){
         rounds.push([m.attack,m.bomb.owner?.id]);kill4(m.me);kill4(m.players[5])
       }
       m.step(.01)
     }
     if(!m.ends)throw Error('finish');
     runs.push({seed,score:m.score,rounds,history:m.history})
   }
   return runs
 }""")
 rows['html']=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()
 out.write_text(json.dumps(rows,ensure_ascii=False,indent=1))
 print(rows['roster'],[a['score'] for a in rows['symmetric']])
