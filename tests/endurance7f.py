"""Use identical bounded7r bookkeeping and seed for plain and slider-editing returns."""
from pathlib import Path
import sys
program=Path('tests/bounded7r.py').read_text()
limit=int(sys.argv.pop())
if limit not in (150,300) or sys.argv[-1] not in ('edit','plain'):raise ValueError('... on HTML edit|plain 150|300')
program=program.replace('assert editor\n','')
program=program.replace('inject("\'editor\':True", "\'deduplicateProbeModels\':True,\'editor\':True")',
    '''inject("'editor':"+str(editor), "'deduplicateProbeModels':True,'editor':"+str(editor))''')
key='exec(compile(src,"tests/heap7.py","exec"))'
assert program.count(key)==1
prefix,suffix=program.split(key)
exec(compile(prefix,'tests/bounded7r.py','exec'))
assert 'deduplicateProbeModels' in src
if limit==300:
 inject('range(150)','range(300)')
 inject('144,150','144,150,180,210,240,270,300')
if editor:
 inject("       $('[data-edit=size]').click();", """       $('[data-edit=alpha]').click();
       const select=$('.fadePanel select'),range=$('.fadePanel input');
       for(const [n,key] of ['all','fire','use'].entries()){
         select.value=key;select.dispatchEvent(new Event('change'));
         range.value=[37,55,0][n];range.dispatchEvent(new Event('input'))
       }
       if($('.fadePanel b').textContent!=='0%')throw Error('preview');
       weak7.push({i,k:'slider',ref:new WeakRef(range)});
       for(let k=0;k<3;k++)$('[data-fade=undo]').click();
       if(range.value!=='10')throw Error('undo');
       $('[data-fade=done]').click();
       $('[data-edit=size]').click();""")
exec(compile(key+suffix,'tests/bounded7r.py','exec'))
