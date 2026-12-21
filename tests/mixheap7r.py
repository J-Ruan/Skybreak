"""Additional teardown stress. The pinned heap fixture doesn't normally
pump queued game voices between advance8 and home. Pump the actual mixer
as in controls.js, and verify the counters before and after each return."""
from pathlib import Path

src=Path('tests/heap7.py').read_text()
old="Sound.cue('ping');render(.016);Sound.weather('thunder');"
assert src.count(old)==1
src=src.replace(old,old+"""
       Sound.tick(.03,true,s.wave||1,p.move||0,!!p.dash,(p.hp||0)/100);""")
exec(compile(src,'tests/heap7.py','exec'))
assert audio
for sample in data['rows']:
    mixer=sample['active']['mixer']
    assert mixer['live'] > 0 and mixer['life']['created']>0, sample['cycle']
    assert sample['retained']['outside']==0
print("PASS actual live mixer before every exit")
