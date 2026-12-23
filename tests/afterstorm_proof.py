"""Verify all seven actual screens against concept and both historic sets.
The overlays are for alignment checks only and are not game screenshots."""
from pathlib import Path
program=Path('tests/storm_proof.py').read_text()
old="""    for size in t.locator('option').all_text_contents():
        t.select_option('#format',label=size)"""
new="""    for kind,size in [('concept','16∶9')]+[(k,size) for k in ['original','picked'] for size in t.locator('#size option').all_text_contents()]:
        t.select_option('#format',value=kind)
        if kind!='concept':
            t.select_option('#size',label=size)"""
assert program.count(old)==1
program=program.replace(old,new).replace('len(rows)==35','len(rows)==63').replace('rows.append([i,size','rows.append([i,kind,size')
exec(compile(program,'tests/storm_proof.py (three sets)','exec'))
