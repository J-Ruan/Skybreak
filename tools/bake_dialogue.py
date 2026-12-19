"""Optional Mandarin line bake. Run from repository root with the extracted Kokoro v1.1-zh folder."""
import re,sys,hashlib
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
import sherpa_onnx as onnx
model=Path(sys.argv[1]).resolve()
file=lambda f:str(model/f)
cfg=onnx.OfflineTtsKokoroModelConfig(model=file("model.onnx"),voices=file("voices.bin"),
    tokens=file("tokens.txt"),data_dir=file("espeak-ng-data"),lexicon=file("lexicon-zh.txt"),lang="zh")
engine=onnx.OfflineTts(onnx.OfflineTtsConfig(model=onnx.OfflineTtsModelConfig(kokoro=cfg,num_threads=2)))
lines=re.findall(r"'([^']+[。！])','[a-z]+'",Path('src/operators.js').read_text())+['六号机库，地勤组准备就绪。']
assert len(lines)==9
lines.extend(['雷霆开路，跟紧我。','幽灵就位，等待信号。','白鸮收到，保持呼吸。','堡垒展开，注意侧翼。','火山就绪，远离落点。','夜刃接近，保持静默。','线路接通，准备撤离。','猎鹰已到，视野清晰。'])
voices=[(64,1.05),(16,1.02),(22,.97),(77,.96),(68,1.06),(46,.99),(84,1.01),(82,1.00),(7,.98)]
for i,phrase in enumerate(lines):
    speaker,rate=voices[i%9]
    clip=engine.generate(phrase,sid=speaker,speed=rate)
    assert clip.sample_rate==24000
    # Remove DC, preserve unvoiced consonants and the original pitch contour.
    x=sosfilt(butter(2,65,fs=24000,btype="highpass",output="sos"),clip.samples)
    audible=np.where(abs(x)>.002)[0]
    x=x[max(0,audible[0]-1440):audible[-1]+2640]
    x[:192]*=np.linspace(0,1,192)
    x[-360:]*=np.linspace(1,0,360)
    x*=min(.115/np.sqrt(np.mean(x*x)),.88/np.max(abs(x)))
    assert .65<len(x)/24000<6
    data=np.rint(x*32767).astype('<i2').tobytes()
    print(i,phrase,speaker,rate,len(x),round(len(x)/24000,3),round(np.sqrt(np.mean(x*x)),4),hashlib.sha256(data).hexdigest(),flush=True)
    Path(f'assets/comms/{i}.s16').write_bytes(data)
