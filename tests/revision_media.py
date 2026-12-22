"""Same media audit, both on the post-reconstruction control scheme."""
from pathlib import Path
program=Path('tests/experience_media_check.py').read_text().replace(
 'docs/reports/player-experience','docs/reports/player-experience-revision'
).replace('2b9e511','2ce317c').replace(
 '旧版从常驻入口打开爆破，新版由创意工坊进入。','两版均经创意工坊进入爆破。')
exec(compile(program,'tests/experience_media_check.py','exec'))
