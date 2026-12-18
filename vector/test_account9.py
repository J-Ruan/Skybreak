from rig8 import rig
with rig() as (_,js,_snap):
 assert js("""()=>{
 const a={mode:'defuse',kills:5,damage:600,result:'平局',match:{score:[5,5],plant:2,disarm:0}};
 const b={mode:'royale',kills:4,damage:450,result:'战败',match:{n:32,rank:3}};
 let bad=false;try{career.score({mode:'fake'})}catch{bad=true}
 return bad&&career.score(a).xp===162&&career.score(b).xp===129&&[a,b].every(r=>!career.score({...r,excluded:true}).xp&&!career.score({...r,practice:true}).xp)
 }""")
 print('PASS 162 129 practice abandoned unknown')
