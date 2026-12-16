// CC0 tracks, source credits and processing notes in public/music/CREDITS.md.
const Music=(()=>{
  const scenes={
    harbor:['harbor',1],shallow_station:['bay',1],frost_dock:['frost',1],abyss_ruins:['ruins',1],corn_valley:['bay',.90],
    elite:['elite',1],boss:['boss',.93],secret:['secret',1],extract:['elite',1.05]
  };
  let volume=30;
  try{const v=localStorage.getItem('whale.music.v1');if(v!==null&&Number.isFinite(+v))volume=Math.max(0,Math.min(100,+v));}catch{}
  let scene='harbor',ctx,bus,current,version=0,unlocked=false;
  const cache=new Map();
  function gain(){
    if(!bus)return;
    const level=document.hidden||SFX.isMuted()?0:volume*.004;
    bus.gain.setTargetAtTime(level,ctx.currentTime,.045);
  }
  function level(n){
    if(!Number.isFinite(+n))return;
    volume=Math.max(0,Math.min(100,Math.round(+n)));
    try{localStorage.setItem('whale.music.v1',String(volume));}catch{}
    gain();sync();
  }
  function buffer(name){
    if(cache.has(name))return cache.get(name);
    const url=typeof PACKED_MUSIC!=='undefined'?PACKED_MUSIC[name]:'music/'+name+'.mp3';
    const load=fetch(url).then(r=>!r.ok&&typeof PACKED_MUSIC==='undefined'?fetch('public/'+url):r).then(r=>{
      if(!r.ok)throw Error('music '+r.status);
      return r.arrayBuffer();
    }).then(bytes=>ctx.decodeAudioData(bytes)).catch(err=>{cache.delete(name);throw err});
    cache.set(name,load);
    if(cache.size>2)cache.delete(cache.keys().next().value);
    return load;
  }
  function fadeOut(old,seconds){
    if(!old)return;
    const now=ctx.currentTime, g=old.mix.gain;
    g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);
    g.linearRampToValueAtTime(0,now+seconds);
    old.src.stop(now+seconds+.03);
    old.src.onended=()=>{old.src.disconnect();old.mix.disconnect();};
  }
  async function sync(){
    const ticket=++version;
    if(!unlocked||!volume||SFX.isMuted()||document.hidden){
      if(current){fadeOut(current,.18);current=null;}
      return;
    }
    ctx=SFX.context();
    if(!ctx)return;
    if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);}
    gain();
    if(current?.scene===scene)return;
    const [name,rate]=scenes[scene];
    try{
      const data=await buffer(name);
      if(ticket!==version)return;
      const src=ctx.createBufferSource(),mix=ctx.createGain();
      src.buffer=data;src.loop=true;src.playbackRate.value=rate;
      src.connect(mix);mix.connect(bus);
      const now=ctx.currentTime,urgent=scene==='secret'||scene==='boss';
      const fade=scene==='extract' ? .48:urgent?1:1.6;
      mix.gain.setValueAtTime(0,now);
      mix.gain.linearRampToValueAtTime(urgent?1.06:1,now+fade);
      src.start(now);
      fadeOut(current,fade);
      current={scene,src,mix};
    }catch{if(ticket===version){fadeOut(current,.5);current=null;}}
  }
  function play(id){
    if(!Object.hasOwn(scenes,id)||scene===id)return;
    scene=id;sync();
  }
  function unlock(){
    if(unlocked&&ctx?.state==='running'&&current)return;
    unlocked=true;sync();
  }
  function init(){
    const start=()=>{if(!unlocked||ctx?.state==='suspended')unlock();};
    window.addEventListener('pointerdown',start,{passive:true});
    window.addEventListener('keydown',start);
    window.addEventListener('touchend',start,{passive:true});
    document.addEventListener('visibilitychange',()=>{gain();sync();});
    const slider=document.getElementById('bgmLevel'),label=document.getElementById('bgmValue');
    slider.value=volume;label.textContent=volume+'%';
    slider.oninput=()=>{level(slider.value);label.textContent=volume+'%';};
  }
  return {init,play,sync,level,unlock,scene:()=>scene};
})();
