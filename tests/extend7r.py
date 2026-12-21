"""Two fresh 90-cycle runs, editor vs no editor, same 32-player seed.
Weak references only. No raw heap material is written to disk."""
from pathlib import Path
import sys
editor=sys.argv.pop()=='edit'
src=Path('tests/heap7.py').read_text()
def inject(old,new):
 global src
 assert src.count(old)==1
 src=src.replace(old,new)
inject("range(60)","range(90)")
inject('36,48,60','36,48,60,72,90')
inject("'audio':audio","'editor':"+str(editor)+",'audio':audio")
if editor:
 inject('    js("home()")','''    js("home()")
    js("""i=>{
       touchPlan.open();
       const fire=$('[data-move=fire]');
       weak7.push({i,k:'editor',ref:new WeakRef(fire)});
       const tools=$('#layout7 .layoutTools');
       weak7.push({i,k:'tools',ref:new WeakRef(tools)});
       $('[data-edit=size]').click();$('[data-edit=undo]').click();$('[data-edit=cancel]').click();
       if($('#layout7').open||$('#layout7').childElementCount)throw Error('editor not released')
    }""",i)''')
exec(compile(src,'tests/heap7.py','exec'))
