"""Retain the natural result and ledger assertions. Also take the available
shot after dropping or leaving the purchase phase. Advance the original 10ms
clock, never teleport, grant a weapon, write game state or force an outcome."""
from pathlib import Path
program=Path('tests/experience_results.py').read_text()
where='  js("render(.016)");snap(tag+\'-start\')'
assert program.count(where)==1
addition='''
  if mode in ('defuse','royale'):
   row['readyToFire']=js("""()=>{
    for(let i=0;i<3400 && state==='play' && !s.match.me.dead &&
       (s.match.me.air || s.match.phase==='buy');i++) tick(.01)
    render(.016)
    return [state,s.time,s.match.me.dead,s.match.me.air,s.match.phase,s.bullets]
   }""")
   if row['readyToFire'][0]=='play' and not row['readyToFire'][2]:
    t.tap('[data-touch=fire]')
   else:
    print('player not available',tag,row['readyToFire'],flush=True)
  row['trigger']=js("""()=>{
    for(let i=0;i<32 && state==='play' && !s.bullets;i++) tick(.01)
    render(.016)
    return [s.time,s.bullets,state]
  }""")
  print(tag,'trigger',row['trigger'],flush=True)
  save()
'''
program=program.replace(where,where+'\n'+addition)
exec(compile(program,'tests/experience_results.py (active shot)','exec'))
missing=[row['tag'] for row in record['rows'] if row['trigger'][1]<1]
assert not missing,missing
