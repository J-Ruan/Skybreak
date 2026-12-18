"""Optional offline rebuild of synthesized VHF calls. Requires espeakng-loader 0.2.4."""
import ctypes as c
from pathlib import Path
import re,subprocess
import espeakng_loader as loader
lib=loader.load_library()
rate=lib.espeak_Initialize(2,0,loader.get_data_path().encode(),0)
assert rate>0
stream=bytearray()
@c.CFUNCTYPE(c.c_int,c.c_void_p,c.c_int,c.c_void_p)
def collect(data,n,events):
 if data:stream.extend(c.string_at(data,n*2))
 return 0
lib.espeak_SetSynthCallback(collect)
lines=re.findall(r"'([^']+[。！])','[a-z]+'",Path('operators.js').read_text())+['六号机库，地勤组准备就绪。']
assert len(lines)==9
lines.extend(['雷霆开路，跟紧我。','幽灵就位，等待信号。','白鸮收到，保持呼吸。','堡垒展开，注意侧翼。','火山就绪，远离落点。','夜刃接近，保持静默。','线路接通，准备撤离。','猎鹰已到，视野清晰。'])
Path('comms').mkdir(exist_ok=True)
for i,phrase in enumerate(lines):
 stream.clear()
 assert lib.espeak_SetVoiceByName(('cmn+'+['m3','f4','f3','m1','m4','f2','m5','m2','f4'][i%9]).encode())==0
 lib.espeak_SetParameter(1,[197,187,188,165,184,172,191,174,172][i%9],0)
 lib.espeak_SetParameter(3,[40,52,61,32,38,46,41,38,55][i%9],0)
 data=phrase.encode()
 assert not lib.espeak_Synth(data,len(data)+1,0,1,0,1,None,None)
 assert len(stream)>rate
 out=subprocess.check_output(['ffmpeg','-loglevel','error','-f','s16le','-ar',str(rate),'-i','pipe:0','-af','highpass=f=370,lowpass=f=3600,acompressor=threshold=0.08:ratio=5:makeup=3','-ar','12000','-f','u8','pipe:1'],input=stream)
 print(i,phrase,len(out))
 Path('comms/'+str(i)+'.pcm').write_bytes(out)
