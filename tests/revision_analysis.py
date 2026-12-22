"""Preserve all stored samples. Extend neighbor windows and include all pairs."""
import sys
from pathlib import Path
dest=Path(sys.argv[1])
R=Path('docs/reports/player-experience-revision')
def go(file,folder,*args):
 sys.argv=[file,str(folder),*args]
 s=Path(file).read_text().replace("Path('docs/reports/player-experience')","Path('docs/reports/player-experience-revision')")
 s=s.replace("for name in ('trace','free')","for name in ('trace','free','regular','fixed')").replace("for name in ('394','Skybreak')","for name in ('394','Skybreak','px')")
 s=s.replace("('2ce317c',root)","('2ce317c',root.parent/'player-experience'),('revision',root)").replace("('2ce317c',root/'more/breakdown')","('2ce317c',root/'before/instrument'),('revision',root/'more/breakdown')")
 s=s.replace("sorted({last,110}) if scene.startswith('town') else [last]","sorted({last,{'town':110,'bridge':136,'royale':101}.get(scene.split('-')[0],last)})")
 exec(compile(s,file,'exec'),{'__name__':'__main__'})
go('tests/experience_pressure.py',dest/'pressure')
go('tests/experience_tables.py',dest/'timing','timing')
go('tests/experience_tables.py',dest/'diag','diag')
