"""Package only assets used by the offline player. Keep every image byte intact."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
root=Path(__file__).resolve().parent
media=root/'media'
items=[root/'review.html']
for folder in ['old-people','people','before-low','before-high','after-low','after-high']:
 items+=sorted((media/folder).glob('*.jpg'))
for tag in 'hip ads shot cycle partial empty rack inspect kit'.split():
 items+=sorted((media/'gallery').glob('*-'+tag+'.jpg')) if tag!='ads' else sorted((media/'gallery').glob('??-ads.jpg'))
for folder in ['old-film','film','.']:items+=sorted((media/folder).glob('*.mp4'))
items+=sorted((root/'rock').glob('*.jpg'))+sorted((root/'timing-photos').glob('d641b72-*.jpg'))
assert len(items)==1+92+96+135+11+8+24 and len(set(items))==len(items),len(items)
out=root/'review.zip'
with ZipFile(out,'w') as z:
 for file in items:
  info=ZipInfo(file.relative_to(root).as_posix(),date_time=(2026,1,1,0,0,0))
  info.external_attr=0o100644<<16
  z.writestr(info,file.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=6)
print(out,len(items),out.stat().st_size)
assert out.stat().st_size<100*1024**2
