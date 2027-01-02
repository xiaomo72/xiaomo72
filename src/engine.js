// ==================== 《鲸渊搜打撤》局内核心战斗与搜刮引擎 ====================
const CourtFocusHUD=(()=>{
 const $=id=>document.getElementById(id), media=typeof matchMedia==='function'?matchMedia('(max-width:780px), (orientation:landscape) and (max-height:540px)'):{matches:false,addEventListener(){},removeEventListener(){}};
 const guard=['鲨卫','狮鱼','砗磲','电鳗'], tags=['tide_shark','tide_lion','tide_clam','tide_eel'];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), put=(e,s)=>{if(e&&e.textContent!==s)e.textContent=s;};
 let latest=null,heroWrap=null,root=null,raid=null,lastMode=null,ro=null;
 function orientation(){
  const forced=document.body.classList.contains('virtual-landscape');
  return forced||innerWidth>innerHeight;
 }
 function compact(){
  return media.matches||document.body.classList.contains('virtual-landscape');
 }
 function layout(){
  if(!raid||!root||raid.classList.contains('hidden'))return;
  const east=orientation();root.classList.toggle('wide',east);
  const top=raid.querySelector('.hud-top'), b=heroWrap||raid.querySelector('.bars-wrap');
  if(top&&b)root.style.setProperty('--cf-top',Math.max(67,top.offsetTop+b.offsetTop+b.offsetHeight+5)+'px');
 }
 function mode(){
  if(!raid||!root)return false;
  const on=compact()&&raid.classList.contains('courtComfort');
  if(on!==lastMode){lastMode=on;raid.classList.toggle('court-focus-on',on);}
  return on;
 }
 function sync(m){
  latest=m;
  if(!mode()||!latest){if(root)root.hidden=true;return;}
  const k=latest;
  const open=k.queenAlive&&!k.exiting&&(k.active||k.seconds!==null||k.recovering||k.grace!==null);
  root.hidden=!open;
  if(!open){$('cfToggle').setAttribute('aria-expanded','false');$('cfDetails').hidden=true;return;}
  const time=k.castFlash?'已回生':k.seconds!==null?'回生 '+k.seconds.toFixed(1)+'秒':'未回生';
  const state=k.recovering?'回血中':k.grace!==null?'离殿 '+k.grace.toFixed(1)+'秒':
    k.light?'破绽':['一','二','三'][k.stage]+'阶段';
  put($('cfStage'),state);put($('cfPct'),k.percent+'%');put($('cfRevive'),time);
  root.dataset.urgent=k.seconds!==null&&k.seconds<2&&!k.castFlash?'1':'0';
  root.dataset.opening=k.light?'1':'0';
  const fill=$('cfFill');fill.style.transform='scaleX('+pct(k.percent)+')';
  if(!$('cfDetails').hidden)details(k);
 }
 const pct=v=>clamp(v/100,0,1);
 function details(m){
  if(!m)return;
  put($('cfDetailTitle'),'守卫增益 '+m.boosts+'/4');
  for(let i=0;i<4;i++){
   const el=$('cfG'+i),line=m.order[i],r=TideCourt.rite[tags[i]];
   put(el,guard[i]+' '+(line==='破'?'已击倒':r.word+' · '+({战:'交战',援:'应援',守:'在位'}[line]||line)));
   el.dataset.broken=line==='破'?'1':'0';
  }
  put($('cfDetailHint'),m.hint);
 }
 function setup(){
  raid=$('raidView');root=$('courtFocusHUD');if(!raid||!root)return;
  heroWrap=raid.querySelector('.bars-wrap');
  $('cfToggle').addEventListener('click',()=>{
    const d=$('cfDetails');d.hidden=!d.hidden;$('cfToggle').setAttribute('aria-expanded',String(!d.hidden));
    if(!d.hidden)details(latest);
  });
  if('ResizeObserver' in window){ro=new ResizeObserver(layout);ro.observe(raid);if(heroWrap)ro.observe(heroWrap);}
  window.addEventListener('resize',()=>{layout();mode();sync();},{passive:true});
  const change=()=>{layout();mode();sync()};if(media.addEventListener)media.addEventListener('change',change);else media.addListener?.(change);
  new MutationObserver(layout).observe(document.body,{attributes:true,attributeFilter:['class']});
 }

 if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('DOMContentLoaded',setup);
 return Object.freeze({sync});
})();

const WreckPassage=(()=>{
 const X0=214,X1=320,Y0=541,Y1=567,END=697, LEFT=194, RIGHT=340;
 const wheel={x:305,y:672};
 const delay=.72;
 const tau=2*Math.PI;
 const smooth=p=>p*p*(3-2*p);
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function install(walls){
   // Only carve the west end of the actual ship wall; the old south door and the whole palace are untouched.
   const i=walls.findIndex(w=>w.tideKind==='wreck'&&w.y===Y0&&w.h===26&&w.x<X0&&w.x+w.w>X1&&w.x+w.w<400);
   if(i<0)return null;
   const host=walls[i], gate={...host,x:X0,w:X1-X0,wreckHatch:true};
   walls.splice(i,1,{...host,w:X0-host.x},gate,{...host,x:X1,w:host.x+host.w-X1});
   walls.push({x:LEFT,y:Y1,w:X0-LEFT,h:END-Y1,tideKind:'wreck',wreckRail:true});
   walls.push({x:X1,y:Y1,w:RIGHT-X1,h:END-Y1,tideKind:'wreck',wreckRail:true});
   return {gate,begin:null,open:false};
 }
 function nearby(s,sight){
   const a=s?.map?.wreckPassage,p=s?.player;
   return !!(a&&!a.open&&a.begin===null&&!s.ended&&p&&p.hp>0&&Math.hypot(wheel.x-p.x,wheel.y-p.y)<54&&sight(p.x,p.y,wheel.x,wheel.y,s.map.walls));
 }
 function begin(s,sight){
   if(!nearby(s,sight))return false;
   s.map.wreckPassage.begin=s.time;return true;
 }
 function tick(s){
   const a=s?.map?.wreckPassage;
   if(!a||a.open||a.begin===null||s.time-a.begin+1e-7<delay||s.ended)return false;
   const walls=s.map.walls,i=walls.indexOf(a.gate);
   if(i>=0)walls.splice(i,1);
   a.open=true;return true;
 }
 function floor(c,s,l,t,r,b){
   const a=s.map.wreckPassage;
   if(!a||r<LEFT-34||l>RIGHT+34||b<Y0-12||t>END+46)return;
   const progress=a.begin===null?0:smooth(clamp((s.time-a.begin)/delay,0,1));
   c.save();
   // Narrow ship service passage. Once the gate is lifted, a cold trail shows the open route.
   c.fillStyle=a.open?'#173d48':'#193441';
   c.fillRect(X0,Y0,X1-X0,END-Y0+8);
   c.strokeStyle=a.open?'#659d9399':'#557d7f66';c.lineWidth=1.3;
   for(let y=Y0+11;y<END+10;y+=17){
    c.beginPath();c.moveTo(X0+3,y);c.lineTo(X1-3,y+2);c.stroke();
   }
   c.fillStyle='#132c41';c.fillRect(261,Y0,13,END-Y0);
   for(let y=Y1+9;y<END;y+=18){c.fillStyle=a.open?'#93c5aa99':'#547c7a70';c.fillRect(265,y,4,6);}
   if(a.open){
    c.strokeStyle='#8edfd399';c.lineWidth=2;c.lineCap='round';
    for(const y of [571,611,651]){c.beginPath();c.moveTo(259,y+5);c.lineTo(267,y-2);c.lineTo(275,y+5);c.stroke();}
    c.fillStyle='#94d1c679';c.fillRect(X0+5,Y0+3,X1-X0-10,3);
   }
   c.translate(wheel.x,wheel.y);
   c.beginPath();c.ellipse(0,7,19,10,0,0,tau);c.fillStyle='#102d40b7';c.fill();
   c.beginPath();c.roundRect(-14,-9,29,18,5);c.fillStyle='#355567';c.fill();c.strokeStyle='#111f33';c.lineWidth=2;c.stroke();
   c.save();c.translate(-1,-5);c.rotate(progress*tau*.37);
   c.strokeStyle=a.open?'#b7ded5':'#b09565';c.lineWidth=2.4;c.beginPath();c.arc(0,0,8,0,tau);c.stroke();
   for(let j=0;j<3;j++){c.rotate(tau/3);c.beginPath();c.moveTo(0,0);c.lineTo(7,0);c.stroke();}
   c.restore();
   c.fillStyle=a.open?'#96efcc':a.begin===null?'#c3a66b':'#f8d999';c.beginPath();c.arc(10,4,2.6,0,tau);c.fill();
   c.restore();
 }
 function gate(c,w,s){
   const a=s.map.wreckPassage;if(!a)return;
   const p=a.begin===null?0:smooth(clamp((s.time-a.begin)/delay,0,1));
   const part=w.w*.5;
   c.save();c.translate(w.x,w.y);
   // The two slatted plates slide into the original hull instead of disappearing mid-frame.
   c.beginPath();c.rect(0,-8,w.w,w.h+9);c.clip();
   for(let i=0;i<2;i++){
    const x=i*part+(i?1:-1)*p*part;c.save();c.translate(x,0);
    c.fillStyle='#413f49';c.strokeStyle='#222d3b';c.lineWidth=2;
    c.beginPath();c.roundRect(1,-6,part-2,w.h+4,3);c.fill();c.stroke();
    c.fillStyle='#69606a';c.fillRect(4,-4,part-8,6);
    for(let j=0;j<3;j++){
     c.strokeStyle='#a58c697a';c.lineWidth=1;
     c.beginPath();c.moveTo(6,5+j*5);c.lineTo(part-6,4+j*5);c.stroke();
    }
    c.fillStyle='#bba878';c.beginPath();c.arc(i?6:part-6,14,2,0,tau);c.fill();c.restore();
   }
   c.restore();
 }
 return Object.freeze({install,nearby,begin,tick,floor,gate,wheel});
})();

// Main maps and same-origin palace share the current battle body, not the legacy actor.
function paintRaidActor(ctx,p,skinId,t,input,lowFx){
  if(skinId==='diva'){Diva.player(ctx,p,t);return true;}
  const move=input.joyMove,stick=input.joyAim,k=input.keys||{},mouse=input.aimMode==='mouse';
  const dx=Number(!!(k.d||k.arrowright))-Number(!!(k.a||k.arrowleft)),dy=Number(!!(k.s||k.arrowdown))-Number(!!(k.w||k.arrowup));
  const aimPressure=Math.hypot(stick?.dx||0,stick?.dy||0),aimDrag=!!input.courtGrip?.drag;
  const look={mouse,local:true,firing:!!input.touchFireBtn,held:mouse&&input.mouseDown,
    aim:!mouse&&(aimDrag||!!stick?.active&&aimPressure>.18),
    drive:!!(dx||dy||move?.active&&Math.hypot(move.dx||0,move.dy||0)>.08),
    pressure:aimDrag?1:aimPressure,mx:input.mouseX,my:input.mouseY,lowFx};
  return window.WhaleBattleMotion?.draw(ctx,p,skinId,t,!look.held&&!look.firing&&!look.aim,look)===true;
}

const RaidEngine = (() => {
  let canvas = null;
  let ctx = null;
  let miniCanvas = null;
  let miniCtx = null;

  let running = false;
  let rafId = 0;
  let lastTs = 0;
  let state = null;
  let callbacks = {};
  let wideMobileView=true;
  let perfMode = 'balanced'; // 'low' | 'balanced' | 'high'
  let fpsCount = 0, fpsElapsed = 0, currentFps = 60;
  let miniBgCanvas = null, miniBgKey = '', miniNextAt = 0;

  function getPerfLimits() {
    const mobile = state?.touchSize?Math.min(state.touchSize.vw,state.touchSize.vh)<=780:
      typeof window !== 'undefined' && Math.min(window.innerWidth || 999, window.innerHeight || 999) <= 780;
    if (perfMode === 'low') return { dprCap: 1.15, maxParticles: 85, miniInterval: 115, navInterval: 0.36 };
    if (perfMode === 'high') return { dprCap: 2, maxParticles: 220, miniInterval: 65, navInterval: 0.24 };
    return { dprCap: mobile ? 1.5 : 1.75, maxParticles: 145, miniInterval: 85, navInterval: 0.28 };
  }

  // 输入状态（同时支持 PC 键鼠 + 手机双摇杆 + 自动瞄准）
  const input = {
    keys: {},
    mouseX: 0,
    mouseY: 0,
    mouseDown: false,
    aimMode: 'mouse', // 'mouse' | 'touch'
    joyMove: { active: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0 },
    joyAim:  { active: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0 },
    touchFireBtn: false,
    autoAim: true,
    swapStick: false,
  };

  let seededMode = false;
  let prngState = 123456789;
  let itemSeq = 0;

  function setSeed(seedStr) {
    let h = 2166136261 >>> 0;
    const s = String(seedStr || 'whale');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    prngState = h || 123456789;
    seededMode = true;
  }
  function clearSeed() { seededMode = false; }
  function rnd() {
    if (!seededMode) return Math.random();
    let t = (prngState += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function rand(min, max) { return min + rnd() * (max - min); }
  function randInt(min, max) { return Math.floor(rand(min, max + 1)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  const looseEpics = LOOT_ITEMS.filter(i => i.rarity === 'epic' && !i.limitedEdition && !i.relic && !i.eventOnly);
  const looseMythics = LOOT_ITEMS.filter(i => i.rarity === 'mythic' && !i.limitedEdition && !i.relic && !i.eventOnly && i.id !== 'open_weights');
  // 按稀有度权重与当前难度爆率抽取战利品（进一步收紧大金/大红爆率，稀世感拉满！）
function rollCourtLoot(mapDef, tierBoost = 0, forceRarity = null, diffDef = DIFFICULTIES[1], specificId = null, monster = false, quality = null) {
const d = diffDef || DIFFICULTIES[1];
const totalMult = mapDef.lootMult * (d.valueMult || 1);
if (specificId && LOOT_BY_ID[specificId] && !LOOT_BY_ID[specificId].limitedEdition) {
return makeLootInstance(LOOT_BY_ID[specificId], totalMult);
}
if (forceRarity === true || forceRarity === 'mythic') {
const mythics = LOOT_ITEMS.filter(i => i.rarity === 'mythic' && !i.relic && !i.eventOnly && !i.limitedEdition && i.id !== 'open_weights');
return makeLootInstance(mythics[randInt(0, mythics.length - 1)], totalMult);
}
if (forceRarity === 'legend') {
const legs = LOOT_ITEMS.filter(i => i.rarity === 'legend');
return makeLootInstance(legs[randInt(0, legs.length - 1)], totalMult);
}
const weights=CourtRewards.weights(quality?.bias||mapDef.rarityBias,tierBoost,d,monster);
if(quality?.guard)CourtRewards.bump(weights);
const entries = Object.entries(weights);
const total = entries.reduce((s, [, w]) => s + w, 0);
let r = rnd() * total;
let chosenRarity = 'common';
for (const [rid, w] of entries) {
r -= w;
if (r <= 0) { chosenRarity = rid; break; }
}
const pool = LOOT_ITEMS.filter(i => i.rarity === chosenRarity && i.id!=='songfish' && i.id!=='corn_cob' && !i.relic && !i.eventOnly && !i.limitedEdition && i.id !== 'open_weights');
const itemDef = pool[randInt(0, pool.length - 1)] || LOOT_ITEMS[0];
return makeLootInstance(itemDef, totalMult);
}
  function rollLootItem(mapDef, tierBoost = 0, forceRarity = null, diffDef = DIFFICULTIES[1], specificId = null, monster = false, containerType = null, safePurpleV1 = false) {
if(mapDef.deepTide)return rollCourtLoot(...arguments);
    const d = diffDef || DIFFICULTIES[1];
    const totalMult = mapDef.lootMult * (d.valueMult || 1);
if (specificId && LOOT_BY_ID[specificId] && !LOOT_BY_ID[specificId].limitedEdition) {
      return makeLootInstance(LOOT_BY_ID[specificId], totalMult);
    }
    if (forceRarity === true || forceRarity === 'mythic') {
      return makeLootInstance(looseMythics[randInt(0, looseMythics.length - 1)], totalMult);
    }
    if (forceRarity === 'legend') {
      const legs = LOOT_ITEMS.filter(i => i.rarity === 'legend');
      return makeLootInstance(legs[randInt(0, legs.length - 1)], totalMult);
    }
    const base = mapDef.rarityBias;
    const boost = Math.max(-0.5, tierBoost + (d.tierBoost || 0));
    const rMult = d.rarityMult || 1;
    const weights = {
      common:   Math.max(12.0, base.common - boost * 4.5),
      uncommon: Math.max(10.0, base.uncommon - boost * 1.4),
      rare:     Math.max(6.0, base.rare + boost * 2.5),
      epic:     Math.max(1.8, (base.epic + boost * 1.9) * (0.88 + 0.12 * rMult)),
      legend:   Math.max(0.22, (base.legend + boost * 0.72) * rMult),
      mythic:   Math.max(0.03, (base.mythic + boost * 0.16) * rMult),
    };
    // 只调整随机品质，保留箱子格数和各难度之间的差异。
    weights.legend *= .65;
    weights.mythic *= .45;
    if (monster) {
      weights.legend *= .60;
      weights.mythic *= .45;
    }
    const entries = Object.entries(weights);
    const total = entries.reduce((s, [, w]) => s + w, 0);
    const ticket = rnd() * total;
    let r = ticket;
    let chosenRarity = 'common';
    for (const [rid, w] of entries) {
      r -= w;
      if (r <= 0) { chosenRarity = rid; break; }
    }
    const pool = LOOT_ITEMS.filter(i => i.rarity === chosenRarity && i.id!=='songfish' && i.id!=='corn_cob' && !i.limitedEdition && !i.relic && !i.eventOnly && i.id !== 'open_weights');
    const pick = rnd();
    const itemDef = pool[Math.floor(pick * pool.length)] || LOOT_ITEMS[0];
    // 蓝鲸保险柜：只从白色区间划出「鲸渊之心」原单格概率的 15%。
    // 保留上面的原池抽取，不占用额外随机数；同种子其他物品、估值浮动和地形不受影响。
    if (containerType === 'safe' && !monster && chosenRarity === 'common') {
      const budget = weights.mythic * .15 / looseMythics.length;
      if (ticket < budget) return makeLootInstance(LOOT_BY_ID.heart_of_whale, totalMult);
      // 白色概率的 3 个百分点改为紫色；仍用同一张品质票和候选票。
      if (safePurpleV1 && ticket < budget + total * .03 && looseEpics.length)
        return makeLootInstance(looseEpics[Math.floor(pick * looseEpics.length)], totalMult);
    }
    return makeLootInstance(itemDef, totalMult);
  }

  // 独立种子，不改变地形、普通战利品、敌人或原有物品编号。
  // One independent draw per base slot. Do not reroll separately appended relics.
  function songfishSlots(items,seed,protectedSlots=0){
    if(!divaActive())return;
    items.forEach((it,j)=>{
      if(j<protectedSlots)return;
      setSeed(seed+'|songfish|'+j);
      if(rnd()<SONGFISH_RATE)Object.assign(it,LOOT_BY_ID.songfish);
    });
    clearSeed();
  }
  function addRelics(items,seed) {
    for(const def of WHALE_RELICS) {
      setSeed(seed+'|relic|'+def.id);
      if (relicHit(rnd)) items.push(makeLootInstance(def));
    }
    clearSeed();
  }

  // Roll once per original slot, independently of the world RNG and pickup order.
  // Multiplying all rarity weights would cancel out when the weights normalize.
  function applyWarningDrops(c,raidSeed,enabled,protectedSlots=0){
    if(!enabled)return;
    const keep=slot=>{
      setSeed(raidSeed+'|assist|'+c.id+'|'+slot);
      return rnd()<WARNING_DROP_RATE;
    };
    c.items=c.items.filter((it,i)=>i<protectedSlots||keep(LOOT_BY_ID[it.id]?.relic?it.id:i));
    if(c.medBonus)c.medBonus=keep('med');
    // An empty safe still counts toward the secret boss after the full unlock.
    if(c.type==='safe'&&!c.items.length)c.emptySafe=true;
    clearSeed();
  }

  // Independent per-item thinning: 50% real retention, not normalized rarity weights.
  // Uses a distinct stream so layout, other maps, and the guaranteed cob do not change.
  function applyCornValleyDrops(c,mapDef,raidSeed){
    if(!mapDef.cornOnly)return;
    const keep=slot=>{
      setSeed(raidSeed+'|corn-valley-loot|'+c.id+'|'+slot);
      return rnd()<CornValley.otherDropKeep;
    };
    c.items=c.items.filter((it,i)=>it.id==='corn_cob'||keep(it.uid||i));
    if(c.medBonus)c.medBonus=keep('med');
    if(c.type==='safe'&&!c.items.length)c.emptySafe=true;
    clearSeed();
  }

  function makeLootInstance(def, mult = 1) {
    const variance = rand(0.94, 1.08);
    return {
      uid: 'it_' + (++itemSeq) + '_' + Math.floor(rnd() * 90000 + 10000),
      id: def.id,
      name: def.name,
      rarity: def.rarity,
      icon: def.icon,
      desc: def.desc,
      value: def.id==='songfish'?1000:Math.round((def.value * mult * variance) / 100) * 100,
      revealed: false,
      revealProgress: 0,
    };
  }

  // ==================== 建筑房间与走廊地图生成器（3张地图独立布局 + 4档难度动态地形） ====================
  function buildMap(mapDef, diffDef = DIFFICULTIES[1], safePurpleV1 = false) {
    const W = mapDef.worldW;
    const H = mapDef.worldH;
    const walls = [];
    const rooms = [];
    const decors = [];
    const containers = [];
    const T = 36; // 墙体厚度
    const did = (diffDef && diffDef.id) || 'normal';
    const doorW = did === 'easy' ? 156 : did === 'normal' ? 128 : did === 'hard' ? 116 : 112;

    // 四周边界墙
    walls.push({ x: 0, y: 0, w: W, h: T });
    walls.push({ x: 0, y: H - T, w: W, h: T });
    walls.push({ x: 0, y: 0, w: T, h: H });
    walls.push({ x: W - T, y: 0, w: T, h: H });

    // 生成带门洞的精致房间
    function addRoom(rx, ry, rw, rh, label, doors = ['bottom'], safeCount = 0, crateCount = 3) {

      const wallT = 26;
      const dw = Math.min(doorW, Math.max(70, Math.min(rw, rh) - 64));

      rooms.push({ x: rx, y: ry, w: rw, h: rh, label, doors, dw });
      if (doors.includes('top')) {
        const seg = (rw - dw) / 2;
        walls.push({ x: rx, y: ry, w: seg, h: wallT });
        walls.push({ x: rx + seg + dw, y: ry, w: seg, h: wallT });
      } else {
        walls.push({ x: rx, y: ry, w: rw, h: wallT });
      }
      if (doors.includes('bottom')) {
        const seg = (rw - dw) / 2;
        walls.push({ x: rx, y: ry + rh - wallT, w: seg, h: wallT });
        walls.push({ x: rx + seg + dw, y: ry + rh - wallT, w: seg, h: wallT });
      } else {
        walls.push({ x: rx, y: ry + rh - wallT, w: rw, h: wallT });
      }
      if (doors.includes('left')) {
        const seg = (rh - dw) / 2;
        walls.push({ x: rx, y: ry, w: wallT, h: seg });
        walls.push({ x: rx, y: ry + seg + dw, w: wallT, h: seg });
      } else {
        walls.push({ x: rx, y: ry, w: wallT, h: rh });
      }
      if (doors.includes('right')) {
        const seg = (rh - dw) / 2;
        walls.push({ x: rx + rw - wallT, y: ry, w: wallT, h: seg });
        walls.push({ x: rx + rw - wallT, y: ry + seg + dw, w: wallT, h: seg });
      } else {
        walls.push({ x: rx + rw - wallT, y: ry, w: wallT, h: rh });
      }

      for (let i = 0; i < safeCount; i++) {
        spawnContainerInRect(rx + 60, ry + 60, rw - 120, rh - 120, 'safe');
      }
      const types = ['crate', 'gunbox', 'medbox'];
      for (let i = 0; i < crateCount; i++) {
        const t = i === 0 && rnd() < 0.55 ? 'gunbox' : types[randInt(0, types.length - 1)];
        spawnContainerInRect(rx + 54, ry + 54, rw - 108, rh - 108, t);
      }
    }

    function spawnContainerInRect(x, y, w, h, type) {
      const def = CONTAINER_TYPES[type];
      for (let tries = 0; tries < 22; tries++) {
        const cx = x + rnd() * Math.max(10, w);
        const cy = y + rnd() * Math.max(10, h);
        if (circleHitsWalls(cx, cy, 34, walls)) continue;
        if (containers.some(c => Math.hypot(c.x - cx, c.y - cy) < 74)) continue;
        const extra = (diffDef && rnd() < (diffDef.extraItemChance || 0)) ? 1 : 0;
        const count = randInt(def.items[0], def.items[1]) + extra;
        const items = [];
        for (let k = 0; k < count; k++) {
          items.push(rollLootItem(mapDef, def.tierBoost, false, diffDef, null, false, type, safePurpleV1));
        }
        containers.push({
          id: 'cnt_' + containers.length,
          type,
          x: cx,
          y: cy,
          items,
          searched: false,
          medBonus: !!def.medBonus,
        });
        return true;
      }
      return false;
    }

    const cx = W / 2;
    const cy = H / 2;
    const safeBonus = diffDef ? (diffDef.safeBonus || 0) : 0;
    let spawn = { x: 260, y: H - 140 };
    let extractZones = [];
    let doubaoSpots = [], cornHomes, cornPlaza;
if(mapDef.deepTide){
for(const [x,y,w,h,label,kind,doors,safes,boxes] of [...DeepTide.rooms,...(typeof CourtAnnex!=='undefined'?CourtAnnex.rooms:[])]){
const start=walls.length;
addRoom(x,y,w,h,label,doors,safes,boxes);
Object.assign(rooms[rooms.length-1],{tideKind:kind});
for(const v of walls.slice(start))v.tideKind=kind;
}
for(const [x,y,w,h,tideKind] of [...DeepTide.cover,...(typeof CourtAnnex!=='undefined'?CourtAnnex.cover:[])])walls.push({x,y,w,h,tideKind,isCrateWall:true});
spawn={x:1160,y:1636};
extractZones=[{id:'deep_tide_north',name:'北岩壁潜水钟',x:1158,y:154,radius:87}];
spawnContainerInRect(1015,1550,93,84,'medbox');
spawnContainerInRect(1216,1487,108,84,'gunbox');
}else if (mapDef.cornOnly) {
      // Hand-authored 2000×1500 farm plan, scaled to expanded co-op.
      const sx=W/2000,sy=H/1500,xy=(x,y)=>({x:x*sx,y:y*sy});
      const room=(x,y,w,h,label,doors,safes,boxes)=>addRoom(x*sx,y*sy,w*sx,h*sy,label,doors,safes,boxes);
      room(226,210,386,284,'西边烘干仓',['bottom','right','top'],0,4);
      room(793,161,414,235,'月照信号棚',['top','bottom','right','left'],1+safeBonus,4);
      room(1460,225,334,280,'东侧包装房',['bottom','left','right'],0,4);
      room(250,1020,350,260,'苞叶医疗棚',['top','right','bottom'],0,3);
      room(1442,1048,312,246,'货运接驳仓',['top','left','bottom'],0,3);
      const cover=[[385,618,133,40],[495,756,46,113],[678,580,42,135],[626,913,148,36],
        [849,1052,116,42],[1055,1052,116,42],[879,1227,122,39],[1316,886,38,115],
        [1487,710,126,41],[1686,620,39,118],[1597,912,89,40],[1128,528,131,41],[753,518,109,41]];
      if(did==='hard'||did==='extreme')cover.push([652,1055,42,120],[1302,1118,42,122]);
      if(did==='extreme')cover.push([560,635,96,35],[1334,605,96,35]);
      for(const [x,y,w,h] of cover)walls.push({...xy(x,y),w:w*sx,h:h*sy,isCrateWall:true});
      spawn=xy(1000,1374);
      extractZones=[
        {id:'ex1',name:'西堤玉米渡船',...xy(144,779),radius:86},
        {id:'ex2',name:'东田风车栈桥',...xy(1848,790),radius:86},
        {id:'ex3',name:'北门月光货梯',...xy(1273,126),radius:80},
      ];
      cornHomes=[[1012,785],[579,598],[1398,634],[712,1012],[1263,1154],[420,903],[1631,975],[1022,456],
        [1104,903],[1197,700],[807,735],[802,943],[344,735],[1672,841],[751,432],[1268,348],[1414,541],[613,546],[1316,1290],[731,1294]]
        .map(([x,y],slot)=>({...xy(x,y),slot}));
      cornPlaza={...xy(1000,746),rx:230*sx,ry:216*sy,landings:
        [[842,676],[956,616],[1094,616],[1160,710],[1134,850],[1029,899],[902,870],[833,794]]
        .map(([x,y])=>xy(x,y))};
    } else if (mapDef.id === 'shallow_station') {
      // ===== 地图 1：浅湾科研站（环形生态科考浮岛 + 东西双翼实验舱 + 南岸沙滩） =====
      addRoom(cx - 220, cy - 155, 440, 310, '蓝鲸中央科研金库', ['top', 'bottom', 'left', 'right'], 2 + safeBonus, 3);
      addRoom(150, 140, 420, 290, '珊瑚医疗培育室', ['right', 'bottom'], 1, 3);
      addRoom(W - 570, 140, 420, 290, '潮汐光学实验室', ['left', 'bottom'], 1, 3);
      addRoom(140, H - 440, 370, 280, '浅湾着陆补给站', ['top', 'right', 'bottom'], 0, 3);
      addRoom(cx - 190, 110, 380, 220, '观鲸声呐塔', ['bottom', 'left', 'right'], 1, 2);

      // 环形遮阳掩体
      [[cx - 420, cy - 85, 86, 46], [cx + 334, cy - 85, 86, 46], [cx - 420, cy + 85, 86, 46], [cx + 334, cy + 85, 86, 46], [cx - 60, H - 240, 120, 44]]
        .forEach(([x, y, w, h]) => walls.push({ x, y, w, h, isCrateWall: true }));

      spawn = { x: 260, y: H - 125 };
      doubaoSpots = [{ x: W - 360, y: 280 }, { x: 360, y: 280 }];
      extractZones = did === 'easy'
        ? [
            { id: 'ex1', name: '东岸浅湾浮桥', x: W - 260, y: H - 190, radius: 92 },
            { id: 'ex2', name: '北港鲸鱼潜艇', x: W - 180, y: 100, radius: 88 },
            { id: 'ex3', name: '西礁应急逃生舱', x: 165, y: 100, radius: 84 },
          ]
        : [
            { id: 'ex1', name: '北港鲸鱼潜艇', x: W - 150, y: 120, radius: 82 },
            { id: 'ex2', name: '东岸急流浮标', x: W - 140, y: H - 140, radius: 82 },
            { id: 'ex3', name: '西礁应急逃生舱', x: 140, y: 115, radius: 76 },
          ];
    } else if (mapDef.id === 'frost_dock') {
      // ===== 地图 2：霜鲸港船坞（南北货运走廊 + 四大集装箱仓库 + 码头迷宫栈道） =====
      addRoom(cx - 240, cy - 165, 480, 330, '港务调度金库', ['top', 'bottom', 'left', 'right'], 2 + safeBonus, 4);
      addRoom(140, 150, 460, 300, '冷链货柜A区', ['right', 'bottom'], 1, 4);
      addRoom(W - 600, 150, 460, 300, '重型军械货栈B区', ['left', 'bottom'], 1, 4);
      addRoom(140, H - 460, 460, 300, '破冰轮修船坞', ['top', 'right', 'left'], 0, 3);
      addRoom(W - 600, H - 460, 460, 300, '远洋珍宝货舱C区', ['top', 'left', 'right'], 1, 4);

      // 港口集装箱长条阵列（营造巷战感）
      [
        [cx - 460, cy - 150, 46, 150], [cx + 414, cy - 150, 46, 150],
        [cx - 460, cy + 40, 46, 150],  [cx + 414, cy + 40, 46, 150],
        [cx - 220, 220, 144, 42], [cx + 76, 220, 144, 42],
        [cx - 220, H - 230, 144, 42], [cx + 76, H - 230, 144, 42],
        [720, cy - 30, 110, 60],       [W - 830, cy - 30, 110, 60],
      ].forEach(([x, y, w, h]) => walls.push({ x, y, w, h, isCrateWall: true }));

      // 出生在西侧入港栈桥，路线感完全不同！
      spawn = { x: 120, y: cy };
      doubaoSpots = [{ x: W - 370, y: 300 }, { x: W - 370, y: H - 310 }];
      extractZones = did === 'easy'
        ? [
            { id: 'ex1', name: '北码头破冰艇', x: cx, y: 120, radius: 90 },
            { id: 'ex2', name: '东港灯塔渡口', x: W - 150, y: cy, radius: 88 },
            { id: 'ex3', name: '南湾拖轮撤离点', x: cx, y: H - 120, radius: 88 },
          ]
        : [
            { id: 'ex1', name: '东北深水航道艇', x: W - 135, y: 115, radius: 82 },
            { id: 'ex2', name: '东南急冻码头', x: W - 135, y: H - 120, radius: 82 },
            { id: 'ex3', name: '北端货运浮标', x: cx + 180, y: 105, radius: 76 },
          ];
    } else {
      // ===== 地图 3：深渊潮汐遗迹（对称星海神殿 + 四角祭坛偏殿 + 石柱圣殿大厅） =====
      addRoom(cx - 260, cy - 190, 520, 380, '星渊利维坦圣殿', ['top', 'bottom', 'left', 'right'], 3 + safeBonus, 4);
      addRoom(170, 160, 370, 290, '西北星辰密室', ['right', 'bottom'], 1, 3);
      addRoom(W - 540, 160, 370, 290, '东北潮汐秘殿', ['left', 'bottom'], 1, 3);
      addRoom(170, H - 450, 370, 290, '西南古鲸神龛', ['top', 'right'], 1, 3);
      addRoom(W - 540, H - 450, 370, 290, '东南海晶宝库', ['top', 'left'], 1, 3);
      addRoom(cx - 180, 110, 360, 210, '深渊北祭坛', ['top', 'bottom', 'left', 'right'], 1, 2);

      // 古代圣殿方尖石柱阵
      [
        [cx - 460, cy - 220, 68, 68], [cx + 392, cy - 220, 68, 68],
        [cx - 460, cy + 152, 68, 68], [cx + 392, cy + 152, 68, 68],
        [cx - 420, cy - 34, 68, 68],  [cx + 352, cy - 34, 68, 68],
        [cx - 165, 450, 68, 68], [cx + 97, 450, 68, 68],
      ].forEach(([x, y, w, h]) => walls.push({ x, y, w, h, isCrateWall: true }));

      // 出生在正南神殿入口广场！
      spawn = { x: cx, y: H - 120 };
      doubaoSpots = [{ x: W - 355, y: 305 }, { x: 355, y: 305 }];
      extractZones = did === 'easy'
        ? [
            { id: 'ex1', name: '圣殿西侧传送阵', x: 145, y: cy, radius: 90 },
            { id: 'ex2', name: '圣殿东侧传送阵', x: W - 145, y: cy, radius: 90 },
            { id: 'ex3', name: '北端星门浮标', x: cx, y: 110, radius: 85 },
          ]
        : [
            { id: 'ex1', name: '北境极光星门', x: cx, y: 95, radius: 80 },
            { id: 'ex2', name: '东北深渊裂隙舱', x: W - 130, y: 120, radius: 78 },
            { id: 'ex3', name: '西北远古潜艇', x: 130, y: 120, radius: 78 },
          ];
    }

    // 南侧碉堡占用原掩体区域，清出内部和出入口。
    // ===== 按难度动态改造地图结构（困难增设防线碉堡；高难新增戒严迷宫 + 秘密禁区金库！） =====
if (!mapDef.cornOnly && !mapDef.deepTide && (did === 'hard' || did === 'extreme')) {
      for (let i = walls.length - 1; i >= 0; i--) {
        const w = walls[i];
        if (w.isCrateWall && w.y >= H - 455 && w.x < cx + 250 && w.x + w.w > cx - 250) walls.splice(i,1);
      }
      // 困难及以上：在南/北主干道增设战术碉堡掩体
      walls.push({ x: cx - 320, y: H - 310, w: 120, h: 36, isCrateWall: true });
      walls.push({ x: cx + 200, y: H - 310, w: 120, h: 36, isCrateWall: true });
      addRoom(cx - 180, H - 455, 360, 210, did === 'extreme' ? '戒严秘密禁区金库' : '前线警戒碉堡', ['top', 'left', 'right', 'bottom'], did === 'extreme' ? 2 : 1, 3);
    }
if (!mapDef.cornOnly && !mapDef.deepTide && did === 'extreme') {
      // 高难专属：东西通道增设封锁集装箱迷宫掩体
      walls.push({ x: cx - 540, y: cy - 110, w: 38, h: 220, isCrateWall: true });
      walls.push({ x: cx + 502, y: cy - 110, w: 38, h: 220, isCrateWall: true });
      for (const offset of [-250, 90]) walls.push({ x: cx + offset, y: 385, w: 160, h: 34, isCrateWall: true });
    }

    // 联机专属侧翼与中继站，避开四队出生线、撤离点和中央通道。
if (mapDef.online && !mapDef.cornOnly && !mapDef.deepTide) {
      const names = mapDef.id === 'shallow_station'
        ? ['海草温室','潮间带样本库','浮标观测站','珊瑚育苗舱']
        : mapDef.id === 'frost_dock'
        ? ['旧渡轮候船室','东港检修站','冻品中转仓','南岸起重机房']
        : ['海镜回廊','落星祭室','月相观测台','沉没碑林'];
      const doors=['top','bottom','left','right'];
      addRoom(210,cy-140,370,280,names[0],doors,0,3);
      addRoom(W-580,cy-140,370,280,names[1],doors,0,3);
      addRoom(cx-735,155,340,240,names[2],doors,0,2);
      addRoom(cx+395,H-395,340,240,names[3],doors,0,2);
      for (const x of [cx-170,cx+70]) {
        for (const y of [cy-405,cy+365]) walls.push({x,y,w:100,h:40,isCrateWall:true});
      }
    }

    // 室外零散箱子
    const outdoorBoxes = did === 'extreme' ? 13 : did === 'hard' ? 11 : 9;
    for (let i = 0; i < outdoorBoxes; i++) {
      spawnContainerInRect(180, 180, W - 360, H - 360, i % 3 === 0 ? 'gunbox' : 'crate');
    }

    // 地表卡通装饰（随地图风格变化：浅湾浪泡珊瑚 / 霜鲸冰晶雪花 / 深渊星阵符文）
for (let i = 0; !mapDef.deepTide && i < 46; i++) {
      decors.push({
        x: rand(90, W - 90),
        y: rand(90, H - 90),
        kind: i % 3 === 0 ? 'bubbleSpot' : i % 3 === 1 ? 'coral' : 'star',
        size: rand(10, 22),
        phase: rand(0, Math.PI * 2),
      });
    }

    // 按关卡种子选两处，保证同局队伍看到的撤离点一致。
if(!mapDef.deepTide)extractZones.splice(randInt(0,extractZones.length-1),1);
    // 战术隐匿草丛（按关卡种子确定性分布，联机双方草丛位置完全一致）
    const bushes = [];
const targetBushes = mapDef.deepTide ? 22 : mapDef.online ? 24 : 16;
    const isInsideRoom = (x, y, pad = 26) => rooms.some(rm =>
      x > rm.x - pad && x < rm.x + rm.w + pad && y > rm.y - pad && y < rm.y + rm.h + pad
    );
    for (let attempt = 0; attempt < targetBushes * 18 && bushes.length < targetBushes; attempt++) {
      const r = Math.round(rand(46, 64));
      const bx = Math.round(rand(110, W - 110));
      const by = Math.round(rand(110, H - 110));
      if (circleHitsWalls(bx, by, r + 8, walls)) continue;
      if (Math.hypot(bx - spawn.x, by - spawn.y) < r + 95) continue;
      if (Math.hypot(bx - cx, by - cy) < r + 135) continue;
      if (doubaoSpots.some(sp => Math.hypot(bx - sp.x, by - sp.y) < r + 85)) continue;
if(mapDef.deepTide&&DeepTide.homes.some(([,x,y])=>Math.hypot(bx-x,by-y)<r+24))continue;
      if (cornHomes?.some(sp => Math.hypot(bx - sp.x, by - sp.y) < r + 60)) continue;
      if (containers.some(c => Math.hypot(bx - c.x, by - c.y) < r + 42)) continue;
      if (extractZones.some(z => Math.hypot(bx - z.x, by - z.y) < z.radius + r + 24)) continue;
      if (bushes.some(b => Math.hypot(bx - b.x, by - b.y) < b.r + r + 32)) continue;
      // 尽量放在室外通道/建筑外围（前 70% 尝试避开室内，保留 30% 可在开阔庭院/大房间角落）
      if (attempt < targetBushes * 12 && isInsideRoom(bx, by, 18)) continue;

      const clumpCount = randInt(3, 5);
      const clumps = [{ ox: 0, oy: 0, r: Math.round(r * 0.66) }];
      for (let k = 1; k < clumpCount; k++) {
        const ang = ((k - 1) / (clumpCount - 1)) * Math.PI * 2 + rand(-0.45, 0.45);
        const dist = rand(r * 0.28, r * 0.46);
        clumps.push({
          ox: Math.round(Math.cos(ang) * dist),
          oy: Math.round(Math.sin(ang) * dist),
          r: Math.round(rand(r * 0.42, r * 0.58)),
        });
      }
      const blades = [];
      for (let k = 0; k < 6; k++) {
        const ang = rand(0, Math.PI * 2);
        const dist = rand(4, r * 0.56);
        blades.push({
          ox: Math.round(Math.cos(ang) * dist),
          oy: Math.round(Math.sin(ang) * dist),
          len: Math.round(rand(12, 20)),
          ang: rand(-Math.PI * 0.85, -Math.PI * 0.15),
        });
      }
      bushes.push({
        id: 'bush_' + bushes.length,
        x: bx, y: by, r,
        phase: rand(0, Math.PI * 2),
        rustle: 0,
        clumps, blades,
      });
    }
if(mapDef.deepTide){
const wreckPassage=mapDef.deepTide?WreckPassage.install(walls):null;
// Resolve placement only after pillars, electrified reefs and ship rails exist. No RNG or loot changes.
if(mapDef.deepTide) {
 const roomAt=(x,y)=>rooms.find(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h);
 const annex=typeof CourtAnnex!=='undefined'?CourtAnnex:null;
 const quietPoints=annex?[...annex.nodes.map(n=>[n.x,n.y,82]),[annex.perch.x,annex.perch.y,65]]:[];
 if(wreckPassage)quietPoints.push([WreckPassage.wheel.x,WreckPassage.wheel.y,80]);
 const open=(x,y)=>!circleHitsWalls(x,y,34,walls)&&!quietPoints.some(([a,b,r])=>(x-a)**2+(y-b)**2<r*r)
    &&!(wreckPassage&&x>184&&x<350&&y>520&&y<739);
 const settled=containers.filter(c=>open(c.x,c.y));
 const pending=containers.filter(c=>!open(c.x,c.y));
 const sample=(c,switchRoom,nearBush)=>{
   const own=roomAt(c.x,c.y);
   const good=(x,y)=>x>60&&x<W-60&&y>60&&y<H-60&&open(x,y)
     &&(switchRoom||roomAt(x,y)===own)
     &&!settled.some(v=>(v.x-x)**2+(v.y-y)**2<74*74)
     &&(nearBush||!bushes.some(v=>(v.x-x)**2+(v.y-y)**2<(v.r+38)**2));
   for(let step=16;step<=Math.hypot(W,H);step+=16){
     if(!switchRoom&&own&&step>Math.hypot(own.w,own.h))break;
     // A bounded, deterministic radial search favours the nearest usable section of the same room.
     const count=Math.ceil(2*Math.PI*step/20),phase=(containers.indexOf(c)*2.3999632297)%(2*Math.PI);
     for(let j=0;j<count;j++){
       const a=phase+j*2*Math.PI/count,x=Math.round(c.x+Math.cos(a)*step),y=Math.round(c.y+Math.sin(a)*step);
       if(good(x,y))return {x,y};
     }
   }
   return null;
 };
 for(const c of pending){
   const point=sample(c,false,false)||sample(c,false,true)||sample(c,true,false);
   if(point)Object.assign(c,point);
   settled.push(c);
 }
}
return { W, H, coreW:W, wing:null, walls, rooms, decors, containers, extractZones, spawn, doubaoSpots, bushes, cornHomes, cornPlaza,wreckPassage };
}
    const wing=typeof MapWings!=='undefined'&&!mapDef.online?MapWings.add(mapDef.id,W,H,walls,rooms):null;
    return { W:wing?.W||W, H, coreW:W, wing, walls, rooms, decors, containers, extractZones, spawn, doubaoSpots, bushes, cornHomes, cornPlaza };
  }

  // ==================== 碰撞 & 视线检测 ====================
  function circleHitsRect(cx, cy, r, rect) {
    const nx = clamp(cx, rect.x, rect.x + rect.w);
    const ny = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - nx;
    const dy = cy - ny;
    return dx * dx + dy * dy < r * r;
  }

  function circleHitsWalls(cx, cy, r, walls) {
    for (let i = 0; i < walls.length; i++) {
      if (circleHitsRect(cx, cy, r, walls[i])) return true;
    }
    return false;
  }

  function moveWithSlide(ent, dx, dy, walls) {
    const r = ent.radius;
    if (dx !== 0) {
      ent.x += dx;
      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        if (circleHitsRect(ent.x, ent.y, r, w)) {
          if (dx > 0) ent.x = w.x - r;
          else ent.x = w.x + w.w + r;
        }
      }
    }
    if (dy !== 0) {
      ent.y += dy;
      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        if (circleHitsRect(ent.x, ent.y, r, w)) {
          if (dy > 0) ent.y = w.y - r;
          else ent.y = w.y + w.h + r;
        }
      }
    }
    if (state && state.map) {
      const minX = 36 + r, minY = 36 + r;
      ent.x = clamp(ent.x, minX, state.map.W - minX);
      ent.y = clamp(ent.y, minY, state.map.H - minY);
    }
  }

  // 精确线段-矩形求交：避免采样步长漏掉墙角/门框（怪物“隔角看见玩家”会顶着墙冲）
  function segmentHitsRect(x1, y1, x2, y2, rect) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    let t0 = 0, t1 = 1;
    const p = [-dx, dx, -dy, dy];
    const q = [x1 - rect.x, rect.x + rect.w - x1, y1 - rect.y, rect.y + rect.h - y1];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-9) {
        if (q[i] < 0) return false;
      } else {
        const r = q[i] / p[i];
        if (p[i] < 0) {
          if (r > t1) return false;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return false;
          if (r < t1) t1 = r;
        }
      }
    }
    return t0 <= t1;
  }

  function hasLineOfSight(x1, y1, x2, y2, walls) {
    // Reject only definitely disjoint boxes. Exact edge/door/corner checks stay unchanged.
    const l=Math.min(x1,x2),r=Math.max(x1,x2),t=Math.min(y1,y2),b=Math.max(y1,y2);
    for (let i = 0; i < walls.length; i++) {
      const w=walls[i];
      if (w.x>r || w.x+w.w<l || w.y>b || w.y+w.h<t) continue;
      if (segmentHitsRect(x1, y1, x2, y2, w)) return false;
    }
    return true;
  }

  // ==================== 草丛隐匿与探草破隐判定 ====================
  function getBushAt(x, y, bushes) {
    const list = bushes || state?.map?.bushes;
    if (!list || !list.length) return null;
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      const dx = x - b.x, dy = y - b.y;
      const rr = b.r + 6;
      if (dx * dx + dy * dy <= rr * rr) return b;
    }
    return null;
  }

  // 怪物和角色进入草丛后处于隐匿状态；开火/放技能/蓄力会短暂暴露；
  // 玩家/人机同草近距离可互相发现，AI 怪物则只有在玩家暴露或物理撞脸重叠时才会察觉。
  function isConcealedFrom(observer, target, bushes) {
    if (!target) return false;
    const list = bushes || state?.map?.bushes;
    if (!list || !list.length) return false;
    if ((target.bushRevealTimer || 0) > 0) return false;
    if (target.cast) return false;
    const tBush = getBushAt(target.x, target.y, list);
    if (!tBush) return false;
    if (!observer) return true;
    const d = Math.hypot(observer.x - target.x, observer.y - target.y);
    if (observer.typeId) {
      // AI 怪物：只要玩家静默躲在草丛里未开火/放技能，怪物完全看不到也不会索敌
      return true;
    }
    const touchDist = (observer.radius || 20) + (target.radius || 20) + 10;
    if (d < touchDist) return false;
    const oBush = getBushAt(observer.x, observer.y, list);
    if (oBush && oBush === tBush && d < 120) return false;
    return true;
  }

  // ==================== 网格寻路导航（BFS 流场，避免怪物撞墙发呆） ====================
  const NAV_CELL = 20;

  function buildNavField(W, H, walls, clearance) {
    const cols = Math.ceil(W / NAV_CELL);
    const rows = Math.ceil(H / NAV_CELL);
    const blocked = new Uint8Array(cols * rows);
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      const c0 = Math.max(0, Math.floor((w.x - clearance) / NAV_CELL));
      const c1 = Math.min(cols - 1, Math.floor((w.x + w.w + clearance) / NAV_CELL));
      const r0 = Math.max(0, Math.floor((w.y - clearance) / NAV_CELL));
      const r1 = Math.min(rows - 1, Math.floor((w.y + w.h + clearance) / NAV_CELL));
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          if (blocked[r * cols + c]) continue;
          const cx = c * NAV_CELL + NAV_CELL * 0.5;
          const cy = r * NAV_CELL + NAV_CELL * 0.5;
          if (circleHitsRect(cx, cy, clearance, w)) blocked[r * cols + c] = 1;
        }
      }
    }
    return {
      cols, rows, blocked,
      dist: new Int32Array(cols * rows),
      queue: new Int32Array(cols * rows),
      targetC: -1, targetR: -1,
    };
  }

  function findNearestFreeCell(field, c, r, maxRad = 6, lx = null, ly = null, walls = null) {
    const { cols, rows, blocked } = field;
    c = clamp(c, 0, cols - 1);
    r = clamp(r, 0, rows - 1);
    if (!blocked[r * cols + c]) return [c, r];
    const needLos = walls && lx !== null && ly !== null;
    for (let pass = 0; pass < (needLos ? 2 : 1); pass++) {
      const useLos = needLos && pass === 0;
      let best = null;
      let bestD = Infinity;
      for (let rad = 1; rad <= maxRad; rad++) {
        for (let dr = -rad; dr <= rad; dr++) {
          for (let dc = -rad; dc <= rad; dc++) {
            if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
            const rr = r + dr;
            const cc = c + dc;
            if (rr < 0 || rr >= rows || cc < 0 || cc >= cols) continue;
            if (blocked[rr * cols + cc]) continue;
            if (useLos) {
              const tx = cc * NAV_CELL + NAV_CELL * 0.5;
              const ty = rr * NAV_CELL + NAV_CELL * 0.5;
              if (!hasLineOfSight(tx, ty, lx, ly, walls)) continue;
            }
            const d = dc * dc + dr * dr;
            if (d < bestD) { bestD = d; best = [cc, rr]; }
          }
        }
        if (best) return best;
      }
    }
    return null;
  }

  function computeFlowField(field, targetX, targetY, walls = null) {
    const { cols, rows, blocked, dist, queue } = field;
    const tc = clamp(Math.floor(targetX / NAV_CELL), 0, cols - 1);
    const tr = clamp(Math.floor(targetY / NAV_CELL), 0, rows - 1);
    const free = findNearestFreeCell(field, tc, tr, 10, targetX, targetY, walls);
    // A player near a wall may occupy a cell blocked for this enemy's clearance.
    // The actual goal is the nearest reachable cell. Recheck line-of-sight as
    // they move within that cell, but never flood the same immutable grid twice.
    if (!free || (field.targetC === free[0] && field.targetR === free[1])) return false;
    field.targetC = free[0];
    field.targetR = free[1];
    dist.fill(-1);
    let qh = 0, qt = 0;
    const start = free[1] * cols + free[0];
    dist[start] = 0;
    queue[qt++] = start;
    while (qh < qt) {
      const idx = queue[qh++];
      const nd = dist[idx] + 1;
      const r = (idx / cols) | 0;
      const c = idx - r * cols;
      if (c > 0) {
        const ni = idx - 1;
        if (!blocked[ni] && dist[ni] === -1) { dist[ni] = nd; queue[qt++] = ni; }
      }
      if (c < cols - 1) {
        const ni = idx + 1;
        if (!blocked[ni] && dist[ni] === -1) { dist[ni] = nd; queue[qt++] = ni; }
      }
      if (r > 0) {
        const ni = idx - cols;
        if (!blocked[ni] && dist[ni] === -1) { dist[ni] = nd; queue[qt++] = ni; }
      }
      if (r < rows - 1) {
        const ni = idx + cols;
        if (!blocked[ni] && dist[ni] === -1) { dist[ni] = nd; queue[qt++] = ni; }
      }
    }
    return true;
  }

  // 实体所在格被安全边距判为“不可走”时，从周围挑选流场距离最近且能直线到达的可走格
  function findFlowExitCell(field, c, r, ent, walls) {
    const { cols, rows, blocked, dist } = field;
    // 只取最近一圈能到的可走格：避免从门框旁直接瞄向屋里更远的格子，导致横向顶门框
    for (let rad = 1; rad <= 5; rad++) {
      let best = null;
      let bestScore = Infinity;
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
          const rr = r + dr, cc = c + dc;
          if (rr < 0 || rr >= rows || cc < 0 || cc >= cols) continue;
          const ni = rr * cols + cc;
          if (blocked[ni] || dist[ni] < 0) continue;
          const tx = cc * NAV_CELL + NAV_CELL * 0.5;
          const ty = rr * NAV_CELL + NAV_CELL * 0.5;
          if (walls && !hasLineOfSight(ent.x, ent.y, tx, ty, walls)) continue;
          const geom = Math.hypot(tx - ent.x, ty - ent.y);
          const score = dist[ni] * 16 + geom;
          if (score < bestScore) { bestScore = score; best = [cc, rr]; }
        }
      }
      if (best) return best;
    }
    return null;
  }

  // 直线采样检查：供路径拉直用（走的是该怪物体型对应的导航网格）
  function navLineClear(field, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(2, Math.ceil(dist / (NAV_CELL * 0.5)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const c = clamp(Math.floor((x1 + dx * t) / NAV_CELL), 0, field.cols - 1);
      const r = clamp(Math.floor((y1 + dy * t) / NAV_CELL), 0, field.rows - 1);
      if (field.blocked[r * field.cols + c]) return false;
    }
    return true;
  }

  // 从流场中取下一步方向（梯度下降 + 前瞻拉直），若所在格被卡墙则先往最近可走格挪
  function getFlowStep(e, field) {
    if (!field) return null;
    const { cols, rows, blocked, dist } = field;
    const walls = state && state.map ? state.map.walls : null;
    const c = clamp(Math.floor(e.x / NAV_CELL), 0, cols - 1);
    const r = clamp(Math.floor(e.y / NAV_CELL), 0, rows - 1);
    const idx = r * cols + c;
    if (blocked[idx] || dist[idx] < 0) {
      let free = findFlowExitCell(field, c, r, e, walls);
      if (!free) free = findNearestFreeCell(field, c, r, 5, e.x, e.y, walls);
      if (!free) return null;
      const tx = free[0] * NAV_CELL + NAV_CELL * 0.5;
      const ty = free[1] * NAV_CELL + NAV_CELL * 0.5;
      const dx = tx - e.x, dy = ty - e.y;
      const len = Math.hypot(dx, dy) || 1;
      return { x: dx / len, y: dy / len };
    }
    const curD = dist[idx];
    if (curD <= 0) return null;

    // 沿梯度向前收集若干路点，再把最远的可直线到达的路点作为目标（抹平抖动的方块路径）
    const path = [];
    let cc = c, rr = r, cd = curD;
    for (let step = 0; step < 10; step++) {
      let bestIdx = -1;
      let bestD = cd;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = rr + dr, nc = cc + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          const ni = nr * cols + nc;
          if (blocked[ni]) continue;
          if (dr !== 0 && dc !== 0) {
            if (blocked[rr * cols + nc] || blocked[nr * cols + cc]) continue;
          }
          const nd = dist[ni];
          if (nd >= 0 && nd < bestD) {
            bestD = nd;
            bestIdx = ni;
          }
        }
      }
      if (bestIdx === -1) break;
      const br = (bestIdx / cols) | 0;
      const bc = bestIdx - br * cols;
      path.push({ x: bc * NAV_CELL + NAV_CELL * 0.5, y: br * NAV_CELL + NAV_CELL * 0.5 });
      cc = bc; rr = br; cd = bestD;
      if (cd <= 0) break;
    }

    let target = path[0];
    if (path.length > 1) {
      for (let i = path.length - 1; i >= 0; i--) {
        if (navLineClear(field, e.x, e.y, path[i].x, path[i].y)) { target = path[i]; break; }
      }
    }
    if (!target) {
      const dx = (field.targetC + 0.5) * NAV_CELL - e.x;
      const dy = (field.targetR + 0.5) * NAV_CELL - e.y;
      const len = Math.hypot(dx, dy);
      return len > 1 ? { x: dx / len, y: dy / len } : null;
    }
    const dx = target.x - e.x, dy = target.y - e.y;
    const len = Math.hypot(dx, dy);
    return len > 0.5 ? { x: dx / len, y: dy / len } : null;
  }

  function updateNavFields(dt, p) {
    if (!state || !state.navSmall || !state.navMid || !state.navBig) return;
    state.navTimer -= dt;
    if (state.navTimer > 0) return;
    state.navTimer = getPerfLimits().navInterval;
    // 按需计算流场：仅对存在追击中（或双排人机）的体型重算，且玩家未换格时直接复用
    let needSmall = !!state.arena, needMid = false, needBig = false;
    for (let i = 0; i < state.enemies.length; i++) {
      const e = state.enemies[i];
      if (e.hp <= 0 || e.state !== 'chase') continue;
      if (e.radius >= 38) needBig = true;
      else if (e.radius >= 25) needMid = true;
      else needSmall = true;
    }
    if (!needSmall && !needMid && !needBig) return;
    const walls = state.map.walls;
    const pc = clamp(Math.floor(p.x / NAV_CELL), 0, state.navSmall.cols - 1);
    const pr = clamp(Math.floor(p.y / NAV_CELL), 0, state.navSmall.rows - 1);
    let updated = false;
    if (needSmall && (state.navSmall.targetC !== pc || state.navSmall.targetR !== pr)) {
      updated = computeFlowField(state.navSmall, p.x, p.y, walls) || updated;
    }
    if (needMid && (state.navMid.targetC !== pc || state.navMid.targetR !== pr)) {
      updated = computeFlowField(state.navMid, p.x, p.y, walls) || updated;
    }
    if (needBig && (state.navBig.targetC !== pc || state.navBig.targetR !== pr)) {
      updated = computeFlowField(state.navBig, p.x, p.y, walls) || updated;
    }
    if (updated) state.navVersion = (state.navVersion || 0) + 1;
  }

  // 按怪物体型选导航网格：小怪 22 / 精英与蟹卫 28 / Boss 44，避免大体型穿不过门或卡门框
  function getNavFieldFor(e) {
    if (e.radius >= 38) return state.navBig;
    if (e.radius >= 25) return state.navMid;
    return state.navSmall;
  }

  // ==================== 启动一局搜打撤 ====================
  function startRaid(config, cbs) {
const baseMap=config.mapId==='deep_tide'?DEEP_TIDE_MAP:(MAPS.find(m=>m.id===config.mapId)||MAPS[0]);
    const raidSeed=config.raidSeed||('solo_'+Math.trunc(CornValley.now()));
if(baseMap.deepTide&&(config.online||config.roster)){cbs?.onToast?.('珊瑚王廷只支持单人。','info');return false;}
const accessoryId=typeof CourtAdornment!=='undefined'?CourtAdornment.raidSlot(config):config.cornCharm===true?'corn_charm':null;
if(baseMap.cornOnly&&accessoryId!=='corn_charm'){cbs?.onToast?.('要佩戴玉米棒饰品才能进入糯玉米空降谷。','info');return false;}
    callbacks = cbs || {};
    canvas = document.getElementById('gameCanvas');
ctx = canvas.getContext('2d',{alpha:false,willReadFrequently:typeof CourtVisuals!=='undefined'&&CourtVisuals.software()});
    miniCanvas = document.getElementById('minimapCanvas');
miniCtx = miniCanvas.getContext('2d',{willReadFrequently:true});
    const mapDef = raidMap(baseMap, config.online || config.roster);
const diffDef = mapDef.deepTide ? {...DIFFICULTIES.find(d=>d.id==='extreme'),name:'超难'} : DIFFICULTIES.find(d => d.id === config.difficultyId) || DIFFICULTIES[1];
    const weapon = WEAPONS.find(w => w.id === config.weaponId && (!w.requires||w.requires===config.skinId)) || WEAPONS[0];
    const armor = ARMORS.find(a => a.id === config.armorId) || ARMORS[0];
    const backpack = BACKPACKS.find(b => b.id === config.backpackId) || BACKPACKS[0];
    const safebox = SAFEBOXES.find(s => s.id === config.safeboxId) || SAFEBOXES[0];

    itemSeq = 0;
    setSeed(raidSeed + '_' + mapDef.id + '_' + diffDef.id);

    const map = buildMap(mapDef, diffDef, !(config.online||config.roster)||config.safePurpleV1===true);

    // 敌人生成（根据难度缩放血量、伤害、移速、射速、弹速与刷怪数）
    const enemies = [];
    function makeEnemyObj(typeId, x, y, uidSuffix) {
      const def = ENEMY_TYPES[typeId];
      const scaledHp = Math.max(20, Math.round(def.hp * diffDef.hpMult));
      const scaledDmg = Math.max(4, Math.round(def.damage * diffDef.dmgMult));
      const scaledSpeed = Math.round(def.speed * diffDef.speedMult);
      const scaledFireRate = Math.max(0.24, +(def.fireRate * diffDef.fireRateMult).toFixed(2));
      const scaledBulletSpeed = Math.round(def.bulletSpeed * diffDef.bulletSpeedMult);
      const sightMult = diffDef.id === 'easy' ? 0.88 : diffDef.id === 'extreme' ? 1.15 : diffDef.id === 'hard' ? 1.07 : 1.0;
      return {
        id: 'en_' + uidSuffix,
        typeId,
        name: def.name,
        isBoss: !!def.isBoss,
        isElite: !!def.isElite,
        isSecretBoss: !!def.isSecretBoss,
        x, y,
        vx: 0, vy: 0,
        radius: def.radius,
        hp: scaledHp,
        maxHp: scaledHp,
        speed: scaledSpeed,
        damage: scaledDmg,
        fireRate: scaledFireRate,
        burstCount: def.burstCount || 1,
        burstLeft: 0,
        burstTick: 0,
        pellets: def.pellets || 1,
        spread: def.spread || 0.06,
        bulletSpeed: scaledBulletSpeed,
        range: def.range,
        sight: Math.round(def.sight * sightMult),
        armorReduce: def.armorReduce || 0,
        canLunge: !!def.canLunge,
        lungeCd: rand(2.5, 4.2),
        lungeTimer: 0,
        lungeDx: 0,
        lungeDy: 0,
        enraged: false,
        summoned: false,
        sayText: '',
        sayTimer: 0,
        sayCd: rand(2.5, 5.0),
        angle: rand(0, Math.PI * 2),
        fireCd: rand(0.3, 0.85),
        bushRevealTimer: 0,
        state: 'patrol', // patrol | chase
        patrolTarget: { x, y },
        patrolWait: rand(0.5, 1.8),
        alertBubble: 0,
        alertMem: 0,
        stuckTimer: 0,
        navLock: 0,
        flowTimer: 0,
        flowCell: -1,
        flowVer: -1,
        flowDx: 0,
        flowDy: 0,
        flowHas: false,
        detourTimer: 0,
        detourDir: 1,
        hitFlash: 0,
        stunTimer: 0,
        chargeTimer: 0,
        burstCd: 3.0,
        seed: rand(0, 100),
      };
    }

    function spawnEnemy(typeId, x, y) {
      enemies.push(makeEnemyObj(typeId, x, y, String(enemies.length)));
    }
if(mapDef.deepTide){
const a=DeepTide.arena;
spawnEnemy('tide_queen',a.cx,a.cy);
Object.assign(enemies[0],{tidePhase:0,tideBeat:0,tideIdx:0,tideFx:0});
for(const [kind,c] of Object.entries(TideCourt.role)){
spawnEnemy(kind,c.x,c.y);Object.assign(enemies[enemies.length-1],{courtBeat:0,courtOpen:0,courtX:c.x,courtY:c.y});
}
for(const [type,x,y] of DeepTide.homes){
const r=ENEMY_TYPES[type].radius;
let place=[x,y];
const blocked=(a,b)=>circleHitsWalls(a,b,r+3,map.walls)||enemies.some(e=>Math.hypot(e.x-a,e.y-b)<r+e.radius+12);
if(blocked(x,y)){
place=null;
for(const dist of [36,64,92,128]){
for(let k=0;k<12;k++){
const q=k*Math.PI/6,px=x+Math.cos(q)*dist,py=y+Math.sin(q)*dist;
if(!blocked(px,py)){place=[px,py];break;}
}
if(place)break;
}
}
if(place)spawnEnemy(type,...place);
}
}else if (mapDef.cornOnly) {
      for (const home of map.cornHomes) {
        const e=makeEnemyObj('corn',home.x,home.y,'corn_'+home.slot+'_0');
        enemies.push(Object.assign(e,{home,lifeNo:0}));
      }
    } else {
      if (mapDef.hasBoss || config.online || config.roster) {
        spawnEnemy('boss', map.coreW / 2, map.H / 2);
        spawnEnemy('crab', map.coreW / 2 - 120, map.H / 2 + 70);
        if (diffDef.id !== 'easy') spawnEnemy('octo', map.coreW / 2 + 120, map.H / 2 - 70);
        if (diffDef.id === 'extreme') spawnEnemy('crab', map.coreW / 2 + 110, map.H / 2 + 80);
      } else if (mapDef.id === 'frost_dock') {
        spawnEnemy('crab', map.coreW / 2 - 80, map.H / 2);
        if (diffDef.id !== 'easy') spawnEnemy('crab', map.coreW / 2 + 80, map.H / 2);
        if (diffDef.id === 'extreme') spawnEnemy('octo', map.coreW / 2, map.H / 2 - 75);
      } else {
        spawnEnemy(diffDef.id === 'easy' ? 'octo' : 'crab', map.coreW / 2, map.H / 2);
        if (diffDef.id === 'extreme') spawnEnemy('crab', map.coreW / 2 + 75, map.H / 2);
      }

      // 在关键高价值房间刷新精英怪「豆包 · 语音精英」（带墙体碰撞安全寻位）
      const doubaoSpots = map.doubaoSpots || [{ x: map.coreW - 360, y: 290 }, { x: 355, y: 290 }];
      const doubaoCount = mapDef.id === 'shallow_station' ? 1 : 2;
      for (let i = 0; i < doubaoCount; i++) {
        const sp = doubaoSpots[i];
        if (!sp) continue;
        if (!circleHitsWalls(sp.x, sp.y, 28, map.walls)) {
          spawnEnemy('doubao', sp.x, sp.y);
        } else {
          for (let tries = 0; tries < 15; tries++) {
            const sx = clamp(sp.x + rand(-90, 90), 120, map.coreW - 120);
            const sy = clamp(sp.y + rand(-90, 90), 120, map.H - 120);
            if (!circleHitsWalls(sx, sy, 28, map.walls)) { spawnEnemy('doubao', sx, sy); break; }
          }
        }
      }

      const patrolStart=enemies.length;
      const pool = mapDef.id === 'shallow_station'
        ? ['diver', 'diver', 'octo', 'octo', 'crab']
        : mapDef.id === 'frost_dock'
          ? ['diver', 'octo', 'octo', 'crab', 'crab']
          : ['octo', 'octo', 'crab', 'crab', 'diver'];

      const newcomers = ['eel','jelly','ray'];
      pool.push(...newcomers);
      const scaledEnemyCount = Math.max(6, Math.round(mapDef.enemyCount * diffDef.countMult));
      for (let i = 0; i < scaledEnemyCount; i++) {
        for (let tries = 0; tries < 30; tries++) {
          const ex = rand(140, map.coreW - 140);
          const ey = rand(140, map.H - 140);
          if (config.roster) {
            const dx=Math.min(ex,map.coreW-ex)-92;
            const dy=Math.abs(Math.min(ey,map.H-ey)-map.H*.30);
            if (Math.hypot(dx,dy)<420) continue;
          } else if (Math.hypot(ex - map.spawn.x, ey - map.spawn.y) < 420) continue;
          if (circleHitsWalls(ex, ey, 32, map.walls)) continue;
          if (map.bushes?.some(b => Math.hypot(ex - b.x, ey - b.y) < b.r + 45)) continue;
          spawnEnemy(newcomers[i] || pool[randInt(0,pool.length-1)], ex, ey);
          break;
        }
      }

      // Use existing patrol slots, so no extra rolls alter map or chest generation.
      const slots=enemies.slice(patrolStart).filter(e=>['diver','octo','crab'].includes(e.typeId) && !e.isElite &&
        Math.hypot(e.x-map.spawn.x,e.y-map.spawn.y)>420);
      const origin=config.roster?{x:92,y:map.H*.30}:map.spawn;
      slots.sort((a,b)=>Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y));
      // Spread the five patrols out. Keep elite and boss slots intact.
      const chosen=[];
      const reserve=enemies.slice(patrolStart).filter(e=>!slots.includes(e)&&!e.isBoss&&!e.isElite);
      for(let i=0;i<5;i++){
        const pool=slots.length?slots:reserve;
        if(!pool.length)break;
        const gap=e=>Math.min(...chosen.map(v=>Math.hypot(v.x-e.x,v.y-e.y)));
        if(i)pool.sort((a,b)=>gap(b)-gap(a));
        const e=pool.shift(),home={x:e.x,y:e.y,slot:i};
        Object.assign(e,makeEnemyObj('corn',e.x,e.y,e.id.slice(3)),{home,lifeNo:0});
        chosen.push(e);
      }
    }
    clearSeed();
    const warnings=config.warnings===true;
    for(const c of map.containers){
      songfishSlots(c.items,raidSeed+'|'+c.id);
      addRelics(c.items,raidSeed+'|'+c.id);
      applyWarningDrops(c,raidSeed,warnings);
      applyCornValleyDrops(c,mapDef,raidSeed);
    }

    const activeSkin = Art.getSkin(config.skinId || 'azure');
    const heroDef = (typeof HERO_BY_ID !== 'undefined' && HERO_BY_ID[activeSkin.heroId]) || HEROES[0];
    const playerMaxHp = Math.max(80, 100 + (heroDef.hpBonus || 0) + (armor.hpBonus || 0));
    const wMaxDur = weapon.maxDurability || 100;
    const aMaxDur = armor.maxDurability || 100;
    const wDur = clamp(config.weaponDurability ?? wMaxDur, 0, wMaxDur);
    const aDur = clamp(config.armorDurability ?? aMaxDur, 0, aMaxDur);
    const heroShieldMult = heroDef.shieldMult || 1;
    const initMaxShield = aDur <= 0 ? 0 : Math.round((aDur / aMaxDur <= 0.30 ? armor.maxShield * 0.65 : armor.maxShield) * heroShieldMult);

    state = {
      eclipseFlareReady:config.eclipseFlare===true&&!config.online,eclipseLight:null,
raidSeed, warnings, makeEnemyObj, cornRespawns:[], cornCharm:accessoryId==='corn_charm', accessoryId, adornmentSpent:false, adornmentProof:null, cornPlazaAt:null,
      mapDef,
      diffDef,
      heroDef:activeSkin.id==='diva'?{...heroDef,skillName:'深海总谱',skillIcon:'♫'}:heroDef,
      map,
      mapFeature:mapDef.deepTide||typeof MapEvents==='undefined'||map.wing?.k==='rail'?null:MapEvents.create(mapDef.id,{...map,W:map.coreW},false),
      mapSync:null,
      skinId: activeSkin.id,
      time: 0,
      timeLeft: mapDef.duration,
      kills: 0,
      killCombo: 0,
      killComboTimer: 0,
      bossKilled: false,
      secretBossSpawned: false,
      secretBossKilled: false,
      doubaoKilled: false,
      searchedBoxes: 0,
      searchedSafes: 0,
      searchedSafeRooms: new Set(),
      warnedLowWepDur: wDur / wMaxDur <= 0.30,
      warnedLowArmDur: aDur / aMaxDur <= 0.30,
      ended: false,
      remotePlayers: new Map(),
      pendingLoot: new Set(),
      netSyncAccum: 0,
      calloutText: '',
      calloutTimer: 0,

      player: {
        x: map.spawn.x,
        y: map.spawn.y,
        vx: 0,
        vy: 0,
        radius: 19,
        angle: -0.4,
        hp: playerMaxHp,
        maxHp: playerMaxHp,
        shield: initMaxShield,
        maxShield: initMaxShield,
        armor,
        weapon,
        eclipseTier:weapon.id==='celestial_rail'&&[1,2,3,4].includes(config.eclipseTier)?config.eclipseTier:0,
        weaponDurability: wDur,
        weaponMaxDurability: wMaxDur,
        armorDurability: aDur,
        armorMaxDurability: aMaxDur,
        ammo: weapon.magSize,
        fireCd: 0,
        reloadTimer: 0,
        dashTimer: 0,
        dashCd: 0,
        invulnTimer: 0,
        dashDx: 0,
        dashDy: 0,
        speedBoostTimer: 0,
        inBush: false,
        bushId: null,
        bushRevealTimer: 0,
        skillCd: 0,
        skillMaxCd: heroDef.skillCd || 11,
        medkits: config.medkits ?? 2,
        medicines: {...config.medicines}, medicineCd:0,
        recoil: 0,
        muzzleFlash: 0,
        hurtFlash: 0,
        joyFlash: 0,
      },

      backpackSlots: backpack.slots,
      safeboxSlots: safebox.slots,
      bag: [],
      safe: [],

      enemies,
      bullets: [], impacts: [], musicTick:0, threat:0, musicUntil:0,
      particles: [],
      floatTexts: [],
      shockwaves: [],
      lightningArcs: [],
      skillEntities: [],

      camera: { x: map.spawn.x, y: map.spawn.y, shake: 0 },
      nearestContainer: null,
      openContainerId: null,
      extractTimer: 0,
      extractDuration: 5.0,
      extractSonarTick: 0,
      activeExtractZone: null,
      bannerTimer: 0,
      uiSyncAccum: 0,
      navSmall: buildNavField(map.W, map.H, map.walls, 22),
      navMid: buildNavField(map.W, map.H, map.walls, 28),
      navBig: buildNavField(map.W, map.H, map.walls, 44),
      navTimer: 0,
      navPlayerCell: -1,
      navVersion: 0,
    };
if(mapDef.deepTide && !config.online && !config.roster){

state.courtReturns=0;
state.courtRegistry=state.enemies.filter(e=>TideCourt.type(e)).map(e=>({id:e.id,typeId:e.typeId,x:e.x,y:e.y}));

}
    if (config.roster) {
      state.arena = createArena(state, config.roster, {damagePlayer,damageEnemy,moveWithSlide,
        getFlowStep,computeFlowField,hasLineOfSight,isConcealedFrom,spawnFloatText,onToast:callbacks.onToast});
    }
    if(state.mapFeature&&mapDef.online&&typeof MapSync!=='undefined'&&typeof Net!=='undefined'){
      const n=Net.getStatus(),a=state.arena;
      const ids=a?(config.roster||[]).filter(id=>typeof id==='string'&&id.startsWith('wh_')):[n.myId,...n.peers.map(x=>x.id)];
      const authority=()=>a?ids.find(id=>a.isLeader(id)):Net.roomAuthority();
      const f=state;
      f.mapSync=MapSync.create(f.mapFeature,n.myId,authority(),ids,{
        now:()=>performance.now()/1000,authority,player:()=>f.player,
        remote:id=>{if(a)return a.contact(id);const p=f.remotePlayers.get(id);return p&&performance.now()-p.lastSeen<1000?{x:p.tx,y:p.ty,hp:p.hp}:null;},
        send:m=>Net.sendGame({...m,raidSeed:f.raidSeed})
      });
      if(!f.mapSync)f.mapFeature=null;
    }
    // 绑定窗口尺寸与输入
    if(mapDef.deepTide)CourtVisuals.reset();
    resizeCanvas();
    bindInputs();
    miniBgKey = '';
    miniNextAt = 0;
    fpsCount = 0; fpsElapsed = 0; currentFps = 60;
    running = true;
    lastTs = performance.now();
    SFX.unlock();
Music.play(mapDef.id, -1);
    if (callbacks.onToast) {
      const mode=warnings?"预警开 · 掉落 ×"+WARNING_DROP_RATE:"预警关 · 正常掉落";
      if (state.arena) callbacks.onToast(`${mode}｜第 ${state.player.team+1} 队 · ${config.roster.filter(x=>x.startsWith('wh_')).length} 真人 · ${config.roster.filter(x=>x.startsWith('bot_')).length} 人机 · 青色队友免伤 · 前5秒免怪伤`, 'good',3200);
      else if(!mapDef.deepTide)callbacks.onToast(`🐳 已空降【${mapDef.name} · ${diffDef.icon}${diffDef.name}】 · ${mode}`, 'info',2600,'entry');
    }
    if (callbacks.onHUDUpdate) callbacks.onHUDUpdate(getHUDState());

    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
    return true;
  }

  function stopRaid() {
    if(state?.mapDef.deepTide)CourtVisuals.reset();
if(typeof CourtFinale!=='undefined')CourtFinale.endRaid();
    Music.play("harbor");
    running = false;
    cancelAnimationFrame(rafId);
    unbindInputs();
  }

  function isVirtualLandscape() {
    return document.body && document.body.classList.contains('virtual-landscape');
  }

  function getViewportSize() {
    if (isVirtualLandscape()) {
      return { vw: window.innerHeight, vh: window.innerWidth };
    }
    return { vw: window.innerWidth, vh: window.innerHeight };
  }
function royalScale(w,h){
return state?.mapDef.deepTide?Math.min(1,Math.max(.55,Math.min(w/550,h/685))):1;
}
  function raidCameraZoom(w,h){
if(state?.mapDef.deepTide){
 const wide=royalScale(w,h);
 if(wideMobileView)return wide;
 const slack=w<=h?h-Math.min(190,w*.46,h*.284)-112:h-104;
 return Math.max(wide,Math.min(1,wide*1.18,slack/430));
}
    // Phone landscape (including the game's rotated viewport): reveal more
    // ahead and above/below without shrinking the touch HUD.
    if(w>h && h<=560)return wideMobileView?Math.max(.80,Math.min(.90,.77+(h-320)/1550)):1;
    if(w>620||w>=h*.86)return 1;
    return wideMobileView?Math.max(.63,Math.min(.77,w/585)):Math.max(.80,Math.min(.87,w/465));
  }
  function raidScreenToWorld(x,y){
    const {vw,vh}=state.touchSize||getViewportSize(),z=raidCameraZoom(vw,vh);
    return {x:(x-vw/2)/z+state.camera.x,y:(y-vh/2)/z+state.camera.y};
  }
  function toGamePoint(clientX, clientY) {
    if (isVirtualLandscape()) {
      return { x: clientY, y: window.innerWidth - clientX };
    }
    return { x: clientX, y: clientY };
  }

  function resizeCanvas(qualityOnly=false) {
    if (!canvas) return;
    const { vw, vh } = getViewportSize();
const keep=state?.mapDef.deepTide&&input.aimMode==='touch'&&state.touchSize&&Math.abs(vw-state.touchSize.vw)<2&&Math.abs(vh-state.touchSize.vh)<156&&((vw>vh)===(state.touchSize.vw>state.touchSize.vh));
if(state?.mapDef.deepTide)state.touchSize={vw,vh};
    const budget=state?.mapDef.deepTide&&typeof CourtVisuals!=='undefined'&&CourtVisuals.throttled()&&perfMode!=='high'?1.15:getPerfLimits().dprCap;
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = Math.min(rawDpr, budget, Math.max(1, Math.sqrt(3600000 / (vw * vh))));
    if(canvas.width!==Math.round(vw*dpr))canvas.width=Math.round(vw*dpr);
    if(canvas.height!==Math.round(vh*dpr))canvas.height=Math.round(vh*dpr);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if(!keep&&qualityOnly!==true)resetHeldInput();
  }

  // ==================== 输入控制（PC 键鼠 + 手机触屏） ====================
  function onKeyDown(e) {
    if (!running || !state || state.ended) return;
    const k = e.key.toLowerCase();
    input.keys[k] = true;
    if (k === ' ') { e.preventDefault(); triggerDash(); }
    if (k === 'r') triggerReload();
    if (k === 'q' && !e.repeat) triggerHeal();
    if (!e.repeat && ['1','2','3'].includes(k)) useMedicine(Number(k)-1);
    if (k === 't' && !e.repeat) callbacks.onRepairArmor?.();
    if (k === 'e') triggerWhaleSkill();
    if (k === 'f' && !e.repeat) triggerInteract('key');
    if (k === 'g' && !e.repeat) mapAction();
    if (k === 'k' && !e.repeat) deployEclipseFlare();
    if (k === 'tab' || k === 'b') {
      e.preventDefault();
      if (callbacks.onToggleBag) callbacks.onToggleBag();
    }
    if (k === 'escape') {
      closeOpenContainer();
    }
  }
  function onKeyUp(e) {
    input.keys[e.key.toLowerCase()] = false;
    if (e.key.toLowerCase() === 'f') cancelUnlock('key');
  }
function courtFireContact(ev){
 if(!state?.mapDef.deepTide||state.ended||!running)return false;
 let grip=input.courtGrip;
 if(ev.type==='touchstart'){
  const pt=ev.changedTouches[0];
  if(!grip&&pt){
   const g=toGamePoint(pt.clientX,pt.clientY);
   input.courtGrip={id:pt.identifier,x:g.x,y:g.y,drag:false};
   input.aimMode='touch';input.touchFireBtn=true;
   return true;
  }
  return false; // 已有grip时不冒认处理:调用方走setTouchFire,其guard会保护grip中的开火状态
 }else if(grip){
  for(const pt of ev.changedTouches)if(pt.identifier===grip.id){
   if(ev.type==='touchmove'){
    const g=toGamePoint(pt.clientX,pt.clientY),dx=g.x-grip.x,dy=g.y-grip.y;
    if(Math.hypot(dx,dy)>(grip.drag?7:15)){
     grip.drag=true;grip.dir=Math.atan2(dy,dx);
    }else grip.drag=false;
   }else{input.touchFireBtn=false;input.courtGrip=null;}
   return true;
  }
 }
 return false; // v9:未匹配到grip的touchend不得吞掉松火信号,否则touchFireBtn粘住持续生成开火特效
}
function courtAim(p,walls,held){
 const heldTarget=state.aimTarget,depth=tideArenaDepth(p),range=p.weapon.range+48;
 let winner=null,score=Infinity;
 for(const e of state.enemies){
  if(e.hp<=0||e.retired||e.cast?.air)continue;
  if(e.typeId==='tide_queen'&&(depth<=0||e.courtLeash?.healing&&depth<COURT_REJOIN_DEPTH))continue;
  const x=e.x-p.x,y=e.y-p.y,d=Math.hypot(x,y);
  if(d>range||isConcealedFrom(p,e,state.map.bushes))continue;
  const sticky=heldTarget===e&&held&&d<p.weapon.range?clamp(.17*d,10,37):0;
  const cost=d-sticky-(d<e.radius+32?27:0);
  if(cost<score&&hasLineOfSight(p.x,p.y,e.x,e.y,walls)){winner=e;score=cost;}
 }
 state.aimTarget=winner;
 if(winner)p.angle=Math.atan2(winner.y-p.y,winner.x-p.x);
 else if(Math.hypot(p.vx,p.vy)>20&&p.dashTimer<=0)p.angle=Math.atan2(p.vy,p.vx);
}
  function onMouseMove(e) {
if(state?.mapDef.deepTide&&(input.joyMove.active||input.joyAim.active||input.courtGrip||e.sourceCapabilities?.firesTouchEvents))return;
    const pt = toGamePoint(e.clientX, e.clientY);
    input.mouseX = pt.x;
    input.mouseY = pt.y;
    input.aimMode = 'mouse';
  }
  function onMouseDown(e) {
if(state?.mapDef.deepTide&&(e.sourceCapabilities?.firesTouchEvents||input.courtGrip))return;
    if (e.button !== 0) return;
    if (e.target !== canvas) return;
    SFX.unlock();
    const pt = toGamePoint(e.clientX, e.clientY);
    input.mouseX = pt.x;
    input.mouseY = pt.y;
    input.mouseDown = true;
    input.aimMode = 'mouse';
  }
  function onMouseUp() {
    input.mouseDown = false;
  }
  function onPointerUpFire(e) {
    if (e.pointerType === 'mouse') input.mouseDown = false; // 触摸指针抬起不误清开火键/摇杆
  }

  // 手机双侧虚拟摇杆（左半屏移动，右半屏瞄准+射击；自动兼容虚拟横屏旋转）
  function onTouchStart(e) {
    if (!running || !state || state.ended) return;
    if (e.target !== canvas) return;
if(state?.mapDef?.deepTide&&e.cancelable)e.preventDefault();
    SFX.unlock();
    input.aimMode = 'touch';
    const { vw } = getViewportSize();
    const half = vw * 0.5;
    for (const t of e.changedTouches) {
      const pt = toGamePoint(t.clientX, t.clientY);
      const isMoveHalf = input.swapStick ? pt.x >= half : pt.x < half;
      if (isMoveHalf && !input.joyMove.active) {
        input.joyMove = { active: true, id: t.identifier, sx: pt.x, sy: pt.y, dx: 0, dy: 0 };
      } else if (!isMoveHalf && !input.joyAim.active) {
        input.joyAim = { active: true, id: t.identifier, sx: pt.x, sy: pt.y, dx: 0, dy: 0 };
      }
    }
  }

  function onTouchMove(e) {
    if (!running) return;
    if (e.target === canvas) e.preventDefault();
    const maxR = 54;
    for (const t of e.changedTouches) {
      const pt = toGamePoint(t.clientX, t.clientY);
      if (input.joyMove.active && t.identifier === input.joyMove.id) {
        const dx = pt.x - input.joyMove.sx;
        const dy = pt.y - input.joyMove.sy;
        const dist = Math.hypot(dx, dy);
        const scale = dist > maxR ? maxR / dist : 1;
        input.joyMove.dx = (dx * scale) / maxR;
        input.joyMove.dy = (dy * scale) / maxR;
      } else if (input.joyAim.active && t.identifier === input.joyAim.id) {
        const dx = pt.x - input.joyAim.sx;
        const dy = pt.y - input.joyAim.sy;
        const dist = Math.hypot(dx, dy);
        const scale = dist > maxR ? maxR / dist : 1;
        input.joyAim.dx = (dx * scale) / maxR;
        input.joyAim.dy = (dy * scale) / maxR;
      }
    }
  }

  function onTouchEnd(e) {
    for (const t of e.changedTouches) {
      if (input.joyMove.active && t.identifier === input.joyMove.id) {
        input.joyMove.active = false; input.joyMove.dx = 0; input.joyMove.dy = 0;
      }
      if (input.joyAim.active && t.identifier === input.joyAim.id) {
        input.joyAim.active = false; input.joyAim.dx = 0; input.joyAim.dy = 0;
      }
    }
  }

  let bound = false;
  function pressSearch(e) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    triggerInteract(e.pointerId);
  }
  function releaseSearch(e) { cancelUnlock(e.pointerId); }
  function resetHeldInput() {
    input.keys = {};
    input.mouseDown = false;
    input.touchFireBtn = false;
input.courtGrip=null;if(state)state.aimTarget=null;
    for (const stick of [input.joyMove,input.joyAim]) {
      stick.active=false;stick.id=null;stick.dx=0;stick.dy=0;
    }
    cancelUnlock();
  }
  function releaseWhenHidden() { if (document.hidden) resetHeldInput(); }
  function bindInputs() {
    if (bound) return;
    bound = true;
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', resetHeldInput);
    window.addEventListener('pagehide', resetHeldInput);
    document.addEventListener('visibilitychange', releaseWhenHidden);
    const search = document.getElementById('interactBtn');
    search.addEventListener('pointerdown', pressSearch);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      search.addEventListener(type, releaseSearch);
    }
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseUp); // 窗外松开鼠标不粘住开火
    window.addEventListener('pointerup', onPointerUpFire);
    window.addEventListener('pointercancel', onPointerUpFire);
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
    canvas.addEventListener('touchcancel', onTouchEnd);
  }

  function unbindInputs() {
    if (!bound) return;
    bound = false;
    window.removeEventListener('resize', resizeCanvas);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', resetHeldInput);
    window.removeEventListener('pagehide', resetHeldInput);
    document.removeEventListener('visibilitychange', releaseWhenHidden);
    const search = document.getElementById('interactBtn');
    search.removeEventListener('pointerdown', pressSearch);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      search.removeEventListener(type, releaseSearch);
    }
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mouseup', onMouseUp);
    document.removeEventListener('mouseleave', onMouseUp);
    window.removeEventListener('pointerup', onPointerUpFire);
    window.removeEventListener('pointercancel', onPointerUpFire);
    if (canvas) {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', onTouchEnd);
    }
    resetHeldInput();
  }

  // ==================== 主动技能与交互动作 ====================
  function triggerDash() {
    if (!state || state.ended) return;
    const p = state.player;
    if (p.dashCd > 0) return;
    let dx = 0, dy = 0;
    if (input.keys['w'] || input.keys['arrowup']) dy -= 1;
    if (input.keys['s'] || input.keys['arrowdown']) dy += 1;
    if (input.keys['a'] || input.keys['arrowleft']) dx -= 1;
    if (input.keys['d'] || input.keys['arrowright']) dx += 1;
    if (input.joyMove.active && Math.hypot(input.joyMove.dx, input.joyMove.dy) > 0.15) {
      dx = input.joyMove.dx; dy = input.joyMove.dy;
    }
    if (dx === 0 && dy === 0) {
      dx = Math.cos(p.angle); dy = Math.sin(p.angle);
    }
    const len = Math.hypot(dx, dy) || 1;
    p.dashDx = dx / len;
    p.dashDy = dy / len;
if(state.mapDef.deepTide){
const q=state.enemies.find(e=>e.typeId==='tide_queen'&&e.hp>0),c=q?.cast;
if(c?.key==='prism'&&c.remaining>0&&c.remaining<=.19&&insideTideArena(p)&&castHits(c,p)){
c.counter={x:p.x,y:p.y};
}
}
    p.dashTimer = 0.22;
    p.dashCd = +(2.3 * (state.heroDef?.dashCdMult || 1)).toFixed(2);
    SFX.dash();
    const s = Art.getSkin(state.skinId);
    for (let i = 0; i < 12; i++) {
      spawnParticle(p.x, p.y, rand(-90, 90), rand(-90, 90), rand(4, 9), s.skillColor, 0.45, 'bubble');
    }
  }

  function triggerReload() {
    if (!state || state.ended) return;
    const p = state.player;
    if (p.reloadTimer > 0 || p.ammo >= p.weapon.magSize) return;
    p.reloadTimer = +(p.weapon.reloadTime * (state.heroDef?.reloadMult || 1)).toFixed(2);
    SFX.reload();
  }

  function useMedicine(index) {
    if (!running || !state || state.ended) return;
    const p=state.player, med=MEDICINES[index];
    if (!med || !p.medicines[med.id] || p.medicineCd>0) return;
    if ((med.hp && p.hp>=p.maxHp) || (med.shield && p.shield>=p.maxShield) ||
        (med.seconds && p.speedBoostTimer>0)) {
      return callbacks.onToast?.(med.seconds?'加速中，汽水未消耗':'已满，药品未消耗','info',900);
    }
    if (!callbacks.consumeMedicine?.(med.id)) return;
    p.medicines[med.id]--;
    p.medicineCd=5;
    if (med.hp) p.hp=Math.min(p.maxHp,p.hp+med.hp);
    if (med.shield) p.shield=Math.min(p.maxShield,p.shield+med.shield);
    if (med.seconds) p.speedBoostTimer=med.seconds;
    SFX.heal();
    spawnFloatText(p.x,p.y-36,med.name,'#5eead4');
    callbacks.onHUDUpdate?.(getHUDState());
  }

  function triggerHeal() {
    if (!state || state.ended) return;
    const p = state.player;
    if (p.medkits <= 0) {
      if (callbacks.onToast) callbacks.onToast('曲奇医疗包用完啦！可以搜刮粉色医疗箱补充～', 'warn');
      return;
    }
    if (p.hp >= p.maxHp && p.shield >= p.maxShield) return callbacks.onToast?.('生命和护盾已满','info',900);
    p.medkits--;
    p.hp = Math.min(p.maxHp, p.hp + 58);
    p.shield = Math.min(p.maxShield, p.shield + 42);
    SFX.heal();
    spawnFloatText(p.x, p.y - 34, '+58 HP ✨', '#22c55e');
    for (let i = 0; i < 14; i++) {
      spawnParticle(p.x + rand(-18, 18), p.y + rand(-18, 18), rand(-30, 30), rand(-80, -30), rand(4, 7), '#4ade80', 0.65, 'star');
    }
  }

  function triggerWhaleSkill() {
    if (!state || state.ended) return;
    const p = state.player;
    if (p.skillCd > 0) return;
    p.skillCd = p.skillMaxCd;
    p.bushRevealTimer = Math.max(p.bushRevealTimer || 0, 1.35);
    const s = Art.getSkin(state.skinId);
    const heroId = s.heroId || 'whale';
    SFX.heroSkill(heroId);
    state.camera.shake = Math.max(state.camera.shake, 7);

    if (heroId === 'gpt') {
      // 星龙：霜龙御境（召唤持续 5.5 秒的寒渊霜龙核与寒霜领域：清弹冰冻 + 每 0.45s 自动追击冰弹 + 敌弹减速 45% + 领域内每秒回 6 护盾）
      const waveRadius = 190;
      state.shockwaves.push({ x: p.x, y: p.y, r: 22, maxR: waveRadius, life: 0.52, maxLife: 0.52, color: s.skillColor });
      let cleared = 0;
      state.bullets = state.bullets.filter(b => {
        if (!b.fromPlayer && Math.hypot(b.x - p.x, b.y - p.y) <= waveRadius) {
          cleared++;
          spawnParticle(b.x, b.y, rand(-60, 60), rand(-60, 60), 5, '#e0e7ff', 0.4, 'bubble');
          return false;
        }
        return true;
      });
      state.enemies.forEach(e => {
        if (e.cast?.air) return;
        const dist = Math.hypot(e.x - p.x, e.y - p.y);
        if (dist <= waveRadius) {
          e.slowTimer = Math.max(e.slowTimer || 0, 4.0);
          e.stunTimer = Math.max(e.stunTimer, e.isBoss ? 0.5 : 1.2);
          damageEnemy(e, 34, true);
        }
      });
      p.shield = Math.min(p.maxShield, p.shield + 18);
      (state.skillEntities ??= []).push({
        kind: 'dragon_core', x: p.x, y: p.y, r: waveRadius,
        life: 5.5, maxLife: 5.5, fireTick: 0.25, color: s.skillColor || '#a5b4fc',
        ownerSide: 'self',
      });
      spawnFloatText(p.x, p.y - 42, cleared > 0 ? `🐉 霜龙御境 · 破弹x${cleared}!` : '🐉 霜龙御境 · 冰龙核降临!', s.skillColor, true);
    } else if (heroId === 'gemini') {
      // 星猫：星跃幻闪（向移动/瞄准方向瞬移闪烁 175px 并获得 0.4s 无敌，原地留 3 秒诱敌幻影分身，散射追踪星刃并加速 2.6 秒）
      if (s.id === 'diva') p.soloAt = state.time;
      const origX = p.x, origY = p.y;
      let dx = 0, dy = 0;
      if (input.keys['w'] || input.keys['arrowup']) dy -= 1;
      if (input.keys['s'] || input.keys['arrowdown']) dy += 1;
      if (input.keys['a'] || input.keys['arrowleft']) dx -= 1;
      if (input.keys['d'] || input.keys['arrowright']) dx += 1;
      if (input.joyMove.active && Math.hypot(input.joyMove.dx, input.joyMove.dy) > 0.15) {
        dx = input.joyMove.dx; dy = input.joyMove.dy;
      }
      if (dx === 0 && dy === 0) {
        dx = Math.cos(p.angle); dy = Math.sin(p.angle);
      }
      const dlen = Math.hypot(dx, dy) || 1;
      dx /= dlen; dy /= dlen;
      const walls = state.map?.walls || [];
      for (let step = 0; step < 10; step++) {
        moveWithSlide(p, dx * 17.5, dy * 17.5, walls);
      }
      p.invulnTimer = Math.max(p.invulnTimer || 0, 0.40);
      p.speedBoostTimer = Math.max(2.6, p.speedBoostTimer);
      // 起点生成星穹幻影诱饵分身（吸引周边怪物与弹幕，3 秒或破盾后星尘爆裂）
      (state.skillEntities ??= []).push({
        kind: 'cat_decoy', x: origX, y: origY, r: 22, hp: 80, maxHp: 80,
        life: 3.0, maxLife: 3.0, angle: p.angle, skinId: state.skinId,
        color: s.skillColor || '#c084fc', ownerSide: 'self',
      });
      state.shockwaves.push({ x: origX, y: origY, r: 10, maxR: 110, life: 0.30, maxLife: 0.30, color: s.skillColor });
      state.shockwaves.push({ x: p.x, y: p.y, r: 12, maxR: 135, life: 0.32, maxLife: 0.32, color: s.skillColor });
      state.bullets = state.bullets.filter(b => b.fromPlayer || Math.hypot(b.x - p.x, b.y - p.y) > 135);
      for (let i = 0; i < 10; i++) {
        const t = i / 9;
        spawnParticle(origX + (p.x - origX) * t, origY + (p.y - origY) * t, rand(-35, 35), rand(-35, 35), 4.5, s.skillColor, 0.42, 'star');
      }
      const bladeCount = s.id === 'diva' ? 6 : 5;
      const sing = () => {
        for (let k = 0; k < bladeCount; k++) {
          const ba = p.angle + (k * Math.PI * 2) / bladeCount;
          state.bullets.push({
            fromPlayer: true,
            x: p.x + (s.id === 'diva' ? (Math.cos(p.angle) < 0 ? -23 : 23) : Math.cos(ba) * 20),
            y: p.y + (s.id === 'diva' ? -30 : Math.sin(ba) * 20),
            ...(s.id === 'diva' ? { costume: s, solo: 4, motif: true } : {}),
            vx: Math.cos(ba) * 580,
            vy: Math.sin(ba) * 580,
            damage: 34,
            color: s.skillColor,
            radius: 7,
            homing: true,
            hitIds: new Set(),
            distLeft: 760,
            type: 'BOOMERANG',
            spin: 0,
          });
        }
      };
      if (s.id === 'diva') { p.scoreAt = state.time + .51; p.releaseScore = sing; }
      else sing();
      spawnFloatText(p.x, p.y - 42, s.id === 'diva' ? '♫ 深海总谱 · 幻闪演奏!' : '✨ 星跃幻闪 · 留下幻影分身!', s.skillColor, true);
    } else if (heroId === 'claude') {
      // 绯语：真理星象穹顶（展开 4.8 秒防弹金色结界：持续拦截敌弹并转护盾 + 阵内射速 +22% 与回血回盾 + 挂 5 秒破防印记）
      const waveRadius = 210;
      state.shockwaves.push({ x: p.x, y: p.y, r: 24, maxR: waveRadius, life: 0.56, maxLife: 0.56, color: '#fbbf24' });
      state.bullets = state.bullets.filter(b => b.fromPlayer || Math.hypot(b.x - p.x, b.y - p.y) > waveRadius);
      p.hp = Math.min(p.maxHp, p.hp + 16);
      p.shield = Math.min(p.maxShield, p.shield + 14);
      state.enemies.forEach(e => {
        if (e.cast?.air) return;
        if (Math.hypot(e.x - p.x, e.y - p.y) <= waveRadius + 30) {
          state.lightningArcs.push({ x1: e.x, y1: e.y - 110, x2: e.x, y2: e.y, life: 0.30, maxLife: 0.30 });
          e.stunTimer = Math.max(e.stunTimer, e.isBoss ? 0.45 : 1.0);
          e.vulnTimer = Math.max(e.vulnTimer || 0, 5.0);
          damageEnemy(e, 38, true);
        }
      });
      (state.skillEntities ??= []).push({
        kind: 'truth_dome', x: p.x, y: p.y, r: waveRadius,
        life: 4.8, maxLife: 4.8, shieldGained: 0, maxShieldGain: 30,
        color: '#fbbf24', ownerSide: 'self',
      });
      for (let i = 0; i < 16; i++) {
        spawnParticle(p.x + rand(-24, 24), p.y + rand(-24, 24), rand(-40, 40), rand(-80, -20), 6, '#fde047', 0.65, 'star');
      }
      spawnFloatText(p.x, p.y - 42, '📖 真理星象穹顶 · 拦截防弹+破防!', '#fbbf24', true);
    } else {
      // 汐鲸 DeepSeek：鲸歌震爆（大范围清弹 + 击退晕眩 2.6s + 回 36 护盾与 10 生命）
      const waveRadius = 290;
      state.shockwaves.push({ x: p.x, y: p.y, r: 22, maxR: waveRadius, life: 0.52, maxLife: 0.52, color: s.skillColor });
      let cleared = 0;
      state.bullets = state.bullets.filter(b => {
        if (!b.fromPlayer && Math.hypot(b.x - p.x, b.y - p.y) <= waveRadius) {
          cleared++;
          spawnParticle(b.x, b.y, rand(-50, 50), rand(-50, 50), 5, s.skillColor, 0.35, 'bubble');
          return false;
        }
        return true;
      });
      state.enemies.forEach(e => {
        if(e.cast?.air)return;
        const dist = Math.hypot(e.x - p.x, e.y - p.y);
        if (dist <= waveRadius) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          moveWithSlide(e, Math.cos(ang) * (e.isBoss ? 28 : 88), Math.sin(ang) * (e.isBoss ? 28 : 88), state.map.walls);
          e.stunTimer = Math.max(e.stunTimer, e.isBoss ? 1.1 : 2.6);
          damageEnemy(e, 55, true);
        }
      });
      p.shield = Math.min(p.maxShield, p.shield + 36);
      p.hp = Math.min(p.maxHp, p.hp + 10);
      spawnFloatText(p.x, p.y - 40, cleared > 0 ? `🐳 鲸歌冲击波 · 破弹x${cleared}!` : '🐳 鲸歌冲击波!', s.skillColor);
    }

    if (state.arena && heroId !== 'gemini') {
      state.arena.hitArea(p,heroId==='gpt'?190:heroId==='claude'?210:290,heroId==='whale'?55:36);
    }
    if (typeof Net !== 'undefined') {
      Net.sendGame({ t: 'skill', x: Math.round(p.x), y: Math.round(p.y), skinId: state.skinId, heroId });
    }
  }

  // 同一名玩家、同一局；不合并队友进度。不在玩家界面公开触发条件。
  function secretReady(p,hasBoss) {
    return !!p && Number.isInteger(p.kills) && p.kills>=12 &&
      Number.isInteger(p.safes) && p.safes>=4 &&
      Number.isInteger(p.safeRooms) && p.safeRooms>=3 && p.safeRooms<=p.safes &&
      Number.isFinite(p.value) && p.value>=500000 &&
      p.ownDoubao===true && (!hasBoss || p.ownBoss===true);
  }

  function checkSecretBossTrigger(remote=null) {
if (!state || state.ended || state.secretBossSpawned || state.mapDef.cornOnly || state.mapDef.deepTide) return;
    // 双排请求和首领广播都沿用达标者的同一份进度；不接受缺少房间数的旧版包。
    const progress=remote ? remote.progress : {
      kills:state.kills, safes:state.searchedSafes, safeRooms:state.searchedSafeRooms?.size || 0,
      value:[...state.bag,...state.safe].reduce((sum,it)=>sum+it.value,0),
      ownBoss:!!state.ownBoss, ownDoubao:!!state.ownDoubao
    };
    if (!secretReady(progress,state.mapDef.hasBoss)) return;
    if (!remote && state.arena && !state.arena.owns()) {
      Net.sendGame({t:'secret_request',progress});
      return;
    }

    state.secretBossSpawned = true;
    const p = state.player;
    const d = state.diffDef || DIFFICULTIES[1];
    const def = ENEMY_TYPES.muscle_liang;
    let sx = state.map.W / 2;
    let sy = state.map.H / 2;
    for (let tries = 0; tries < 28; tries++) {
      const a = rand(0, Math.PI * 2);
      const dist = rand(360, 480);
      const cx = clamp(p.x + Math.cos(a) * dist, 120, state.map.W - 120);
      const cy = clamp(p.y + Math.sin(a) * dist, 120, state.map.H - 120);
      if (!circleHitsWalls(cx, cy, 44, state.map.walls)) { sx = cx; sy = cy; break; }
    }

    if (remote && !remote.request) {sx=remote.x;sy=remote.y;}
    else if (state.arena) Net.sendGame({t:'secret_spawn',x:sx,y:sy,progress});
    const sHp = Math.round(def.hp * d.hpMult);
    state.enemies.push({
      id: 'en_secret_liang',
      typeId: 'muscle_liang',
      name: def.name,
      isBoss: true,
      isElite: false,
      isSecretBoss: true,
      x: sx, y: sy, vx: 0, vy: 0,
      radius: def.radius,
      hp: sHp, maxHp: sHp,
      speed: Math.round(def.speed * d.speedMult),
      damage: Math.max(8, Math.round(def.damage * d.dmgMult)),
      fireRate: Math.max(0.28, +(def.fireRate * d.fireRateMult).toFixed(2)),
      burstCount: 1, burstLeft: 0, burstTick: 0,
      pellets: def.pellets, spread: def.spread,
      bulletSpeed: Math.round(def.bulletSpeed * d.bulletSpeedMult),
      range: def.range, sight: def.sight,
      armorReduce: def.armorReduce,
      canLunge: true, lungeCd: 2.8, lungeTimer: 0, lungeDx: 0, lungeDy: 0,
      enraged: false, summoned: false,
      sayText: '感受到极致的开源算力了吗！',
      sayTimer: 3.4, sayCd: 4.5,
      angle: Math.atan2(p.y - sy, p.x - sx),
      fireCd: 0.9, state: 'chase',
      patrolTarget: { x: sx, y: sy }, patrolWait: 1,
      alertBubble: 2.0, alertMem: 8.0, stuckTimer: 0, detourTimer: 0, detourDir: 1,
      hitFlash: 0, stunTimer: 0, chargeTimer: 0, burstCd: 3.0, seed: 77,
    });

    SFX.secretBossSpawn();
    state.camera.shake = 16;
    state.shockwaves.push({ x: sx, y: sy, r: 20, maxR: 340, life: 0.7, maxLife: 0.7, color: '#fbbf24' });
    if (callbacks.onToast) {
      callbacks.onToast('⚡ 异常算力波动！神秘肌肉强敌【？？？ · 开源肌肉战神】破壁降临！！', 'mythic', 4800);
    }
  }

  function cancelUnlock(source) {
    if (state?.unlock && (source === undefined || state.unlock.source === source)) {
      state.unlock = null;
      callbacks.onHUDUpdate?.(getHUDState());
    }
  }

  function mapFeatureView(){
    if(!state?.mapFeature)return {active:false,t:0,hit:false};
    return state.mapSync?MapSync.view(state.mapSync):{active:true,t:state.time,hit:true,waiting:''};
  }
  function mapEventAPI(){
    const s=state,p=s.player;
    return {beep:()=>SFX.sonar(),notice:(text,warn)=>callbacks.onToast?.(text,warn?'warn':'info',2350),
      hurt:(dmg)=>damagePlayer(dmg,null),push:(x,y)=>moveWithSlide(p,x,y,s.map.walls),
      teleport:z=>{
        if(circleHitsWalls(z.x,z.y,p.radius+4,s.map.walls))return false;
        p.x=z.x;p.y=z.y;p.vx=p.vy=0;p.dashTimer=0;
        s.camera.x=z.x;s.camera.y=z.y;s.activeExtractZone=null;s.extractTimer=0;
        s.navTimer=0;s.navPlayerCell=-1;return true;
      }};
  }
  const ECL_FLARE_DURATION=6,ECL_FLARE_RANGE=172;
  function deployEclipseFlare(){
    if(!running||!state||state.ended||state.online||!state.eclipseFlareReady||
       state.player.hp<=0||state.unlock||!document.getElementById('bagModal').classList.contains('hidden'))return false;
    if(!callbacks.consumeEclipseFlare?.())return false;
    state.eclipseFlareReady=false;
    state.eclipseLight={x:state.player.x,y:state.player.y,expires:state.time+ECL_FLARE_DURATION};
    SFX.sonar();callbacks.onHUDUpdate?.(getHUDState());
    return true;
  }
  function eclipseFlareGrade(c,light){
    if(c.searched||!searchable(c)||!c.items.length||Math.hypot(c.x-light.x,c.y-light.y)>ECL_FLARE_RANGE||
        !hasLineOfSight(light.x,light.y,c.x,c.y,state.map.walls)||
        !hasLineOfSight(state.player.x,state.player.y,c.x,c.y,state.map.walls))return '';
    const best=c.items.reduce((a,it)=>{
      const diff=(Number(it.value)||0)-(Number(a?.value)||0);
      return !a||diff>0||(!diff&&(RARITY_ORDER[it.rarity]||0)>(RARITY_ORDER[a.rarity]||0))?it:a;
    },null);
    return best&&Object.hasOwn(RARITIES,best.rarity)?best.rarity:'common';
  }
  function drawEclipseFlare(ctx,l){
    const fade=clamp((l.expires-state.time)/.5,0,1);
    const g=ctx.createRadialGradient(l.x,l.y,11,l.x,l.y,ECL_FLARE_RANGE);
    g.addColorStop(0,'#8dfef049');g.addColorStop(.62,'#5ee2f516');g.addColorStop(1,'#65d5e200');
    ctx.save();ctx.globalAlpha=.8*fade;
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(l.x,l.y,ECL_FLARE_RANGE,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#163748';ctx.strokeStyle='#c7ffe8';ctx.lineWidth=1.65;ctx.beginPath();ctx.ellipse(l.x,l.y+4,9,6,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#aff9d8';ctx.beginPath();ctx.ellipse(l.x,l.y+1,5,4,0,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function drawEclipseChestTint(ctx,c,rarity){
    const colors={common:'#e5edf9',uncommon:'#72f0ae',rare:'#70c3ff',epic:'#ca9cff',legend:'#ffcf62',mythic:'#ff617f'};
    const def=CONTAINER_TYPES[c.type]||CONTAINER_TYPES.crate;
    const w=(def.w||46)+16,h=(def.h||42)+17;
    ctx.save();ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle='#101930';ctx.lineWidth=4.9;
    Art.roundRect(ctx,c.x-w/2,c.y-h/2,w,h,10);ctx.stroke();
    if(rarity==='prismatic'){
      const prism=ctx.createLinearGradient(c.x-w/2,c.y-h/2,c.x+w/2,c.y+h/2);
      ['#ff74af','#ffdc7f','#76f7c0','#78c7ff','#e1a5ff'].forEach((color,i)=>prism.addColorStop(i/4,color));
      ctx.strokeStyle=prism;
    }else ctx.strokeStyle=colors[rarity]||colors.common;
    ctx.lineWidth=2.45;ctx.stroke();ctx.restore();
  }

  function mapAction(){
    if(!state?.mapFeature||state.ended||state.unlock||state.openContainerId||!document.getElementById('bagModal').classList.contains('hidden'))return false;
    const v=mapFeatureView();if(!v.active)return false;
    let yes;
    if(state.mapSync&&state.mapFeature.type==='pump'){
      const act=MapEvents.action(state.mapFeature,v.t,state.player);
      yes=act?MapSync.requestPump(state.mapSync,act.i):false;
    }else{
      yes=MapEvents.use(state.mapFeature,v.t,state.player,mapEventAPI());
      if(yes&&state.mapSync)MapSync.gateVisual(state.mapSync);
    }
    if(yes)callbacks.onHUDUpdate?.(getHUDState());
    return yes;
  }
  const wingFeedback={note:n=>n===3?SFX.sonar():SFX.safeTick?.(n/2),toast:(...a)=>callbacks.onToast?.(...a)};
const annexFeedback={note:n=>SFX.shellNote?.(n),toast:(...args)=>callbacks.onToast?.(...args)};
  function triggerInteract(source) {
    if (!state || state.ended) return;
    if (state.openContainerId) {
      closeOpenContainer();
      return;
    }
    const c = state.nearestContainer;
    if(state.unlock||!document.getElementById('bagModal').classList.contains('hidden'))return;
if(WreckPassage.begin(state,hasLineOfSight)){
 SFX.shellNote?.(1);
 callbacks.onToast?.('绞盘咬住了，暗门正在打开…','info',1100);
 callbacks.onHUDUpdate?.(getHUDState());return;
}
    if(!searchable(c)){
if(state.mapDef.deepTide&&typeof CourtAnnex!=='undefined'){
const n=CourtAnnex.nearby(state,hasLineOfSight);
if(CourtAnnex.interact(state,n,annexFeedback))callbacks.onHUDUpdate?.(getHUDState());
}
      if(state.map.wing&&MapWings.interact(state,MapWings.nearby(state,hasLineOfSight),wingFeedback,circleHitsWalls))callbacks.onHUDUpdate?.(getHUDState());
      return;
    }
    if (c.type === 'safe' && !c.searched) {
      state.unlock = { c, source, started: performance.now(), elapsed: 0, lastStep: 0 };
      SFX.safeTick?.(0);
      try { if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(16); } catch {}
      callbacks.onHUDUpdate?.(getHUDState());
      return;
    }
    openContainer(c);
  }

  function openContainer(c) {
    if (!c.searched) {
      state.searchedBoxes++;
      if (c.type === 'safe') {
        state.searchedSafes++;
        // 按保险柜所在房间去重，与玩家开柜时站在门内还是门外无关。
        const room = state.map.rooms.findIndex(r =>
          c.x >= r.x && c.x < r.x + r.w && c.y >= r.y && c.y < r.y + r.h);
        if (room >= 0) state.searchedSafeRooms.add(room);
      }
      if (c.medBonus) {
        c.medBonus = false;
        state.player.medkits++;
        spawnFloatText(c.x, c.y - 26, '+1 曲奇医疗包 🍪', '#f472b6');
        SFX.heal();
      }
      c.searched = true;
      SFX.openBox(c.type);
      if (state.heroDef && (state.heroDef.lootHealHp || state.heroDef.lootHealShield) && state.player) {
        const lp = state.player;
        if (state.heroDef.lootHealHp) lp.hp = Math.min(lp.maxHp, lp.hp + state.heroDef.lootHealHp);
        if (state.heroDef.lootHealShield) lp.shield = Math.min(lp.maxShield, lp.shield + state.heroDef.lootHealShield);
        spawnFloatText(lp.x, lp.y - 32, `📖 +${state.heroDef.lootHealHp}HP +${state.heroDef.lootHealShield}盾`, '#fbbf24');
      }
      checkSecretBossTrigger();
    } else {
      SFX.uiClick();
    }
    if(!c.items?.length){
      if(c.emptySafe)callbacks.onToast?.('保险柜已开启，本次未掉落物品','info');
      state.nearestContainer=null;
      return;
    }
    state.openContainerId = c.id;
    if (callbacks.onContainerChange) callbacks.onContainerChange(c);
  }

  function closeOpenContainer() {
    cancelUnlock();
    if (!state || !state.openContainerId) return;
    state.openContainerId = null;
    if (callbacks.onContainerChange) callbacks.onContainerChange(null);
  }

  // ==================== 背包 & 安全箱操作 ====================
  // Shared loot IDs give each chest one independent roll on all clients.
  function catEncounter(c,it){
if(state.mapDef.cornOnly||state.mapDef.deepTide||it?.id!=='songfish'||c.catChecked||state.ended||!divaActive())return;
    c.catChecked=true;
    setSeed(state.raidSeed+'|catgod|'+c.id);
    try {
      if(rnd()>=.02)return;
      const map=state.map, angle=rand(0,Math.PI*2);
      for(let i=0;i<128;i++){
        const a=angle+i*2.39996,r=300+(i%8)*30;
        const x=c.x+r*Math.cos(a),y=c.y+r*Math.sin(a);
        if(x<60||y<60||x>map.W-60||y>map.H-60||circleHitsWalls(x,y,41,map.walls))continue;
        if(i<64&&!hasLineOfSight(x,y,c.x,c.y,map.walls))continue;
        const e=state.makeEnemyObj('catgod',x,y,'cat_'+c.id);
        Object.assign(e,{state:'chase',alertMem:12,fireCd:2,sayText:'鱼干归我，福气归你！',sayTimer:2.4});
        state.enemies.push(e);
        SFX.secretBossSpawn();
        callbacks.onToast?.('隐藏 BOSS · 小猫之神现身！击败可得 66 个歌姬鱼干','mythic',3900);
        return;
      }
    }finally{clearSeed()}
  }

  function lootItemFromContainer(containerId, itemUid, toSafe = false) {
    if (!state) return false;
    const c = state.map.containers.find(x => x.id === containerId);
    if (!c) return false;
    const idx = c.items.findIndex(it => it.uid === itemUid);
    if (idx === -1) return false;
    const item = c.items[idx];
    if (!item.revealed) return false;

    if (toSafe) {
      if (state.safe.length >= state.safeboxSlots) {
        if (callbacks.onToast) callbacks.onToast('安全箱已满！先将低价物品移回背包吧～', 'warn');
        return false;
      }
      c.items.splice(idx, 1);
      state.safe.push(item);
    } else {
      if (state.bag.length >= state.backpackSlots) {
        if (callbacks.onToast) callbacks.onToast('背包满啦！可以丢弃低价杂物或升级大背包～', 'warn');
        return false;
      }
      c.items.splice(idx, 1);
      state.bag.push(item);
    }

    catEncounter(c,item);
    SFX.pickup();
    checkSecretBossTrigger();
    if (typeof Net !== 'undefined') {
      Net.sendGame({ t: 'loot_take', cid: containerId, uid: item.uid });
    }
    if (callbacks.onContainerChange) callbacks.onContainerChange(c);
    if (callbacks.onHUDUpdate) callbacks.onHUDUpdate(getHUDState());
    return true;
  }

  function lootAllRevealed(containerId) {
    if (!state) return;
    const c = state.map.containers.find(x => x.id === containerId);
    if (!c) return;
    let moved = 0;
    const takenUids = [];
    // 按稀有度与估值从高到低依次装包，确保幻彩/大红优先锁入安全箱
    const indices = c.items
      .map((it, idx) => ({ it, idx }))
      .filter(x => x.it.revealed)
      .sort((a, b) => ((RARITY_ORDER[b.it.rarity] || 0) - (RARITY_ORDER[a.it.rarity] || 0)) || (b.it.value - a.it.value));
    const takenSet = new Set();
    for (const { it, idx } of indices) {
if (!it.limitedEdition && (it.rarity === 'prismatic' || it.rarity === 'mythic' || it.rarity === 'legend') && state.safe.length < state.safeboxSlots) {
        state.safe.push(it);
        takenUids.push(it.uid);
        takenSet.add(idx);
        moved++;
      } else if (state.bag.length < state.backpackSlots) {
        state.bag.push(it);
        takenUids.push(it.uid);
        takenSet.add(idx);
        moved++;
      }
    }
    if (takenSet.size > 0) {
      for(const idx of takenSet)catEncounter(c,c.items[idx]);
      c.items = c.items.filter((_, idx) => !takenSet.has(idx));
    }
    if (moved > 0) {
      SFX.pickup();
      checkSecretBossTrigger();
      if (typeof Net !== 'undefined') {
        takenUids.forEach(uid => Net.sendGame({ t: 'loot_take', cid: containerId, uid }));
      }
      if (c.items.length === 0) closeOpenContainer();
      else if (callbacks.onContainerChange) callbacks.onContainerChange(c);
      if (callbacks.onHUDUpdate) callbacks.onHUDUpdate(getHUDState());
    }
  }

  function moveBagSafe(uid, fromSafe) {
    if (!state) return;
    if (fromSafe) {
      if (state.bag.length >= state.backpackSlots) {
        if (callbacks.onToast) callbacks.onToast('背包已满，无法移出安全箱', 'warn');
        return;
      }
      const idx = state.safe.findIndex(x => x.uid === uid);
      if (idx === -1) return;
      state.bag.push(state.safe.splice(idx, 1)[0]);
    } else {
      if (state.safe.length >= state.safeboxSlots) {
        if (callbacks.onToast) callbacks.onToast('安全箱已满！先移出一件腾位置吧', 'warn');
        return;
      }
      const idx = state.bag.findIndex(x => x.uid === uid);
      if (idx === -1) return;
      state.safe.push(state.bag.splice(idx, 1)[0]);
    }
    SFX.pickup();
    if (callbacks.onHUDUpdate) callbacks.onHUDUpdate(getHUDState());
  }
function dropItem(uid, fromSafe, held=false) {
    if (!state) return;
    const list = fromSafe ? state.safe : state.bag;
    const idx = list.findIndex(x => x.uid === uid);
    if (idx === -1) return;
if(typeof CourtAdornment!=='undefined'&&CourtAdornment.is(list[idx])&&(!held||state.ended))return;
    list.splice(idx, 1);
    SFX.uiClick();
    if (callbacks.onHUDUpdate) callbacks.onHUDUpdate(getHUDState());
  }

  // ==================== 粒子与飘字 ====================
  function spawnParticle(x, y, vx, vy, size, color, life, shape = 'circle') {
    if (state.particles.length >= getPerfLimits().maxParticles) return;
    state.particles.push({ x, y, vx, vy, size, color, life, maxLife: life, shape });
  }

  function spawnFloatText(x, y, text, color = '#ffffff', big = false) {
    state.floatTexts.push({ x, y, text, color, big, life: 0.95, maxLife: 0.95 });
  }

  // ==================== 战斗结算 ====================
  function alertNearbyEnemies(x, y, radius) {
    for (const other of state.enemies) {
      if (!state.arena && isConcealedFrom(other, state.player, state.map.bushes)) continue;
      if (Math.hypot(other.x - x, other.y - y) <= radius) {
        other.alertMem = 5.0;
        if (other.state !== 'chase') {
          other.state = 'chase';
          other.alertBubble = 1.0;
        }
      }
    }
  }
const CourtPulse=(()=>{
 const quiet=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tau=Math.PI*2,stop=(v,l=0,h=1)=>Math.max(l,Math.min(v,h));
 function fracture(e,who){
  e.shatter={at:state.time,x:e.x,y:e.y,who};
  if(Math.hypot(state.player.x-e.x,state.player.y-e.y)<660&&state.time-(state.crackTone??-20)>.18){
   state.crackTone=state.time;SFX.shellBreak(who==='hero');
  }
 }
 function impact(e,damage,crit){
  const q=e.typeId==='tide_queen';
  if(!q&&!TideCourt.type(e))return;
  const t=state.time;
  if(e.hp<=0){
   if(!q&&state.courtRite){
    const queen=state.enemies.find(a=>a.typeId==='tide_queen'&&a.hp>0);
    if(queen){
     const color=TideCourt.type(e).color;
     queen.royalBeat={kind:'loss',at:t,color};
     const trail=state.lastTributes??=[];
     if(trail.length>=4)trail.shift();
     trail.push({x:e.x,y:e.y-33,at:t,color});
    }
   }
   return;
  }
  if((e.surgeAt??-5)+.085>t&&!crit)return;
  e.surgeAt=t;e.surgePower=stop((crit?.85:.43)+damage/(q?430:235),.28,1.13);
  e.surgeAngle=Math.atan2(e.y-state.player.y,e.x-state.player.x);
 }
 function seal(e,t){
  if(e.hp<=0)return;
  if(e.typeId==='tide_queen'){
   const film=!!(e.courtCrown?.active&&!e.courtOpen);
   if(!film&&e.hadFilm)fracture(e,'queen');
   e.hadFilm=film;
  }else if(e.typeId==='tide_clam'){
   if(e.courtOpen>0&&!e.wasOpen)fracture(e,'clam');
   e.wasOpen=e.courtOpen>0;
  }
 }
 function flecks(c,x,y,u,radius,color,low){
  const count=low?5:10;
  c.save();c.translate(x,y);c.globalAlpha*=Math.pow(1-u,1.2);c.lineJoin='round';
  for(let j=0;j<count;j++){
   const ang=j*tau/count+.36,len=radius*(.78+(j%3)*.1+u*(1.4+(j%4)*.19));
   c.save();c.translate(Math.cos(ang)*len,Math.sin(ang)*len*.74+u*u*21-u*9);
   c.rotate(ang+u*((j%2)?2:-2.7));
   const v=radius*.095*(1+(j%3)*.21);
   c.beginPath();c.moveTo(-v,-v*.56);c.lineTo(v*.6,-v*.72);c.lineTo(v*.86,.17*v);c.lineTo(-v*.14,v*1.77);c.closePath();
   c.fillStyle=color;c.fill();c.strokeStyle='#f8ffff';c.lineWidth=1.28;c.stroke();
   c.beginPath();c.moveTo(-v,-v*.56);c.lineTo(v*.86,.17*v);c.strokeStyle='#597fbe';c.lineWidth=1;c.stroke();
   c.restore();
  }
  c.restore();
 }
 function bursts(c,s,low){
  if(quiet)return;
  const t=s.time;
  function emit(e){
   const h=e?.shatter;if(!h)return;
   const u=(t-h.at)/.42;
   if(u>=1||u<0){e.shatter=null;return;}
   const hero=h.who==='hero',shell=h.who==='clam';
   flecks(c,h.x,h.y-(hero?13:shell?38:57),u,hero?23:shell?34:53,shell?'#ffcfa3':'#86dcf4',low);
  }
  emit(s.player);
  for(const e of s.enemies)if(e.shatter)emit(e);
 }
 // Luminous beads arc just above the paving. Contact and warning zones
 // are painted after this pass, so these never hide a hit area.
 function beads(c,x0,y0,x1,y1,age,color,low){
  const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)||1;
  if(len<12||len>615)return;
  const tx=-dy/len,ty=dx/len;
  for(let i=0;i<(low?3:7);i++){
   const k=age-.043*i;
   if(k<0||k>=1)continue;
   const a=k*k*(3-2*k),s=Math.sin(Math.PI*k);
   const x=x0+dx*a+tx*s*22,y=y0+dy*a+ty*s*22-s*18;
   c.globalAlpha=stop((1-i*.135)*Math.min(1,s*4));
   c.beginPath();c.arc(x,y,4.2-.42*i,0,tau);c.fillStyle=color;c.fill();
   if(i===0){c.lineWidth=1.16;c.strokeStyle='#ffffe7';c.stroke()}
  }
 }
 // Only the opacity of this broad wash changes between attacks.
 let poolTile;
 function tide(c,s,low){
  if(!s.courtRite||s.bossKilled)return;
  const q=s.enemies.find(e=>e.typeId==='tide_queen'&&e.hp>0);
  if(!q||Math.abs(q.x-s.camera.x)>920||Math.abs(q.y-s.camera.y)>790)return;
  c.save();
  const t=s.time,epoch=q.tidePhase||0,amount=epoch?stop((t-(q.phaseAt??-1))/.9)+epoch-1:0;
  const intensity=stop(amount*.5)*(q.courtLeash?.healing?.52:1);
  if(intensity>.005){
   c.save();c.translate(1160,777);c.scale(1,.83);
   if(!poolTile){
    poolTile=document.createElement('canvas');poolTile.width=poolTile.height=380;
    const g=poolTile.getContext('2d'),pool=g.createRadialGradient(190,190,18,190,190,189);
    pool.addColorStop(0,'#9c4d8712');pool.addColorStop(.48,'#47215846');pool.addColorStop(.74,'#25134499');pool.addColorStop(1,'#20113900');
    g.fillStyle=pool;g.fillRect(0,0,380,380);
   }
   c.globalAlpha=intensity;c.drawImage(poolTile,-380,-380,760,760);
   if(!quiet&&!low){
    c.lineCap='round';
    for(let i=0;i<10;i++){
     const a=t*(.24+.24*intensity)+i*2.4,phase=(i*.137+t*(.21+.017*(i%3)))%1;
     const radius=113+139*phase;
     c.globalAlpha=intensity*Math.sin(phase*Math.PI)*.52;
     c.beginPath();c.arc(0,0,radius,a,a+.46);c.strokeStyle=i%2?'#ffbeab':'#eb9fea';c.lineWidth=1.4;c.stroke();
     c.beginPath();c.arc(Math.cos(a+.46)*radius,Math.sin(a+.46)*radius,2.35,0,tau);c.fillStyle='#fff0cf';c.fill();
    }
   }
   c.restore();
  }
  if(!quiet){
   for(const f of s.lastTributes||[]){const k=(t-f.at)/.77;if(k<1.3)beads(c,f.x,f.y,q.x,q.y-35,k,f.color,low)}
   const since=t-s.courtRite.last;
   if(since<1){
    for(const g of s.courtRite.glows){
     const a=TideCourt.role[g.type];
     const gx=g.raised?courtReliefSlots[g.type][0]:g.x,gy=g.raised?courtReliefSlots[g.type][1]:g.y;
     beads(c,q.x,q.y-36,gx,gy-18,since/.76,a.color,low);
    }
   }
  }
  c.restore();
 }
 return {impact,seal,fracture,tide,bursts};
})();
function courtCrownMult(e,p){
if(e.courtOpen>0){e.courtCrown=null;return 1.38;}
const t=state.time,m=e.courtCrown;
if(!m||Math.hypot(p.x-m.x,p.y-m.y)>105||t-m.hit>1.55){
e.courtCrown={x:p.x,y:p.y,start:t,hit:t,n:1,active:false};return .92;
}
if(t-m.hit>.125){m.n++;m.hit=t;}
if(t-m.start>=.43&&m.n>=3){

m.active=true;return .13;
}
return .92;
}
const courtReliefSlots={
tide_shark:[996,741,'西北沉船'],tide_lion:[1324,741,'东北珊瑚'],
tide_clam:[1003,859,'西南贝库'],tide_eel:[1317,859,'东南化石礁']
};
function courtPathClear(x,y,a,b,r,walls){
const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/8));
for(let j=0;j<=n;j++){
const k=j/n;
if(circleHitsWalls(x+(a-x)*k,y+(b-y)*k,r,walls))return false;
}
return true;
}
function planCourtReliefRoute(e,goal){
const {map}=state,w=map.walls,r=e.radius, field=buildNavField(map.W,map.H,w,r+4);
computeFlowField(field,goal[0],goal[1],w);
const {cols,rows,dist}=field, nearestX=Math.floor(e.x/NAV_CELL), nearestY=Math.floor(e.y/NAV_CELL);
const coord=i=>[(i%cols+.5)*NAV_CELL,((i/cols|0)+.5)*NAV_CELL];
let best=-1,bestScore=Infinity;
for(let ring=0;ring<=4&&best<0;ring++){
for(let y=nearestY-ring;y<=nearestY+ring;y++)for(let x=nearestX-ring;x<=nearestX+ring;x++){
if(x<0||y<0||x>=cols||y>=rows||Math.max(Math.abs(x-nearestX),Math.abs(y-nearestY))!==ring)continue;
const idx=y*cols+x;if(dist[idx]<0)continue;
const [a,b]=coord(idx), d=Math.hypot(a-e.x,b-e.y);
if(d>=bestScore||!courtPathClear(e.x,e.y,a,b,r,w))continue;
best=idx;bestScore=d;
}
}
if(best<0)return null;
const raw=[coord(best)];let at=best;
while(dist[at]>0&&raw.length<cols*rows){
const x=at%cols,y=at/cols|0;
const options=[x>0?at-1:-1,x+1<cols?at+1:-1,y>0?at-cols:-1,y+1<rows?at+cols:-1];
const next=options.find(i=>i>=0&&dist[i]===dist[at]-1);
if(next==null)return null;
at=next;raw.push(coord(at));
}
let from=[e.x,e.y], length=0,path=[];
for(let j=0;j<raw.length;){
let k=j;
for(let n=Math.min(raw.length-1,j+8);n>j;n--){
if(courtPathClear(from[0],from[1],raw[n][0],raw[n][1],r+1,w)){k=n;break;}
}
const p=raw[k];length+=Math.hypot(p[0]-from[0],p[1]-from[1]);path.push(p);from=p;j=k+1;
}
if(courtPathClear(from[0],from[1],goal[0],goal[1],r,w)){
 const gap=Math.hypot(goal[0]-from[0],goal[1]-from[1]);
 if(gap>1.4){length+=gap;path.push([goal[0],goal[1]])}
}
return {path,length};
}
const courtRitePeriod=10;
function courtLink(type){
return state.enemies.some(e=>e.typeId===type&&e.hp>0);
}
function beginCourtRite(queen){
if(state.courtRite||state.ended||queen.hp<=0)return;
state.courtRite={next:state.time+courtRitePeriod,casts:0,last:-Infinity,revived:0,restored:0,glows:[]};
}
function tickCourtRite(dt){
const r=state.courtRite;
if(!r||state.ended)return;
const q=state.enemies.find(e=>e.typeId==='tide_queen'&&e.hp>0);
if(!q||state.bossKilled)return;
if(courtLink('tide_clam'))q.hp=Math.min(q.maxHp,q.hp+q.maxHp*TideCourt.rite.tide_clam.factor*dt);
if(state.time+1e-7<r.next)return;
r.next+=courtRitePeriod;r.casts++;r.last=state.time;r.revived=0;r.restored=0;r.glows=[];
const raised=[];
for(const seed of state.courtRegistry){
const i=state.enemies.findIndex(e=>e.id===seed.id);
let guard=state.enemies[i];
const alive=guard?.hp>0;
if(alive){
if(guard.hp<guard.maxHp-1e-7)r.restored++;
guard.hp=guard.maxHp;
}else{
guard=state.makeEnemyObj(seed.typeId,seed.x,seed.y,seed.id.slice(3));
Object.assign(guard,{courtBeat:0,courtOpen:0,courtX:seed.x,courtY:seed.y});
if(i<0)state.enemies.push(guard);else state.enemies[i]=guard;
if(state.courtFallen)state.courtFallen=state.courtFallen.filter(f=>f.id!==seed.id);
raised.push(guard);r.revived++;
guard.raisedAt=state.time;

}
r.glows.push({x:guard.x,y:guard.y,type:guard.typeId,raised:!alive});
state.shockwaves.push({x:guard.x,y:guard.y,r:6,maxR:94,life:.72,maxLife:.72,color:TideCourt.role[guard.typeId].color});
}
if(state.courtAid&&raised.length)queueCourtRelief(state.courtAid,raised);
if(r.revived||r.restored){
 q.royalBeat={kind:'rise',at:state.time};
 if(r.revived&&Math.hypot(state.player.x-q.x,state.player.y-q.y)<620)SFX.tidalChime(0);
}
state.shockwaves.push({x:q.x,y:q.y,r:24,maxR:205,life:.9,maxLife:.9,color:'#d3adff'});
if((r.revived||r.restored)&&Math.hypot(state.player.x-q.x,state.player.y-q.y)<620)SFX.resonance(true);

}
function orderCourtRelief(queen){
if(!state.mapDef.deepTide||state.courtAid)return;
const t=state.time, standing=state.enemies.filter(e=>e.hp>0&&courtReliefSlots[e.typeId]);
const relay=state.courtAid={time:t,responders:[],nextArrival:t,nextCast:t};
if(!standing.length){
spawnFloatText(queen.x,queen.y-125,'四域暂破','#b8ffd8',true);
return;
}
queueCourtRelief(relay,standing);
spawnFloatText(queen.x,queen.y-128,'潮冠援令 · '+standing.length+' 位应援','#ffd798',true);

relay.color='#ffd08d';
SFX.sonar();
}
function queueCourtRelief(relay,standing){
const t=state.time;
for(const e of standing)if(!relay.responders.includes(e.id))relay.responders.push(e.id);
const plans=standing.map(e=>{
const target=courtReliefSlots[e.typeId],route=planCourtReliefRoute(e,target);
const speed=Math.min(286,e.speed*1.80);
return {e,target,route,speed,eta:route?route.length/speed:999};
}).sort((a,b)=>a.eta-b.eta);
let previous=t-1;
for(const {e,target,route,speed,eta} of plans){
const arrival=Math.max(t+.78+eta,previous+1.35);previous=arrival;
e.courtAid={phase:'queued',goal:target,path:route?.path||null,started:t,speed,i:0,depart:route?arrival-eta:t+.8,retry:0,source:[e.x,e.y],distance:0};
e.courtPosts=null;
e.cast=null;e.courtQueue='';e.courtCharge=null;e.vx=e.vy=0;

}
}
function marchCourtRelief(e,dt,walls){
const a=e.courtAid, aid=state.courtAid;
if(!a||!aid||a.phase==='joined')return false;
const t=state.time;
e.vx=e.vy=0;
if(t<a.depart)return true;
if(e.stunTimer>0){e.stunTimer=Math.max(0,e.stunTimer-dt);return true;}
if(!a.path){
if(t<(a.retry||0))return true;
const next=planCourtReliefRoute(e,a.goal);
if(!next){a.retry=t+.75;return true;}
a.i=0;a.path=next.path;
}
a.phase='march';
const route=a.path;
while(a.i<route.length&&Math.hypot(e.x-route[a.i][0],e.y-route[a.i][1])<1.6)a.i++;
if(a.i>=route.length){
a.phase='hold';
if(t+1e-6<aid.nextArrival)return true;
aid.nextArrival=t+1.26;
a.phase='joined';a.joinedAt=t;
e.courtX=e.x;e.courtY=e.y;e.courtAwake=false;e.state='chase';e.fireCd=.46;

state.shockwaves.push({x:e.x,y:e.y,r:8,maxR:58,life:.35,maxLife:.35,color:'#ffcc8a'});
return true;
}
const [tx,ty]=route[a.i],dx=tx-e.x,dy=ty-e.y,m=Math.hypot(dx,dy)||1;
const step=Math.min(m,dt*a.speed*((e.slowTimer||0)>0?.64:1));
if(e.slowTimer>0)e.slowTimer=Math.max(0,e.slowTimer-dt);
const fromX=e.x,fromY=e.y;
moveWithSlide(e,dx/m*step,dy/m*step,walls);
e.vx=(e.x-fromX)/dt;e.vy=(e.y-fromY)/dt;e.angle=Math.atan2(dy,dx);
const did=Math.hypot(e.x-fromX,e.y-fromY);a.distance+=did;
a.stalled=step>.1&&did<step*.31?(a.stalled||0)+dt:0;
if(a.stalled>.24){a.path=null;a.retry=t+.12;a.stalled=0;}
return true;
}
function enemyDeathboxDrops(e,raidSeed,deathId) {
if(e.typeId==='corn'||e.isBoss||e.isElite||e.isSecretBoss||(typeof TideCourt!=='undefined'&&TideCourt.type(e)))return true;
const oldState=prngState,wasSeeded=seededMode;
setSeed((raidSeed||'solo')+'|ordinary-deathbox|'+deathId);
const allowed=rnd()<.50;
prngState=oldState;
seededMode=wasSeeded;
return allowed;
}
  function damageEnemy(e, dmg, isSkill = false, fromRemote = false, source = null) {
const direct=source!==false;
    if (e.hp <= 0 || e.cast?.air) return;
if(e.typeId==='tide_queen'){
if(!(dmg>0)||state.ended)return;
const depth=tideArenaDepth(state.player),recovering=e.courtLeash?.healing;
if(depth<=0||(recovering&&depth<COURT_REJOIN_DEPTH)){
if((e.tideGateAt??-10)+3<state.time){
e.tideGateAt=state.time;
spawnFloatText(e.x,e.y-61,'免疫','#b7f7f1');
}
return;
}
if(recovering)resumeCourtCombat(e);
}
    let finalDmg;
    let crit = false;
    if (fromRemote || source==='rail') {
      finalDmg = Math.max(1, Math.round(dmg));
    } else {
      crit = !isSkill && Math.random() < 0.16;
const p=state.player;
const facing=e.typeId==='tide_crab'&&!e.tideOpen&&Math.cos(Math.atan2(p.y-e.y,p.x-e.x)-e.angle)>.05;
const court=state.mapDef.deepTide&&TideCourt.type(e);
const cue=t=>spawnFloatText(e.x+(p.x>=e.x?-58:58),e.y-e.radius-15,t,'#9df7e3');
const armorMult=court?(TideCourt.damageMult(e,p,state.time,cue)??1):e.typeId==='tide_queen'?courtCrownMult(e,p)*(isSkill?1:.88)*(courtLink('tide_shark')?TideCourt.rite.tide_shark.factor:1):isSkill?1:e.typeId==='tide_crab'?(facing?.48:1):(1-(e.armorReduce||0));
      const vulnMult = (e.vulnTimer || 0) > 0 ? 1.25 : 1;
      finalDmg = Math.max(4, Math.round(dmg * armorMult * vulnMult * (crit ? 1.45 : 1)));
      if (typeof Net !== 'undefined') {
        Net.sendGame({ t: 'hit_enemy', eid: e.id, dmg: finalDmg, isSkill });
      }
    }
    e.hp -= finalDmg;
if(state.mapDef.deepTide&&finalDmg>0)CourtPulse.impact(e,finalDmg,crit);
if(e.typeId==='tide_queen'&&e.hp>0&&finalDmg>0&&!fromRemote){
beginCourtRite(e);
if(direct&&!state.courtAid)orderCourtRelief(e);
}
    e.hitFlash = 0.12;
    if(!fromRemote&&direct&&!isSkill&&source!=='rail'&&!state.online&&(!state.roster||!state.roster.length)){
      const a=Math.atan2(e.y-state.player.y,e.x-state.player.x);
      e.closeImpact={at:state.time,x:e.x-Math.cos(a)*e.radius*.58,y:e.y-Math.sin(a)*e.radius*.48-e.radius*.28,a,
        color:crit?'#ffcd76':e.armorReduce>0?'#9ae1f7':'#e4fcff',crit};
    }
    e.bushRevealTimer = Math.max(e.bushRevealTimer || 0, 1.45);
    e.state = 'chase';
    e.alertMem = 5.0;
    // 呼叫附近队友协同包抄！
    alertNearbyEnemies(e.x, e.y, 340);
    if (!fromRemote) SFX.hit(crit);
if(state.mapDef.deepTide&&(TideCourt.type(e)||e.typeId==='tide_queen')){
 const sign=e.x<state.player.x?-1:1, big=e.typeId==='tide_queen';
 const now=state.time,ft=e.impactText;
 if(ft&&now-ft.first<.165&&ft.life>0){
  ft.total+=finalDmg;ft.big=ft.big||crit;ft.color=ft.big?'#ffe396':ft.color;
  ft.text='−'+ft.total+(ft.big?'!':'');
 }else{
  const c=e.courtCrown?.active?'#a3eaff':crit?'#ffe396':'#fffaf1';
  const v={x:e.x+sign*(big?72:53),y:e.y-(big?72:41),color:c,big:crit,text:'−'+finalDmg+(crit?'!':''),life:.69,maxLife:.69,total:finalDmg,first:now};
  e.impactText=v;state.floatTexts.push(v);
 }
}else{
    spawnFloatText(
      e.x + rand(-10, 10),
      e.y - e.radius - 6,
      crit ? `✨${finalDmg}!` : (e.armorReduce > 0 && !isSkill ? `🛡️-${finalDmg}` : `-${finalDmg}`),
      source==='rail' ? '#ff767e' : fromRemote ? '#7dd3fc' : crit ? '#fde047' : '#ffffff',
      crit
    );
}

    // Boss 50% 血量触发二阶段狂暴 + 召唤支援！
if(e.typeId==='tide_queen'&&e.hp>0)queenPhase(e);
if(state.mapDef.deepTide&&e.hp<=0&&(e.typeId==='tide_queen'||TideCourt.type(e)))
(state.courtFallen||=([])).push({id:e.id,x:e.x,y:e.y,typeId:e.typeId,time:state.time,angle:e.angle});
if (e.isBoss && e.typeId!=='tide_queen' && !e.enraged && e.hp > 0 && e.hp <= e.maxHp * 0.52) {
      e.enraged = true;
      e.speed *= 1.24;
      e.fireRate *= 0.72;
      state.camera.shake = Math.max(state.camera.shake, 11);
      if(e.typeId==='catgod'){
        e.summoned=true;
        e.sayText='全押！猫运翻倍！';e.sayTimer=2.5;
        SFX.heavySlam();
        callbacks.onToast?.('小猫之神 · 第二阶段「四喜临门」','mythic');
      }else if (e.isSecretBoss) {
        SFX.heavySlam();
        e.sayText = 'MoE 算力超频 · 全力开源重拳！';
        e.sayTimer = 3.5;
        state.shockwaves.push({ x: e.x, y: e.y, r: 20, maxR: 310, life: 0.6, maxLife: 0.6, color: '#fbbf24' });
        if (callbacks.onToast) {
          callbacks.onToast('🔥【？？？ · 开源肌肉战神】进入二阶段「MoE 超频狂暴」！小心重拳砸地！', 'mythic', 3600);
        }
      } else {
        SFX.explosion();
        state.shockwaves.push({ x: e.x, y: e.y, r: 20, maxR: 260, life: 0.55, maxLife: 0.55, color: '#ef4444' });
        if (callbacks.onToast) {
          callbacks.onToast('⚠️ 警告！【利维坦 MK-II】进入二阶段深渊狂暴，召唤章鱼护卫增援！', 'mythic', 3400);
        }
      }
      if (!e.summoned) {
        e.summoned = true;
        const def = ENEMY_TYPES.octo;
        const d = state.diffDef || DIFFICULTIES[1];
        [-88, 88].forEach((ox, idx) => {
          const sx = clamp(e.x + ox, 100, state.map.W - 100);
          const sy = clamp(e.y + (idx === 0 ? -60 : 60), 100, state.map.H - 100);
          if (!circleHitsWalls(sx, sy, 26, state.map.walls)) {
            const sHp = Math.round(def.hp * d.hpMult);
            state.enemies.push({
              id: 'en_reinforce_' + e.id + '_' + idx,
              typeId: 'octo', name: def.name, isBoss: false,
              x: sx, y: sy, vx: 0, vy: 0, radius: def.radius,
              hp: sHp, maxHp: sHp, speed: Math.round(def.speed * d.speedMult),
              damage: Math.max(4, Math.round(def.damage * d.dmgMult)),
              fireRate: +(def.fireRate * d.fireRateMult).toFixed(2),
              burstCount: 1, burstLeft: 0, burstTick: 0,
              pellets: def.pellets, spread: def.spread,
              bulletSpeed: Math.round(def.bulletSpeed * d.bulletSpeedMult),
              range: def.range, sight: def.sight, armorReduce: 0, canLunge: true,
              lungeCd: 2.2, lungeTimer: 0, lungeDx: 0, lungeDy: 0,
              enraged: false, summoned: false, angle: 0, fireCd: 0.6,
              state: 'chase', patrolTarget: { x: sx, y: sy }, patrolWait: 1,
              alertBubble: 1.4, alertMem: 6.0, stuckTimer: 0, detourTimer: 0, detourDir: 1,
              hitFlash: 0, stunTimer: 0, chargeTimer: 0, burstCd: 3, seed: 42 + idx * 17,
            });
          }
        });
      }
    }

    if (e.hp <= 0) {
      if (!fromRemote && source!=='rail') {
        state.kills++;
        if(e.typeId==='muscle_liang') state.ownSecret=true;
        else if(e.typeId==='boss') state.ownBoss=true;
        else if(e.typeId==='doubao') state.ownDoubao=true;
        state.killCombo = state.killComboTimer > 0 ? state.killCombo + 1 : 1;
        state.killComboTimer = 4.5;
      }
      SFX.enemyKill(state.killCombo || 1);
      if (e.isBoss&&e.typeId!=='catgod') state.bossKilled = true;
if(e.typeId==='tide_queen'&&state.mapDef.deepTide)endCourtEncounter(e);
      if (e.typeId==='muscle_liang') state.secretBossKilled = true;
      if (e.typeId === 'doubao') state.doubaoKilled = true;
      state.camera.shake = Math.max(state.camera.shake, e.isBoss ? 12 : 4.5);

      for (let i = 0; i < (e.isBoss ? 34 : 14); i++) {
        spawnParticle(e.x, e.y, rand(-180, 180), rand(-180, 180), rand(5, 11), i % 2 === 0 ? '#38bdf8' : '#fde047', rand(0.4, 0.8), 'star');
      }

      if(e.typeId==='corn'&&e.home){
        state.cornRespawns.push({home:e.home,lifeNo:e.lifeNo+1,at:state.time+30});
      }
      // The lethal hit decides loot for every enemy, including direct rewards.
      // Keep death/respawn handling above, but never roll a rail kill reward.
      if(source==='rail')return;

      // 掉落可搜刮战利品盒（使用确定性种子保证联机队友看到完全一致的掉落物！）
      if(e.typeId==='catgod'){
        if(!fromRemote){
          callbacks.onCatReward?.(e.id);
          callbacks.onToast?.('击败小猫之神！66 个歌姬鱼干已存入仓库','mythic',4800);
        }
        checkSecretBossTrigger();
        return;
      }
      const deathId = 'death_' + e.id;
if (!state.map.containers.some(c => c.id === deathId) && enemyDeathboxDrops(e,state.raidSeed,deathId)) {
        setSeed((state.raidSeed || 'solo') + '_' + deathId);
        const def = ENEMY_TYPES[e.typeId];
        const d = state.diffDef || DIFFICULTIES[1];
const isQueen=e.typeId==='tide_queen'&&state.mapDef.deepTide;
const fullWin=isQueen&&CourtRewards.full(state,fromRemote);
const rewardStatus=fullWin?CourtRewards.status():null;
const firstRed=!!(rewardStatus&&!rewardStatus.red);
const lootDef=isQueen?ENEMY_TYPES.boss:def;
const queenBias=isQueen?MAPS.find(m=>m.id==='abyss_ruins').rarityBias:null;
const guard=state.mapDef.deepTide&&CourtRewards.guardIds.has(e.typeId);
const quality=isQueen?{bias:queenBias}:guard?{guard:true}:null;
        const items = [];
        // 首格固定大金。沿用原格位编号，联机拾取仍按同一 UID 去重。
const protectedSlots = lootDef.guaranteedGold ? 1 : 0;
        if (protectedSlots) {
          const gold = rollLootItem(state.mapDef, 0, 'legend', d);
          gold.value = LOOT_BY_ID[gold.id].value; // 固定基础价，不叠加地图和难度倍率。
          items.push(gold);
        }
        const extraRoll = rnd() < (d.id === 'extreme' ? .5 : d.id === 'hard' ? .2 : 0) ? 1 : 0;
for (let k = 0; k < Math.max(1,lootDef.lootRolls-1) + extraRoll; k++) {
if (k === 0 && lootDef.bossMythicChance && rnd() < lootDef.bossMythicChance) {
            items.push(rollLootItem(state.mapDef, 0, 'mythic', d, def.secretRewardId));
            continue;
          }
items.push(rollLootItem(state.mapDef, e.isBoss ? 1.15 : e.isElite ? 0.85 : e.typeId === 'crab' ? 0.65 : 0.30, false, d, null, true, quality));
        }
        // 各端击杀顺序可能不同。战利品编号只依赖敌人和格位。
        songfishSlots(items,state.raidSeed+'|'+deathId,protectedSlots);
        if (e.isSecretBoss || e.isBoss || e.isElite) addRelics(items,state.raidSeed+'|'+deathId);
        items.forEach((it, i) => { it.uid = deathId + '_' + i; });
        clearSeed();
        const chest={
          id: deathId,
          type: e.isSecretBoss ? 'secretbox' : e.isBoss ? 'bossbox' : e.isElite ? 'elitebox' : 'deathbox',
          x: e.x,
          y: e.y,
...(state.mapDef.deepTide&&(e.typeId==='tide_queen'||TideCourt.type(e))?{courtVault:e.typeId}:{}),
          items, searched:false,
        };
        applyWarningDrops(chest,state.raidSeed,state.warnings,protectedSlots);
        applyCornValleyDrops(chest,state.mapDef,state.raidSeed);
        // A guaranteed quest material, separate from randomized loot and warning rolls.
        if(e.typeId==='corn')chest.items.unshift({...LOOT_BY_ID.corn_cob,uid:deathId+'_cob',revealed:false,revealProgress:0});
if(firstRed){
 setSeed(state.raidSeed+'|'+deathId+'|court-first-red-v2');
 const red=rollLootItem(state.mapDef,0,'mythic',d);
 clearSeed();Object.assign(red,{uid:deathId+'_first_red',courtFirstRed:true});
 chest.items.unshift(red);
}
if(fullWin&&!rewardStatus.memorial&&typeof QueenEdition!=='undefined'){
const memorial=QueenEdition.offer(state.raidSeed);
if(memorial)chest.items.unshift(memorial);
}
const adornment=typeof CourtAdornment!=='undefined'?CourtAdornment.make(state,e,fromRemote,chest):null;
if(adornment)chest.items.splice(QueenEdition.is(chest.items[0])?1:0,0,adornment);
        chest.items=chest.items.filter(it=>!state.pendingLoot.has(it.uid));
        for(const it of items)state.pendingLoot.delete(it.uid);
        state.map.containers.push(chest);
if(fullWin)CourtAccount.defeat();
if(firstRed&&chest.items.some(it=>it.courtFirstRed===true)){

 callbacks.onToast?.('女王首胜 · 王匣额外保底一件大红','mythic',4400);
}
      }

      if((e.isBoss||e.isElite)&&state.warnings&&!state.map.containers.find(c=>c.id===deathId)?.items.length){
        callbacks.onToast?.('已击败'+e.name+'，本次没有可拾取的战利品','info');
      } else if (e.isSecretBoss && callbacks.onToast) {
        callbacks.onToast('⚡ 传奇成就！你击败了隐藏强敌【？？？ · 开源肌肉战神】！请查看极秘圣匣。', 'mythic', 5200);
} else if(e.typeId==='tide_queen'){
callbacks.onToast?.('深潮平息！女王已败，潮冠王匣落在原地。','mythic',4800);
      } else if (e.isBoss && callbacks.onToast) {
        callbacks.onToast('🏆 击破【深渊鲸影·利维坦】！金冠宝箱已掉落！', 'mythic');
      } else if (e.typeId === 'doubao' && callbacks.onToast) {
        callbacks.onToast('🎧 击败精英【豆包 · 语音精英】！快去拾取高价值礼盒～', 'good', 2600);
      }
if(e.typeId==='tide_queen'&&state.mapDef.deepTide&&!fromRemote&&!state.courtFinaleShown)state.courtFinaleQueued=true;
      checkSecretBossTrigger();
    }
}
// End this encounter only. Other enemies, unopened loot and the settlement use their usual rules.
function endCourtEncounter(queen){
if(state.courtVictory)return;
state.courtVictory={id:'death_'+queen.id,at:state.time,seenAt:null};
state.courtAid=null;
state.escort=null;state.lastTributes=null;state.aimTarget=null;
if(state.courtRite)state.courtRite.glows=[];
state.courtReflection=null;
state.courtPoisons=[];
state.impacts=state.impacts.filter(c=>!c.royal&&!c.court);
const p=state.player;
p.courtVenom=0;p.courtTick=0;p.courtShieldLockUntil=0;
queen.courtLeash=null;queen.cast=null;queen.tideNext=null;queen.mirrorPoint=null;queen.courtCrown=null;
for(const g of state.enemies){
if(!TideCourt.type(g))continue;
g.courtAid=null;g.cast=null;g.courtQueue='';g.courtCharge=null;g.courtPosts=null;CourtStrike.clear(g);
g.vx=0;g.vy=0;
g.fireCd=Math.max(g.fireCd||0,.65);
}
}
function drawCourtVictoryChest(ctx,chest,match){
const won=match.courtVictory;
if(!won||won.id!==chest.id||chest.searched||!searchable(chest)||match.courtFinaleQueued||CourtFinale.inRaid())return;
if(won.seenAt===null){
 if(match.time-won.at>4)return;
 won.seenAt=match.time;
}
const age=match.time-won.seenAt, span=2.3;
if(age<0||age>=span)return;
const mild=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const rate=age/span, power=Math.min(1,.48+age*4)*(1-rate)**1.25;
ctx.save();ctx.translate(chest.x,chest.y);
ctx.globalAlpha=power*(mild?.66:.85);
ctx.strokeStyle='#ffe8a4';ctx.lineWidth=2;
const spread=mild?0:rate*11;
ctx.beginPath();ctx.ellipse(0,14,64+spread,18+spread*.45,0,0,2*Math.PI);ctx.stroke();
const bloom=ctx.createRadialGradient(0,-59,1,0,-59,27);
bloom.addColorStop(0,'#fff4bdab');bloom.addColorStop(1,'#ffecac00');
ctx.fillStyle=bloom;ctx.fillRect(-27,-86,54,54);
const y=-66-(mild?0:rate*10);
ctx.fillStyle='#fff1b8';ctx.beginPath();ctx.moveTo(0,y-8);ctx.lineTo(4,y);ctx.lineTo(0,y+8);ctx.lineTo(-4,y);ctx.closePath();ctx.fill();
ctx.restore();
  }

  function respawnCorn(){
    if(!state.cornRespawns.length)return;
    const slots=state.mapDef.cornOnly?new Set(state.enemies.filter(e=>e.typeId==='corn'&&e.hp>0&&e.home).map(e=>e.home.slot)):null;
    for(let i=state.cornRespawns.length-1;i>=0;i--){
      const {home,lifeNo,at}=state.cornRespawns[i];
      if(state.time<at)continue;
      if(slots?.has(home.slot)){state.cornRespawns.splice(i,1);continue;}
      if(slots&&slots.size>=CornValley.patrolCount)continue;
      const e=state.makeEnemyObj('corn',home.x,home.y,'corn_'+home.slot+'_'+lifeNo);
      state.enemies.push(Object.assign(e,{home,lifeNo}));
      slots?.add(home.slot);
      state.cornRespawns.splice(i,1);
    }
  }

  function startCornPlazaWave(age=0){
    const plaza=state.map.cornPlaza;
    if(!plaza||state.cornPlazaAt!=null||!Number.isFinite(age)||age<0||age>state.mapDef.duration+1)return false;
    state.cornPlazaAt=state.time-age;
    for(const [i,point] of plaza.landings.entries()){
      // Fixed IDs and seeded kinds reproduce the host's one-time wave on other clients.
      const e=state.makeEnemyObj('corn',point.x,point.y,'corn_plaza_'+i);
      e.plazaReinforcement=true; // no home slot, never enters the respawn queue
      setSeed(state.raidSeed+'|corn-plaza|'+i);
      const key=rnd()<.30?'cornCrash':'cornLand';
      clearSeed();
      state.enemies.push(e);
      cast(e,key,plaza.x,plaza.y,false,point); // one wave packet replaces eight independent messages
      e.cast.remaining-=.56+age; // jump straight to the falling animation, not to the impact
      if(e.cast.remaining<=0){
        // A late peer sees already-landed enemies, never suffers a retrospective hit.
        if(e.cast.crash)e.hp=Math.min(e.hp,Math.max(1,e.maxHp-Math.round(e.maxHp*.90)));
        e.cast=null;e.hasLanded=true;
      }
    }
    if(age<.8)callbacks.onToast?.('🌽 踏入空降坪！8 只糯玉米正在空降！','warn',2600);
    return true;
  }

  function checkCornPlazaWave(){
    const z=state.map.cornPlaza;
    if(!z||state.cornPlazaAt!=null)return;
    const net=typeof Net!=='undefined'?Net.getStatus():null;
    if(state.arena?!state.arena.owns():net?.inRoom&&!net.isHost)return;
    const inside=(p,x=p.x,y=p.y)=>p.hp>0&&!p.bot&&
      ((x-z.x)/z.rx)**2+((y-z.y)/z.ry)**2<=1;
    if(!inside(state.player)&&![...state.remotePlayers.values()].some(p=>
      performance.now()-(p.lastSeen||0)<3000&&inside(p,p.tx??p.x,p.ty??p.y)))return;
    if(startCornPlazaWave()&&net?.inRoom)Net.sendGame({t:'corn_plaza_wave',cornWaveAge:0});
  }
function damagePlayer(rawDmg, source, cornLanding=false, courtEffect=null) {
    const p = state.player;
    if (p.dashTimer > 0 || (p.invulnTimer || 0) > 0 || state.ended || (state.arena && !source && state.time < 5)) return;
const shellWasUp=state.mapDef.deepTide&&p.shield>0;
    // 防具耐久折算减伤与盾限
if(courtEffect==='breakPearl'&&state.mapDef.deepTide){
if(p.shield<=0)return false;
p.shield=0;p.courtShieldLockUntil=state.time+2.5;p.hurtFlash=.20;
CourtPulse.fracture(p,'hero');
state.camera.shake=Math.max(state.camera.shake,5.3);
spawnFloatText(p.x+43,p.y-51,'碎盾','#ffe6a0');
state.shockwaves.push({x:p.x,y:p.y,r:13,maxR:59,life:.35,maxLife:.35,color:'#fff0a2'});
SFX.resonance(true);return true;
}
    const aRatio = p.armorMaxDurability > 0 ? p.armorDurability / p.armorMaxDurability : 1;
const effReduce = (aRatio <= 0 ? 0 : (aRatio <= 0.30 ? p.armor.dmgReduce * 0.55 : p.armor.dmgReduce)) * (state.mapDef.deepTide ? state.mapDef.armorReductionScale : 1);
    const heroDmgMult = (state.heroDef && state.heroDef.dmgTakenMult) || 1;
    let dmg = Math.max(2, Math.round(rawDmg * (1 - effReduce) * heroDmgMult));
    if(cornLanding && state.cornCharm && Math.random()<.5){
      const heal=Math.min(dmg,p.maxHp-p.hp);
      p.hp+=heal;
      spawnFloatText(p.x,p.y-42,heal?'玉米庇护 +'+heal:'玉米庇护 · 免疫','#72ffd0',true);
      state.shockwaves.push({x:p.x,y:p.y,r:6,maxR:66,life:.34,maxLife:.34,color:'#73edab'});
      SFX.heal();
      return;
    }
    if (p.armorDurability > 0) {
      p.armorDurability = Math.max(0, +(p.armorDurability - Math.max(0.35, rawDmg * 0.08)).toFixed(1));
      const newRatio = p.armorDurability / p.armorMaxDurability;
      if (newRatio <= 0) {
        p.maxShield = 0;
        p.shield = 0;
        if (callbacks.onToast) callbacks.onToast('🛡️ 警告！防具耐久已耗尽损坏，护盾与减伤失效！', 'warn', 3200);
      } else if (newRatio <= 0.30) {
        p.maxShield = Math.round(p.armor.maxShield * 0.65 * ((state.heroDef && state.heroDef.shieldMult) || 1));
        p.shield = Math.min(p.shield, p.maxShield);
        if (!state.warnedLowArmDur) {
          state.warnedLowArmDur = true;
          if (callbacks.onToast) callbacks.onToast('⚠️ 防具耐久低于 30%，防护能力已下降！', 'warn', 2800);
        }
      }
    }
const barrierBefore=p.shield;
    if (p.shield > 0) {
      const absorb = Math.min(p.shield, dmg);
      p.shield -= absorb;
      dmg -= absorb;
    }
if(shellWasUp&&p.shield<=0)CourtPulse.fracture(p,'hero');
const blocked=typeof CourtAdornment!=='undefined'?CourtAdornment.buffer(state,barrierBefore>0&&p.shield<=0,dmg):0;
if(blocked){dmg-=blocked;spawnFloatText(p.x,p.y-53,'暮潮回响 · 抵挡 '+blocked,'#9bffe2',true);state.shockwaves.push({x:p.x,y:p.y,r:9,maxR:44,life:.31,maxLife:.31,color:'#a3ecd6'});}
    if (dmg > 0) p.hp = Math.max(0, p.hp - dmg);
    p.hurtFlash = 0.22;
    state.camera.shake = Math.max(state.camera.shake, 5.5);
    SFX.playerHurt();
    spawnFloatText(p.x+(state.mapDef.deepTide?34:0), p.y - 30, `-${Math.round(rawDmg)}`, '#fb7185');
    if (p.hp <= 0) {
      finishRaid(false, source ? '被对手击败，仅保留安全箱物品。' : '生命值归零，触发紧急鲸泡逃生！',source);
    }
  }

  function spawnWeaponBullets(ox, oy, baseAngle, w, fromRemote = false, skinId=state.skinId, actor=null) {
    const costume=Art.getSkin(skinId);
    const perpX = -Math.sin(baseAngle);
    const perpY = Math.cos(baseAngle);
    const radMap = {
      SPLASH: 7.5, NOVA: 9.2, OMEGA: 7.8, TRIDENT: 7.2,
      BOOMERANG: 8.5, SR: 5.5, BEAM: 5.8, CHAIN: 6.0, FROST: 6.2
    };
    const radius = w.noteRadius || radMap[w.type] || 4.5;

    for (let i = 0; i < w.pellets; i++) {
      let ang = baseAngle;
      let bx = ox + Math.cos(baseAngle) * 24;
      let by = oy + Math.sin(baseAngle) * 24;

      if (w.dual) {
        // 珊瑚双子手枪：左右平行双发！
        const side = i === 0 ? -9 : 9;
        bx += perpX * side;
        by += perpY * side;
        ang = baseAngle + (fromRemote ? 0 : rand(-w.spread * 0.5, w.spread * 0.5));
      } else if ((w.type === 'TRIDENT' || w.type === 'OMEGA' || w.solo===1) && w.pellets > 1) {
        // 圣戟 / 苍穹终焉星炮：整齐三道扇形齐射！
        const frac = (i / (w.pellets - 1)) * 2 - 1;
        ang = baseAngle + frac * w.spread;
      } else if (w.pellets > 1) {
        const frac = (i / (w.pellets - 1)) * 2 - 1;
        ang = baseAngle + (fromRemote ? frac * w.spread : rand(-w.spread, w.spread));
      } else {
        ang = baseAngle + (fromRemote ? 0 : rand(-w.spread, w.spread));
      }

      state.bullets.push({
        fromPlayer: true,
        fromRemote, costume, solo:w.solo, motif:i===0, homing:!!w.homing, accent:w.accent,
        ...(w.requires==='diva'?{path:[],lane:i,limit:w.limit||1}:{}),
        x: bx, y: by,
        vx: Math.cos(ang) * w.bulletSpeed,
        vy: Math.sin(ang) * w.bulletSpeed,
        damage: Math.max(4, Math.round(w.damage * (w.dmgMultOverride || 1))),
        color: w.color,
        radius,
        pierce: !!w.pierce,
        splashRadius: w.splashRadius || 0,
        slowDur: Math.max(w.slowDur || 0, (!fromRemote && state.heroDef?.frostShot) ? 1.2 : 0),
        chainCount: w.chainCount || 0,
        chainRange: w.chainRange || 170,
        bouncesLeft: w.bounces || 0,
        shieldLeech: w.shieldLeech || 0,
        lifeLeech: w.lifeLeech || 0,
        spin: 0,
        hitIds: new Set(),
        distLeft: w.range,
        type: w.type,
      });
      if(actor||!fromRemote)globalThis.WhaleBattleMotion?.noteShot(state.bullets.at(-1),actor||state.player,state.time,skinId);
    }
  }

  function firePlayerWeapon() {
    const p = state.player;
    const w = p.weapon;
    if (p.releaseScore || p.reloadTimer > 0 || p.fireCd > 0) return;
    if (p.ammo <= 0) {
      triggerReload();
      return;
    }

    const wRatio = p.weaponMaxDurability > 0 ? p.weaponDurability / p.weaponMaxDurability : 1;
    const dmgMult = wRatio <= 0 ? 0.48 : wRatio <= 0.30 ? 0.78 : 1.0;
    const inTruthDome = (state.skillEntities || []).some(se => se.kind === 'truth_dome' && se.ownerSide === 'self' && Math.hypot(p.x - se.x, p.y - se.y) <= se.r);
    const rateMult = (wRatio <= 0 ? 1.38 : wRatio <= 0.30 ? 1.15 : 1.0) * (inTruthDome ? 0.82 : 1.0);

    p.ammo--;
    p.fireCd = w.fireRate * rateMult;
    p.noteAt=state.time;
    p.recoil = 1;
    p.muzzleFlash = 0.06;
    p.bushRevealTimer = Math.max(p.bushRevealTimer || 0, 1.35);

    // 消耗武器耐久度
    if (p.weaponDurability > 0) {
      const wear = 4.2 / Math.max(8, w.magSize);
      p.weaponDurability = Math.max(0, +(p.weaponDurability - wear).toFixed(2));
      const nr = p.weaponDurability / p.weaponMaxDurability;
      if (nr <= 0) {
        if (callbacks.onToast) callbacks.onToast('🔫 武器耐久已耗尽！伤害与射速大幅降低，返航记得修理！', 'warn', 3200);
      } else if (nr <= 0.30 && !state.warnedLowWepDur) {
        state.warnedLowWepDur = true;
        if (callbacks.onToast) callbacks.onToast('⚠️ 武器耐久低于 30%，出现磨损降伤！', 'warn', 2800);
      }
    }

    SFX.shoot(w.type);
    // 开枪枪声会吸引周围 480px 内的警戒敌人！
    alertNearbyEnemies(p.x, p.y, 480);

    const voice={...w,dmgMultOverride:dmgMult};
    if(w.requires==='diva'){
      p.beat=w.period?(p.beat||0)%w.period+1:1;
      voice.accent=p.beat===w.period;
      if(w.solo===3)Object.assign(voice,{noteRadius:12,limit:2});
      if(voice.accent){
        if(w.solo===1)Object.assign(voice,{pellets:1,damage:30,range:465,spread:0,pierce:false,limit:1,noteRadius:9});
        if(w.solo===2)Object.assign(voice,{damage:112,splashRadius:119,noteRadius:9});
        if(w.solo===3)Object.assign(voice,{damage:48,range:440,limit:3,bulletSpeed:620});
      }
    }
    spawnWeaponBullets(p.x, p.y, p.angle,voice,false);

    if (p.ammo === 0) triggerReload();
    if (typeof Net !== 'undefined') {
      Net.sendGame({
        t: 'shoot', skinId:state.skinId,
        x: Math.round(p.x),
        y: Math.round(p.y),
        angle: +p.angle.toFixed(3),
        weaponId: w.id,
      });
    }
  }

  // ==================== 实时联机消息处理 ====================
  function onNetMessage(msg) {
    if (!running || !state || state.ended || !msg) return;

    if (msg.raidSeed !== state.raidSeed) return;
    if(msg.t==='map_sync'){if(state.mapSync)MapSync.receive(state.mapSync,msg);return;}
    if(state.map.cornPlaza&&['corn_plaza_wave','world','pos'].includes(msg.t)&&Number.isFinite(msg.cornWaveAge)){
      const host=state.arena?state.arena.isLeader(msg.sid):Net.getStatus().hostId===msg.sid;
      if(host)startCornPlazaWave(msg.cornWaveAge);
    }
    if(msg.t==='corn_plaza_wave')return;
    if (state.arena?.receive(msg)) return;
    if(msg.t==='telegraph'){
      if(!state.arena?.isLeader(msg.sid))return;
      const e=state.enemies.find(a=>a.id===msg.eid&&a.hp>0);
      if(!e)return;
      if(msg.key==='cancel'){e.cast=null;return;}
      if(!Object.hasOwn(moves,msg.key)||![msg.x,msg.y,msg.tx,msg.ty].every(Number.isFinite))return;
      cast(e,msg.key,msg.tx,msg.ty,!!msg.hard,{x:msg.x,y:msg.y});
      return;
    }
    if (state.arena && msg.t==='secret_request' && state.arena.owns()) checkSecretBossTrigger({request:true,progress:msg.progress});
    if (state.arena && msg.t==='secret_spawn' && state.arena.isLeader(msg.sid) &&
        Number.isFinite(msg.x) && Number.isFinite(msg.y)) checkSecretBossTrigger(msg);
    if (state.arena && msg.t==='slam' && state.arena.isLeader(msg.sid) &&
        Math.hypot(state.player.x-msg.x,state.player.y-msg.y)<=150) {
      const boss=state.enemies.find(e=>e.typeId==='muscle_liang');
      if (boss && hasLineOfSight(msg.x,msg.y,state.player.x,state.player.y,state.map.walls)) damagePlayer(boss.damage+5);
    }
    if (msg.t === 'pos') {
      const w = WEAPONS.find(x => x.id === msg.weaponId) || WEAPONS[0];
      let rp = state.remotePlayers.get(msg.sid);
      if (!rp) {
        rp = {
          id: msg.sid,
          name: msg.sname || '队友',
          x: msg.x, y: msg.y,
          tx: msg.x, ty: msg.y,
          vx: msg.vx || 0, vy: msg.vy || 0,
          angle: msg.angle || 0,
          hp: msg.hp || 100, maxHp: msg.maxHp || 100,
          shield: msg.shield || 0,
          skinId: msg.skinId || 'azure',
          weapon: w,
          recoil: 0, muzzleFlash: 0, hurtFlash: 0, joyFlash: 0, dashTimer: 0, reloadTimer: 0,
          calloutText: '', calloutTimer: 0,
          lastSeen: performance.now(),
        };
        state.remotePlayers.set(msg.sid, rp);
      } else {
        rp.name = msg.sname || rp.name;
        rp.tx = msg.x; rp.ty = msg.y;
        rp.vx = msg.vx || 0; rp.vy = msg.vy || 0;
        rp.angle = msg.angle || 0;
        rp.hp = msg.hp ?? rp.hp;
        rp.maxHp = msg.maxHp ?? rp.maxHp;
        rp.shield = msg.shield ?? rp.shield;
        rp.skinId = msg.skinId || rp.skinId;
        rp.weapon = w;
        rp.lastSeen = performance.now();
      }
      rp.dashTimer=msg.dash ? .12 : 0;
      rp.reloadTimer=Number.isFinite(msg.reload)?clamp(msg.reload/100,0,w.reloadTime):0;
      if (msg.br) rp.bushRevealTimer = Math.max(rp.bushRevealTimer || 0, 0.35);
      rp.unlockCid = typeof msg.uc === 'string' ? msg.uc : '';
      rp.unlockRatio = Number.isFinite(msg.up) ? clamp(msg.up / 100, 0, 1) : 0;
      return;
    }

    if (msg.t === 'shoot') {
      const rp = state.remotePlayers.get(msg.sid);
      const w = WEAPONS.find(x => x.id === msg.weaponId) || (rp ? rp.weapon : WEAPONS[0]);
      if (rp) {
        rp.recoil = 1;
        rp.muzzleFlash = 0.06;
        rp.angle = msg.angle;
        rp.bushRevealTimer = Math.max(rp.bushRevealTimer || 0, 1.35);
      }
      // 距离较近时播放队友枪声
      if (Math.hypot(msg.x - state.player.x, msg.y - state.player.y) < 680) {
        SFX.shoot(w.type);
      }
      spawnWeaponBullets(msg.x, msg.y, msg.angle, w, true, msg.skinId || rp?.skinId || 'azure', rp);
      return;
    }

    if (msg.t === 'skill') {
      const rp = state.remotePlayers.get(msg.sid);
      if (rp) rp.bushRevealTimer = Math.max(rp.bushRevealTimer || 0, 1.35);
      const s = Art.getSkin(msg.skinId || 'azure');
      const hid = msg.heroId || s.heroId || 'whale';
      if (Math.hypot(msg.x - state.player.x, msg.y - state.player.y) < 750) {
        SFX.heroSkill(hid);
      }
      const hostile = !!state.arena?.other(rp);
      const ownerSide = hostile ? 'hostile' : 'ally';
      if (hid === 'gpt') {
        state.shockwaves.push({ x: msg.x, y: msg.y, r: 20, maxR: 190, life: 0.48, maxLife: 0.48, color: s.skillColor || '#a5b4fc' });
        (state.skillEntities ??= []).push({
          kind: 'dragon_core', x: msg.x, y: msg.y, r: 190, life: 5.5, maxLife: 5.5, fireTick: 99,
          color: s.skillColor || '#a5b4fc', ownerSide,
        });
        spawnFloatText(msg.x, msg.y - 40, `🐉 ${msg.sname || '队友'} 霜龙御境!`, s.skillColor);
      } else if (hid === 'claude') {
        state.shockwaves.push({ x: msg.x, y: msg.y, r: 24, maxR: 210, life: 0.52, maxLife: 0.52, color: '#fbbf24' });
        (state.skillEntities ??= []).push({
          kind: 'truth_dome', x: msg.x, y: msg.y, r: 210, life: 4.8, maxLife: 4.8,
          shieldGained: 0, maxShieldGain: 0, color: '#fbbf24', ownerSide,
        });
        spawnFloatText(msg.x, msg.y - 40, `📖 ${msg.sname || '队友'} 真理穹顶!`, '#fbbf24');
      } else if (hid === 'gemini') {
        state.shockwaves.push({ x: msg.x, y: msg.y, r: 12, maxR: 120, life: 0.34, maxLife: 0.34, color: s.skillColor || '#c084fc' });
        (state.skillEntities ??= []).push({
          kind: 'cat_decoy', x: msg.x, y: msg.y, r: 22, hp: 80, maxHp: 80,
          life: 2.8, maxLife: 2.8, angle: rp?.angle || 0, skinId: msg.skinId || 'gem_star',
          color: s.skillColor || '#c084fc', ownerSide,
        });
        spawnFloatText(msg.x, msg.y - 40, `✨ ${msg.sname || '队友'} 星跃幻闪!`, s.skillColor);
      } else {
        const waveRadius = 245;
        state.shockwaves.push({ x: msg.x, y: msg.y, r: 22, maxR: waveRadius, life: 0.48, maxLife: 0.48, color: s.skillColor });
        state.bullets = state.bullets.filter(b => {
          if (!b.fromPlayer && Math.hypot(b.x - msg.x, b.y - msg.y) <= waveRadius) {
            spawnParticle(b.x, b.y, rand(-50, 50), rand(-50, 50), 5, s.skillColor, 0.35, 'bubble');
            return false;
          }
          return true;
        });
        spawnFloatText(msg.x, msg.y - 40, `🐳 ${msg.sname || '队友'} 鲸歌冲击波!`, s.skillColor);
      }
      return;
    }

    if (msg.t === 'hit_enemy') {
      const e = state.enemies.find(x => x.id === msg.eid);
      if (e && e.hp > 0) {
        damageEnemy(e, msg.dmg || 15, !!msg.isSkill, true);
      }
      return;
    }

    if (msg.t === 'loot_take') {
      const c = state.map.containers.find(x => x.id === msg.cid);
      if (!c && String(msg.cid).startsWith('death_') && state.pendingLoot.size < 512) {
        state.pendingLoot.add(msg.uid);
      }
      if (c) {
        const idx = c.items.findIndex(it => it.uid === msg.uid);
        if (idx !== -1) {
          catEncounter(c,c.items[idx]);
          c.items.splice(idx, 1);
          if (state.openContainerId === c.id) {
            if (c.items.length === 0) closeOpenContainer();
            else if (callbacks.onContainerChange) callbacks.onContainerChange(c);
          }
        }
      }
      return;
    }

    if (msg.t === 'callout') {
      const rp = state.remotePlayers.get(msg.sid);
      if (rp) {
        rp.calloutText = msg.text;
        rp.calloutTimer = 3.5;
        if (msg.text.includes('大红') || msg.text.includes('大金')) rp.joyFlash = 2.5;
      }
      if (callbacks.onToast) {
        callbacks.onToast(`💬 [${msg.sname || '队友'}]: ${msg.text}`, 'info', 2400);
      }
      return;
    }
  }

  function sendCallout(text) {
    if (!state || state.ended) return;
    state.calloutText = text;
    state.calloutTimer = 3.5;
    SFX.uiClick();
    if (typeof Net !== 'undefined') {
      Net.sendGame({ t: 'callout', text });
    }
  }

  function finishRaid(success, reason, source, outcome = success ? 'extracted' : 'failed') {
    if (state.ended) return;
    state.ended = true;
    callbacks.onRaidStop?.();
    state.arena?.exit(source);
    closeOpenContainer();
const token=it=>typeof CourtAdornment!=='undefined'&&CourtAdornment.is(it);
const carry=[...state.safe,...state.bag];
const queenAdornment=CourtAdornment.settle(state,carry,success);
const queenMemorial=state.mapDef.deepTide&&QueenEdition.settle(state.raidSeed,carry,success&&state.bossKilled);
const special=it=>token(it)||QueenEdition.is(it);
const keptItems=(success?carry:state.safe).filter(it=>!special(it));
const lostItems=success?[]:[...state.bag,...state.safe.filter(special)];
    const totalValue = keptItems.reduce((s, i) => s + i.value, 0);
    const lostValue = lostItems.reduce((s, i) => s + i.value, 0);
    const finalWeaponId = state.player.weapon.id;
    const finalWeaponDur = Math.round(state.player.weaponDurability);
    const finalArmorId = state.player.armor.id;
    const finalArmorDur = Math.round(state.player.armorDurability);

    Music.play("harbor");
    if (success) SFX.victory();
    else SFX.defeat();

    setTimeout(() => {
      stopRaid();
      if (callbacks.onRaidEnd) {
        callbacks.onRaidEnd({
          success,
          outcome,
          reason,
          mapDef: state.mapDef,
          diffDef: state.diffDef,
          warnings:state.warnings,raidSeed:state.raidSeed,
          keptItems,
          lostItems,
queenMemorial,queenAdornment,
          totalValue,
          lostValue,
          kills: state.kills,
          duo: state.arena?.result(), frags:state.arena?.frags(),
          searchedSafes:state.searchedSafes,ownBoss:!!state.ownBoss,ownSecret:!!state.ownSecret,
courtReturns:state.courtReturns||0,courtRiteCasts:state.courtRite?.casts||0,
courtCleared:state.mapDef.deepTide?4-state.enemies.filter(e=>e.hp>0&&TideCourt.type(e)).length:0,
          bossKilled: state.bossKilled,
          timeUsed: Math.round(state.time),
          weaponId: finalWeaponId,
          weaponDurability: finalWeaponDur,
          armorId: finalArmorId,
          armorDurability: finalArmorDur,
        });
      }
    }, 350);
  }

  // Geometry is shared between warning paint and the single damage check.
  const patterns={
    diver:['bubble','shot'],octo:['ink','sweep'],crab:['claw','shot','crush'],
    eel:['arc','arc','shot'],jelly:['bloom','halo'],ray:['frost','fork'],
    doubao:['echo','beat','shot'],boss:['tide','rift','vortex','shot'],
    catgod:['cards','paw','shot','fortune'],
    muscle_liang:['quake','cross','fist','shot']
  };
  const moves={
    cards:['飞牌',.89,'#ffbd52'],paw:['招财猫爪',1.05,'#ff8066'],fortune:['四喜临门',1.12,'#ffd56e'],
    cornLand:['叶伞空降',2.11,'#ffe777'],cornCrash:['断伞坠机',1.67,'#ff915c'],
    cornFast:['快拍',.38,'#ffac43'],cornSlap:['玉米拍',.64,'#ffe579'],
    bubble:['泡爆',.88,'#ffa45c'],ink:['墨池',.95,'#cb79ff'],sweep:['触腕',.79,'#dd79ff'],
    pincer:['夹击',.97,'#ff9655'],claw:['钳击',.83,'#ff9856'],crush:['碎甲震',.94,'#ff9655'],arc:['闪电',.66,'#ffdd65'],
    bloom:['星灯',1.05,'#fe83ce'],halo:['光环',1.02,'#ff87e3'],frost:['冰痕',.87,'#78dcff'],
    fork:['双翼',.9,'#94ddff'],echo:['回声',.94,'#ff80bf'],beat:['重拍',.97,'#7fe5ff'],
    tide:['潮汐断层',1.15,'#ff8065'],rift:['深海裂隙',1.08,'#ff667e'],vortex:['涡心',1.18,'#ff889b'],
    slam:['震地',.76,'#ffb44d'],quake:['地裂',1,'#ffbe56'],cross:['十字震荡',1.08,'#ffbd50'],fist:['重拳',.92,'#ff944d']
  };
  function makeZones(key,x,y,tx,ty,ang,hard) {
    const zones=[];
    const circle=(cx,cy,r,inner=0)=>zones.push({shape:'disc',x:cx,y:cy,r,inner});
    const fan=(r,half)=>zones.push({shape:'fan',x,y,r,ang,half});
    function line(a,len,width,cx=x,cy=y){
      const dx=Math.cos(a),dy=Math.sin(a);
      let lo=0,hi=len;
      if(!hasLineOfSight(cx,cy,cx+dx*len,cy+dy*len,state.map.walls)){
        for(let i=0;i<10;i++){
          const m=(lo+hi)*.5;
          if(hasLineOfSight(cx,cy,cx+dx*m,cy+dy*m,state.map.walls))lo=m;else hi=m;
        }
        len=lo;
      }
      zones.push({shape:'line',x:cx,y:cy,ang:a,len,width});
    }
    const side=(d,r)=>circle(tx-Math.sin(ang)*d,ty+Math.cos(ang)*d,r);
    switch(key){
      case 'cards':for(let i=hard?-2:-1;i<=(hard?2:1);i++)line(ang+i*.23,655,15);break;
      case 'paw':circle(tx,ty,hard?78:62);for(let i=-1;i<=1;i++)circle(tx+Math.cos(ang+i*.72)*99,ty+Math.sin(ang+i*.72)*99,31);break;
      case 'fortune':for(let i=0;i<4;i++)line(ang+i*Math.PI/2,330,hard?40:30,tx,ty);break;
      case 'cornLand':case 'cornCrash':circle(x,y,64);break;
      case 'cornSlap':case 'cornFast':fan(94,Math.acos(.49));circle(x,y,23);break;
      case 'bubble':circle(tx,ty,46);break;
      case 'ink':circle(tx,ty,64);break;
      case 'sweep':fan(153,1.04);break;
      case 'pincer':side(-59,65);side(59,65);break;
      case 'claw':fan(195,.84);break;
      case 'crush':circle(x,y,137);break;
      case 'arc':line(ang,266,17);break;
      case 'bloom':side(-89,35);side(0,44);side(89,35);break;
      case 'halo':circle(x,y,348,233);break;
      case 'frost':line(ang,595,24);break;
      case 'fork':line(ang-.16,566,19);line(ang+.16,566,19);break;
      case 'echo':side(-112,45);side(0,56);side(112,45);break;
      case 'beat':circle(x,y,302,155);break;
      case 'tide':circle(x,y,hard?400:360,hard?174:202);break;
      case 'rift':for(let i=-1;i<=1;i++)line(ang,683,hard?29:23,x-i*Math.sin(ang)*115,y+i*Math.cos(ang)*115);break;
      case 'vortex':side(0,hard?88:73);side(-180,52);side(180,52);break;
      case 'slam':circle(x,y,150);break;
      case 'quake':circle(x,y,hard?226:190);break;
      case 'cross':for(let i=0;i<4;i++)line(ang+i*Math.PI/2,292,hard?38:30,tx,ty);break;
      case 'fist':fan(382,hard ? .71:.56);break;
    }
    return zones;
  }
  function insideZone(z,p){
    const dx=p.x-z.x,dy=p.y-z.y,d=Math.hypot(dx,dy);
if(z.shape==='rect')return dx>=0&&dy>=0&&dx<=z.w&&dy<=z.h;
    if(z.shape==='disc')return d>=z.inner&&d<=z.r;
    const forward=dx*Math.cos(z.ang)+dy*Math.sin(z.ang);
    if(z.shape==='fan')return d<=z.r&&forward>=d*Math.cos(z.half);
    return forward>=0&&forward<=z.len&&Math.abs(dy*Math.cos(z.ang)-dx*Math.sin(z.ang))<=z.width;
  }
  function cast(e,key,tx,ty,hard=false,remote=false){
    const origin=remote||e;
    const ang=Math.atan2(ty-origin.y,tx-origin.x);
    const [label,delay,color]=moves[key];
    const duration=delay-(hard && !key.startsWith("corn") ? .10:0);
    e.cast={label,color,key,remaining:duration,duration,ox:origin.x,oy:origin.y,
      zones:makeZones(key,origin.x,origin.y,tx,ty,ang,hard)};
    if(e.typeId==='corn'){
      e.cast.air=key==='cornCrash'||key==='cornLand';e.cast.crash=key==='cornCrash';
      e.cast.entryHP=e.hp;
      e.x=origin.x;e.y=origin.y;e.cornRest=0;e.cornAnim=0;e.sayTimer=0;
      if(!e.cast.air){e.sayText=key==='cornFast'?'嘿咻！':'糯！';e.sayTimer=duration}
    }
    e.vx=e.vy=0;e.angle=ang;
    if(state.arena&&!remote) Net.sendGame({t:'telegraph',eid:e.id,key,x:e.x,y:e.y,tx,ty,hard});
  }
  function castHits(c,a){
    const walls=state.map.walls;
    return c.zones.some(z=>insideZone(z,a)&&hasLineOfSight(z.x,z.y,a.x,a.y,walls))&&
      hasLineOfSight(c.ox,c.oy,a.x,a.y,walls);
  }
  // One shared cast per landing or swing. Never fire a projectile for corn.
  function cornAttack(e,p,d,visible){
    if(!visible)return false;
    if(!e.hasLanded || e.swings>=3){
      if(d>380)return false;
      const a=Math.atan2(e.y-p.y,e.x-p.x);
      for(let i=0;i<16;i++){
        const angle=a+i*Math.PI/8,x=p.x+Math.cos(angle)*46,y=p.y+Math.sin(angle)*46;
        if(x<24||y<24||x>state.map.W-24||y>state.map.H-24||
           circleHitsWalls(x,y,e.radius+1,state.map.walls)||!hasLineOfSight(x,y,p.x,p.y,state.map.walls))continue;
        e.x=x;e.y=y;
        cast(e,Math.random()<.30?'cornCrash':'cornLand',p.x,p.y);
        return true;
      }
    }
    if(d<=71){cast(e,Math.random()<.4?'cornFast':'cornSlap',p.x,p.y);return true}
    return false;
  }
  function finishCorn(e,c){
    const air=c.air,crash=c.crash;
    e.cornFrame=air?'land':'hit';e.crashed=crash;
    e.cornAnim=e.cornLen=air?(crash?.58:.36):(c.key==='cornFast'?.13:.22);
    e.cornRest=e.cornLen+(air?.52:.84);
    e.swings=air?0:(e.swings||0)+1;
    if(air){
      e.hasLanded=true;
      if(crash)e.hp=Math.min(e.hp,Math.max(1,c.entryHP-Math.round(e.maxHp*.90)));
      state.shockwaves.push({x:e.x,y:e.y,r:6,maxR:64,life:.25,maxLife:.25,color:c.color});
      for(let i=0;i<14;i++)spawnParticle(e.x,e.y,rand(-112,112),rand(-110,85),4,c.color,.32,'star');
      if(Math.hypot(e.x-state.player.x,e.y-state.player.y)<460){
        SFX.heavySlam();state.camera.shake=Math.max(state.camera.shake,crash?8:3)
      }
      if(crash)spawnFloatText(e.x,e.y-69,'哎哟！断伞了！','#ffae59');
    }
  }
function queenPhase(e){
const phase=e.hp<=e.maxHp*.24?2:e.hp<=e.maxHp*.52?1:0;
if(phase<=(e.tidePhase||0))return;
e.tidePhase=phase;e.tideIdx=0;e.tideNext=null;e.enraged=true;
e.phaseAt=state.time;e.royalBeat={kind:'phase',at:state.time};SFX.tidalChime(phase);
e.cast=null;e.fireCd=.33;e.tideFx=.38;e.courtCrown=null;e.mirrorPoint=null;e.reverseQueued=false;
state.camera.shake=Math.max(state.camera.shake,8);
state.shockwaves.push({x:e.x,y:e.y,r:16,maxR:195,life:.55,maxLife:.55,color:'#cf9efc'});

SFX.resonance(true);
}
// Identity-bound to this local raid's player; a replacement pawn cannot inherit a mark.
const courtPearlMarks=new WeakMap();
function validPearlTarget(q,p){
 return !!(q&&p&&q.typeId==='tide_queen'&&q.hp>0&&!q.retired&&!(q.stunTimer>0)&&!(q.courtOpen>0)&&!q.courtLeash?.healing&&
  !state.ended&&!state.bossKilled&&p===state.player&&p.hp>0&&insideTideArena(p)&&Math.hypot(p.x-q.x,p.y-q.y)<=411);
}
function startTideCast(e,key,p,dir){
const [label,duration,color]=DeepTide.move[key],ang=dir??Math.atan2(p.y-e.y,p.x-e.x);
const c={key,label,tide:true,royal:e.typeId==='tide_queen',color,duration,remaining:duration,ox:e.x,oy:e.y,ang,zones:[]};
if(key==='tail'||key==='tailBack'){
c.zones.push({shape:'fan',x:e.x,y:e.y,r:key==='tailBack'?302:293,ang,half:key==='tailBack'?1.16:1.42});
}else if(key==='needle'){
for(const off of [-72,0,72]){
const x=e.x-Math.sin(ang)*off,y=e.y+Math.cos(ang)*off;
if(!hasLineOfSight(e.x,e.y,x,y,state.map.walls))continue;
let len=500;for(let m=16;m<len;m+=12)if(!hasLineOfSight(x,y,x+Math.cos(ang)*m,y+Math.sin(ang)*m,state.map.walls)){len=m-12;break;}
c.zones.push({shape:'line',x,y,ang,len,width:18});
}
}else if(key==='pillarWeave'||key==='pillarReturn'){
const vert=key==='pillarWeave'?((e.pillarBeat=(e.pillarBeat||0)+1)%2===1):!e.pillarVert;
if(key==='pillarWeave'){e.pillarVert=vert;e.pillarClipped=false;}
c.pillar=DeepTide.pillarLayout(vert,p);c.zones=[c.pillar.zone];
}else if(key==='breakPearl'){
// No fan, collision proxy, or traveling projectile. Merely sidestepping does not lose the mark.
if(!validPearlTarget(e,p)||Math.hypot(p.x-e.x,p.y-e.y)>361||!hasLineOfSight(e.x,e.y,p.x,p.y,state.map.walls))return;
courtPearlMarks.set(c,p);c.court=true;c.lockX=p.x;c.lockY=p.y;c.lockCover=false;c.lockHit=false;
}else if(key==='crownSeal'){
c.court=true;c.zones.push({shape:'disc',x:p.x,y:p.y,r:108,inner:0});
}else if(key==='huntPearl'){
c.court=true;
const side=(e.tideIdx||0)%2?1:-1;
for(const off of [0,side*68]){
const x=e.x-Math.sin(ang)*off,y=e.y+Math.cos(ang)*off;
if(hasLineOfSight(e.x,e.y,x,y,state.map.walls))
c.zones.push({shape:'line',x,y,ang,len:465,width:25});
}
c.safe={shape:'line',x:e.x+Math.sin(ang)*side*68,y:e.y-Math.cos(ang)*side*68,ang,len:440,width:18};
}else if(key==='echoRing'){
const pt=e.mirrorPoint||{x:p.x,y:p.y};e.mirrorPoint=null;
c.court=true;c.zones.push({shape:'disc',x:pt.x,y:pt.y,r:180,inner:72});
}else if(key==='prism'){
c.court=true;
const side=(e.tideIdx||0)%2?1:-1;
const lateral=[p.x-Math.sin(ang)*94*side,p.y+Math.cos(ang)*94*side];
c.zones.push({shape:'disc',x:p.x,y:p.y,r:68,inner:0});
if(hasLineOfSight(e.x,e.y,lateral[0],lateral[1],state.map.walls))
c.zones.push({shape:'disc',x:lateral[0],y:lateral[1],r:59,inner:0});
}else if(key==='mirror'){
c.court=true;
c.ghost={shape:'line',x:e.x,y:e.y,ang,len:340,width:24};
const side=(e.tideIdx||0)%2?1:-1,off=50*side;
for(let i=0;i<2;i++){
const n=i?off:-off,a=ang+side*(i?.30:-.18);
const x=e.x-Math.sin(ang)*n,y=e.y+Math.cos(ang)*n;
if(hasLineOfSight(e.x,e.y,x,y,state.map.walls))c.zones.push({shape:'line',x,y,ang:a,len:365,width:19});
}
}else if(key==='current'){
c.zones.push({shape:'disc',x:p.x,y:p.y,r:156,inner:0});
}else if(key==='crabTap'){
c.zones.push({shape:'fan',x:e.x,y:e.y,r:140,ang,half:.78});
}else if(key==='crabPin'){
c.zones.push({shape:'fan',x:e.x,y:e.y,r:201,ang,half:1.03});
}else if(key==='crabGrip'){
c.zones.push({shape:'fan',x:e.x,y:e.y,r:155,ang,half:1.12});
}else if(key==='crabQuake'){
c.zones.push({shape:'disc',x:e.x,y:e.y,r:183,inner:43});
}else if(key==='shrimp'||key==='shrimpReprise'||key==='shrimpFlank'){
let actual=key==='shrimp'?258:key==='shrimpFlank'?273:202;
const ux=Math.cos(ang),uy=Math.sin(ang);
for(let k=8;k<=actual;k+=8)if(circleHitsWalls(e.x+ux*k,e.y+uy*k,e.radius,state.map.walls)){actual=k-8;break;}
c.zones.push({shape:'line',x:e.x,y:e.y,ang,len:actual,width:e.radius+8});c.tideLen=actual;
}else{
c.wave=DeepTide.waveLayout(Number(key.slice(-1)),e.tideBeat||0,p);c.zones=c.wave.zones;
}
e.cast=c;e.angle=ang;e.vx=e.vy=0;
e.bushRevealTimer=Math.max(e.bushRevealTimer||0,duration+.4);
if(e.typeId==='tide_queen'&&Math.hypot(state.player.x-e.x,state.player.y-e.y)<650){
Music.duck?.(key);
SFX.sonar();
}
}
const COURT_LEASH_DELAY=3,COURT_HEAL_RATE=.14,COURT_REJOIN_DEPTH=24,COURT_REJOIN_HOLD=.55;
function tideArenaDepth(p){
const a=DeepTide.arena;
return Math.min(p.x-(a.x-23),p.y-(a.y-23),a.x+a.w+23-p.x,a.y+a.h+23-p.y);
}
function insideTideArena(p){return tideArenaDepth(p)>0;}
function resumeCourtCombat(q){
const l=q.courtLeash;if(!l)return;
const was=l.healing;
l.outside=0;l.stay=0;l.healing=false;

}
function tickCourtLeash(p,dt){
if(!state.courtRite||state.ended||state.bossKilled)return;
const q=state.enemies.find(e=>e.typeId==='tide_queen'&&e.hp>0);
if(!q)return;
const l=q.courtLeash||=( {outside:0,stay:0,healing:false} ),depth=tideArenaDepth(p);
let elapsed=dt;
if(depth>0){
if(!l.outside&&!l.healing)return;
l.stay+=dt;
if(depth>=COURT_REJOIN_DEPTH||l.stay+1e-7>=COURT_REJOIN_HOLD){
resumeCourtCombat(q);return;
}
}else{
l.stay=0;
const prior=l.outside;
l.outside=Math.min(COURT_LEASH_DELAY,prior+dt);
if(!l.healing&&l.outside+1e-7>=COURT_LEASH_DELAY){
l.healing=true;
q.cast=null;q.tideNext=null;q.mirrorPoint=null;q.reverseQueued=false;
q.fireCd=Math.max(.45,q.fireCd);
elapsed=Math.max(0,prior+dt-COURT_LEASH_DELAY);


}
}
if(l.healing)q.hp=Math.min(q.maxHp,q.hp+q.maxHp*COURT_HEAL_RATE*elapsed);
}
function tideQueenStep(e,p,dt,walls){
const a=DeepTide.arena,inside=insideTideArena(p);
const d=Math.hypot(p.x-e.x,p.y-e.y),visible=inside&&hasLineOfSight(e.x,e.y,p.x,p.y,walls);
e.tideFx=Math.max(0,(e.tideFx||0)-dt);e.vx=e.vy=0;
if(e.courtCrown&&Math.hypot(p.x-e.courtCrown.x,p.y-e.courtCrown.y)>105)e.courtCrown=null;
if(e.courtOpen>0){e.courtOpen-=dt;e.fireCd=Math.max(e.fireCd,.12);return;}
if(!visible&&!e.tideAwake)return;
if(!e.tideAwake){
e.tideAwake=true;e.fireCd=.72;e.state='chase';beginCourtRite(e);

}
if(e.courtLeash?.healing)return;
if(!inside){
if(e.tideNext==='echoRing'||e.tideNext==='pillarReturn'){e.tideNext=null;e.mirrorPoint=null;}
if(e.tideNext==='wave1'||e.tideNext==='wave2')cancelCourtWaves(e);
e.fireCd=Math.max(.45,e.fireCd-dt);return;
}
const ang=Math.atan2(p.y-e.y,p.x-e.x);
e.angle=ang;
e.fireCd-=dt/(.88*(courtLink('tide_eel')?TideCourt.rite.tide_eel.factor:1));
const phase=e.tidePhase||0;
if(e.fireCd<=0&&(visible||e.tideNext==='echoRing'||e.tideNext==='pillarReturn'||(phase===2&&e.tideNext?.startsWith('wave')))&&(e.tideNext==='pillarReturn'||d<(phase===0?500:610))){
let key=e.tideNext;
if(!key&&e.courtCrown?.active&&state.time-e.courtCrown.start>=.78&&(e.courtCrownCounterAt||0)<=state.time){
key='crownSeal';e.courtCrownCounterAt=state.time+3.35;
}
if(!key)key=DeepTide.moveList[phase][e.tideIdx++%DeepTide.moveList[phase].length];
e.tideNext=null;
let heading=ang;
if((key==='tail'||key==='tailBack')&&d>316&&!e.reverseQueued){key=phase===2?'wave0':phase===1?'current':'needle';}
if(phase>0&&key==='breakPearl'&&d>361)key='prism';
if(key==='current'){
e.reverseQueued=true;e.tideNext='tailBack';e.reverseAngle=ang+((e.tideIdx%2)?-.68:.68);
}else if(key==='tailBack'&&e.reverseQueued){
heading=e.reverseAngle;e.reverseQueued=false;
}else if(key==='tail'){
const sign=e.tideIdx%2?1:-1;heading=ang+sign*.23;
}else if(key==='wave0'){
e.tideNext='wave1';
}else if(key==='wave1'){
e.tideNext='wave2';
}
startTideCast(e,key,p,heading);
if(key==='wave2')e.tideBeat=(e.tideBeat||0)+1;
e.fireCd=e.tideNext?(key.startsWith('wave')?.14:.15):phase===2?.17:phase===1?.25:.37;
return;
}
if(visible&&(d>184||d<105||phase>0)){
const s=e.speed*(phase===2?1.26:1.06),sign=d>184?1:d<105?-.43:0;
const x=clamp(e.x+(Math.cos(ang)*sign+Math.sin(ang)*.29)*s*dt,a.x+70,a.x+a.w-70);
const y=clamp(e.y+(Math.sin(ang)*sign-Math.cos(ang)*.29)*s*dt,a.y+66,a.y+a.h-66);
e.vx=(x-e.x)/dt;e.vy=(y-e.y)/dt;moveWithSlide(e,x-e.x,y-e.y,walls);
}
}
function tideMotion(e,dt,p,walls){
if(e.tideOpen>0){e.tideOpen=Math.max(0,e.tideOpen-dt);e.vx=e.vy=0;return true;}
const m=e.tideMove;if(!m)return false;
if(e.stunTimer>0){e.tideMove=null;return false;}
m.left-=dt;
if(m.left<=0){
if(m.key==='dart'){
e.tideMove={key:'settle',left:m.reprise?.24:.19,ang:m.ang,
follow:!m.reprise&&!m.hit&&Math.hypot(p.x-e.x,p.y-e.y)<248&&!isConcealedFrom(e,p,state.map.bushes)&&hasLineOfSight(e.x,e.y,p.x,p.y,walls)};
}
else if(m.key==='settle'){
if(m.follow&&Math.hypot(p.x-e.x,p.y-e.y)<250&&!isConcealedFrom(e,p,state.map.bushes)&&hasLineOfSight(e.x,e.y,p.x,p.y,walls)){
e.tideMove=null;startTideCast(e,'shrimpReprise',p);
}else e.tideMove={key:'spring',left:.24,ang:m.ang};
}
else e.tideMove=null;
e.vx=e.vy=0;return true;
}
if(m.key==='settle'){e.vx=e.vy=0;return true;}
const distance = m.key==='dart'?Math.min(m.dist,m.speed*dt):110*dt;
const v=m.key==='spring'?-1:1, dx=Math.cos(m.ang)*distance*v,dy=Math.sin(m.ang)*distance*v;
const sx=e.x,sy=e.y;
moveWithSlide(e,dx,dy,walls);e.vx=(e.x-sx)/dt;e.vy=(e.y-sy)/dt;
if(m.key==='dart'){
m.dist-=distance;
if(!m.hit&&Math.hypot(e.x-p.x,e.y-p.y)<e.radius+p.radius+7&&hasLineOfSight(e.x,e.y,p.x,p.y,walls)){
m.hit=true;damagePlayer(Math.round(e.damage*(m.flank?1.52:1)));
}
if(m.dist<1||Math.hypot(e.x-sx,e.y-sy)<distance*.22)m.left=0;
if(Math.random()<.32)spawnParticle(e.x,e.y,-e.vx*.14,-e.vy*.14,3,'#a0eee4',.21,'bubble');
}
return true;
}
function cancelCourtWaves(e){
if(e.cast?.wave)e.cast=null;
if(e.tideNext==='wave1'||e.tideNext==='wave2')e.tideNext=null;
e.tideWaveClipped=false;
e.fireCd=Math.max(.45,e.fireCd||0);
}
function advanceTideCast(e,c,dt){
const p=state.player,w=state.map.walls;
if(e.cast!==c)return false;
if(e.hp<=0||e.stunTimer>0){e.cast=null;courtPearlMarks.delete(c);return false;}
if(c.key==='breakPearl'){
 if(!validPearlTarget(e,p)||courtPearlMarks.get(c)!==p){e.cast=null;courtPearlMarks.delete(c);e.fireCd=Math.max(.52,e.fireCd||0);return false;}
 c.lockX=p.x;c.lockY=p.y;c.lockCover=!hasLineOfSight(e.x,e.y,p.x,p.y,w);
 // The gaze follows through preparation; the last pose holds its bearing for the gesture.
 if(c.remaining>.23){c.ang=Math.atan2(p.y-e.y,p.x-e.x);e.angle=c.ang;}
}
if(c.wave&&!insideTideArena(p)){cancelCourtWaves(e);return false;}
c.remaining-=dt;
if(c.key==='prism')c.canCounter=insideTideArena(p)&&castHits(c,p);
if(c.key==='current'&&c.remaining<c.duration*.63&&!p.dashTimer){
const z=c.zones[0],d=Math.hypot(z.x-p.x,z.y-p.y);
if(d>12&&d<z.r+61&&hasLineOfSight(z.x,z.y,p.x,p.y,w)){
const force=142+87*(1-Math.min(1,d/(z.r+61)));
moveWithSlide(p,(z.x-p.x)/d*force*dt,(z.y-p.y)/d*force*dt,w);
}
}
if(c.remaining>0)return true;
e.cast=null;
CourtStrike.note(e,c,state.time);
if(c.key==='shrimp'||c.key==='shrimpReprise'||c.key==='shrimpFlank'){
e.tideMove={key:'dart',left:.33,speed:Math.max(130,c.tideLen/.31),dist:c.tideLen,ang:c.ang,hit:false,reprise:c.key!=='shrimp',flank:c.key==='shrimpFlank'};
return true;
}
if(c.pillar){
const inside=insideTideArena(p);
if(inside&&insideZone(c.pillar.zone,p)&&(p.dashTimer||0)<=0&&(p.invulnTimer||0)<=0){
const prev=p.hp;
const shield=p.shield;
damagePlayer(Math.round(e.damage*(courtLink('tide_lion')?1.2:1)*(c.key==='pillarReturn'?1.22:1.05)));
if(p.hp<prev||p.shield<shield)e.pillarClipped=true;
}
if(inside&&p.hp>0){
if(c.key==='pillarWeave'){e.tideNext='pillarReturn';e.fireCd=.25;}
else if(!e.pillarClipped){
e.courtOpen=1.46;e.courtCrown=null;
spawnFloatText(e.x,e.y-99,'镜柱失衡','#baffdb',true);
}
}
state.impacts.push({...c,remaining:.23});
state.shockwaves.push({x:e.x,y:e.y,r:8,maxR:58,life:.27,maxLife:.27,color:c.color});
SFX.resonance(true);
return true;
}
if(c.key==='breakPearl'){
const marked=courtPearlMarks.get(c)===p;courtPearlMarks.delete(c);
const broken=marked&&!c.lockCover&&damagePlayer(0,undefined,false,'breakPearl')===true;c.lockHit=broken;
if(broken){
e.tideNext='huntPearl';e.fireCd=.18;

}else{
e.courtOpen=1.16;e.courtCrown=null;e.tideNext=null;
spawnFloatText(e.x,e.y-107,'碎盾落空','#b3ffcf');
}
e.tideFx=.28;
state.impacts.push({...c,remaining:.24});
return true;
}
if(c.court&&e.typeId!=='tide_queen'){
if(c.queue)e.courtQueue=c.queue;
if(c.posts)e.courtPosts=c.posts;
if(e.courtQueue)e.fireCd=.16;
if(c.key==='steelRush'){e.courtCharge={left:.61,dist:c.run,a:c.ang,blocked:c.blocked,hit:false};return true;}
if(c.pods){const list=state.courtPoisons||(state.courtPoisons=[]);
for(const [x,y] of c.pods)list.push({x,y,arm:state.time+.72,end:state.time+2.55,hitAt:0,owner:e.id,damage:e.damage});}
const reached=z=>{
if(!insideZone(z,p))return false;
if(!c.conductive)return hasLineOfSight(c.ox,c.oy,p.x,p.y,w);
if(z.shape==='line')return true;
const dx=p.x-z.x,dy=p.y-z.y,dd=Math.hypot(dx,dy)||1;
const edge=c.palace?32*dd/Math.max(1,Math.abs(dx),Math.abs(dy)):30;
return hasLineOfSight(z.x+edge*dx/dd,z.y+edge*dy/dd,p.x,p.y,w);
};
const hit=!c.pods&&c.zones.some(reached)&&p.dashTimer<=0&&(p.invulnTimer||0)<=0;
if(hit){
damagePlayer(Math.round(e.damage*(c.power||1)));
if(c.dot){p.courtVenom=2.45;p.courtTick=.43;}
const chain={steelCross:'steelPin',venomFan:'venomReprise',venomReprise:'venomBloom',pearlReflect:'pearlRing',voltChain:'voltLeap',voltLeap:'voltGround'}[c.key];
if(chain){e.courtQueue=chain;e.fireCd=.21;}
}
if((c.key==='pearlClamp'||c.key==='pearlReflect')&&!hit){
e.courtOpen=c.key==='pearlReflect'?1.25:1.49;spawnFloatText(e.x,e.y-62,'珠盾开启','#9ff7b6');
}
if(c.key==='voltLeap'&&!hit){e.courtOpen=.55;spawnFloatText(e.x,e.y-60,'断流','#a8fff4');}
state.impacts.push({...c,remaining:.22});
return true;
}
if(c.key==='prism'&&e.typeId==='tide_queen'){
if(c.counter){
state.courtReturns=(state.courtReturns||0)+1;
e.courtOpen=1.22;e.courtCrown=null;e.tideNext=null;e.mirrorPoint=null;
state.courtReflection={x:c.counter.x,y:c.counter.y,toX:e.x,toY:e.y-64,at:state.time};
spawnFloatText(e.x,e.y-93,'碎镜','#aeffe9');
state.shockwaves.push({x:e.x,y:e.y,r:6,maxR:106,life:.43,maxLife:.43,color:'#81ffe3'});
SFX.resonance(true);return true;
}else{
const pt=c.zones[0];e.mirrorPoint={x:pt.x,y:pt.y};
e.tideNext='echoRing';e.fireCd=.16;
}
}
const hit=c.wave?c.zones.some(z=>insideZone(z,p)):castHits(c,p);
if(c.wave){
if(c.key==='wave0')e.tideWaveClipped=false;
if(hit&&(p.dashTimer||0)<=0&&(p.invulnTimer||0)<=0)e.tideWaveClipped=true;
if(c.key==='wave2'){
if(!e.tideWaveClipped){
e.courtOpen=1.13;e.courtCrown=null;
spawnFloatText(e.x,e.y-103,'王冠失衡','#d0fca2');
}


}
}
if(hit)damagePlayer(Math.round(e.damage*(e.typeId==='tide_queen'&&courtLink('tide_lion')?TideCourt.rite.tide_lion.factor:1)*(c.key==='crownSeal'?1.77:c.key==='huntPearl'?2.17:c.key==='current'?.80:c.wave?1.30:c.key==='tailBack'?1.24:c.key==='prism'?1.18:c.key==='crabPin'?1.38:c.key==='crabQuake'?1.14:1)));
if(c.key==='crabPin'&&state.courtSquad?.crab===e.id)state.courtSquad.ready=state.time+.19;
if((c.key==='crabGrip'||c.key==='crabPin')&&!hit){e.tideOpen=1.04;spawnFloatText(e.x,e.y-42,'落空','#8bffce');}
if(c.key.startsWith('crab'))SFX.heavySlam();
else{e.tideFx=.38;SFX.resonance(true);}
state.impacts.push({...c,remaining:.22});
const epic=e.typeId==='tide_queen';
if(epic){
const v=c.zones[0];const impactX=c.key==='current'?v.x:e.x,impactY=c.key==='current'?v.y:e.y;
for(let j=0;j<12;j++)spawnParticle(impactX,impactY,rand(-125,125),rand(-125,125),3,c.color,.35,'bubble');
if(Math.hypot(p.x-impactX,p.y-impactY)<510)state.camera.shake=Math.max(state.camera.shake,3);
}
return true;
}
// The arrival path ends at a real game-space post. Each guard then steers to its
// own side of the queen. Casting, knockdown and rush positions stay authoritative.
const escortRoles={
 tide_shark:[-1,-1,156,1.00],tide_lion:[1,-1,163,.71],
 tide_clam:[-1,1,158,.58],tide_eel:[1,1,161,.82]
};
function courtRoster(){
 let r=state.escort;
 if(!r)r=state.escort={tick:-1,list:[]};
 if(r.tick!==state.time){
  r.tick=state.time;r.list.length=0;r.q=null;
  for(const a of state.enemies)if(a.hp>0){
   if(a.typeId==='tide_queen')r.q=a;
   else if(a.courtAid?.phase==='joined')r.list.push(a);
  }
 }
 return r;
}
function escortStep(e,p,dt,walls,engaged,canSee){
 const a=e.courtAid,r=courtRoster(),q=r.q;
 if(!q)return false;
 const [side,band,span,pace]=escortRoles[e.typeId],ideal=ENEMY_TYPES[e.typeId].idealDist;
 const gap=Math.hypot(p.x-e.x,p.y-e.y),t=state.time;
 const see=engaged&&canSee;
 // Cover an arc of the arena on recovery. The shark cuts in to reach melee;
 // the other guards hold the corners of their own attack envelope.
 const need=see?clamp((gap-ideal-27)/(e.typeId==='tide_shark'?147:256),0,1):0;
 const urgency=see&&gap>TideCourt.type(e).range-22;
 const crowded=Math.abs(q.x-e.x)<117&&q.y-e.y<197&&q.y-e.y>-65;
 const anchorX=clamp(q.x+side*span,923,1397);
 const anchorY=clamp(803+.32*(q.y-777)+band*64,732,878);
 const flank=side*(e.typeId==='tide_shark'?103:e.typeId==='tide_lion'?156:127);
 const targetX=clamp(anchorX+(p.x+flank-anchorX)*need*(urgency?.83:.29),909,1411);
 const targetY=clamp(anchorY+(p.y+band*ideal*.58-anchorY)*need*(urgency?.84:.49),586,986);
 const back=see&&gap<(e.typeId==='tide_lion'?132:70);
 // Score a few short, collision-tested steps at ten Hz, then ease the velocity.
 if(!a.move||a.move.until<=t||a.move.see!==see){
  const old=a.move,dx=targetX-e.x,dy=targetY-e.y,dist=Math.hypot(dx,dy);
  const reach=clamp(dist,22,54);
  let best=Infinity,vx=0,vy=0;
  const base=Math.atan2(dy,dx);
  for(let i=-1;i<12;i++){
   const angle=base+Math.PI*i/6,ux=i<0?0:Math.cos(angle),uy=i<0?0:Math.sin(angle);
   const x=e.x+reach*ux,y=e.y+reach*uy;
   if(i>=0&&(x<885||x>1435||y<567||y>1000||circleHitsWalls(x,y,e.radius+1,walls)||circleHitsWalls((x+e.x)*.5,(y+e.y)*.5,e.radius,walls)))continue;
   let score=Math.hypot(x-targetX,y-targetY);
   if(i>=0)score+=6+(old?4*(1-(old.x*ux+old.y*uy)):0);
   if(see){
    const projected=Math.hypot(x-p.x,y-p.y);
    score+=Math.max(0,projected-ideal-18)*(urgency?2.04:.37)+Math.max(0,ideal*.62-projected)*(back?1.6:.64);
    if(!hasLineOfSight(x,y,p.x,p.y,walls))score+=28;
   }
   const ax=Math.abs(q.x-x),ay=q.y-y;
   // The tall crown is well above the queen's feet. Reserve space for her
   // portrait as well as the collision circle, especially on a vertical screen.
   const queenGap=Math.hypot(ax/140,(ay-65)/170);
   score+=Math.max(0,1-queenGap)*377+Math.max(0,110-Math.hypot(ax,ay))*2.6;
   for(const g of r.list)if(g!==e&&g.hp>0){
    const sx=x-g.x,sy=y-g.y;
    score+=Math.max(0,1-Math.hypot(sx/117,sy/133))*310;
   }
   if(score<best){best=score;vx=ux;vy=uy;}
  }
  a.move={x:vx,y:vy,until:t+.095,see,speed:Math.min(e.speed*(urgency?.82:crowded?.79:.69*pace),Math.max(51,dist*3.1))};
 }
 const v=a.move,blend=1-Math.exp(-16*dt),slow=e.slowTimer>0?.55:1;
 let x=(e.vx||0),y=(e.vy||0);
 x+=(v.x*v.speed*slow-x)*blend;y+=(v.y*v.speed*slow-y)*blend;
 if(Math.abs(x)+Math.abs(y)<2){x=0;y=0}
 const sx=e.x,sy=e.y;
 // Sliding along a pillar must not snap the guard to the far edge of a corner.
 if(x&&!circleHitsWalls(e.x+x*dt,e.y,e.radius,walls))e.x+=x*dt;
 if(y&&!circleHitsWalls(e.x,e.y+y*dt,e.radius,walls))e.y+=y*dt;
 e.vx=(e.x-sx)/Math.max(dt,.0001);e.vy=(e.y-sy)/Math.max(dt,.0001);
 if(!see&&Math.abs(e.vx)+Math.abs(e.vy)>12)e.angle=Math.atan2(e.vy,e.vx);
 if(!see&&Math.abs(e.vx)+Math.abs(e.vy)<12)e.angle=Math.atan2(1044-e.y,1160-e.x);
 if(see&&(crowded||r.list.some(g=>g!==e&&g.hp>0&&Math.abs(g.x-e.x)<83&&Math.abs(g.y-e.y)<92))&&(a.weaveUntil||0)<t-.8)a.weaveUntil=t+.31;
 return true;
}
function courtStep(e,p,dt,walls,canSee){
const cfg=TideCourt.type(e),mx=Math.hypot(p.x-e.x,p.y-e.y);
const turn=a=>e.angle=a, face=Math.atan2(p.y-e.y,p.x-e.x);
const pos=(x,y,v)=>{
const sx=e.x,sy=e.y,d=Math.hypot(x-sx,y-sy)||1;
moveWithSlide(e,(x-sx)*v*dt/d,(y-sy)*v*dt/d,walls);
e.vx=(e.x-sx)/dt;e.vy=(e.y-sy)/dt;
};
if(e.courtCharge){
const z=e.courtCharge,ox=e.x,oy=e.y,d=Math.min(z.dist,751*dt);
moveWithSlide(e,Math.cos(z.a)*d,Math.sin(z.a)*d,walls);
e.vx=(e.x-ox)/dt;e.vy=(e.y-oy)/dt;z.dist-=d;z.left-=dt;
if(!z.hit&&Math.hypot(e.x-p.x,e.y-p.y)<e.radius+p.radius+10&&hasLineOfSight(e.x,e.y,p.x,p.y,walls)&&p.dashTimer<=0){z.hit=true;damagePlayer(Math.round(e.damage*1.16));}
const stop=Math.hypot(e.x-ox,e.y-oy)<d*.44;
if(z.dist<=.01||stop||z.left<=0){
e.courtCharge=null;e.vx=e.vy=0;
if(z.blocked||stop){
e.courtOpen=1.36;e.courtQueue='';spawnFloatText(e.x,e.y-63,'背甲打开','#99efc3');
state.shockwaves.push({x:e.x,y:e.y,r:9,maxR:62,life:.33,maxLife:.33,color:'#f8cd8b'});
}else{e.courtQueue='steelCross';e.fireCd=.18;}
}
return;
}
if(e.courtOpen>0){e.courtOpen-=dt;e.vx=e.vy=0;return;}
e.fireCd=Math.max(0,e.fireCd-dt);
const joining=e.courtAid?.phase==='joined';
const inCourt=joining?insideTideArena(p):TideCourt.roomed(cfg,p,41);
if(!inCourt){
if(joining&&escortStep(e,p,dt,walls,false,false)){e.courtAwake=false;e.courtQueue='';return;}
if(Math.hypot(e.courtX-e.x,e.courtY-e.y)>10){turn(Math.atan2(e.courtY-e.y,e.courtX-e.x));pos(e.courtX,e.courtY,e.speed*.55);}
else e.vx=e.vy=0;
e.courtAwake=false;e.courtQueue='';return;
}
if(!canSee){
if(joining&&!isConcealedFrom(e,p,state.map.bushes)){const f=getFlowStep(e,getNavFieldFor(e));if(f){turn(Math.atan2(f.y,f.x));pos(e.x+f.x*25,e.y+f.y*25,e.speed*.59);return;}}
e.vx=e.vy=0;return;
}
if(!e.courtAwake){
e.courtAwake=true;

}
turn(face);
const escort=joining&&!e.courtQueue&&escortStep(e,p,dt,walls,true,true);
if(escort&&e.courtAid.move&&e.courtAid.weaveUntil>state.time)return;
const timeToCast=!joining||(state.courtAid?.nextCast||0)<=state.time;
if(timeToCast&&e.fireCd<=0&&(mx<cfg.range||e.courtQueue)){
e.cast=TideCourt.choose(e,p,walls,hasLineOfSight,circleHitsWalls);
if(joining)e.courtAid.move=null;
if(joining)state.courtAid.nextCast=state.time+Math.max(.43,e.cast.duration*.67);
e.fireCd=cfg.tag==='lion'?.34:cfg.tag==='eel'?.38:.41;e.vx=e.vy=0;
e.bushRevealTimer=Math.max(e.bushRevealTimer||0,e.cast.duration+.3);
return;
}
if(escort)return; if(joining&&e.courtQueue){e.vx=e.vy=0;return;}
if(mx>ENEMY_TYPES[e.typeId].idealDist&&(joining?insideTideArena(e):TideCourt.roomed(cfg,e,8)))pos(p.x,p.y,e.speed*.87);else if(cfg.tag==='lion'&&mx<118)pos(e.x-(p.x-e.x),e.y-(p.y-e.y),e.speed*.53);else e.vx=e.vy=0;
}
function courtFormation(p,walls){
const s=state,t=s.time;
if(!s.mapDef.deepTide||t<4.4||p.hp<=0)return;
const gap=e=>Math.hypot(e.x-p.x,e.y-p.y);
const visible=e=>gap(e)<258&&!isConcealedFrom(e,p,s.map.bushes)&&hasLineOfSight(e.x,e.y,p.x,p.y,walls);
const find=id=>s.enemies.find(e=>e.id===id&&e.hp>0);
if(s.courtSquad){
const f=s.courtSquad,c=find(f.crab),shr=find(f.shrimp);
if(!c||!shr||t>f.until||gap(shr)>320){s.courtSquad=null;return;}
if(f.ready&&t>=f.ready){
s.courtSquad=null;
if(shr.cast||shr.tideMove||shr.stunTimer>0||!visible(shr))return;
startTideCast(shr,'shrimpFlank',p);
shr.fireCd=Math.max(shr.fireCd,1.17);

}
return;
}
if((s.courtSquadAt||0)>t)return;
if(s.enemies.some(e=>e.typeId==='tide_queen'&&e.hp>0&&e.tideAwake&&gap(e)<455))return;
const regular=e=>e.hp>0&&!e.cast&&!e.tideMove&&!(e.tideOpen>0)&&!(e.stunTimer>0)&&visible(e);
const crab=s.enemies.find(e=>e.typeId==='tide_crab'&&gap(e)<195&&regular(e));
if(!crab)return;
const shrimp=s.enemies.find(e=>e.typeId==='tide_shrimp'&&Math.hypot(e.x-crab.x,e.y-crab.y)>75&&regular(e));
if(!shrimp)return;
s.courtSquad={crab:crab.id,shrimp:shrimp.id,until:t+1.55,ready:0};
s.courtSquadAt=t+5.25;
startTideCast(crab,'crabPin',p);
crab.fireCd=Math.max(crab.fireCd,1.36);shrimp.fireCd=Math.max(shrimp.fireCd,1.22);

}
  function advanceCast(e,dt){
    const c=e.cast;
    if(!c)return false;
if(c.tide)return advanceTideCast(e,c,dt);
    if(e.hp<=0||(e.stunTimer>0&&(!state.arena||state.arena.owns()))){
      if(state.arena?.owns())Net.sendGame({t:'telegraph',eid:e.id,key:'cancel'});
      e.cast=null;return false;
    }
    c.remaining-=dt;
    if(c.remaining>0)return true;
    e.cast=null;
    if(e.typeId==='corn')finishCorn(e,c);
    const hits=a=>castHits(c,a);
    const damage=Math.max(1,Math.round(e.damage*(c.crash?2:e.isBoss?1.2:1)));
    if((e.isBoss||e.isElite)&&Math.hypot(state.player.x-c.ox,state.player.y-c.oy)<730)
      SFX.resonance(e.isBoss);
    if(hits(state.player)){
      const p=state.player;
      damagePlayer(damage,undefined,e.typeId==='corn'&&c.air===true);
      if(e.typeId==='corn'&&!c.air&&p.dashTimer<=0&&(!state.arena||state.time>=5))
        moveWithSlide(p,29*Math.cos(e.angle),29*Math.sin(e.angle),state.map.walls);
    }
    state.arena?.hazard(hits,damage);
    state.impacts.push({...c,remaining:.22});
    return true;
  }
  function paintCast(c,impact=false){
    const k=impact?1:1-c.remaining/c.duration;
if(c.court&&CourtArt.danger(ctx,c,k,impact))return;
if(c.tide&&DeepTide.danger(ctx,c,k,impact))return;
    ctx.save();
    ctx.fillStyle=ctx.strokeStyle=c.color;
    for(const z of c.zones){
      ctx.save();ctx.translate(z.x,z.y);ctx.rotate(z.ang||0);
      ctx.beginPath();
      if(z.shape==='disc'){
        ctx.arc(0,0,z.r,0,Math.PI*2);
        if(z.inner){ctx.moveTo(z.inner,0);ctx.arc(0,0,z.inner,0,Math.PI*2,true);}
      }else if(z.shape==='line')ctx.rect(0,-z.width,z.len,z.width*2);
      else{ctx.moveTo(0,0);ctx.arc(0,0,z.r,-z.half,z.half);ctx.closePath();}
      ctx.globalAlpha=impact ? .65*c.remaining/.22:.11+.17*k;
      ctx.fill();ctx.globalAlpha=impact?c.remaining/.22:.93;
      ctx.lineWidth=impact?5:2.5;ctx.stroke();
      if(!impact){
        ctx.strokeStyle='#fff';ctx.lineWidth=2;
        ctx.beginPath();
        if(z.shape==='line'){ctx.moveTo(0,0);ctx.lineTo(z.len*k,0);}
        else ctx.arc(0,0,z.r-3,z.shape==='fan'?-z.half:-Math.PI/2,z.shape==='fan'?z.half*(2*k-1):2*Math.PI*k-Math.PI/2);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function soundscape(dt){
    state.musicTick=(state.musicTick||0)-dt;
    if(state.musicTick>0)return;
    state.musicTick=.2;
    const p=state.player;
if(state.mapDef.deepTide&&Music.queen){
const q=state.enemies.find(e=>e.typeId==='tide_queen'&&e.hp>0);
Music.queen(q&&state.courtRite&&!q.courtLeash?.healing&&!state.ended?q.tidePhase||0:-1);
return;
}
    let priority=0;
    for(const e of state.enemies){
      if(e.hp<=0||(!e.isBoss&&!e.isElite))continue;
      const dist=Math.hypot(e.x-p.x,e.y-p.y);
      if(dist<e.sight&&!isConcealedFrom(e,p,state.map.bushes)&&hasLineOfSight(e.x,e.y,p.x,p.y,state.map.walls))
        priority=Math.max(priority,e.isSecretBoss?3:e.isBoss?2:1);
    }
    if(priority>=state.threat||state.time>=state.musicUntil){
      state.threat=priority;
    }
    if(priority===state.threat&&priority)state.musicUntil=state.time+3;
    const cue=['','elite','boss','secret'][state.threat];
    Music.play(cue||(state.activeExtractZone||state.timeLeft<35?'extract':state.mapDef.id));
  }


  // ==================== 主循环 Update ====================
  function loop(ts) {
    if (!running || !state) return;
    const rawDt = (ts - lastTs) / 1000;
    const dt = Math.min(0.05, Math.max(0, rawDt));
    lastTs = ts;
    if (rawDt > 0 && rawDt < 1) {
      fpsCount++;
      fpsElapsed += rawDt;
      if (fpsElapsed >= 0.5) {
        currentFps = Math.max(1, Math.min(240, Math.round(fpsCount / fpsElapsed)));
        fpsCount = 0;
        fpsElapsed = 0;
      }
    }
    if (!state.ended && callbacks.beforeRaidFrame?.()===false) {
      rafId=requestAnimationFrame(loop);
      return;
    }
if(state.mapDef.deepTide&&!state.ended){
if((document.hidden||document.getElementById('courtQuickSettings')?.open)){
if(bound){resetHeldInput();unbindInputs();}
rafId=requestAnimationFrame(loop);return;
}
}
if(typeof CourtFinale!=='undefined'&&state.courtFinaleQueued){
state.courtFinaleQueued=false;
if(!state.ended&&!state.courtFinaleShown){
state.courtFinaleShown=true;
if(CourtFinale.start(true)){unbindInputs();render();rafId=requestAnimationFrame(loop);return;}
}
}
if(typeof CourtFinale!=='undefined'&&CourtFinale.inRaid()){rafId=requestAnimationFrame(loop);return;}
if(!bound&&!state.ended)bindInputs();
    if(state.mapDef.deepTide&&!state.ended){
      const wasLimited=CourtVisuals.throttled();
      CourtVisuals.cadence(rawDt);
      // A render-only resize must not cancel held movement, aim or fire.
      if(wasLimited!==CourtVisuals.throttled()&&perfMode==='balanced')resizeCanvas(true);
    }
    update(dt);
    render();

    rafId = requestAnimationFrame(loop);
  }

  // Resolve the returning arc before either side advances. Each enemy shot gets
  // one roll per crescent, even if they overlap for several frames or meet again.
  function cutShots(dt,p,walls){
    for (const b of state.bullets){
      if(!b.fromPlayer || b.fromRemote || b.solo!==3 || !b.accent)continue;
        if(b.solo===3&&b.accent&&b.distLeft<=280){
          if(!b.returning){
            b.returning=true;
            b.hitIds.clear();
            b.color='#ffd993';
          }
          const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy);
          if(d<16)b.distLeft=0;
          else{b.vx=dx*660/d;b.vy=dy*660/d}
        }
      if(b.distLeft<=0)continue;
      const checked=b.cutChecked??=new WeakSet();
      for(const shot of state.bullets){
        if(shot.fromPlayer || shot.cut || checked.has(shot) || (shot.botId && state.arena?.friendlyBot?.(shot.botId)))continue;
        const x=shot.x-b.x,y=shot.y-b.y,vx=shot.vx-b.vx,vy=shot.vy-b.vy;
        const end=Math.min(dt,b.distLeft/(Math.hypot(b.vx,b.vy)||1),shot.distLeft/(Math.hypot(shot.vx,shot.vy)||1));
        const t=clamp(-(x*vx+y*vy)/(vx*vx+vy*vy||1),0,end);
        if(Math.hypot(x+vx*t,y+vy*t)>b.radius+shot.radius)continue;
        const sx=shot.x+shot.vx*t,sy=shot.y+shot.vy*t,ax=b.x+b.vx*t,ay=b.y+b.vy*t;
        if(!hasLineOfSight(b.x,b.y,ax,ay,walls)||!hasLineOfSight(shot.x,shot.y,sx,sy,walls)||!hasLineOfSight(ax,ay,sx,sy,walls))continue;
        checked.add(shot);
        if(Math.random()>=.90)continue;
        shot.cut=true;
        const a=Math.atan2(b.vy,b.vx);
        for(let j=0;j<6;j++){
          const angle=a+j*Math.PI/3;
          spawnParticle(sx,sy,Math.cos(angle)*110,Math.sin(angle)*110,4,j%2?'#fffbe7':b.color,.21,'star');
        }
        state.shockwaves.push({x:sx,y:sy,r:3,maxR:21,life:.14,maxLife:.14,color:b.color});
      }
    }
  }

  function update(dt) {
    if (state.ended) return;
    state.time += dt;
if(state.mapDef.deepTide)tickCourtRite(dt);
if(state.mapDef.deepTide&&state.player.courtVenom>0){
const p=state.player;p.courtVenom=Math.max(0,p.courtVenom-dt);p.courtTick-=dt;
if(p.courtTick<=0&&p.courtVenom>0){p.courtTick+=.46;damagePlayer(4);}
}
    if(state.mapSync)MapSync.tick(state.mapSync);
    const mapEvent=mapFeatureView();
    respawnCorn();
    for(let j=(state.echoes?.length||0)-1;j>=0;j--){
      const v=state.echoes[j],e=v.target;
      if(e.hp<=0){state.echoes.splice(j,1);continue}
      if(state.time>=v.at){
damageEnemy(e,v.damage,false,false,false);
        for(let k=0;k<5;k++)spawnParticle(e.x,e.y,Math.cos(k*1.257)*90,Math.sin(k*1.257)*90,4,v.left===2?'#b6a4ff':'#77eedf',.24,'star');
        v.at+=.16;
        if(--v.left===0)state.echoes.splice(j,1)
      }
    }
    soundscape(dt);
    for(let i=state.impacts.length-1;i>=0;i--){
      if((state.impacts[i].remaining-=dt)<=0) state.impacts.splice(i,1);
    }
    if (state.arena) {
      const now=performance.now();
      state.timeLeft -= Math.max(0,(now-(state.clock ?? now))/1000);
      state.clock=now;
    } else state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      finishRaid(false, '潮汐封锁时间耗尽，未能及时登上撤离潜艇！');
      return;
    }

    const p = state.player;
    const walls = state.map.walls;

    // 冷却更新
    if(p.releaseScore && state.time>=p.scoreAt){p.releaseScore();p.releaseScore=null}
    if (p.fireCd > 0) p.fireCd -= dt;
    if (p.dashCd > 0) p.dashCd -= dt;
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.skillCd > 0) p.skillCd -= dt;
    if (p.speedBoostTimer > 0) p.speedBoostTimer -= dt;
    if (p.medicineCd>0) p.medicineCd=Math.max(0,p.medicineCd-dt);
    if (state.killComboTimer > 0) state.killComboTimer -= dt;
    if (p.recoil > 0) p.recoil = Math.max(0, p.recoil - dt * 7);
    if (p.muzzleFlash > 0) p.muzzleFlash -= dt;
    if (p.hurtFlash > 0) p.hurtFlash -= dt;
    if (p.joyFlash > 0) p.joyFlash -= dt;
    if (p.bushRevealTimer > 0) p.bushRevealTimer = Math.max(0, p.bushRevealTimer - dt);
    if (state.map.bushes) {
      for (const b of state.map.bushes) {
        if (b.rustle > 0) b.rustle = Math.max(0, b.rustle - dt * 1.9);
      }
    }

    // 高阶护甲自动回盾（受当前护甲耐久影响）
if(state.courtPoisons?.length){
state.courtPoisons=state.courtPoisons.filter(o=>state.time<o.end);
for(const o of state.courtPoisons){
if(state.time<o.arm||state.time<o.hitAt||Math.hypot(o.x-p.x,o.y-p.y)>51||p.dashTimer>0||(p.invulnTimer||0)>0||
!hasLineOfSight(o.x,o.y,p.x,p.y,walls))continue;
o.hitAt=state.time+.57;damagePlayer(Math.round(o.damage*.72));
p.courtVenom=Math.max(p.courtVenom||0,1.58);p.courtTick=Math.max(p.courtTick||0,.35);
}
}
if (p.armor.tier >= 4 && p.armorDurability > 0 && p.shield < p.maxShield && p.hurtFlash <= 0 && (p.courtShieldLockUntil||0)<=state.time) {
      const aRatio = p.armorDurability / p.armorMaxDurability;
      const baseRegen = p.armor.tier >= 7 ? 12 : p.armor.tier >= 6 ? 8.5 : p.armor.tier >= 5 ? 6 : 3.5;
      const regenRate = aRatio <= 0.30 ? baseRegen * 0.5 : baseRegen;
      p.shield = Math.min(p.maxShield, p.shield + dt * regenRate);
    }

    if (p.reloadTimer > 0) {
      p.reloadTimer -= dt;
      if (p.reloadTimer <= 0) {
        p.reloadTimer = 0;
        p.ammo = p.weapon.magSize;
      }
    }

    // 移动计算（叠加英雄特性、护甲、武器轻重与星猫疾风加速）
    const heroSpd = (state.heroDef && state.heroDef.speedBonus) || 1;
    const boostSpd = p.speedBoostTimer > 0 ? 1.32 : 1;
    const baseSpeed = 235 * heroSpd * p.armor.speedMod * (p.weapon.speedMod || 1) * boostSpd;
const freeSwim=p.dashTimer<=0;
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vx = p.dashDx * 560;
      p.vy = p.dashDy * 560;
      if (Math.random() < 0.7) {
        spawnParticle(p.x, p.y + 4, rand(-30, 30), rand(-30, 30), rand(4, 8), Art.getSkin(state.skinId).skillColor, 0.3, 'bubble');
      }
    } else {
      let mx = 0, my = 0;
      if (input.keys['w'] || input.keys['arrowup']) my -= 1;
      if (input.keys['s'] || input.keys['arrowdown']) my += 1;
      if (input.keys['a'] || input.keys['arrowleft']) mx -= 1;
      if (input.keys['d'] || input.keys['arrowright']) mx += 1;

      if (input.joyMove.active && Math.hypot(input.joyMove.dx, input.joyMove.dy) > 0.08) {
        mx = input.joyMove.dx;
        my = input.joyMove.dy;
      }
      const len = Math.hypot(mx, my);
      if (len > 1) { mx /= len; my /= len; }
      const [fx,fy]=mapEvent.active?MapEvents.boost(state.mapFeature,mapEvent.t,p,mx,my):[1,1];
      p.vx = mx * baseSpeed * fx;
      p.vy = my * baseSpeed * fy;
    }
if(freeSwim&&state.mapDef.deepTide&&p.hp>0){
const flow=DeepTide.streamVector(p,state.time);
if(flow){p.vx+=flow.x;p.vy+=flow.y;}
}
    if(state.map.wing&&p.dashTimer<=0){const v=MapWings.current(state);if(v){p.vx+=v.x;p.vy+=v.y;}}
    moveWithSlide(p, p.vx * dt, p.vy * dt, walls);
if(state.mapDef.deepTide&&typeof CourtAnnex!=='undefined')CourtAnnex.tick(state,dt,annexFeedback);
if(WreckPassage.tick(state)){
 const m=state.map;
 state.navSmall=buildNavField(m.W,m.H,m.walls,22);
 state.navMid=buildNavField(m.W,m.H,m.walls,28);
 state.navBig=buildNavField(m.W,m.H,m.walls,44);
 state.navTimer=0;state.navPlayerCell=-1;state.navVersion++;miniBgKey='';miniNextAt=0;
 SFX.shellNote?.(2);
 callbacks.onToast?.('暗门开了 · 沿船腹走，可从侧面进入断帆沉船','good',2400);
}
    if(state.map.wing){MapWings.tick(state,dt,{hit:damagePlayer,hitEnemy:(e,x,y)=>{
      for(let i=0;i<6;i++)spawnParticle(e.x,e.y,x*.8+rand(-48,48),y*.8+rand(-48,48),rand(2,4),i%2?'#bd405b':'#ff7b86',rand(.18,.36));
      damageEnemy(e,e.isBoss?65:115,true,false,'rail');
      if(e.hp>0){moveWithSlide(e,x,y,walls);e.stunTimer=Math.max(e.stunTimer||0,.2);}
    },toast:wingFeedback.toast,note:wingFeedback.note,push:(x,y)=>moveWithSlide(p,x,y,walls)});if(state.ended)return;}
    if(mapEvent.active){
      if(state.mapFeature.type!=='train'||mapEvent.hit)MapEvents.tick(state.mapFeature,mapEvent.t,dt,p,mapEventAPI());
      if(state.mapSync)MapSync.gateVisual(state.mapSync);
      if(state.ended)return;
    }

    // 技能持续领域与召唤物更新（霜龙核 / 星猫幻影分身 / 绯语真理穹顶）
    if (state.skillEntities && state.skillEntities.length) {
      for (let i = state.skillEntities.length - 1; i >= 0; i--) {
        const se = state.skillEntities[i];
        se.life -= dt;
        if (se.kind === 'dragon_core') {
          if (se.ownerSide === 'self') {
            if (Math.hypot(p.x - se.x, p.y - se.y) <= se.r && p.shield < p.maxShield) {
              p.shield = Math.min(p.maxShield, p.shield + dt * 6);
            }
            se.fireTick -= dt;
            if (se.fireTick <= 0) {
              se.fireTick = 0.45;
              let best = null, bestD = 430;
              const cands = state.arena ? state.enemies.concat(state.arena.targets()) : state.enemies;
              for (const cand of cands) {
                if (cand.hp <= 0 || cand.cast?.air) continue;
                const d = Math.hypot(cand.x - se.x, cand.y - se.y);
                if (d < bestD && hasLineOfSight(se.x, se.y, cand.x, cand.y, walls)) {
                  bestD = d; best = cand;
                }
              }
              if (best) {
                const ang = Math.atan2(best.y - se.y, best.x - se.x);
                state.bullets.push({
                  fromPlayer: true, fromRemote: false,
                  x: se.x + Math.cos(ang) * 14, y: se.y + Math.sin(ang) * 14,
                  vx: Math.cos(ang) * 660, vy: Math.sin(ang) * 660,
                  damage: 26, color: '#93c5fd', radius: 6,
                  pierce: false, splashRadius: 0, slowDur: 2.2,
                  homing: true, hitIds: new Set(), distLeft: 480, type: 'FROST',
                });
                SFX.shoot('FROST');
              }
            }
          }
          if (se.life <= 0) state.skillEntities.splice(i, 1);
        } else if (se.kind === 'truth_dome') {
          if (se.ownerSide === 'self' && Math.hypot(p.x - se.x, p.y - se.y) <= se.r) {
            if (p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + dt * 7);
            if (p.shield < p.maxShield) p.shield = Math.min(p.maxShield, p.shield + dt * 5);
          }
          if (se.life <= 0) state.skillEntities.splice(i, 1);
        } else if (se.kind === 'cat_decoy') {
          if (se.life <= 0 || se.hp <= 0) {
            state.shockwaves.push({ x: se.x, y: se.y, r: 10, maxR: 150, life: 0.38, maxLife: 0.38, color: se.color || '#c084fc' });
            state.bullets = state.bullets.filter(b => b.fromPlayer || Math.hypot(b.x - se.x, b.y - se.y) > 150);
            if (se.ownerSide === 'self') {
              state.enemies.forEach(e => {
                if (e.hp > 0 && !e.cast?.air && Math.hypot(e.x - se.x, e.y - se.y) <= 150) {
damageEnemy(e, 34, true, false, false);
                }
              });
              state.arena?.hitArea(se, 150, 34);
            }
            for (let k = 0; k < 12; k++) {
              spawnParticle(se.x, se.y, rand(-140, 140), rand(-140, 140), 4.5, se.color || '#c084fc', 0.42, 'star');
            }
            state.skillEntities.splice(i, 1);
          }
        }
      }
    }

    // 玩家进出草丛隐匿检测
    const curBush = getBushAt(p.x, p.y, state.map.bushes);
    if (curBush) {
      if (!p.inBush || p.bushId !== curBush.id) {
        curBush.rustle = 1;
        SFX.bushRustle?.();
      } else if (Math.hypot(p.vx, p.vy) > 45) {
        curBush.rustle = Math.max(curBush.rustle, 0.35);
      }
      p.inBush = true;
      p.bushId = curBush.id;
    } else {
      if (p.inBush && p.bushId) {
        const leftBush = state.map.bushes?.find(b => b.id === p.bushId);
        if (leftBush) leftBush.rustle = Math.max(leftBush.rustle, 0.7);
      }
      p.inBush = false;
      p.bushId = null;
    }

    checkCornPlazaWave();

    // 瞄准与射击
if(state.mapDef.deepTide)tickCourtLeash(p,dt);
    let wantFire = input.mouseDown || input.touchFireBtn;
    if (input.aimMode === 'touch') {
      const aimLen = Math.hypot(input.joyAim.dx, input.joyAim.dy);
if(state.mapDef.deepTide&&input.courtGrip?.drag){
 p.angle=input.courtGrip.dir; state.aimTarget=null;
}else if(input.joyAim.active && aimLen > .18){
 if(state.mapDef.deepTide)state.aimTarget=null;
        p.angle = Math.atan2(input.joyAim.dy, input.joyAim.dx);
        if (aimLen > 0.42) wantFire = true;
}else if(state.mapDef.deepTide&&input.autoAim){
 courtAim(p,walls,wantFire);
      } else if (input.autoAim) {
        // 智能辅助锁定视野内最近敌人
        let best = null, bestD = p.weapon.range + 60;
        for (const e of (state.arena ? state.enemies.concat(state.arena.targets()) : state.enemies)) {
          if(e.cast?.air)continue;
          if (isConcealedFrom(p, e, state.map.bushes)) continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d < bestD && hasLineOfSight(p.x, p.y, e.x, e.y, walls)) {
            bestD = d; best = e;
          }
        }
        if (best) {
          p.angle = Math.atan2(best.y - p.y, best.x - p.x);
        } else if (Math.hypot(p.vx, p.vy) > 20) {
          p.angle = Math.atan2(p.vy, p.vx);
        }
      }
    } else {
      // PC 鼠标瞄准
      const {x:worldMx,y:worldMy}=raidScreenToWorld(input.mouseX,input.mouseY);
      p.angle = Math.atan2(worldMy - p.y, worldMx - p.x);
    }

    if (wantFire && !state.openContainerId) {
      firePlayerWeapon();
    }

    // 相机平滑跟随
    state.camera.x += (p.x - state.camera.x) * Math.min(1, dt * 8.5);
let lift=0;
if(state.mapDef.deepTide){
 const depth=tideArenaDepth(p);
 const q=depth>-315&&state.enemies.find(e=>e.typeId==='tide_queen'&&e.hp>0);
 if(q&&(depth>-300||q.tideAwake||state.courtRite)){
  const {vw:w,vh:h}=state.touchSize||getViewportSize(),z=raidCameraZoom(w,h),portrait=w<=h;
  const edge=clamp((depth+300)/165,0,1),mix=edge*edge*(3-2*edge);
  // Preserve room for the player's feet above the controls, then frame the crown below the HUD.
  const top=portrait?143:h<=560?58:126;
  const bottom=portrait?Math.min(190,w*.46,h*.284):h<=560?Math.min(58,h*.15):106;
  const maxLift=Math.max(0,(h*.5-bottom-17)/z),dy=p.y-q.y;
  const crown=dy+224-(h*.5-top)/z;
  const center=(dy+127)*.48;
  lift=clamp(Math.max(Math.min(center,180),crown),-60,Math.min(maxLift,305))*mix;
 }
}
state.camera.y += (p.y - lift - state.camera.y) * Math.min(1, dt * (lift>0 && state.camera.y>p.y-lift ? 12 : 8.5));
    if (state.camera.shake > 0) state.camera.shake = Math.max(0, state.camera.shake - dt * 26);

    // 检测附近可搜刮容器
    let nearest = null;
    let nearestD = 74;
    for (const c of state.map.containers) {
      if (!searchable(c)) continue;
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < nearestD && hasLineOfSight(p.x, p.y, c.x, c.y, walls)) { nearestD = d; nearest = c; }
    }
    if (state.unlock) {
      const lock = state.unlock;
      const c = lock.c;
      if (!searchable(c) || Math.hypot(c.x-p.x, c.y-p.y) > 74 || !hasLineOfSight(p.x,p.y,c.x,c.y,walls)) {
        cancelUnlock();
      } else {
        nearest = c;
        lock.elapsed = (performance.now() - lock.started) / 1000;
        const step = Math.floor(lock.elapsed * 2);
        if (step > (lock.lastStep || 0) && lock.elapsed < 3) {
          lock.lastStep = step;
          SFX.safeTick?.(lock.elapsed / 3);
        }
        if (lock.elapsed >= 3) {
          state.unlock = null;
          openContainer(c);
        }
      }
    }
    state.nearestContainer = nearest;

    // 远离已打开容器时自动关闭面板
    if (state.openContainerId) {
      const oc = state.map.containers.find(c => c.id === state.openContainerId);
      if (!oc || Math.hypot(oc.x - p.x, oc.y - p.y) > 105 || !hasLineOfSight(p.x,p.y,oc.x,oc.y,walls)) {
        closeOpenContainer();
      } else {
        // 搜打撤经典：逐格转圈揭晓物品！
        let changed = false;
        for (const it of oc.items) {
          if (!it.revealed) {
const need = (RARITIES[it.limitedEdition?'epic':it.rarity] || RARITIES.common).inspectTime / (state.heroDef?.inspectMult || 1);
            const prevStep = Math.floor(it.revealProgress * 4);
            it.revealProgress += dt / need;
            if (Math.floor(it.revealProgress * 4) > prevStep && it.revealProgress < 1) {
              SFX.inspectTick(it.rarity);
            }
            if (it.revealProgress >= 1) {
              it.revealProgress = 1;
              it.revealed = true;
              SFX.lootReveal(it.rarity);
              changed = true;
              if (it.rarity === 'prismatic' || it.rarity === 'mythic' || it.rarity === 'legend') {
                state.player.joyFlash = it.rarity === 'prismatic' ? 4.2 : it.rarity === 'mythic' ? 3.2 : 2.2;
                const fx = state.player.x, fy = state.player.y;
                if (it.rarity === 'prismatic') {
                  const prismColors = ['#ff5f9e', '#fbbf24', '#34d399', '#38bdf8', '#a855f7', '#ffffff'];
                  state.camera.shake = Math.max(state.camera.shake, 11);
                  state.shockwaves.push(
                    { x: fx, y: fy, r: 14, maxR: 260, life: 0.72, maxLife: 0.72, color: '#f472b6' },
                    { x: fx, y: fy, r: 10, maxR: 200, life: 0.58, maxLife: 0.58, color: '#38bdf8' },
                    { x: fx, y: fy, r: 6,  maxR: 140, life: 0.44, maxLife: 0.44, color: '#fde047' },
                  );
                  for (let k = 0; k < 34; k++) {
                    const ang = (Math.PI * 2 * k) / 34 + rand(-0.1, 0.1);
                    const spd = rand(95, 250);
                    spawnParticle(fx, fy, Math.cos(ang) * spd, Math.sin(ang) * spd, rand(4.5, 8.5), prismColors[k % prismColors.length], rand(0.65, 1.15), 'star');
                  }
                  spawnFloatText(fx, fy - 48, `🌈 幻彩至宝 · ${it.name}!`, '#f472b6');
                } else if (it.rarity === 'mythic') {
                  state.camera.shake = Math.max(state.camera.shake, 7);
                  state.shockwaves.push(
                    { x: fx, y: fy, r: 12, maxR: 195, life: 0.55, maxLife: 0.55, color: '#ef4444' },
                    { x: fx, y: fy, r: 8,  maxR: 135, life: 0.42, maxLife: 0.42, color: '#fde047' },
                  );
                  for (let k = 0; k < 22; k++) {
                    const ang = (Math.PI * 2 * k) / 22 + rand(-0.12, 0.12);
                    const spd = rand(80, 190);
                    spawnParticle(fx, fy, Math.cos(ang) * spd, Math.sin(ang) * spd, rand(4, 7.5), k % 3 === 0 ? '#fde047' : '#fb7185', rand(0.55, 0.9), 'star');
                  }
spawnFloatText(fx,fy-44,(it.limitedEdition?'限定红 · ':'🔥 出大红 · ')+it.name,'#fb7185');
                } else {
                  state.shockwaves.push({ x: fx, y: fy, r: 10, maxR: 115, life: 0.36, maxLife: 0.36, color: '#fbbf24' });
                  for (let k = 0; k < 12; k++) {
                    const ang = (Math.PI * 2 * k) / 12;
                    spawnParticle(fx, fy, Math.cos(ang) * rand(60, 125), Math.sin(ang) * rand(60, 125), rand(3.5, 6), '#fbbf24', 0.55, 'star');
                  }
                  spawnFloatText(fx, fy - 40, `✦ 出大金 · ${it.name}`, '#fbbf24');
                }
                if (callbacks.onRareDrop) callbacks.onRareDrop(it);
              }
            }
            break; // 每次只转圈揭晓当前第一个未鉴定格子，仪式感拉满！
          }
        }
        if (changed && callbacks.onContainerChange) callbacks.onContainerChange(oc);
        else if (callbacks.onContainerProgress) callbacks.onContainerProgress(oc);
      }
    }

    // 只由当前世界模拟者运行怪物和人机。其余端显示坐标并模拟弹道。
    const arena=state.arena;
    const firstShot=state.bullets.length;
    if (!arena || arena.owns()) updateNavFields(dt, p);
    arena?.step(dt);
    const simulate = !arena || arena.owns();
if(simulate&&state.mapDef.deepTide)courtFormation(p,walls);
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (e.hp <= 0) { state.enemies.splice(i, 1); continue; }
      if (e.hitFlash > 0) e.hitFlash -= dt;
if(state.mapDef.deepTide&&(e.typeId==='tide_queen'||e.typeId==='tide_clam'))CourtPulse.seal(e,state.time);
      if(e.typeId==='corn'){
        if(e.sayTimer>0)e.sayTimer-=dt;
        if(e.cornAnim>0)e.cornAnim-=dt;
        if(e.cornRest>0){e.cornRest-=dt;continue}
      }
if(simulate&&e.courtAid&&marchCourtRelief(e,dt,walls))continue;
if(e.typeId.startsWith('tide_')&&tideMotion(e,dt,state.player,walls))continue;
      if(advanceCast(e,dt))continue;
      if (!simulate) continue;
      const pReal = arena ? arena.nearest(e) : state.player;
      let p = pReal;
      // 星猫「星跃幻闪」留下的幻影分身会吸引周围怪物仇恨
      if (state.skillEntities && state.skillEntities.length && !e.isSecretBoss) {
        let decoyBest = null, decoyDist = 360;
        for (const se of state.skillEntities) {
          if (se.kind !== 'cat_decoy' || se.hp <= 0) continue;
          const dd = Math.hypot(se.x - e.x, se.y - e.y);
          if (dd < decoyDist && hasLineOfSight(e.x, e.y, se.x, se.y, walls)) {
            decoyDist = dd; decoyBest = se;
          }
        }
        if (decoyBest && decoyDist <= Math.hypot(pReal.x - e.x, pReal.y - e.y) + 180) {
          p = { ...decoyBest, vx: 0, vy: 0, radius: 22, isDecoy: true };
        }
      }
      if (e.alertBubble > 0) e.alertBubble -= dt;
      if (e.slowTimer > 0) e.slowTimer -= dt;
      if (e.vulnTimer > 0) e.vulnTimer = Math.max(0, e.vulnTimer - dt);
      if (e.bushRevealTimer > 0) e.bushRevealTimer = Math.max(0, e.bushRevealTimer - dt);
      if (e.typeId!=='corn' && e.sayTimer > 0) e.sayTimer -= dt;
      if (e.stunTimer > 0) { e.stunTimer -= dt; e.stuckTimer = 0; e.vx = 0; e.vy = 0; continue; }
      const slowMult = e.slowTimer > 0 ? 0.55 : 1;
      const prevEX = e.x, prevEY = e.y;

      const distToP = Math.hypot(p.x - e.x, p.y - e.y);
      const concealed = isConcealedFrom(e, p, state.map.bushes);
      const canSee = !concealed && distToP < e.sight && hasLineOfSight(e.x, e.y, p.x, p.y, walls);
      // 近身感知：就算被墙角挡住视线，贴脸也会被惊动并绕过来查看（玩家躲在草丛隐匿时不会触发索敌）
      const nearSense = !concealed && distToP < Math.min(e.sight, e.isBoss ? 260 : 150);
if(e.typeId==='tide_queen'){tideQueenStep(e,p,dt,walls);continue;}
if(state.mapDef.deepTide&&TideCourt.type(e)){courtStep(e,p,dt,walls,canSee);continue;}
      if(e.typeId==='corn'&&cornAttack(e,p,distToP,canSee))continue;
      if (canSee || nearSense) {
        e.alertMem = 5.0;
        if (e.state !== 'chase') {
          e.state = 'chase';
          e.alertBubble = 1.2;
        }
      } else if (e.alertMem > 0) {
        if (concealed) e.alertMem = Math.min(e.alertMem, 0.55);
        e.alertMem -= dt;
      }

      if (e.state === 'chase') {
        if (concealed && !canSee) {
          // 玩家躲入草丛后怪物失去追踪目标，原地疑惑张望并很快退回巡逻，不再顺着坐标走脸
          e.vx = 0;
          e.vy = 0;
          e.lungeTimer = 0;
          e.burstLeft = 0;
          if ((e.alertMem || 0) <= 0) {
            e.state = 'patrol';
            e.patrolWait = 0;
          }
          continue;
        }
        // 智能预判走位瞄准（高级怪与 Boss 会提前预判玩家跑位！）
        const leadFactor = e.isBoss ? 0.34 : e.typeId === 'crab' ? 0.26 : e.typeId === 'octo' ? 0.22 : 0.12;
        const flightTime = clamp(distToP / Math.max(200, e.bulletSpeed), 0, 0.7);
        const aimX = p.x + p.vx * flightTime * leadFactor;
        const aimY = p.y + p.vy * flightTime * leadFactor;
        const ang = Math.atan2(aimY - e.y, aimX - e.x);
        const dirAng = Math.atan2(p.y - e.y, p.x - e.x);

        // 精英怪「豆包」专属台词气泡 & 语音泡泡叮咚！
        if (e.typeId === 'doubao') {
          e.sayCd = (e.sayCd || 3) - dt;
          if (e.sayCd <= 0) {
            e.sayCd = rand(4.5, 7.2);
            const lines = ['有什么可以帮您~', '正在为您生成弹幕!', '语音助手全速响应!', '豆包来拦截啦~'];
            e.sayText = lines[randInt(0, lines.length - 1)];
            e.sayTimer = 2.6;
            if (distToP < 600) SFX.doubaoPing();
          }
        } else if (e.isSecretBoss) {
          e.sayCd = (e.sayCd || 4) - dt;
          if (e.sayCd <= 0) {
            e.sayCd = rand(4.2, 6.8);
            const lines = e.typeId==='catgod'?['看清我的底牌了吗？','喵！好运加倍！','这把我坐庄。']:['接招！开源重拳！', '算力就是肌肉！', 'MoE 全功率输出！', '低成本高爆发！'];
            e.sayText = lines[randInt(0, lines.length - 1)];
            e.sayTimer = 2.6;
          }
        }

        // 突进冲锋触发（只在能看见玩家时发动）
        if (e.canLunge) {
          e.lungeCd -= dt;
          if (e.lungeTimer <= 0 && e.lungeCd <= 0 && canSee && distToP > 130 && distToP < (e.isSecretBoss ? 420 : 340)) {
            e.lungeCd = rand(3.2, 4.8);
            e.lungeTimer = e.isSecretBoss ? 0.34 : 0.28;
            e.lungeDx = Math.cos(dirAng);
            e.lungeDy = Math.sin(dirAng);
            if(state.warnings)spawnFloatText(e.x, e.y - 28, e.isSecretBoss ? '💪肌肉冲拳!' : '⚡突进!', e.isSecretBoss ? '#fde047' : '#e879f9');
          }
        }

        // 计算移动意图：视线 + 流场双保险，直线被墙/门框挡住就沿 BFS 流场绕门包抄
        let mvx = 0, mvy = 0;
        const navField = arena ? arena.fieldFor(getNavFieldFor(e),p) : getNavFieldFor(e);
        const flowC = clamp(Math.floor(e.x / NAV_CELL), 0, navField.cols - 1);
        const flowR = clamp(Math.floor(e.y / NAV_CELL), 0, navField.rows - 1);
        const flowCell = flowR * navField.cols + flowC;
        let flow = null;
        e.flowTimer = (e.flowTimer || 0) - dt;
        if (e.flowTimer <= 0 || e.flowCell !== flowCell || e.flowVer !== (state.navVersion || 0)) {
          const nf = getFlowStep(e, navField);
          e.flowTimer = 0.16;
          e.flowCell = flowCell;
          e.flowVer = state.navVersion || 0;
          e.flowHas = !!nf;
          e.flowDx = nf ? nf.x : 0;
          e.flowDy = nf ? nf.y : 0;
          flow = nf;
        } else if (e.flowHas) {
          flow = { x: e.flowDx, y: e.flowDy };
        }
        const ux = (p.x - e.x) / (distToP || 1);
        const uy = (p.y - e.y) / (distToP || 1);
        if (e.lungeTimer > 0) {
          e.lungeTimer -= dt;
          const lungeMult = e.isSecretBoss ? 2.6 : 2.35;
          mvx = e.lungeDx * lungeMult;
          mvy = e.lungeDy * lungeMult;
          if (Math.random() < 0.65) {
            spawnParticle(e.x, e.y, rand(-30, 30), rand(-30, 30), 5, e.isSecretBoss ? '#fbbf24' : '#c084fc', 0.25, 'bubble');
          }
          if (e.isSecretBoss && e.lungeTimer <= 0) {
            cast(e,'slam',p.x,p.y,!!e.enraged);
            e.fireCd=Math.max(e.fireCd,.5);
            continue;
          }
        } else {
          const idealDist = ENEMY_TYPES[e.typeId].idealDist || (e.typeId === 'octo' ? 115 : e.isBoss ? 225 : e.typeId === 'crab' ? 185 : 200);
          const flowLen = flow ? Math.hypot(flow.x, flow.y) : 0;
          const flowDot = flow && flowLen > 0 ? (flow.x * ux + flow.y * uy) / flowLen : -1;
          let directOK = false;
          if (canSee && (!flow || flowDot > 0.55)) {
            // 探一步：前方没有墙体才允许直线压上，避免门框/墙角把怪卡住
            const probe = canSee ? Math.min(42, Math.max(16, distToP * 0.45)) : 0;
            directOK = probe > 0 && !circleHitsWalls(e.x + ux * probe, e.y + uy * probe, e.radius + 1, walls);
          }
          if (e.navLock > 0) {
            e.navLock -= dt;
            directOK = false;
          }
          if (canSee && directOK && distToP > idealDist) {
            mvx = ux; mvy = uy;
          } else if (canSee && directOK) {
            const moveFactor = distToP < idealDist * 0.55 ? -0.45 : 0.08;
            const strafe = e.typeId==='ray' ? (Math.sin(state.time*1.45+e.seed)>0 ? 1 : -1)
              : Math.sin(state.time * (e.enraged ? 3.6 : 2.6) + e.seed) * 0.7;
            mvx = ux * moveFactor - uy * strafe;
            mvy = uy * moveFactor + ux * strafe;
            if (circleHitsWalls(e.x + mvx * 36, e.y + mvy * 36, e.radius + 1, walls)) {
              const sx = -mvx, sy = -mvy;
              if (!circleHitsWalls(e.x + sx * 36, e.y + sy * 36, e.radius + 1, walls)) { mvx = sx; mvy = sy; }
              else if (flow) { mvx = flow.x; mvy = flow.y; }
              else { mvx = 0; mvy = 0; }
            }
          } else if (flow) {
            mvx = flow.x; mvy = flow.y;
          } else {
            mvx = ux; mvy = uy;
          }
        }

        const mvLen = Math.hypot(mvx, mvy);
        const searchSlow = (concealed && !canSee) ? 0.42 : 1;
        const moveSpeed = e.speed * slowMult * searchSlow * (e.typeId==='eel' && e.lungeTimer>0 ? 1.8 : 1);
        if (mvLen > 0.01) {
          const nx = mvx / mvLen;
          const ny = mvy / mvLen;
          moveWithSlide(e, nx * moveSpeed * dt, ny * moveSpeed * dt, walls);
          e.vx = nx * moveSpeed;
          e.vy = ny * moveSpeed;
          e.angle = canSee ? ang : Math.atan2(ny, nx);
        } else {
          e.vx = 0;
          e.vy = 0;
          e.angle = ang;
        }

        // 卡住检测：短暂强制走流场，避免一直顶着墙角
        if (e.lungeTimer <= 0) {
          const moved = Math.hypot(e.x - prevEX, e.y - prevEY);
          const expected = moveSpeed * dt;
          if (expected > 0.2 && moved < expected * 0.35) {
            e.stuckTimer = (e.stuckTimer || 0) + dt;
          } else {
            e.stuckTimer = Math.max(0, (e.stuckTimer || 0) - dt * 2);
          }
          if (e.stuckTimer > 0.28) {
            e.stuckTimer = 0;
            e.navLock = 0.7;
          }
        }

        // 敌人发射函数
        const shootVolley = () => {
          e.bushRevealTimer = Math.max(e.bushRevealTimer || 0, 1.35);
          for (let k = 0; k < e.pellets; k++) {
            const offset = e.pellets > 1
              ? -e.spread + (2 * e.spread * k) / (e.pellets - 1) + rand(-0.03, 0.03)
              : rand(-e.spread, e.spread);
            const ba = ang + offset + (e.typeId==='jelly' ? Math.sin(state.time*3+e.seed)*.14 : 0);
            state.bullets.push({
              fromPlayer: false,
              x: e.x + Math.cos(ba) * (e.radius + 6),
              y: e.y + Math.sin(ba) * (e.radius + 6),
              vx: Math.cos(ba) * e.bulletSpeed,
              vy: Math.sin(ba) * e.bulletSpeed,
              damage: e.damage,
              color: ENEMY_TYPES[e.typeId].idealDist ? ENEMY_TYPES[e.typeId].color : e.isSecretBoss ? '#fbbf24' : e.typeId === 'doubao' ? '#38bdf8' : e.isBoss ? (e.enraged ? '#ef4444' : '#f43f5e') : e.typeId === 'crab' ? '#f97316' : '#fb7185',
              radius: e.isBoss ? 6.8 : e.typeId === 'doubao' ? 6.2 : e.typeId === 'crab' ? 5.8 : 5,
              distLeft: e.range + 95,
            });
          }
          if (e.typeId === 'doubao') SFX.doubaoPing();
          else SFX.shoot('ENEMY');
        };

        // 开火逻辑 & 2连发连射（只打有视野的目标，不穿墙乱射）
        e.fireCd -= dt;
        if (e.burstLeft > 0) {
          e.burstTick -= dt;
          if(!canSee)e.burstLeft=0;
          else if (e.burstTick <= 0) {
            e.burstLeft--;
            e.burstTick = 0.14;
            shootVolley();
          }
        }

        // Replace a normal attack slot. No overlapping burst during a tell.
if((e.typeId==='tide_shrimp'||e.typeId==='tide_crab')&&e.fireCd<=0&&canSee&&distToP<e.range){
if(e.typeId==='tide_shrimp')startTideCast(e,'shrimp',p);
else{const n=e.tideIdx||0;e.tideIdx=n+1;startTideCast(e,['crabGrip','crabQuake','crabTap'][n%3],p);}
e.fireCd=e.fireRate;
}
if(!e.typeId.startsWith('tide_')&&e.typeId!=='corn' && e.fireCd<=0 && canSee && distToP<e.range && !(e.lungeTimer>0) && !e.burstLeft){
          const cycle=patterns[e.typeId]||['shot'];
          const index=e.moveIndex||0;
          let key=cycle[index%cycle.length];
          e.moveIndex=index+1;
          if(key==='sweep'&&distToP>170)key='ink';
          if(key==='claw'&&distToP>200)key='shot';
          if(key==='crush'&&distToP>150)key='pincer';
          if(key==='quake'&&distToP>230)key='cross';
          if(key==='fist'&&distToP>390)key='cross';
          if(key==='tide'&&distToP>405)key='rift';
          if(key==='beat'&&distToP>320)key='echo';
          if(key==='halo'&&distToP>360)key='bloom';
          e.fireCd=e.fireRate*rand(.88,1.1);
          if(key==='shot'){
            shootVolley();
            if(e.burstCount>1){e.burstLeft=e.burstCount-1;e.burstTick=.15;}
          }else{
            cast(e,key,p.x,p.y,!!e.enraged);
            if(e.isBoss)e.fireCd*=e.enraged ? .69:.9;
          }
        }

        // 丢失视野一段时间后才会回巡逻；玩家进草丛隐匿时更快丢失仇恨并停止追击
        if (!canSee && (e.alertMem || 0) <= 0 && (concealed || distToP > 220)) {
          e.state = 'patrol';
          e.patrolWait = 0;
          e.vx = 0;
          e.vy = 0;
        }
      } else {
        // 休闲巡逻：只选视线可达的可行点，避免傻站面壁
        e.vx = 0;
        e.vy = 0;
        e.patrolWait -= dt;
        const dp = Math.hypot(e.patrolTarget.x - e.x, e.patrolTarget.y - e.y);
        const targetBlocked = circleHitsWalls(e.patrolTarget.x, e.patrolTarget.y, e.radius + 4, walls);
        if (dp < 16 || e.patrolWait <= 0 || targetBlocked) {
          let tx = e.x;
          let ty = e.y;
          for (let tries = 0; tries < 10; tries++) {
            const cx = clamp(e.x + rand(-190, 190), 80, state.map.W - 80);
            const cy = clamp(e.y + rand(-190, 190), 80, state.map.H - 80);
            if (Math.hypot(cx - e.x, cy - e.y) < 60) continue;
            if (circleHitsWalls(cx, cy, e.radius + 4, walls)) continue;
            if (!hasLineOfSight(e.x, e.y, cx, cy, walls)) continue;
            tx = cx;
            ty = cy;
            break;
          }
          e.patrolTarget = { x: tx, y: ty };
          e.patrolWait = rand(2.2, 4.5);
        } else {
          const ang = Math.atan2(e.patrolTarget.y - e.y, e.patrolTarget.x - e.x);
          e.angle = ang;
          const spd = e.speed * 0.45;
          moveWithSlide(e, Math.cos(ang) * spd * dt, Math.sin(ang) * spd * dt, walls);
          e.vx = Math.cos(ang) * spd;
          e.vy = Math.sin(ang) * spd;
          if (Math.hypot(e.x - prevEX, e.y - prevEY) < spd * dt * 0.25) {
            e.patrolWait = 0;
          }
        }
      }
      if (state.map.bushes && Math.hypot(e.x - prevEX, e.y - prevEY) > 0.35) {
        const eb = getBushAt(e.x, e.y, state.map.bushes);
        if (eb) eb.rustle = Math.max(eb.rustle, 0.35);
      }
    }

    arena?.publishShots(firstShot);
    // 轻量怪物间碰撞分离，避免全都叠成一团显得呆板
    for (let i = 0; simulate && i < state.enemies.length; i++) {
      const a = state.enemies[i];
      if (a.hp <= 0 || a.cast?.air) continue;
      for (let j = i + 1; j < state.enemies.length; j++) {
        const b = state.enemies[j];
        if (b.hp <= 0 || b.cast?.air) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minD = a.radius + b.radius + 4;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0.01 && d2 < minD * minD) {
          const d = Math.sqrt(d2);
          const push = (minD - d) * 0.08;
          const nx = dx / d;
          const ny = dy / d;
if(!a.courtAid||a.courtAid.phase==='joined')moveWithSlide(a, -nx * push, -ny * push, walls);
if(!b.courtAid||b.courtAid.phase==='joined')moveWithSlide(b, nx * push, ny * push, walls);
        }
      }
    }

    if(p.weapon.solo===3)cutShots(dt,p,walls);
    // 子弹更新与碰撞（支持星猫追踪、反弹、冰霜减速、连锁闪电、吸血回盾、范围爆炸）
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      if(b.cut){state.bullets.splice(i,1);continue}
      if(b.path){
        b.path.push([b.x,b.y]);
        if(b.path.length>8)b.path.shift();

      }
      if (b.homing && b.fromPlayer) {
        let bestE = null, bestD = 360;
        for (const e of (arena ? state.enemies.concat(arena.targets()) : state.enemies)) {
          if (e.hp <= 0 || e.cast?.air) continue;
          const d = Math.hypot(e.x - b.x, e.y - b.y);
          if(b.solo===0 && (d>265 || (e.x-b.x)*b.vx+(e.y-b.y)*b.vy < d*330 ||
             !hasLineOfSight(b.x,b.y,e.x,e.y,walls)))continue;
          if (d < bestD) { bestD = d; bestE = e; }
        }
        if (bestE) {
          const spd = Math.hypot(b.vx, b.vy) || 580;
          const curA = Math.atan2(b.vy, b.vx);
          const tgtA = Math.atan2(bestE.y - b.y, bestE.x - b.x);
          let diff = tgtA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextA = curA + clamp(diff, -dt * 7.5, dt * 7.5);
          b.vx = Math.cos(nextA) * spd;
          b.vy = Math.sin(nextA) * spd;
        }
      }
      const prevX = b.x;
      const prevY = b.y;
      let bulletScale = 1;
      if (!b.fromPlayer && state.skillEntities && state.skillEntities.length) {
        for (const se of state.skillEntities) {
          if (se.kind === 'dragon_core' && Math.hypot(b.x - se.x, b.y - se.y) <= se.r) {
            bulletScale = 0.55;
            break;
          }
        }
      }
      const stepX = b.vx * dt * bulletScale;
      const stepY = b.vy * dt * bulletScale;
      b.x += stepX;
      b.y += stepY;
      b.distLeft -= Math.hypot(stepX, stepY);
      if (b.type === 'BOOMERANG') b.spin = (b.spin || 0) + dt * 18;

      let dead = b.distLeft <= 0;
      if (!dead && circleHitsWalls(b.x, b.y, b.radius, walls)) {
        if (b.bouncesLeft > 0) {
          b.bouncesLeft--;
          const hitX = circleHitsWalls(prevX + stepX, prevY, b.radius, walls);
          const hitY = circleHitsWalls(prevX, prevY + stepY, b.radius, walls);
          if (hitX) b.vx = -b.vx;
          if (hitY || !hitX) b.vy = -b.vy;
          b.x = prevX + (hitX ? -stepX * 0.5 : stepX * 0.5);
          b.y = prevY + (hitY ? -stepY * 0.5 : stepY * 0.5);
          if (b.hitIds) b.hitIds.clear();
          SFX.bounce();
          for (let k = 0; k < 5; k++) {
            spawnParticle(b.x, b.y, rand(-90, 90), rand(-90, 90), 4, '#c7d2fe', 0.25, 'star');
          }
        } else {
          dead = true;
          spawnParticle(b.x, b.y, rand(-60, 60), rand(-60, 60), 4, b.color, 0.25, 'bubble');
        }
      }

      if (!dead && arena?.collide(b)) dead=true;
      if (!dead && b.fromPlayer) {
        for (const e of state.enemies) {
          if(e.cast?.air)continue;
          if(b.solo===3 && b.accent && b.hitIds.size>=b.limit)break;
          if(b.path && (e.hp<=0||!hasLineOfSight(b.x,b.y,e.x,e.y,walls)))continue;
          if (b.hitIds && b.hitIds.has(e.id)) continue;
          if (Math.hypot(e.x - b.x, e.y - b.y) <= e.radius + b.radius) {
            if (b.hitIds) b.hitIds.add(e.id);
            if (!b.fromRemote) {
              damageEnemy(e, b.damage);
              if(b.solo===1&&b.accent&&e.hp>0){
                (state.echoes??=[]).push({target:e,damage:Math.round(b.damage*.8),at:state.time+.16,left:2});
              }
              // 霜鲸极寒喷射器：冰冻减速
              if (b.slowDur > 0) {
                e.slowTimer = Math.max(e.slowTimer || 0, b.slowDur);
                spawnParticle(e.x, e.y, rand(-50, 50), rand(-50, 50), 5, '#bae6fd', 0.4, 'bubble');
              }
              // 深渊鲸姬圣戟 / 苍穹终焉星炮：命中回复潮汐护盾 & 生命
              if (b.shieldLeech > 0 && p.shield < p.maxShield) {
                p.shield = Math.min(p.maxShield, p.shield + b.shieldLeech);
              }
              if (b.lifeLeech > 0 && p.hp < p.maxHp) {
                p.hp = Math.min(p.maxHp, p.hp + b.lifeLeech);
              }
              // 水母电弧脉冲枪：连锁闪电弹射附近敌人！
              if (b.chainCount > 0) {
                let curr = e;
                const visited = new Set([e.id]);
                for (let c = 0; c < b.chainCount; c++) {
                  let nextE = null;
                  let bestD = b.chainRange || 175;
                  for (const cand of state.enemies) {
                    if (cand.hp <= 0 || cand.cast?.air || visited.has(cand.id)) continue;
                    const d = Math.hypot(cand.x - curr.x, cand.y - curr.y);
                    if (d < bestD) { bestD = d; nextE = cand; }
                  }
                  if (!nextE) break;
                  visited.add(nextE.id);
                  state.lightningArcs.push({ x1: curr.x, y1: curr.y, x2: nextE.x, y2: nextE.y, life: 0.22, maxLife: 0.22 });
damageEnemy(nextE, Math.round(b.damage * 0.65), true, false, false);
                  SFX.chainZap();
                  curr = nextE;
                }
              }
            } else {
              e.hitFlash = 0.10;
              if (b.slowDur > 0) e.slowTimer = Math.max(e.slowTimer || 0, b.slowDur);
            }
            if (!b.pierce || (b.limit && b.hitIds.size>=b.limit && !(b.accent&&b.solo===3))) { dead = true; break; }
          }
        }
      } else if (!dead && !b.fromPlayer) {
        if (state.skillEntities && state.skillEntities.length) {
          for (const se of state.skillEntities) {
            if (se.kind === 'truth_dome' && se.ownerSide !== 'hostile' && Math.hypot(b.x - se.x, b.y - se.y) <= se.r) {
              dead = true;
              if (se.ownerSide === 'self' && se.shieldGained < se.maxShieldGain && p.shield < p.maxShield) {
                const add = Math.min(2, se.maxShieldGain - se.shieldGained);
                se.shieldGained += add;
                p.shield = Math.min(p.maxShield, p.shield + add);
              }
              spawnParticle(b.x, b.y, rand(-35, 35), rand(-35, 35), 4, '#fde047', 0.25, 'star');
              break;
            }
            if (se.kind === 'cat_decoy' && se.hp > 0 && se.ownerSide !== 'hostile' && Math.hypot(b.x - se.x, b.y - se.y) <= se.r + b.radius) {
              se.hp -= b.damage;
              dead = true;
              spawnParticle(b.x, b.y, rand(-45, 45), rand(-45, 45), 4, se.color || '#c084fc', 0.25, 'star');
              break;
            }
          }
        }
        if (!dead && !b.botId && Math.hypot(p.x - b.x, p.y - b.y) <= p.radius + b.radius - 2) {
          damagePlayer(b.damage);
          dead = true;
        }
      }

      if (dead) {
        if(b.motif && state.particles.length<200){
          state.particles.push({x:b.x,y:b.y,vx:0,vy:-20,life:.24,maxLife:.24,costume:b.costume});
        }
        if (b.splashRadius > 0) {
          SFX.explosion();
          state.camera.shake = Math.max(state.camera.shake,b.solo===2?1:b.type === 'TRIDENT' ? 3 : 5);
          state.shockwaves.push({ chord:b.solo===2, x: b.x, y: b.y, r: 10, maxR: b.splashRadius, life: 0.28, maxLife: 0.28, color: b.color });
          if (!b.fromRemote) {
            arena?.hitArea(b,b.splashRadius,b.damage*.72,b.hitIds);
            state.enemies.forEach(e => {
              if(e.cast?.air)return;
              if (Math.hypot(e.x - b.x, e.y - b.y) <= b.splashRadius + e.radius) {
                if(b.solo===2&&!hasLineOfSight(prevX,prevY,e.x,e.y,walls))return;
                if (!b.hitIds || !b.hitIds.has(e.id)) damageEnemy(e, b.damage * (b.solo===2?.56:.72));
                if (b.slowDur > 0) e.slowTimer = Math.max(e.slowTimer || 0, b.slowDur);
              }
            });
          }
          for (let k = 0; k < 12; k++) {
            spawnParticle(b.x, b.y, rand(-150, 150), rand(-150, 150), rand(4.5, 8.5), k % 2 ? '#fde047' : b.color, 0.4, 'star');
          }
        }
        state.bullets.splice(i, 1);
      }
    }

    // 撤离点检测
    let insideZone = null;
    for (const z of state.map.extractZones) {
      if (Math.hypot(p.x - z.x, p.y - z.y) <= z.radius) {
        insideZone = z;
        break;
      }
    }
    if (insideZone) {
      if (!state.activeExtractZone) {
        state.activeExtractZone = insideZone;
        state.extractSonarTick = 0;
        SFX.sonar();
        // 撤离声呐会惊动周边 720px 内的巡逻敌人赶来拦截！
        alertNearbyEnemies(insideZone.x, insideZone.y, 720);
if (callbacks.onToast) callbacks.onToast(state.mapDef.deepTide?'潜水钟已启动，留在绿圈内。':'潜艇上浮中！周边巡逻队听到了声呐，坚持 5 秒！','good');
      }
      state.extractTimer += dt;
      state.extractSonarTick += dt;
      if (state.extractSonarTick >= 1.0) {
        state.extractSonarTick = 0;
        SFX.sonar();
      }
      if (state.extractTimer >= state.extractDuration) {
        finishRaid(true, `乘坐【${insideZone.name}】成功撤离！`);
        return;
      }
    } else {
if(state.mapDef.deepTide&&state.activeExtractZone)callbacks.onToast?.('已离开绿圈，返回可继续撤离。','info',1300);
      state.activeExtractZone = null;
      state.extractTimer = Math.max(0, state.extractTimer - dt * 2.5);
    }

    // 粒子、波纹、飘字更新
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vx *= 0.94; pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= dt;
      sw.r = sw.maxR * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) state.shockwaves.splice(i, 1);
    }
    for (let i = state.lightningArcs.length - 1; i >= 0; i--) {
      state.lightningArcs[i].life -= dt;
      if (state.lightningArcs[i].life <= 0) state.lightningArcs.splice(i, 1);
    }
    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const ft = state.floatTexts[i];
      ft.y -= dt * 36;
      ft.life -= dt;
      if (ft.life <= 0) state.floatTexts.splice(i, 1);
    }

    // 定期同步 HUD & 联机位置广播
    if (state.calloutTimer > 0) state.calloutTimer -= dt;
    state.netSyncAccum += dt;
    if (state.netSyncAccum >= 0.068) {
      state.netSyncAccum = 0;
      if (typeof Net !== 'undefined' && Net.getStatus().inRoom) {
        Net.sendGame({
          t: 'pos',
          ...(!state.arena&&state.cornPlazaAt!=null&&Net.getStatus().isHost?{cornWaveAge:state.time-state.cornPlazaAt}:{}),
          x: Math.round(p.x),
          y: Math.round(p.y),
          vx: Math.round(p.vx),
          vy: Math.round(p.vy),
          angle: +p.angle.toFixed(2),
          hp: Math.ceil(p.hp),
          maxHp: p.maxHp,
          shield: Math.ceil(p.shield),
          dash: p.dashTimer>0, reload: Math.max(0,Math.round(p.reloadTimer*100)),
          br: p.bushRevealTimer > 0 ? 1 : 0,
          uc: state.unlock ? state.unlock.c.id : '',
          up: state.unlock ? Math.min(100, Math.round((state.unlock.elapsed / 3) * 100)) : 0,
          skinId: state.skinId,
          weaponId: p.weapon.id,
        });
      }
    }

    // 远程队友平滑插值移动
    const nowPerf = performance.now();
    for (const [sid, rp] of state.remotePlayers.entries()) {
      if (!arena && nowPerf - rp.lastSeen > 10000) {
        state.remotePlayers.delete(sid);
        continue;
      }
      const blend = Math.hypot(rp.tx-rp.x, rp.ty-rp.y) > 280 ? 1 : 1 - Math.exp(-18 * dt);
      rp.x += (rp.tx - rp.x) * blend;
      rp.y += (rp.ty - rp.y) * blend;
      if (rp.dashTimer>0) rp.dashTimer-=dt;
      if (rp.reloadTimer>0) rp.reloadTimer-=dt;
      if (rp.bushRevealTimer>0) rp.bushRevealTimer=Math.max(0,rp.bushRevealTimer-dt);
      if (rp.recoil > 0) rp.recoil = Math.max(0, rp.recoil - dt * 7);
      if (rp.muzzleFlash > 0) rp.muzzleFlash -= dt;
      if (rp.joyFlash > 0) rp.joyFlash -= dt;
      if (rp.calloutTimer > 0) rp.calloutTimer -= dt;
    }

    state.uiSyncAccum += dt;
    if (state.uiSyncAccum >= 0.08) {
      state.uiSyncAccum = 0;
      if (callbacks.onHUDUpdate) callbacks.onHUDUpdate(getHUDState());
    }
  }

  // ==================== Canvas 主画面渲染 ====================
function drawEclipseHalo(ctx,x,y,time,still){
  const t=still?0:time;
  ctx.save();ctx.translate(x,y-9);
  // Vertical, offset from the reticle and drawn under the player sprite.
  const rim=(r,a,b,col,w)=>{
    ctx.strokeStyle=col;ctx.lineWidth=w;
    ctx.beginPath();ctx.ellipse(0,0,r,r*1.12,-.17,a,b);ctx.stroke();
  };
  ctx.lineCap='round';ctx.lineJoin='round';
  rim(33,0,Math.PI*2,'#110b22',4.8);
  rim(33,0,Math.PI*2,'#ecc18e',1.8);
  rim(38,-2.9+t*.58,-1.22+t*.58,'#a799e9',1.35);
  rim(38,.30+t*.58,1.72+t*.58,'#a4dbea',1.35);
  const shine=ctx.createRadialGradient(0,0,13,0,0,50);
  shine.addColorStop(0,'#e8af7511');shine.addColorStop(.65,'#e2ac6540');shine.addColorStop(1,'#e2ac6500');
  ctx.fillStyle=shine;ctx.fillRect(-50,-50,100,100);
  for(let i=0;i<4;i++){
    const q=-Math.PI/4+i*Math.PI/2+t*.22;
    ctx.save();ctx.translate(37*Math.cos(q),41*Math.sin(q));ctx.rotate(q);
    const edge=new Path2D('M-4 0 L0-3.4 L8 0 L0 3.4 Z');
    ctx.fillStyle=i%2?'#f5c979':'#ffe9b6';ctx.strokeStyle='#3b263c';ctx.lineWidth=1.35;ctx.fill(edge);ctx.stroke(edge);
    ctx.restore();
  }
  ctx.restore();
}
function eclipseLane(x,y,t,side,x0,x1,y0,y1){
  const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
  // Separate irregular circuits. Smooth mixed frequencies avoid mirrored or jerky motion.
  const a=t*(side<0?2.52:2.84)+(side<0?1.02:3.67);
  const b=t*(side<0?.91:1.24)+(side<0?2.85:1.18);
  let fx=cap(x+side*(67+15*Math.cos(a)+7*Math.sin(b)),x0+23,x1-23);
  let fy=cap(y-17+side*13+28*Math.sin(a)+7*Math.sin(b*1.3),y0+22,y1-22);
  if(Math.abs(fx-x)<45){
    fx=cap(x+side*(26+13*Math.cos(a)),x0+23,x1-23);
    fy=cap(y+(y-y0>y1-y?-62:56)+side*9+9*Math.sin(a),y0+22,y1-22);
  }
  return [fx,fy];
}
function drawEclipseTwins(ctx,x,y,time,level,still,x0,x1,y0,y1){
  if(level<3)return;
  const t=still?0:time;
  for(const side of [-1,1]){
    const tint=side<0?'#91f5ff':level>=4?'#ffdb9a':'#c4baff';
    const deep=side<0?'#163650':level>=4?'#614569':'#373467';
    const [fx,fy]=eclipseLane(x,y,t,side,x0,x1,y0,y1);
    const [px,py]=eclipseLane(x,y,t-.056,side,x0,x1,y0,y1);
    const [nx,ny]=eclipseLane(x,y,t+.056,side,x0,x1,y0,y1);
    const dx=still?side:nx-px,dy=still?0:ny-py;
    const face=dx>=0?-1:1;
    const bank=Math.atan2(dy,Math.abs(dx)+.8);
    const foreshorten=still?1:.66+.34*Math.min(1,Math.abs(dx)/3.7);
    if(!still){
      ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
      for(let i=0;i<2;i++){
        ctx.strokeStyle=tint;ctx.globalAlpha=i===0?.34:.17;ctx.lineWidth=i===0?1.65:1.05;
        ctx.beginPath();
        for(let j=0;j<8;j++){
          const [hx,hy]=eclipseLane(x,y,t-.19-j*.040,side,x0,x1,y0,y1);
          if(j===0)ctx.moveTo(hx,hy+i*4);else ctx.lineTo(hx,hy+i*4);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.save();ctx.translate(fx,fy);
    const scale=level>=4?1.03:.9;
    ctx.rotate(Math.max(-.87,Math.min(.87,bank))*(face===-1?1:-1));
    ctx.scale(face*scale*foreshorten,scale);
    ctx.lineCap='round';ctx.lineJoin='round';
    const sway=still?0:3.5*Math.sin(t*(side<0?14:16)+side);
    const shape=new Path2D('M-17 0Q-14-8-5-8Q5-8 12-1Q18 '+(-8+sway)+' 22 '+(-6+sway)+'Q19 0 15 1Q19 4 21 '+(7+sway)+'Q16 '+(8+sway)+' 11 4Q3 9-7 7Q-15 6-17 0Z');
    ctx.strokeStyle='#0a101e';ctx.lineWidth=3.9;ctx.stroke(shape);
    const shade=ctx.createLinearGradient(0,-8,0,8);
    shade.addColorStop(0,deep);shade.addColorStop(.74,deep);shade.addColorStop(1,tint);ctx.fillStyle=shade;ctx.fill(shape);
    ctx.strokeStyle=tint;ctx.lineWidth=1.35;ctx.stroke(shape);
    ctx.beginPath();ctx.moveTo(-5,1);ctx.quadraticCurveTo(1,2,6,5);ctx.stroke();
    ctx.fillStyle='#fff5dc';ctx.beginPath();ctx.arc(-10,-1,1.25,0,Math.PI*2);ctx.fill();ctx.restore();
  }
}
const courtCalm=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  function render() {
    const {vw:displayW,vh:displayH}=state.touchSize||getViewportSize();
    const zoom=raidCameraZoom(displayW,displayH),vw=displayW/zoom,vh=displayH/zoom;
    const pal = state.mapDef.palette;

    const night = document.documentElement?.classList.contains('moonsea');
    ctx.fillStyle = night ? '#091934' : pal.water;
    ctx.fillRect(0, 0, displayW, displayH);
const kick=state.mapDef.deepTide?(courtCalm.matches?0:Math.min(5.1,state.camera.shake*.76)):state.camera.shake;
const shakeX=kick>0?rand(-kick,kick):0,shakeY=kick>0?rand(-kick,kick):0;

    ctx.save();
    const camX = state.camera.x, camY = state.camera.y;
    const halfW = vw / 2, halfH = vh / 2;
    const vLeft = camX - halfW, vRight = camX + halfW;
    const vTop = camY - halfH, vBottom = camY + halfH;
    if(zoom!==1)ctx.scale(zoom,zoom);
    ctx.translate(halfW - camX + shakeX, halfH - camY + shakeY);

    // 地图地板（只填充视野交集）
    ctx.fillStyle = pal.floor;
    const fL = Math.max(0, vLeft - 16), fT = Math.max(0, vTop - 16);
    const fR = Math.min(state.map.W, vRight + 16), fB = Math.min(state.map.H, vBottom + 16);
    const mapArt=!state.mapDef.deepTide&&typeof MapAtelier!=='undefined'&&MapAtelier.has(state.mapDef.id);
    const frameBounds={l:fL,t:fT,r:fR,b:fB};
    if (mapArt) {
      MapAtelier.fringe(ctx,state.map,state.mapDef.id,night,vLeft,vTop,vRight,vBottom);
      MapAtelier.layer(ctx,state.map,state.mapDef.id,night,frameBounds,'ground');
    }
    else if (!state.mapDef.deepTide && fR > fL && fB > fT) ctx.fillRect(fL, fT, fR - fL, fB - fT);

    // 清新网格砖纹（仅绘制视野内线段）
    if(state.mapDef.deepTide)DeepTide.floor(ctx,state.map,state.time,state.camera,vw,vh);
    else if (!mapArt && (perfMode !== 'low' || !state.mapDef.cornOnly)) {
      ctx.strokeStyle = pal.floorGrid;
      ctx.lineWidth = 1.5;
      const step = 64;
      const gx0 = Math.max(0, Math.floor(vLeft / step) * step);
      const gx1 = Math.min(state.map.W, Math.ceil(vRight / step) * step);
      const gy0 = Math.max(0, Math.floor(vTop / step) * step);
      const gy1 = Math.min(state.map.H, Math.ceil(vBottom / step) * step);
      ctx.beginPath();
      for (let x = gx0; x <= gx1; x += step) { ctx.moveTo(x, gy0); ctx.lineTo(x, gy1); }
      for (let y = gy0; y <= gy1; y += step) { ctx.moveTo(gx0, y); ctx.lineTo(gx1, y); }
      ctx.stroke();
    }

    if(state.mapDef.cornOnly)Art.drawCornValleyFloor(ctx,state.map.W,state.map.H,state.time,state.cornPlazaAt!=null);

    // 只给地面着色，保留原有门洞、预警与战斗特效。
    if (night && !mapArt) {
      ctx.fillStyle = state.mapDef.id === 'abyss_ruins' || state.mapDef.cornOnly ? '#10183555' : '#071b49b5';
      ctx.fillRect(fL,fT,fR-fL,fB-fT);
    }
    // 房间地板与动漫风房间地标文字（视口剔除）
    if (!mapArt) for (const r of state.map.rooms) {
      if (r.x + r.w < vLeft - 24 || r.x > vRight + 24 || r.y + r.h < vTop - 24 || r.y > vBottom + 24) continue;
if(state.mapDef.deepTide){
CourtStonework.plate(ctx,r);} else {
      ctx.fillStyle = night ? '#305173' : pal.roomFloor;
      ctx.fillRect(r.x, r.y, r.w, r.h);
}
      // 双箭头沿门洞中线指向室内。
      for (const side of r.doors) {
        const horizontal = side === 'left' || side === 'right';
        const x = r.x + (horizontal ? (side === 'left' ? 13 : r.w - 13) : r.w / 2);
        const y = r.y + (horizontal ? r.h / 2 : (side === 'top' ? 13 : r.h - 13));
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(({ top: 0, bottom: Math.PI, left: -Math.PI/2, right: Math.PI/2 })[side]);
        ctx.fillStyle = '#113457';
        ctx.globalAlpha = .64;
        ctx.fillRect(-r.dw/2, -12, r.dw, 24);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#73ffef';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (const offset of [-6,2]) {
          ctx.moveTo(-9,offset); ctx.lineTo(0,offset+6); ctx.lineTo(9,offset);
        }
        ctx.stroke();
        ctx.restore();
if(state.mapDef.deepTide)DeepTide.arch(ctx,x,y-10,.65,r.tideKind==='coral'?'#d391ae':'#82b8bf');
      }
      ctx.fillStyle = state.mapDef.deepTide ? '#d5eee48c' : night ? '#adf2ff99' : state.mapDef.cornOnly ? '#fbdf99b8' : state.mapDef.id === 'abyss_ruins' ? 'rgba(94, 234, 212, 0.33)' : 'rgba(30, 58, 95, 0.25)';
      ctx.font = '900 22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
if(state.mapDef.deepTide)CourtStonework.label(ctx,r);else ctx.fillText(r.label, r.x + r.w / 2, r.y + r.h / 2);
    }

    // 地表卡通海洋装饰（流畅模式跳过零碎装饰，其余模式做视口剔除）
    if (!mapArt && perfMode !== 'low') {
      for (const d of state.map.decors) {
        if (d.x < vLeft - 32 || d.x > vRight + 32 || d.y < vTop - 32 || d.y > vBottom + 32) continue;
        ctx.save();
        ctx.translate(d.x, d.y);
        if (d.kind === 'bubbleSpot') {
          ctx.strokeStyle = pal.accent;
          ctx.globalAlpha = 0.25 + Math.sin(state.time * 2 + d.phase) * 0.1;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, d.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (d.kind === 'coral') {
          ctx.fillStyle = 'rgba(244, 114, 182, 0.25)';
          ctx.beginPath();
          ctx.arc(-4, 0, d.size * 0.45, 0, Math.PI * 2);
          ctx.arc(5, -3, d.size * 0.35, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
          ctx.beginPath();
          ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
if(state.mapDef.deepTide){
CourtArt.postFloor(ctx,state.camera,vw,vh,state);
PearlEcho.floor(ctx,state,vw,vh,perfMode==='low'||CourtVisuals.throttled());
CourtPulse.tide(ctx,state,perfMode==='low'||CourtVisuals.throttled());
DeepTide.flowFloor(ctx,state.time,state.camera,vw,vh);
DeepTide.drift(ctx,state.time,state.camera,vw,vh);
if(typeof CourtAnnex!=='undefined')CourtAnnex.draw(ctx,state,vLeft,vTop,vRight,vBottom);
 WreckPassage.floor(ctx,state,vLeft,vTop,vRight,vBottom);
}
    const event=mapFeatureView();
    if(event.active)MapEvents.ground(ctx,state.mapFeature,event.t,frameBounds);
    if(state.map.wing)MapWings.paint(ctx,state,vLeft,vTop,vRight,vBottom);
    // 撤离点（视口剔除）
    for (const z of state.map.extractZones) {
      const zr = z.radius + 45;
      if (z.x + zr < vLeft || z.x - zr > vRight || z.y + zr < vTop || z.y - zr > vBottom) continue;
      const ratio = state.activeExtractZone && state.activeExtractZone.id === z.id
        ? state.extractTimer / state.extractDuration : 0;
if(state.mapDef.deepTide) DeepTide.bell(ctx,z,state.time,ratio);else 
      Art.drawExtractZone(ctx, z, state.time, ratio, !mapArt);
    }
    WinterWardrobe.winterMap(ctx,state,frameBounds,'prop');
for(const e of state.enemies)if(e.cast&&e.hp>0&&(state.warnings||
(e.typeId==='tide_queen'&&e.cast.tide)||(state.mapDef.cornOnly&&e.cast.air))&&e.cast.key!=='breakPearl')paintCast(e.cast);
    for(const impact of state.impacts)paintCast(impact,true);

    // 建筑墙体与卡通集装箱掩体（带立体顶面 + 粗描边，视口剔除）
if(state.courtFallen)for(const f of state.courtFallen)CourtArt.fallen(ctx,f,state.time);
if(state.courtPoisons)CourtArt.poisons(ctx,state.courtPoisons,state.time,vLeft,vTop,vRight,vBottom);
const courtDepth=state.mapDef.deepTide?[]:null;
const atDepth=(y,layer,draw)=>{if(courtDepth)courtDepth.push({y,layer,draw});else draw();};
    if (mapArt) MapAtelier.layer(ctx,state.map,state.mapDef.id,night,frameBounds,'geometry');
    else for (const w of state.map.walls) {
      if (w.x + w.w + 10 < vLeft || w.x - 10 > vRight || w.y + w.h + 12 < vTop || w.y - 10 > vBottom) continue;
      // 投影
if(state.mapDef.deepTide){
atDepth(w.y+w.h,1,()=>w.wreckHatch?WreckPassage.gate(ctx,w,state):w.tideKind==='pillar'?CourtStonework.pillar(ctx,w,state.time):DeepTide.wall(ctx,w));
continue;
}
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(w.x + 6, w.y + 8, w.w, w.h);

      ctx.fillStyle = w.isCrateWall ? (state.mapDef.cornOnly?'#ad814c':'#0284c7') : pal.wall;
      ctx.strokeStyle = pal.wallStroke;
      ctx.lineWidth = 2.6;
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);

      // 立体高光顶边
      ctx.fillStyle = w.isCrateWall ? (state.mapDef.cornOnly?'#dbc076':'#38bdf8') : pal.wallTop;
      ctx.fillRect(w.x + 3, w.y + 3, Math.max(0, w.w - 6), Math.max(4, Math.min(12, w.h - 6)));
    }

    WinterWardrobe.winterMap(ctx,state,frameBounds,'rail');
    if(event.active)MapEvents.objects(ctx,state.mapFeature,event.t,frameBounds);
    if(state.map.wing)MapWings.objects(ctx,state,vLeft,vTop,vRight,vBottom);
    const flare=state.eclipseLight?.expires>state.time?state.eclipseLight:null;
    if(flare)drawEclipseFlare(ctx,flare);
    // 搜刮容器
    for (const c of state.map.containers) {
      const isNear = state.nearestContainer && state.nearestContainer.id === c.id;
      if (Math.abs(c.x - state.camera.x) > vw/2 + 160 || Math.abs(c.y - state.camera.y) > vh/2 + 110) continue;
atDepth(courtDepth&&c.type==='deathbox'?c.y-86:c.y+8,1,()=>{
if(!c.courtVault||!CourtVault.draw(ctx,c,state.time,isNear&&!state.openContainerId,!searchable(c)))
if(!courtDepth||c.courtVault||!CourtStonework.container(ctx,c,state.time,isNear&&!state.openContainerId,!searchable(c)))Art.drawContainer(ctx, c, state.time, isNear && !state.openContainerId);
if(c.courtVault==='tide_queen')drawCourtVictoryChest(ctx,c,state);
});
    }

    // 草丛底影（位于角色下方，先画阴影再画角色与草冠）
    const bushes = state.map.bushes || [];
    for (const b of bushes) {
      if (Math.abs(b.x - state.camera.x) > vw/2 + b.r + 40 || Math.abs(b.y - state.camera.y) > vh/2 + b.r + 40) continue;
if(state.mapDef.deepTide)DeepTide.kelp(ctx,b,state.time,true);else Art.drawBushBase(ctx, b, state.mapDef.id);
    }

    // 持续技能领域与召唤物绘制（霜龙核领域 / 绯语真理穹顶 / 星猫幻影分身）
    if (state.skillEntities && state.skillEntities.length) {
      for (const se of state.skillEntities) {
        if (se.x + se.r + 30 < vLeft || se.x - se.r - 30 > vRight || se.y + se.r + 30 < vTop || se.y - se.r - 30 > vBottom) continue;
        const lifeRatio = clamp(se.life / se.maxLife, 0, 1);
        ctx.save();
        ctx.translate(se.x, se.y);
        if (se.kind === 'dragon_core') {
          ctx.globalAlpha = Math.min(1, lifeRatio * 2.2) * 0.85;
          ctx.fillStyle = 'rgba(165, 180, 252, 0.12)';
          ctx.beginPath(); ctx.arc(0, 0, se.r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 2.4;
          ctx.setLineDash([12, 8]); ctx.lineDashOffset = -state.time * 36;
          ctx.beginPath(); ctx.arc(0, 0, se.r, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          // 旋转六角冰晶核心
          const bob = Math.sin(state.time * 5) * 4;
          ctx.save(); ctx.translate(0, bob); ctx.rotate(state.time * 1.8);
          ctx.fillStyle = '#e0e7ff'; ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3;
            const rr = k % 2 === 0 ? 18 : 11;
            if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
            else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (se.kind === 'truth_dome') {
          ctx.globalAlpha = Math.min(1, lifeRatio * 2.2) * 0.9;
          ctx.fillStyle = 'rgba(251, 191, 36, 0.10)';
          ctx.beginPath(); ctx.arc(0, 0, se.r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, se.r, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.58)'; ctx.lineWidth = 1.6;
          ctx.setLineDash([8, 10]); ctx.lineDashOffset = state.time * 28;
          ctx.beginPath(); ctx.arc(0, 0, se.r - 12, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          ctx.rotate(state.time * 0.7);
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.32)'; ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            ctx.moveTo(Math.cos(a) * 32, Math.sin(a) * 32);
            ctx.lineTo(Math.cos(a + Math.PI / 2) * 32, Math.sin(a + Math.PI / 2) * 32);
          }
          ctx.stroke();
        } else if (se.kind === 'cat_decoy') {
          ctx.globalAlpha = 0.55 + Math.sin(state.time * 16) * 0.18;
          ctx.strokeStyle = se.color || '#c084fc'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(0, 0, 26 + Math.sin(state.time * 9) * 3, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
          ctx.save();
          ctx.globalAlpha = 0.58;
          Art.drawChibiWhalePlayer(ctx, { x: se.x, y: se.y, vx: 0, vy: 0, angle: se.angle || 0, hp: se.hp, maxHp: se.maxHp, shield: 10, maxShield: 10, recoil: 0, muzzleFlash: 0, hurtFlash: 0, joyFlash: 0, dashTimer: 0, reloadTimer: 0, weapon: state.player.weapon }, se.skinId || 'gem_star', state.time);
          ctx.fillStyle = '#e9d5ff'; ctx.strokeStyle = '#3b0764'; ctx.lineWidth = 3;
          ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
          ctx.strokeText('✨ 幻影诱饵', se.x, se.y - 44);
          ctx.fillText('✨ 幻影诱饵', se.x, se.y - 44);
        }
        ctx.restore();
      }
    }

    // 鲸歌冲击波 & 爆炸波纹（视口剔除）
    for (const sw of state.shockwaves) {
      const sr = sw.r + 16;
      if (sw.x + sr < vLeft || sw.x - sr > vRight || sw.y + sr < vTop || sw.y - sr > vBottom) continue;
      if(sw.chord){Diva.chord(ctx,sw.x,sw.y,sw.r,sw.life/sw.maxLife);continue}
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = sw.color;
      ctx.globalAlpha *= 0.16;
      ctx.fill();
      ctx.restore();
    }

    // 敌人（视口剔除 + 躲进草丛中的怪物对草外玩家完全隐匿，直到被探出/开火/受击）
    for (const e of state.enemies) {
      const pad = courtDepth
        ? (e.typeId==='tide_queen'?275:TideCourt.type(e)?185:e.radius+95)
        : e.cast?.air ? 320 : e.radius + 95;
      if (e.x + pad < vLeft || e.x - pad > vRight || e.y + pad < vTop || e.y - pad > vBottom) continue;
      if (isConcealedFrom(state.player, e, bushes)) continue;
      const inBush = !!getBushAt(e.x, e.y, bushes);
if(courtDepth&&CourtArt.bar(e)!==undefined)CourtArt.floorShadow(ctx,e,state.time);
const hero=state.player, closeGuard=courtDepth&&e.typeId.startsWith('tide_')&&e.y>hero.y&&e.y-hero.y<(e.typeId==='tide_queen'?103:e.courtAid?87:58)&&Math.abs(e.x-hero.x)<(e.typeId==='tide_queen'?52:41);
atDepth(closeGuard?hero.y-.25:e.y,2,()=>{
      if (inBush) {
        ctx.save();
        ctx.globalAlpha = 0.72;
        WinterCombat.withActor(ctx, e, state.time, Art.drawEnemy);
        ctx.restore();
      } else {
        WinterCombat.withActor(ctx, e, state.time, Art.drawEnemy);
      }
      const impact=e.closeImpact;
      if(impact&&e.hp>0&&!courtCalm.matches&&perfMode!=='low'){
        const age=state.time-impact.at,life=impact.crit?.116:.083;
        if(age>=0&&age<life){
          const u=age/life,k=1-u;
          ctx.save();ctx.translate(impact.x,impact.y);ctx.rotate(impact.a);
          ctx.globalAlpha*=k*.82;ctx.strokeStyle=impact.color;ctx.lineWidth=impact.crit?1.7:1.15;
          ctx.lineCap='round';ctx.beginPath();
          for(const side of [-1,1]){
            ctx.moveTo(-1.4*u,side*(1+u*2));ctx.lineTo(-4-u*3,side*(3+u*2.8));
          }
          ctx.stroke();ctx.restore();
        }
      }
      if (e.vulnTimer > 0) {
        ctx.save();
        ctx.font = '900 11.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 3;
        ctx.fillStyle = '#fde047';
        const vy = e.y - e.radius - 20;
        ctx.strokeText('🎯破防 +25%', e.x, vy);
        ctx.fillText('🎯破防 +25%', e.x, vy);
        ctx.restore();
      }
if(!state.mapDef.deepTide&&e.cast&&e.typeId!=='tide_queen'&&state.warnings&&(e.cast.tide||e.isElite||e.isBoss||e.cast.air)){
        ctx.save();ctx.font='bold 14px sans-serif';ctx.textAlign='center';
        ctx.strokeStyle='#081633';ctx.lineWidth=4;ctx.fillStyle='#fff';
        const y=e.y+e.radius+23;
        ctx.strokeText(e.cast.label,e.x,y);ctx.fillText(e.cast.label,e.x,y);ctx.restore();
      }
});
    }

    // 远程联机队友/对手鲸鱼娘渲染（视口剔除 + 敌对玩家躲草丛同样隐匿；友方半透明可见）
    for (const rp of state.remotePlayers.values()) {
      if (rp.x + 110 < vLeft || rp.x - 110 > vRight || rp.y + 110 < vTop || rp.y - 110 > vBottom) continue;
      const hostile = state.arena?.other(rp);
      if (hostile && isConcealedFrom(state.player, rp, bushes)) continue;
      const rpInBush = !!getBushAt(rp.x, rp.y, bushes);
      ctx.save();
      if (rpInBush) ctx.globalAlpha = isConcealedFrom(null, rp, bushes) ? 0.52 : 0.78;
      Art.drawChibiWhalePlayer(ctx, rp, rp.skinId || 'azure', state.time);
      ctx.restore();
      ctx.save();
      ctx.translate(rp.x, rp.y);
      // 队友头顶名字牌 + 迷你血条
      const tag = state.arena ? `${rp.team+1}队 · ${rp.name}` : `🐳 ${rp.name}`;
      ctx.font = 'bold 11.5px "PingFang SC", "Microsoft YaHei", sans-serif';
      const tw = Math.max(46, ctx.measureText(tag).width + 14);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
      Art.roundRect(ctx, -tw / 2, -56, tw, 17, 8);
      ctx.fill();
      ctx.strokeStyle = hostile ? '#fb7185' : '#34d399';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = hostile ? '#fecdd3' : '#a7f3d0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, 0, -47.5);

      // 队友血条
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      Art.roundRect(ctx, -18, -37, 36, 4.5, 2);
      ctx.fill();
      ctx.fillStyle = hostile ? '#fb7185' : '#34d399';
      Art.roundRect(ctx, -17, -36, Math.max(2, 34 * clamp((rp.hp || 100) / (rp.maxHp || 100), 0, 1)), 2.5, 1.5);
      ctx.fill();

      // 队友头顶快捷呼喊气泡
      if (rp.calloutTimer > 0 && rp.calloutText) {
        ctx.font = 'bold 12px "PingFang SC", "Microsoft YaHei", sans-serif';
        const cw = ctx.measureText(rp.calloutText).width + 16;
        ctx.fillStyle = '#fef9c3';
        ctx.strokeStyle = '#182442';
        ctx.lineWidth = 2;
        Art.roundRect(ctx, -cw / 2, -80, cw, 21, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.fillText(rp.calloutText, 0, -69.5);
      }
      ctx.restore();
    }

    // 主角鲸鱼娘（进草后半透明表示已隐匿，开火暴露时微微提高透明度提示）
    const eclipseLevel=state.player.hp>0?state.player.eclipseTier:0;
    const eclipseStill=document.body?.classList?.contains('perf-low')||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
atDepth(state.player.y,3,()=>{
    ctx.save();
    if (state.player.inBush) {
      ctx.globalAlpha = (state.player.bushRevealTimer || 0) > 0 ? 0.78 : 0.48;
    }
    if(eclipseLevel===4)drawEclipseHalo(ctx,state.player.x,state.player.y,state.time,eclipseStill);
    if(!paintRaidActor(ctx,state.player,state.skinId,state.time,input,perfMode==='low'))
      Art.drawChibiWhalePlayer(ctx, state.player, state.skinId, state.time);
    if(state.cornCharm)CornArt.charm(ctx,state.player,state.time);
    if (state.heroDef?.id === 'gpt') {
      // 星龙专属被动：浮游冰晶小光团伴飞
      const ox = state.player.x + Math.cos(state.time * 2.8) * 29;
      const oy = state.player.y - 12 + Math.sin(state.time * 2.8) * 12;
      ctx.fillStyle = '#e0e7ff';
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // 草丛叶冠（盖在角色上方营造藏身感；玩家所在的草丛自动半透明透视）
});
if(courtDepth&&input.courtGrip?.drag){
 const p=state.player;
 atDepth(p.y-.1,2,()=>{
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(54,-6);ctx.lineTo(61,0);ctx.lineTo(54,6);
  ctx.strokeStyle='#192e49';ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle='#fff0b1';ctx.lineWidth=2.4;ctx.stroke();ctx.restore();
 });
}
if(courtDepth){
courtDepth.sort((a,b)=>a.y-b.y||a.layer-b.layer);
for(const item of courtDepth)item.draw();
}
    for (const b of bushes) {
      if (Math.abs(b.x - state.camera.x) > vw/2 + b.r + 40 || Math.abs(b.y - state.camera.y) > vh/2 + b.r + 40) continue;
if(state.mapDef.deepTide)DeepTide.kelp(ctx,b,state.time,false,state.player.bushId===b.id);
else Art.drawBushCanopy(ctx, b, state.time, state.mapDef.id, state.player.bushId === b.id);
    }
if(state.mapDef.deepTide){
 const marked=state.enemies.find(e=>e.typeId==='tide_queen'&&e.hp>0&&e.cast?.key==='breakPearl');
 if(marked)paintCast(marked.cast); // Draw after the pawn and foliage: no costume, model scale or shrub can obscure the lock.
CourtPulse.bursts(ctx,state,perfMode==='low');
 PearlEcho.focus(ctx,state,zoom);
}
    if(eclipseLevel>=3)drawEclipseTwins(ctx,state.player.x,state.player.y,state.time,eclipseLevel,eclipseStill,vLeft,vRight,vTop,vBottom);
    let danger=null;
    if(state.warnings)for(const e of state.enemies){
      if(e.hp>0&&e.cast&&(!danger||e.cast.remaining<danger.remaining)&&castHits(e.cast,state.player))danger=e.cast;
    }
    if(danger){
      ctx.save();ctx.translate(state.player.x,state.player.y+39);
      ctx.fillStyle='#621731';ctx.strokeStyle='#ffd6bb';ctx.lineWidth=1.5;
Art.roundRect(ctx,state.mapDef.deepTide?-23:-41,-11,state.mapDef.deepTide?46:82,22,10);ctx.fill();ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 13px sans-serif';ctx.fillStyle='#fff3cf';
ctx.fillText((Math.ceil(danger.remaining*10)/10).toFixed(1)+'s',0,0);
      ctx.restore();
    }
    if (state.calloutTimer > 0 && state.calloutText) {
      ctx.save();
      ctx.translate(state.player.x, state.player.y);
      ctx.font = 'bold 12px "PingFang SC", "Microsoft YaHei", sans-serif';
      const cw = ctx.measureText(state.calloutText).width + 16;
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#182442';
      ctx.lineWidth = 2;
      Art.roundRect(ctx, -cw / 2, -66, cw, 21, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0369a1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.calloutText, 0, -55.5);
      ctx.restore();
    }

    // 保险柜 3 秒开启读条（自己与联机玩家均在箱子正上方清晰可见）
    function drawSafeUnlockOverlay(actorX, actorY, c, ratio, label, isHostile) {
      const pct = clamp(ratio, 0, 1);
      const mainColor = isHostile ? '#fb7185' : '#2affdf';
      const subColor = isHostile ? '#f97316' : '#38bdf8';
      ctx.save();
      // 玩家与保险柜之间的破解连线光束
      ctx.strokeStyle = mainColor;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -state.time * 48;
      ctx.beginPath();
      ctx.moveTo(actorX, actorY - 6);
      ctx.lineTo(c.x, c.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // 保险柜外围发光环形进度
      const ringR = 37;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.arc(c.x, c.y, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = mainColor;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(c.x, c.y, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.03, pct));
      ctx.stroke();

      // 箱子正上方醒目横向进度条与倒计时
      const barW = 86, barH = 11;
      const bx = c.x - barW / 2, by = c.y - 54;
      ctx.fillStyle = 'rgba(10, 22, 46, 0.90)';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2;
      Art.roundRect(ctx, bx - 2, by - 2, barW + 4, barH + 4, 7);
      ctx.fill();
      ctx.stroke();

      const fillW = Math.max(4, Math.round(barW * pct));
      const grad = ctx.createLinearGradient(bx, by, bx + barW, by);
      grad.addColorStop(0, subColor);
      grad.addColorStop(0.6, mainColor);
      grad.addColorStop(1, '#fde047');
      ctx.fillStyle = grad;
      Art.roundRect(ctx, bx, by, fillW, barH, 5);
      ctx.fill();

      ctx.font = '900 12px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.strokeStyle = '#081633';
      ctx.lineWidth = 3.5;
      ctx.strokeText(label, c.x, by - 5);
      ctx.fillStyle = isHostile ? '#fecdd3' : '#e0f2fe';
      ctx.fillText(label, c.x, by - 5);
      ctx.restore();
    }

    if (state.unlock && state.unlock.c && !state.unlock.c.searched) {
      const r = clamp(state.unlock.elapsed / 3, 0, 1);
      const left = Math.max(0, 3 - state.unlock.elapsed).toFixed(1);
      drawSafeUnlockOverlay(state.player.x, state.player.y, state.unlock.c, r, `🔐 正在开启 ${left}s`, false);
    }
    for (const rp of state.remotePlayers.values()) {
      if (!rp.unlockCid || rp.unlockRatio <= 0) continue;
      const rc = state.map.containers.find(x => x.id === rp.unlockCid);
      if (!rc || rc.searched) continue;
      const hostile = !!state.arena?.other(rp);
      const left = Math.max(0, 3 * (1 - rp.unlockRatio)).toFixed(1);
      const who = (rp.name || (hostile ? '对手' : '队友')).slice(0, 6);
      drawSafeUnlockOverlay(rp.x, rp.y, rc, rp.unlockRatio, `${hostile ? '⚠️' : '🔐'} ${who} ${left}s`, hostile);
    }

    // 水母电弧连锁闪电
    for (const arc of state.lightningArcs) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, arc.life / arc.maxLife);
      const midX = (arc.x1 + arc.x2) / 2 + rand(-14, 14);
      const midY = (arc.y1 + arc.y2) / 2 + rand(-14, 14);
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      ctx.lineTo(midX, midY);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    }

    for(const v of state.echoes||[]){
      if(v.target.hp>0)Diva.echo(ctx,v.target.x,v.target.y,v.target.radius+14,state.time,v.left,(v.at-state.time)/.16)
    }
    // 14 款武器定制子弹渲染（视口剔除）
    for (const b of state.bullets) {
      if (b.x + 80 < vLeft || b.x - 80 > vRight || b.y + 80 < vTop || b.y - 80 > vBottom) continue;
      if(b.path || b.solo===4){Diva.note(ctx,b,state.time);continue}
      if(window.WhaleBattleMotion?.inkShow(ctx,b,state.time))continue;
      const inkOff=window.WhaleBattleMotion?.inkOffset?.(b,state.time);
      if(inkOff==='hide')continue;
      if(b.costume&&!inkOff) Art.drawTrail(ctx,b,state.time);
      ctx.save();
      if(inkOff)ctx.translate(inkOff[0],inkOff[1]);
      if (b.type === 'BOOMERANG' || b.type === 'OMEGA') {
        ctx.translate(b.x, b.y);
        ctx.rotate(b.type === 'OMEGA' ? Math.atan2(b.vy, b.vx) : (b.spin || state.time * 18));
        ctx.fillStyle = b.type === 'OMEGA' ? '#fef08a' : '#e0e7ff';
        ctx.strokeStyle = b.type === 'OMEGA' ? '#0ea5e9' : b.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const r = k % 2 === 0 ? (b.type === 'OMEGA' ? 12.5 : 11.5) : 4.4;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (b.type === 'TRIDENT') {
        const ang = Math.atan2(b.vy, b.vx);
        ctx.translate(b.x, b.y);
        ctx.rotate(ang);
        ctx.strokeStyle = '#fbbf24';
        ctx.fillStyle = '#38bdf8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.quadraticCurveTo(2, -10, -7, -11);
        ctx.quadraticCurveTo(0, 0, -7, 11);
        ctx.quadraticCurveTo(2, 10, 11, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (b.type === 'FROST') {
        ctx.translate(b.x, b.y);
        ctx.rotate(state.time * 7);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -7.5); ctx.lineTo(6.5, 0); ctx.lineTo(0, 7.5); ctx.lineTo(-6.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (b.type === 'BEAM') {
        const ang = Math.atan2(b.vy, b.vx);
        ctx.translate(b.x, b.y);
        ctx.rotate(ang);
        ctx.fillStyle = '#fdf2f8';
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 2.2;
        Art.roundRect(ctx, -18, -3.2, 28, 6.4, 3);
        ctx.fill();
        ctx.stroke();
      } else {
        const trailFactor = b.type === 'SR' ? 0.055 : 0.032;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.radius * 1.4;
        ctx.lineCap = 'round';
        ctx.globalAlpha = b.type === 'SR' ? 0.65 : 0.4;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * trailFactor, b.y - b.vy * trailFactor);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = b.type === 'CHAIN' ? '#ccfbf1' : b.type === 'NOVA' ? '#ffe4e6' : '#ffffff';
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 动漫粒子（视口剔除）
    for (const pt of state.particles) {
      if (pt.x + 28 < vLeft || pt.x - 28 > vRight || pt.y + 28 < vTop || pt.y - 28 > vBottom) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      if(pt.costume){
        Art.drawMotif(ctx,pt.costume,pt.x,pt.y,16-ctx.globalAlpha*9,(1-ctx.globalAlpha)*.55);
      } else if (pt.shape === 'bubble') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 伤害与提示飘字（视口剔除）
    for (const ft of state.floatTexts) {
      if (ft.x + 120 < vLeft || ft.x - 120 > vRight || ft.y + 40 < vTop || ft.y - 40 > vBottom) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = (ft.big ? '900 18px' : '800 14px') + ' "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore(); // end world transform
    if(typeof MapLabels!=='undefined'){
      if(mapArt)MapLabels.draw(state.map,state.mapDef.id,state.mapFeature,{l:vLeft,t:vTop,w:displayW,h:displayH,dx:shakeX,dy:shakeY,zoom});
      else MapLabels.clear();
    }

    // 屏幕边缘：最近撤离点方向指针
    if(!state.mapDef.deepTide)drawExtractPointer(displayW, displayH);
    // 绘制虚拟摇杆视觉反馈（仅触摸时显示）
    drawTouchJoysticks();

    // 战术小地图
    renderMinimap();
  }

  function drawExtractPointer(vw, vh) {
    const p = state.player;
    let bestZ = null, bestD = Infinity;
    for (const z of state.map.extractZones) {
      const d = Math.hypot(z.x - p.x, z.y - p.y);
      if (d < bestD) { bestD = d; bestZ = z; }
    }
    if (!bestZ || bestD < 260) return;

    const ang = Math.atan2(bestZ.y - p.y, bestZ.x - p.x);
    const padX = Math.min(vw * 0.38, 220);
    const padY = Math.min(vh * 0.34, 150);
    const px = vw / 2 + Math.cos(ang) * padX;
    const py = vh / 2 + Math.sin(ang) * padY;

    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.92)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-8, -8);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    const distM = Math.round(bestD / 14);
    ctx.strokeText(`撤离 ${distM}m`, 0, 20);
    ctx.fillText(`撤离 ${distM}m`, 0, 20);
    ctx.restore();
  }

  function drawTouchJoysticks() {
    [
      { j: input.joyMove, color: '#38bdf8' },
      { j: input.joyAim,  color: '#fb7185' },
    ].forEach(({ j, color }) => {
      if (!j.active) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(j.sx, j.sy, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(j.sx + j.dx * 54, j.sy + j.dy * 54, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function ensureMinimapBg(mw, mh, sx, sy) {
const key = `${state.raidSeed}|${mw}x${mh}|${state.map.wreckPassage?.open?'tunnel-open':''}`;
    if (miniBgCanvas && miniBgKey === key) return miniBgCanvas;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const off = document.createElement('canvas');
    off.width = mw; off.height = mh;
const g = off.getContext('2d',{willReadFrequently:true});
    if (!g) return null;
    g.fillStyle = 'rgba(15, 23, 42, 0.88)';
    g.fillRect(0, 0, mw, mh);
    g.fillStyle = 'rgba(56, 189, 248, 0.16)';
    for (const r of state.map.rooms) g.fillRect(r.x * sx, r.y * sy, r.w * sx, r.h * sy);
    g.fillStyle = 'rgba(148, 163, 184, 0.55)';
for (const w of state.map.walls) if(!w.wreckRail||state.map.wreckPassage?.open)g.fillRect(w.x * sx, w.y * sy, Math.max(1.5, w.w * sx), Math.max(1.5, w.h * sy));
    if (state.map.bushes) {
      g.fillStyle = 'rgba(52, 211, 153, 0.48)';
      for (const b of state.map.bushes) {
        g.beginPath();
        g.arc(b.x * sx, b.y * sy, Math.max(2.2, b.r * sx * 0.85), 0, Math.PI * 2);
        g.fill();
      }
    }
    miniBgCanvas = off;
    miniBgKey = key;
    return off;
  }

  function renderMinimap() {
    if (!miniCtx || !state) return;
    const now = performance.now();
    if (now < miniNextAt) return;
    miniNextAt = now + getPerfLimits().miniInterval;

    const mw = miniCanvas.width;
    const mh = miniCanvas.height;
    const sx = mw / state.map.W;
    const sy = mh / state.map.H;

    const bg = ensureMinimapBg(mw, mh, sx, sy);
    if (bg) {
      miniCtx.clearRect(0, 0, mw, mh);
      miniCtx.drawImage(bg, 0, 0);
    } else {
      miniCtx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      miniCtx.fillRect(0, 0, mw, mh);
      miniCtx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      for (const r of state.map.rooms) miniCtx.fillRect(r.x * sx, r.y * sy, r.w * sx, r.h * sy);
      miniCtx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      for (const w of state.map.walls) miniCtx.fillRect(w.x * sx, w.y * sy, Math.max(1.5, w.w * sx), Math.max(1.5, w.h * sy));
    }

    const event=mapFeatureView();
    if(event.active)MapEvents.minimap(miniCtx,state.mapFeature,event.t,sx,sy);
    if(state.map.wing)MapWings.mini(miniCtx,state.map.wing,state.time,sx,sy);
    // 未开启的高级蓝鲸保险柜
    for (const c of state.map.containers) {
const accent = (c.courtVault&&CourtVault.meta(c)?.accent)||CONTAINER_TYPES[c.type]?.accent;
      if (accent && c.items.length) {
        miniCtx.save();
        miniCtx.translate(c.x * sx, c.y * sy);
        miniCtx.rotate(Math.PI / 4);
        miniCtx.fillStyle = accent;
        miniCtx.strokeStyle = '#162340';
        miniCtx.fillRect(-3,-3,6,6);
        miniCtx.strokeRect(-3,-3,6,6);
        miniCtx.restore();
      }
      if (c.type === 'safe' && searchable(c)) {
        miniCtx.fillStyle = '#38bdf8';
        miniCtx.fillRect(c.x * sx - 2.5, c.y * sy - 2.5, 5, 5);
      }
    }

    // Boss 位置警告（躲进草丛中时暂隐去红点）
    for (const e of state.enemies) {
      if (e.isBoss && !isConcealedFrom(state.player, e, state.map.bushes)) {
        miniCtx.fillStyle = '#ef4444';
        miniCtx.beginPath();
        miniCtx.arc(e.x * sx, e.y * sy, 4.5, 0, Math.PI * 2);
        miniCtx.fill();
      }
    }

    // 撤离点（绿色闪点）
if(state.courtAid)for(const e of state.enemies){
if(e.hp<=0||!e.courtAid)continue;
miniCtx.save();miniCtx.translate(e.x*sx,e.y*sy);miniCtx.rotate(Math.PI/4);
miniCtx.fillStyle=e.courtAid.phase==='joined'?'#ff986e':'#ffd08b';miniCtx.strokeStyle='#281b3e';miniCtx.lineWidth=1.2;
miniCtx.fillRect(-3.55,-3.55,7.1,7.1);miniCtx.strokeRect(-3.55,-3.55,7.1,7.1);miniCtx.restore();
}
if(state.mapDef.deepTide)PearlEcho.routes(miniCtx,state,sx,sy);
    miniCtx.fillStyle = '#4ade80';
    for (const z of state.map.extractZones) {
      miniCtx.beginPath();
miniCtx.arc(z.x * sx, z.y * sy, state.mapDef.deepTide&&state.bossKilled?5.2:4, 0, Math.PI * 2);
      miniCtx.fill();
if(state.mapDef.deepTide&&state.bossKilled){miniCtx.strokeStyle='#e7ffdd';miniCtx.lineWidth=1.4;miniCtx.stroke();}
    }

    // 联机队友小地图标记（翠青色双环点）
    for (const rp of state.remotePlayers.values()) {
      if (state.arena?.other(rp)) continue;
      miniCtx.fillStyle = '#34d399';
      miniCtx.strokeStyle = '#ffffff';
      miniCtx.lineWidth = 1.6;
      miniCtx.beginPath();
      miniCtx.arc(rp.x * sx, rp.y * sy, 3.8, 0, Math.PI * 2);
      miniCtx.fill();
      miniCtx.stroke();
    }

    // 玩家蓝白圆点
    miniCtx.fillStyle = '#ffffff';
    miniCtx.strokeStyle = '#38bdf8';
    miniCtx.lineWidth = 2;
    miniCtx.beginPath();
    miniCtx.arc(state.player.x * sx, state.player.y * sy, 3.8, 0, Math.PI * 2);
    miniCtx.fill();
    miniCtx.stroke();
  }

  function getHUDState() {
    if (!state) return null;
    const p = state.player;
    const bagValue = state.bag.reduce((s, i) => s + i.value, 0);
    const safeValue = state.safe.reduce((s, i) => s + i.value, 0);
    const corn=state.mapDef.cornOnly?{patrols:0,reinforcements:0,triggered:state.cornPlazaAt!=null}:null;
    if(corn)for(const e of state.enemies)if(e.hp>0){if(e.home)corn.patrols++;if(e.plazaReinforcement)corn.reinforcements++;}
    return {
      corn, eclipseFlareReady:state.eclipseFlareReady,
      eclipseFlareLeft:Math.max(0,Math.ceil((state.eclipseLight?.expires??0)-state.time)),
      hp: Math.ceil(p.hp),
      maxHp: p.maxHp,
      shield: Math.ceil(p.shield),
      maxShield: p.maxShield,
      ammo: p.ammo,
      magSize: p.weapon.magSize,
      reloading: p.reloadTimer > 0,
      weaponName: p.weapon.name,
      weaponIcon: p.weapon.icon,
      weaponId: p.weapon.id,
      weaponTier: p.weapon.tier || 1,
      weaponDurability: Math.round(p.weaponDurability),
      weaponMaxDurability: p.weaponMaxDurability,
      armorName: p.armor.name,
      armorId: p.armor.id,
      armorTier: p.armor.tier || 1,
      armorDurability: Math.round(p.armorDurability),
      armorMaxDurability: p.armorMaxDurability,
      medkits: p.medkits,
      medicines:p.medicines, medicineCd:Math.ceil(p.medicineCd), boostLeft:Math.ceil(p.speedBoostTimer),
      dashCd: Math.max(0, p.dashCd),
      skillCd: Math.max(0, p.skillCd),
      skillMaxCd: p.skillMaxCd,
warnings:state.warnings,
accessoryId:state.accessoryId,adornmentSpent:state.adornmentSpent,
      timeLeft: Math.ceil(state.timeLeft),
      kills: state.kills,
      bagCount: state.bag.length,
      bagSlots: state.backpackSlots,
      safeCount: state.safe.length,
      safeSlots: state.safeboxSlots,
      totalValue: bagValue + safeValue,
      safeValue,
      unlocking: !!state.unlock,
      unlockRatio: state.unlock ? clamp(state.unlock.elapsed / 3, 0, 1) : 0,
      unlockLeft: state.unlock ? Math.max(0, 3 - state.unlock.elapsed).toFixed(1) : '',
      unlockName: state.unlock ? (CONTAINER_TYPES[state.unlock.c.type]?.name || '蓝鲸保险柜') : '',
      locked: state.nearestContainer?.type === 'safe' && !state.nearestContainer.searched,
      canInteract: searchable(state.nearestContainer),
      canWingTouch: !!state.map.wing&&!searchable(state.nearestContainer)&&!!MapWings.nearby(state,hasLineOfSight),
wreckTouch:WreckPassage.nearby(state,hasLineOfSight),
annexTouch: state.mapDef.deepTide&&!searchable(state.nearestContainer)&&typeof CourtAnnex!=='undefined'&&!!CourtAnnex.nearby(state,hasLineOfSight),
nearestName: state.nearestContainer ? ((state.nearestContainer.courtVault&&CourtVault.meta(state.nearestContainer)?.name)||CONTAINER_TYPES[state.nearestContainer.type]?.name || '容器') : '',
      courtShell:!!(state.mapDef.deepTide&&state.nearestContainer?.type==='deathbox'),
      mapFeature:(()=>{const e=mapFeatureView();return e.active?MapEvents.hud(state.mapFeature,e.t,p):e.waiting?{line:e.waiting,warn:false,button:''}:null;})(),
      extracting: !!state.activeExtractZone,
      extractPct: state.extractTimer / state.extractDuration,
      extractLeft: Math.max(0, state.extractDuration - state.extractTimer).toFixed(1),
      extractZoneName: state.activeExtractZone ? state.activeExtractZone.name : '',
      bag: state.bag,
      safe: state.safe,
      autoAim: input.autoAim,
      inBush: !!p.inBush,
      concealed: !!p.inBush && (p.bushRevealTimer || 0) <= 0,
      bushRevealLeft: Math.max(0, p.bushRevealTimer || 0),
tide:state.mapDef.deepTide?(()=>{const b=state.enemies.find(e=>e.typeId==='tide_queen');return {
boss:b&&b.hp>0&&b.tideAwake?{phase:DeepTide.phaseNames[b.tidePhase||0]+(b.courtOpen>0?' · 破绽':' '),hp:b.hp,max:b.maxHp}:null,
venom:state.player.courtVenom||0,shieldLock:Math.max(0,(state.player.courtShieldLockUntil||0)-state.time),crown:!!b?.courtCrown?.active,squad:!!state.courtSquad,
aid:state.courtAid?{total:state.courtAid.responders.length,coming:state.enemies.filter(e=>e.hp>0&&e.courtAid&&e.courtAid.phase!=='joined').length,
arrived:state.enemies.filter(e=>e.hp>0&&e.courtAid?.phase==='joined').length}:null,
elite:state.enemies.find(e=>e.courtAwake&&TideCourt.type(e))?.typeId||null,
echo:typeof PearlEcho!=='undefined'?PearlEcho.readout(state,b,insideTideArena(state.player),COURT_LEASH_DELAY):null,
defeated:state.bossKilled===true
};})():null,
      diffDef: state.diffDef,
      heroDef: state.heroDef,
      duo: state.arena?.status(),
      peerCount: state.remotePlayers.size,
      fps: currentFps,
    };
  }

  return {
    startRaid,
    stopRaid,
    isRunning() { return running && !!state && !state.ended; },
    isSettling() { return running && !!state?.ended; },
    resize: resizeCanvas,
    onNetMessage,
    sendCallout,
    triggerDash,
    triggerReload,
    triggerHeal, useMedicine,
    triggerWhaleSkill,deployEclipseFlare,
    triggerInteract,
    mapAction,
    closeOpenContainer,
    lootItemFromContainer,
    lootAllRevealed,
    moveBagSafe,
    dropItem,
    applyFieldRepair(kind, amount) {
      if (!state || state.ended) return false;
      const p = state.player;
      if (kind === 'weapon') {
        p.weaponDurability = Math.min(p.weaponMaxDurability, p.weaponDurability + amount);
        state.warnedLowWepDur = p.weaponDurability / p.weaponMaxDurability <= 0.30;
        spawnFloatText(p.x, p.y - 36, `🔧 武器耐久+${amount}`, '#38bdf8');
      } else {
        p.armorDurability = Math.min(p.armorMaxDurability, p.armorDurability + amount);
        state.warnedLowArmDur = p.armorDurability / p.armorMaxDurability <= 0.30;
        const aRatio = p.armorDurability / p.armorMaxDurability;
        const shieldMult = (state.heroDef && state.heroDef.shieldMult) || 1;
        p.maxShield = aRatio <= 0 ? 0 : Math.round((aRatio <= 0.30 ? p.armor.maxShield * 0.65 : p.armor.maxShield) * shieldMult);
        p.shield = Math.min(p.maxShield, p.shield + Math.round(amount * 0.4));
        spawnFloatText(p.x, p.y - 36, `🛡️ 防具耐久+${amount}`, '#4ade80');
      }
      SFX.reload();
      if (callbacks.onHUDUpdate) callbacks.onHUDUpdate(getHUDState());
      return true;
    },
    getHUDState,
    toggleWideView(){wideMobileView=!wideMobileView;return wideMobileView;},
    getBushAt,
    isConcealedFrom,
    setPerfMode(mode) {
      perfMode = ['low', 'balanced', 'high'].includes(mode) ? mode : 'balanced';
      if (canvas) resizeCanvas();
      miniNextAt = 0;
      return perfMode;
    },
    getPerfMode() { return perfMode; },
courtFireContact,
    setTouchFire(v) { if(!v&&input.courtGrip)return;input.touchFireBtn = !!v; if (v) input.aimMode = 'touch'; },
    setSwapStick(v) { input.swapStick = !!v; },
    getSwapStick() { return input.swapStick; },
    onTouchStart,
    toggleAutoAim() { input.autoAim = !input.autoAim; return input.autoAim; },
    endTrial(reason) {
      if (running && state && !state.ended) finishRaid(false,reason);
    },
    abortToLobby() {
      if (state && !state.ended) {
        finishRaid(false, '主动撤退：已启动紧急鲸泡返回基地（保留安全箱物品）',undefined,'retreated');
      }
    },
  };
})();
