"""Use the deployed loadout sheet. Keep the original controlled fixtures and HUD film."""
from pathlib import Path
src=Path('tests/state7.py').read_text()
def adapt(a,b):
 global src
 assert src.count(a)==1
 src=src.replace(a,b)
adapt("selection=d.kit.slice();showStock();","""selection=d.kit.slice();dispatchUI.init();
    document.querySelector('.uxGear>summary').click();
    if(!document.querySelector('.uxGear[open] .load7'))throw Error('missing loadout detail');
    const consent=document.querySelector('#modal footer').innerText;""")
adapt("!load.includes('保险费 '+premium(a))","!consent.includes('实扣保费 '+premium(a))")
adapt("kg,load,mods:","kg,load,consent,mods:")
exec(compile(src,'tests/state7.py (experience)','exec'))
