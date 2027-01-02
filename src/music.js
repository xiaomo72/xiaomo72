// CC0 tracks, source credits and processing notes in public/music/CREDITS.md.
let inCourtScore=false;
const RoyalScore=(()=>{
const cues=[0,1].map(i=>['/court/score-'+i+'.ogg','/court/score-'+i+'.mp3']);
const $=id=>document.getElementById(id),mute=()=>SFX.isMuted(),gains=[.80,.80],lengths=[60,64];
const cache=new Map(),loading=new Map(),names=['贝殿听潮','谒潮'];
let ctx=null,bus=null,warnGain=null,warnEQ=null,active=null,dying=null,epoch=0,pending=-1,phase=-1,onMap=false,show=null,touched=false,
    resumePoint=null,level=.62,bad=false,away=false,silentCG=false;
// Only a music preference; no interaction with accounts, map data or rewards.
try{const v=localStorage.getItem('coral.score.mix.volume');if(v!==null&&Number.isFinite(+v))level=Math.min(1,Math.max(0,+v));}catch{}
function label(){
 const pct=inCourtScore?Math.round(level*100):(typeof HarborScore!=='undefined'&&HarborScore.volume?HarborScore.volume():Math.round(level*100));
 for(const e of document.querySelectorAll('[onclick="Music.toggle()"]')){e.textContent=mute()?'配乐·静音':'配乐';e.setAttribute('aria-label',inCourtScore?'王廷配乐设置':'配乐设置');}
 const dlg=$('courtAudioDialog');
 if(dlg){
  const sub=dlg.querySelector('.courtAudioTop p');
  const desc=dlg.querySelector('h2 + p');
  if(sub)sub.textContent=inCourtScore?'珊瑚王廷 · 原创配乐':'鲸渊行动 · 局内配乐';
  if(desc)desc.textContent=inCourtScore
    ?'循三声空贝，听远处海螺作答。觐见女王时，独奏换成三拍行进的弦乐与低声合唱。'
    :'调节当前行动与大厅的背景音乐音量，战斗音效与提示音不受配乐静音影响。';
 }
 for(const [id,out] of [['courtAudioLevel','courtAudioValue']]){
  const a=$(id),b=$(out);if(a&&Number(a.value)!==pct)a.value=pct;if(b)b.textContent=pct+'%';
 }
 const hands=$('courtAudioMute');if(hands)hands.textContent=mute()?'开启游戏声音':'静音游戏';

 const note=$('courtAudioNote');if(note)note.textContent=inCourtScore
  ?(bad?'本机未能解码配乐，游戏可以继续。':mute()?'游戏已静音。':!level?'配乐音量为 0%，战斗提示音不受影响。':'下潜时播放探索曲，进入女王战后自动换曲。')
  :(mute()?'游戏已静音。':!pct?'配乐音量为 0%，战斗提示音不受影响。':'设置会同步保存至大厅背景配乐音量。');
}
async function decode(url){
  const r=await fetch(url);if(!r.ok)throw Error('score');
  return ctx.decodeAudioData(await r.arrayBuffer());
}
function load(k){
 if(cache.has(k))return Promise.resolve(cache.get(k));
 if(!loading.has(k))loading.set(k,decode(cues[k][0]).catch(()=>decode(cues[k][1])).then(b=>{loading.delete(k);cache.set(k,b);return b;},e=>{loading.delete(k);throw e;}));
 return loading.get(k);
}
function closeSource(a,seconds){
 if(!a)return;const at=ctx.currentTime,amp=a.g.gain;
 const estimated=Math.max(0,Math.min(1,(at-a.t0)/Math.max(.001,a.fadeIn)));
 try{if(!seconds){amp.cancelScheduledValues(at);amp.setValueAtTime(0,at);a.s.stop(at);a.g.disconnect();return;}
 if(amp.cancelAndHoldAtTime)amp.cancelAndHoldAtTime(at);else{amp.cancelScheduledValues(at);amp.setValueAtTime(estimated,at);}
 amp.linearRampToValueAtTime(0,at+seconds);a.s.stop(at+seconds+.012);}catch{}
}
function target(){
 return show!==null?show:onMap&&!silentCG?(phase<0?0:1):-1;
}
function playable(){
 return touched&&ctx?.state==='running'&&!mute()&&level>0&&!document.hidden&&!away&&(show!==null||!$('courtQuickSettings')?.open);
}
function mix(){
 let key=playable()?target():-1;
 if(key===active?.key){if(pending>=0){epoch++;pending=-1;}return;}
 if(key<0){
  if(pending>=0){pending=-1;epoch++;}
  if(active){
   if(target()===active.key)resumePoint={key:active.key,at:(active.off+ctx.currentTime-active.t0)%active.len};
   else resumePoint=null;
   if(dying)closeSource(dying,0);dying=active;active=null;
   closeSource(dying,document.hidden||away||mute()||!level?.012:.34);label();
  } else if(dying&&(document.hidden||away||mute()||!level))closeSource(dying,0);
  return;
 }
 if(pending===key)return;
 const gen=++epoch;pending=key;
 load(key).then(b=>{
  if(gen!==epoch||!playable()||target()!==key)return;
  pending=-1;bad=false;
  const t=ctx.currentTime,src=ctx.createBufferSource(),g=ctx.createGain();
  const len=Math.min(b.duration,lengths[key]),off=resumePoint?.key===key?resumePoint.at%len:0;
  resumePoint=null;
  const fade=active?(key===1?.64:.95):.30;
  if(dying)closeSource(dying,0);dying=active;if(dying)closeSource(dying,fade);
  src.buffer=b;src.loop=true;src.loopStart=0;src.loopEnd=len;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+fade);
  src.connect(g);g.connect(bus);const node={key,s:src,g,off,t0:t,len,fadeIn:fade};
  src.onended=()=>{try{g.disconnect();src.disconnect();}catch{}if(dying===node)dying=null;};
  src.start(t,off);active=node;label();
 },()=>{if(gen===epoch){bad=true;pending=-1;label();}});
}
function unlock(){
 touched=true;
 if(!mute())try{
  if(!ctx){ctx=SFX.context();if(!ctx){bad=true;label();return;}bus=ctx.createGain();bus.gain.value=level*.80;
   warnGain=ctx.createGain();warnEQ=ctx.createBiquadFilter();warnEQ.type='peaking';warnEQ.frequency.value=1060;warnEQ.Q.value=1.0;warnEQ.gain.value=0;
   bus.connect(warnEQ);warnEQ.connect(warnGain);warnGain.connect(ctx.destination);ctx.addEventListener('statechange',mix);}
  if(ctx.state!=='running')ctx.resume().then(mix,()=>{});else mix();
 }catch{bad=true;label();}
}
function play(cue,initial=-1){
 const map=cue==='deep_tide';
 if(!map&&!onMap&&show===null)return;
 onMap=map;show=null;phase=map?initial:-1;silentCG=false;resumePoint=null;mix();label();
}
function queen(n){if(!onMap||n===phase)return;phase=n;mix();}
function preview(k){
 if(k!==0&&k!==1)return;show=show===k?null:k;resumePoint=null;unlock();mix();label();
}
function toggle(){const gear=document.getElementById('courtQuickSettings');if(gear)gear.open=false;const d=$('courtAudioDialog');if(!d)return;unlock();if(!d.open)d.showModal();label();}
function sync(){if(touched&&!ctx&&!mute())unlock();mix();label();}
function volume(n){level=Math.max(0,Math.min(1,(Number(n)||0)/100));
 try{localStorage.setItem('coral.score.mix.volume',String(level));}catch{}
 if(bus){const at=ctx.currentTime;bus.gain.cancelScheduledValues(at);bus.gain.setTargetAtTime(level*.80,at,.035);}mix();label();}
// Sonar uses an 880/1320 Hz pair. Dip that register on the music only;
// a separate volume trim leaves the regal bass and the warning itself intact.
function bend(p,t,value,hold,home,attack=.014,release=.10){
 if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
 else{const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t);}
 p.setTargetAtTime(value,t,attack);p.setTargetAtTime(home,t+hold,release);
}
function duck(key='royal'){
 if(!warnGain||active?.key!==1||show!==null||mute())return;
 const t=ctx.currentTime;
 const strong=key==='breakPearl'||key==='prism'||key==='pillarReturn'||key==='royal';
 const hold=strong?.37:.275;
 bend(warnGain.gain,t,strong?.63:.77,hold,1);
 bend(warnEQ.gain,t,strong?-8.5:-6.5,hold,0,.012,.105);
}
function finale(kind){if(!onMap)return;if(kind==='defeat'){phase=-1;silentCG=true;mix();}else duck();}
function afterFilm(){if(silentCG){silentCG=false;mix();}}
document.addEventListener('visibilitychange',mix);window.addEventListener('pagehide',()=>{away=true;mix()});window.addEventListener('pageshow',()=>{away=false;mix()});
document.addEventListener('DOMContentLoaded',()=>{
 const gear=$('courtQuickSettings'),d=$('courtAudioDialog');
 gear?.addEventListener('toggle',mix);d?.addEventListener('close',()=>{show=null;resumePoint=null;mix();label();});
 label();
});
return {init:label,toggle,preview,play,queen,duck,sync,level:volume,unlock,finale,afterFilm,scene:()=>onMap?(phase<0?'court-explore':'court-queen'):'harbor',
 playing:()=>!!active,touched:()=>touched,volume:()=>Math.round(level*100),stamp:()=>ctx?.currentTime||0};
})();
const HarborScore=(()=>{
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
    const slider=document.getElementById('bgmLevel'),out=document.getElementById('bgmValue');
    if(slider&&Number(slider.value)!==volume)slider.value=volume;
    if(out)out.textContent=volume+'%';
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
    if(inCourtScore||!unlocked||!volume||SFX.isMuted()||document.hidden){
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
  return {init,play,sync,level,unlock,volume:()=>volume,scene:()=>scene};
})();
const Music={...RoyalScore,
 init(){HarborScore.init();RoyalScore.init()},
 toggle(){
   const gear=document.getElementById('courtQuickSettings');if(gear)gear.open=false;
   if(inCourtScore){RoyalScore.toggle();return;}
   const d=document.getElementById('courtAudioDialog');
   if(!d)return;
   HarborScore.unlock();
   if(!d.open)d.showModal();
   RoyalScore.init();
 },
 level(n){
   if(inCourtScore)RoyalScore.level(n);
   else{HarborScore.level(n);RoyalScore.init();}
 },
 play(id,phase){
   const was=inCourtScore;inCourtScore=id==='deep_tide';
   if(inCourtScore){HarborScore.sync();RoyalScore.unlock();RoyalScore.play(id,phase)}
   else{RoyalScore.play(id);HarborScore.play(id);if(was)HarborScore.sync();RoyalScore.init()}
 },
 sync(){HarborScore.sync();RoyalScore.sync()},
 scene(){return inCourtScore?RoyalScore.scene():HarborScore.scene()}
};
