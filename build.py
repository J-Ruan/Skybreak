from pathlib import Path
from base64 import b64encode
import json,struct,subprocess,zipfile

def pack16(pcm):
    """Block predictor + Rice coding, little-endian, see src/blocks.js."""
    n=len(pcm)//2
    result=bytearray(n.to_bytes(3,'little'))
    samples=struct.unpack(f'<{n}h',pcm)
    for start in range(0,n,256):
        block=samples[start:start+256]
        # Select the difference order with the smallest mean absolute error.
        best=1<<40
        for order in range(5):
            error=sum(map(abs,block))
            if error<best:
                best,selected,residual=error,order,block
            if order<4:
                block=[block[0]]+[x-y for x,y in zip(block[1:],block)]
        k=min(15,(best//len(residual)).bit_length())
        result.append(selected*16+k)
        mask=(1<<k)-1
        bits=width=0
        for v in residual:
            u=2*v if v>=0 else -2*v-1
            width+=u>>k
            bits|=(1+2*(u&mask))<<width
            width+=1+k
            while width>=8:
                result.append(bits&255)
                bits>>=8
                width-=8
        if width:result.append(bits)
    return b64encode(result).decode()

root=Path(__file__).resolve().parent
folder=root/'assets'
source=root/'src'
dist=root/'dist'
dist.mkdir(exist_ok=True)
def read(f):
    base=source if f.endswith(('.html','.js','.css')) else folder
    return (base/f).read_text()
def data(b,kind):
    return 'data:'+kind+';base64,'+b64encode(b).decode()
def webp(name):
    return data(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(folder/(name+'.png')),'-c:v','libwebp','-quality','93' if name in ('cover','sky') else '86','-f','webp','-']),'image/webp')
version=9
html=read('page.html').replace('VERSION_NUMBER',str(version)).replace('/*STYLES*/',read('design.css')+'\n'+read('intel.css')+'\n'+read('equipment.css')+'\n'+read('modes.css')+'\n'+read('base.css')+'\n'+read('dossier.css')+'\n'+read('battle9.css')+'\n'+read('briefing.css')+'\n'+read('dispatch.css')+'\n'+read('storm.css')+'\n'+read('rooms.css')+'\n'+read('quay.css')+'\n'+read('glass.css')+'\n'+read('beacon.css')+'\n'+read('watchroom.css')+'\n'+read('hunt.css')+'\n'+read('harbor9.css')+'\n'+read('clarity.css'))
scripts=['howler.core.min','soundtrack','three.min','portmixer','blocks','battleaudio','audio','arsenal','marksman','assault','belts','compact','optics','fittings','handling','viewmodel','drones','traffic','radiance','surfaces','effects','operators','wardrobe','tailoring','portraits','fieldarms','infantry','armor','hound','carrier','gunship','impacts','roadpaint','world','harbor','fronts','streets','districts','routes','veil','squad','ground','crossfire','movement','feedback','ballistics','field','clarity','engine','gear','loot','hud','guidance','workbench','locker','icons','pouch','formats','career','profile','sortie','ledger','echo','missions','depot','raid','arena','range','recovery','hunt','modes','depot-ui','dossier','studio','tide','harborrooms','quay','hangar','abilities','lobby','glass','climate','breakables','fleet','portui','neighborhood','atlas9','terminal9','operation','defuse','islands9','supply','royale','radio9','interface','dispatch','input','beacon','silverline','watchroom','undertow','returnbase','turnaround','controls']
# Three r160 generates UUIDs through Math.random. Give Three a lexical
# Math scope so new decoration can allocate IDs without moving gameplay RNG.
def code(n):
    if n=='howler.core.min':return (folder/(n+'.js')).read_text()
    src=read(n+'.js').replace('VERSION_NUMBER',str(version))
    if n=='three.min':
        return 'const rendererMath=Object.create(Math);\n((Math)=>{\n'+src+'\n})(rendererMath);'
    return src
html=html.replace('<!--CODE-->','\n'.join('<script>\n'+code(n)+'\n</script>' for n in scripts))
html=html.replace("/*PORT_MIX*/",b64encode((folder/"mix.wasm").read_bytes()).decode())
html=html.replace('/*HARBOR_SCORE*/',b64encode((folder/'harbor/afterglow.mp3').read_bytes()).decode())
html=html.replace('/*COMMS*/',','.join("'"+pack16((folder/'comms'/f'{i}.s16').read_bytes())+"'" for i in range(17)))
html=html.replace('/*ACTION_SCORE*/',b64encode((folder/'harbor/undertow.mp3').read_bytes()).decode())
dispatch={}
for key,(line,_,_) in json.loads(read('dispatch/script.json')).items():
    if key.startswith('call'):continue
    pcm=(folder/'dispatch/pcm'/(key+'.s16')).read_bytes()
    if len(pcm)%2 or not 12000<len(pcm)<288000:raise ValueError('Invalid speech: '+key)
    dispatch[key]=[line,len(pcm)//2,pack16(pcm)]
html=html.replace('/*DISPATCH6*/',json.dumps(dispatch,ensure_ascii=False))
textures={f.stem:data(f.read_bytes(),'image/webp') for f in sorted((folder/'cast').glob('*.webp'))}
html=html.replace('/*CAST_ATLAS*/',json.dumps(textures)).replace('/*CAST_LAYOUT*/',read('cast/layout.json')).replace('/*CAST_DATA*/',pack16((folder/'cast/faces.buf').read_bytes()))
for i,f in enumerate(['routes/raid.jpg','routes/team.jpg','art5/range.webp','routes/wave.jpg','art9/gate.webp','art9/mist.webp']):
    tile=(folder/f).read_bytes() if f.endswith('.webp') else subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(folder/f),'-vf','scale=720:-2' if f.startswith('routes/') else 'scale=380:-2','-c:v','libwebp','-quality','86','-f','webp','-'])
    html=html.replace('MODE'+str(i)+'_URI',data(tile,'image/webp'))
for name in ('merchant','apron','quaynight','quayday'):
    html=html.replace(name.upper()+'_URI',data((folder/'harbor'/(name+'.webp')).read_bytes(),'image/webp'))
html=html.replace('ITEMS_URI',data((folder/'items.webp').read_bytes(),'image/webp'))
html=html.replace('FONT_URI',data((folder/'russo.ttf').read_bytes(),'font/ttf'))
for f in ['cover','sky','grit','hull']:
    html=html.replace(f.upper()+'_URI',webp(f))
html=html.replace('WEAR_URI',data((folder/'beta1/wear.png').read_bytes(),'image/png'))
for f in ['HOWLER-LICENSE.txt','THREE-LICENSE.txt','russo-license.txt','cast/NOTICE.txt']:
    html+='\n<!--\n'+read(f)+'\n-->'
output=dist/'Skybreak.html'
output.write_text(html)
with zipfile.ZipFile(dist/'Skybreak.zip','w',zipfile.ZIP_DEFLATED) as z:
    # A fixed DOS timestamp keeps browser artifacts byte-identical on rebuild.
    z.writestr(zipfile.ZipInfo(output.name,(2026,1,1,0,0,0)),output.read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
print(output,output.stat().st_size)
