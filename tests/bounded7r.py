"""Extra diagnostic after the required independent 60 and 90 cycle batches.
Same 32-player fixture and editor cycle. Keep at most one test WeakRef per
distinct live model; never remove weak references to old match or UI objects.
Do not change the game, clear caches or discard any sample."""
from pathlib import Path

src = Path("tests/extend7r.py").read_text()
end = "exec(compile(src,'tests/heap7.py','exec'))"
assert src.count(end) == 1
exec(compile(src.split(end)[0], "tests/extend7r.py", "exec"))
assert editor
inject("range(90)", "range(150)")
inject("60,72,90", "60,72,90,108,120,132,144,150")
inject("'editor':True", "'deduplicateProbeModels':True,'editor':True")
inject("if(v)weak7.push", """if(v && !(k==='model' && weak7.some(entry=>
          entry.k===k && entry.ref.deref()===v)))weak7.push""")
inject("return {...live,unique:", """const ownership=meshes.map(mesh=>{
          for (const [group,slots] of Object.entries(models)){
            const slot=slots.findIndex(o=>o.model===mesh);
            if(slot>=0)return [group,slot]
          }
          return null
       });
       return {...live,ownership,unique:""")
exec(compile(src,"tests/heap7.py","exec"))
for row in data["rows"]:
    r=row["retained"]
    assert len(r["ownership"])==r["unique"] and not r["outside"] and all(r["ownership"])
    assert set(r) <= {"ownership","model","unique","pool","outside"}
