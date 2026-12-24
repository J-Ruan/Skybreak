// Local files never enter the profile or leave this tab. Use the game's
// output/limiter even for Howler playback, with no second device or clock.
const soundtrack=(()=>{
  let available=false,track,loading,reader,id,running=false,name='',status='';
  function context(AC){
    try{
      Howler.autoUnlock=false;
      Howler.autoSuspend=false; // Howler cannot see Web Audio gunfire or dialogue.
      Howler.volume(1);
      if(Howler.usingWebAudio&&Howler.masterGain)return Howler.ctx
    }catch{}
    return new AC()
  }
  function bind(ctx,score){
    if(window.Howler?.ctx!==ctx||!Howler.masterGain)return;
    Howler.masterGain.disconnect();
    Howler.masterGain.connect(score);
    available=true
  }
  function show(message=status){
    status=message;
    const label=document.getElementById('scoreFile');
    if(label)label.textContent=status+(track?'本地 · '+name:pref.scoreMix==='classic'?'内置 · 破空行动':'内置 · 暗流')
  }
  function cancel(){
    const old=reader;reader=null;
    old?.abort();
    loading?.unload();loading=null
  }
  function release(){
    running=false;id=undefined;
    track?.unload();track=null;name=''
  }
  function clear(){
    cancel();release();show('')
  }
  function pick(file){
    if(!file)return;
    cancel();
    const ext=file.name.split('.').pop().toLowerCase();
    if(!available)return show('音频设备不可用。保留');
    if(!file.size||file.size>20*1024*1024)return show('请选择 20 MB 以内的非空文件。保留');
    if(!['mp3','wav','ogg','m4a','aac','flac','webm','opus'].includes(ext)||!Howler.codecs(ext))
      return show('浏览器不支持此格式。保留');
    show('正在读取… 当前使用');
    const input=reader=new FileReader();
    input.onerror=()=>{if(reader===input){reader=null;show('读取失败。保留')}};
    input.onload=()=>{
      if(reader!==input)return;
      reader=null;
      const song=loading=new Howl({
        src:[input.result],format:[ext],loop:true,volume:.4,preload:false,
        onload(){
          if(loading!==song)return;
          loading=null;release();track=song;name=file.name;show('')
        },
        onloaderror(){
          if(loading!==song)return;
          cancel();show('无法解码。保留')
        },
        onplayerror(){
          if(track!==song)return;
          release();show('无法播放，已恢复')
        }
      });
      song.load()
    };
    // A data URI goes straight to decodeAudioData, also under file://.
    input.readAsDataURL(file)
  }
  function sync(play){
    if(!track||running===play)return;
    running=play;
    if(play)id=track.play(id);
    else track.pause(id)
  }
  function rewind(){
    if(track&&id!=null)track.stop(id);
    id=undefined;running=false
  }
  return {context,bind,pick,clear,show,sync,rewind,busy:()=>!!(reader||loading),custom:()=>!!track,running:()=>running}
})();
