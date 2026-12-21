"""Controlled 32-player landing plus real trigger, not a synthetic Sound.fire call.
Check live voices while a shot is still playing, before expensive GL readback."""
from pathlib import Path
import sys

src=Path('tests/mixheap7r.py').read_text()
key="exec(compile(src,'tests/heap7.py','exec'))"
assert src.count(key)==1
exec(compile(src.split(key)[0],'tests/mixheap7r.py','exec'))
assert src.count('return stats7()')==1
src=src.replace('return stats7()',"""
       const me=m.me;
       me.air=0;me.actor.hidden=false;
       place4(me,m.world.nav.nearest(point9(-70,-45),1));
       p.ground=true;
       m.gun(me,4);
       advance8(75);
       const fired=s.bullets;
       input.fire=p.shot=true;
       advance8(15);
       input.fire=p.shot=false;
       Sound.tick(.03,true,s.wave||1,p.move||0,!!p.dash,(p.hp||0)/100);
       return {...stats7(),shots:s.bullets-fired,gun:p.mode}
""")
src=src.replace('    print(i+1,',"""    print('active',current['shots'],current['mixer']['live'],current['gun'],flush=True)
    assert current['shots']>0 and current['mixer']['live']>0
    print(i+1,""")
exec(compile(src,'tests/heap7.py','exec'))
