"""Offline mix regression. The local file fixture is existing project dialogue."""
from io import BytesIO
import wave
from rig9 import click, enter, rig, root


def sample():
    buf = BytesIO()
    with wave.open(buf, "wb") as wav:
        wav.setparams((1, 2, 24000, 0, "NONE", ""))
        wav.writeframes((root.parent / "assets/comms/0.s16").read_bytes())
    return dict(name="operator-test.wav", mimeType="audio/wav", buffer=buf.getvalue())


with rig((1152, 720), auto=False) as (page, js, _):
    assert js("!Howler.ctx")
    js("""()=>{
        const connect=AudioNode.prototype.connect;
        AudioNode.prototype.connect=function(dst,...args){
          if(dst===this.context.destination && this instanceof GainNode){
            window.meter=this.context.createAnalyser();
            connect.call(this,meter);
          }
          return connect.call(this,dst,...args)
        };
        window.peak=()=>{
          const values=new Float32Array(meter.fftSize);
          meter.getFloatTimeDomainData(values);
          return Math.max(...values.map(Math.abs))
        }
    }""")
    enter(page)
    js("""pref.mute=false;sync();Sound.unlock();
        window.mixTick=(play=true)=>{Sound.tick(.016,play,1,0,false,1);return Sound.stats().mix};true""")
    page.wait_for_function("Howler.ctx?.state==='running'")
    assert js("!Howler.autoSuspend && !Howler.autoUnlock && !mixTick(false).wind")
    click(page, "settings")
    assert js("pref.hub===0 && pref.ambience===.45 && pref.killVoice && pref.killStyle==='streak' && pref.scoreMode==='adaptive'")
    page.wait_for_function("mixTick(false).lobby>.2 && peak()>.001", timeout=9000)
    assert js("Sound.speak(0);mixTick(false).lobby<.06")
    js("Sound.hush();pref.mute=true;sync()")
    assert js("!mixTick(false).lobby")
    page.wait_for_function("peak()<1e-5", timeout=5000)
    js("pref.mute=false;sync();mixTick(false)")
    click(page, "try-button")
    assert js("$('#audition').textContent==='按键反馈'")
    page.wait_for_function("Sound.stats().mix.ready")
    for button in ("operator", "voice", "squad", "kill", "self", "left", "right", "music"):
        click(page, "try-"+button)
        assert js("Sound.audition()"), js("$('#audition').textContent")
        if button == "music":
            assert js("mixTick(false).remix && !mixTick(false).lobby")
            page.wait_for_function("peak()>.002", timeout=5000)
        else:
            js("mixTick(false)")
        click(page, "try-stop")
        assert js("!Sound.audition() && !Sound.stats().mix.voices")
    assert js("pref.uiClick===.55 && pref.ownSteps===.4 && pref.nearSteps===.75")
    print("PASS lobby bed, ducking, mute and preview controls")
    page.set_input_files("#localScore", sample())
    page.wait_for_function("soundtrack.custom()")
    assert js("!soundtrack.running() && !JSON.stringify(localStorage).includes('operator-test')")
    click(page, "try-music")
    page.wait_for_function("Howler._howls.some(h=>h.playing())")
    assert js("mixTick(false).local && !mixTick(false).remix")
    page.wait_for_function("peak()>.001", timeout=5000)
    click(page, "try-stop")
    assert js("!Howler._howls.some(h=>h.playing())")
    page.wait_for_function("peak()<1e-5", timeout=5000)
    page.set_input_files("#localScore", {**sample(), "buffer": b"broken"})
    page.wait_for_function("$('#scoreFile').textContent.includes('无法解码')")
    assert js("soundtrack.custom() && Howler._howls.length===1")
    assert js("s.mode='raid';s.time=2;p.eye=new V(0,1.6,0);p.yaw=0;!mixTick().level")
    assert js("Sound.cue('damage');mixTick().local && Sound.stats().mix.level===pref.music")
    assert js("Sound.quiet(true);!soundtrack.running()")
    assert js("s.mode='team';mixTick().local")
    assert js("pref.mute=true;sync();!mixTick().local && !Howler._howls.some(h=>h.playing())")
    js("pref.mute=false;sync();mixTick(false)")
    click(page, "track-clear")
    assert js("!soundtrack.custom() && !Howler._howls.length")
    print("PASS local file, play, stop, failed replacement, pause, mute, unload")
    js("s.mode='team';state='play';pref.scoreMode='full';pref.pauseBed=.2;mixTick()")
    assert js("Sound.quiet(true,true);state='paused';Math.abs(mixTick(false).level-pref.music*.2)<.0001")
    assert js("pref.pauseBed=0;!mixTick(false).level")
    assert js("state='play';mixTick().level===pref.music")
    js("state='menu';pref.pauseBed=.15;pref.scoreMode='adaptive';Sound.quiet()")
    print("PASS pause attenuation, silent pause and resume")
    js("s.climate={rain:1,wet:1,indoor:0};s.mode='range'")
    assert js("mixTick().rain>0 && !mixTick().level")
    assert js("pref.ambience=0;!mixTick().rain && !mixTick().wind")
    for mode in ("raid", "defuse", "royale"):
        js("Sound.quiet();s.mode='"+mode+"'")
        assert js("!mixTick().level")
        assert js("Sound.cue('damage');mixTick().level===pref.music")
    for mode in ("team", "classic"):
        js("Sound.quiet();s.mode='"+mode+"'")
        assert js("mixTick().level>0 && mixTick().level<pref.music")
    assert js("!mixTick().lobby")
    js("pref.ownSteps=0;pref.nearSteps=0;Sound.step(p.eye,null,4);Sound.step(p.eye,null,4,false,true)")
    assert js("Sound.stats().live===0 && mixTick().level===pref.music*.39")
    js("pref.ownSteps=.4;pref.nearSteps=.75")
    assert js("Sound.step(p.eye,null,4,false,true);mixTick().level===pref.music*.39")
    assert js("Sound.step(p.eye,null,4);mixTick().level<pref.music*.11")
    js("Sound.quiet();mixTick()")
    assert js("Sound.cue('radio1');!mixTick().voices")
    assert js("Sound.cue('radio2');mixTick().voices===1 && mixTick().clarity<0")
    js("Sound.quiet();pref.killVoice=false;mixTick()")
    assert js("Sound.cue('radio0');!mixTick().voices")
    assert js("pref.killVoice=true;pref.killStyle='all';Sound.cue('radio3');mixTick().voices===1")
    assert js("Sound.say('last','clock',10);mixTick().voices===1 && mixTick().level<pref.music*.1")
    assert js("Sound.cue('radio2');mixTick().voices===1")
    assert js("Sound.set(.8,.5,0);!mixTick().voices && !mixTick().clarity && !!Sound.subtitle()")
    js("Sound.quiet();sync();s.climate=null;pref.scoreMode='full';s.mode='range'")
    assert js("mixTick().level===pref.music")
    assert js("pref.scoreMode='off';sync();!mixTick().level")
    js("Sound.quiet();mixTick(false)")
    click(page, "reset-audio")
    assert js("pref.hub===0 && pref.ambience===.45 && pref.killVoice && pref.killStyle==='streak' && pref.scoreMode==='adaptive'")
    print("PASS six modes, weather, speech priority, caption retention and reset")
    page.select_option('[data-opt="scoreMode"]', 'full')
    page.select_option('[data-opt="scoreMix"]', 'classic')
    page.select_option('[data-opt="killStyle"]', 'english')
    page.check('[data-opt="killVoice"]')
    for option in ("uiClick", "ownSteps", "nearSteps", "lobbyMusic"):
        page.locator('[data-opt="'+option+'"]').press('Home')
    page.locator('[data-opt="hub"]').press('ArrowRight')
    assert js("pref.hub>0 && mixTick(false).wind>0")
    page.wait_for_function("manifest.data.settings.scoreMode==='full' && manifest.data.settings.hub>0")
    page.reload()
    page.wait_for_selector('#enterGame')
    assert js("pref.hub>0 && pref.killVoice && pref.killStyle==='english' && pref.scoreMix==='classic' && pref.scoreMode==='full' && !soundtrack.custom()")
    assert js("!pref.uiClick && !pref.ownSteps && !pref.nearSteps && !pref.lobbyMusic")
    print("PASS audio preferences survive reload")
