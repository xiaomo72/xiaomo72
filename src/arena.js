// 一局一个实例。真人各自负责移动与自身结算，存活名单中首位真人负责世界模拟。
function createArena(s, roster, {damagePlayer,damageEnemy,moveWithSlide,getFlowStep,computeFlowField,hasLineOfSight,isConcealedFrom,spawnFloatText,onToast}) {
  const me=Net.myId, actors=s.remotePlayers, out=new Set(), fields=new Map();
  const team=id=>Math.floor(roster.indexOf(id)/2);
  const mine=team(me);
  const bot=id=>id.startsWith('bot_');
  const walls=s.map.walls, W=s.map.W, H=s.map.H;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const hiddenFrom=(a,b)=>!!(isConcealedFrom && isConcealedFrom(a,b,s.map.bushes));
  const sees=(a,b)=>!hiddenFrom(a,b) && hasLineOfSight(a.x,a.y,b.x,b.y,walls);
  const leader=()=>roster.find(id=>!bot(id) && !out.has(id));
  const owns=()=>leader()===me;
  const p=s.player;
  let frag=0, lastSync=0, lastFrame=0, lastLeader='';

  const levels=['新手','熟练','高手'];
  // 东西两翼分设四个出生区，避开角落的撤离圈和高难路线障碍。
  roster.forEach((id,index)=>{
    const t=team(id), x=t%2 ? W-92 : 92;
    const y=(t<2 ? H*.30 : H*.70)+(index%2 ? 32 : -32);
    if (id===me) {
      Object.assign(p,{id,x,y,team:t});
      Object.assign(s.camera,{x,y});
      return;
    }
    const ai=bot(id), level=ai ? Number(id.slice(-1)) : 0;
    const hp=ai ? 150+level*25 : 120;
    actors.set(id,{id,team:t,bot:ai,level,x,y,tx:x,ty:y,vx:0,vy:0,radius:19,hp,maxHp:hp,
      shield:0,skinId:SKINS[(index*3)%(SKINS.length-FESTIVE_SKIN_IDS.length)].id,weapon:WEAPONS[0],angle:0,
      name:ai ? '人机·'+levels[level] : '玩家',fireCd:1,think:0,goal:null,
      recoil:0,muzzleFlash:0,hurtFlash:0,joyFlash:0,dashTimer:0,reloadTimer:0,
      calloutText:'',calloutTimer:0,lastSeen:performance.now()});
  });
  const other = a => a.team!==mine && a.hp>0;
  function targets() { return Array.from(actors.values()).filter(other); }
  function retire(id,killer) {
    if (out.has(id) || id===me || !roster.includes(id)) return;
    out.add(id);
    actors.delete(id);
    if (killer===me) {
      frag++;
      onToast?.('击败第 '+(team(id)+1)+' 队的'+(bot(id)?'人机':'玩家'),'good',1400);
    } else if (team(id)===mine) onToast?.('队友已离场','info',1600);
    if (![...actors.values()].some(other)) onToast?.('场上只剩我方，记得及时撤离！','good',2400);
  }
  function hurtBot(a,amount,source) {
    if (!owns() || !a?.bot || a.hp<=0) return;
    a.hp=Math.max(0,a.hp-amount);
    a.hurtFlash=.15;
    a.bushRevealTimer=Math.max(a.bushRevealTimer||0,0.85);
    if (!a.hp) {
      Net.sendGame({t:'bot_down',target:a.id,source});
      retire(a.id,source);
    }
  }
  function strike(a,damage) {
    if (!other(a)) return;
    const amount=Math.max(2,Math.round(damage*.72));
    if (a.bot && owns()) hurtBot(a,amount,me);
    else Net.sendGame({t:'duo_hit',target:a.id,amount});
    spawnFloatText(a.x,a.y-34,'命中','#fda4af');
  }
  function hitArea(center,range,amount,excluded) {
    for (const a of targets()) if (!excluded?.has(a.id) && distance(center,a)<range && sees(center,a)) strike(a,amount);
  }
  function nearest(e) {
    let best=null,d=Infinity,fallback=p,fd=distance(e,p);
    if (!hiddenFrom(e,p)) { best=p; d=fd; }
    for (const a of actors.values()) {
      if (a.hp<=0) continue;
      const next=distance(e,a);
      if (next<fd) { fallback=a; fd=next; }
      if (!hiddenFrom(e,a) && next<d) { best=a; d=next; }
    }
    return best || fallback;
  }
  function fieldFor(base,goal) {
    if (goal===p) return base;
    let cache=fields.get(base);
    if (!cache) fields.set(base,cache=new Map());
    const key=Math.floor(goal.x/80)+','+Math.floor(goal.y/80);
    let f=cache.get(key);
    if (!f) {
      if (cache.size>=12) cache.delete(cache.keys().next().value);
      f={...base,dist:new Int32Array(base.dist.length),refresh:-1};
      cache.set(key,f);
    }
    if (s.time>=f.refresh) {
      computeFlowField(f,goal.x,goal.y,walls);
      f.refresh=s.time+.6;
    }
    return f;
  }
  function aimBot(a) {
    let best=null, score=Infinity;
    for (const v of [p,...actors.values(),...s.enemies]) {
      if (v.team===a.team || v.hp<=0) continue;
      const d=distance(a,v);
      if (d>480 || !sees(a,v)) continue;
      const rank=d*(v.team===undefined?2.2:1);
      if (rank<score) {best=v;score=rank;}
    }
    a.goal=best;
    a.think=.32-.085*a.level;
  }
  function stepBot(a,dt) {
    a.think-=dt; a.fireCd-=dt;
    if (a.bushRevealTimer>0) a.bushRevealTimer=Math.max(0,a.bushRevealTimer-dt);
    if (a.think<=0 || a.goal?.hp<=0 || (a.goal && hiddenFrom(a,a.goal))) aimBot(a);
    const buddy=roster[roster.indexOf(a.id)^1];
    const ally=buddy===me?p:actors.get(buddy);
    const follow=ally && !ally.bot;
    // 纯人机队在各翼巡逻后向最近的真人队推进，避免同时涌向 Boss。
    const rendezvous={x:a.team%2?W*.76:W*.24,y:H*.5};
    let rival=p;
    for (const actor of actors.values()) {
      if (!actor.bot && distance(a,actor)<distance(a,rival)) rival=actor;
    }
    const enemy=a.goal;
    const goal=enemy || (follow ? ally : s.time<7 ? rendezvous : rival);
    const d=distance(a,goal);
    const clear=sees(a,goal);
    a.angle=Math.atan2(goal.y-a.y,goal.x-a.x);
    let dir={x:Math.cos(a.angle),y:Math.sin(a.angle)};
    if (!clear) {
      if (!a.path || a.nextStep<=s.time) {
        a.path=getFlowStep(a,fieldFor(s.navSmall,goal));
        a.nextStep=s.time+.16;
      }
      if (a.path) dir=a.path;
    }
    const move=!clear || d>(enemy?220:follow?90:55);
    const retreat=enemy && clear && d<155;
    const speed=retreat ? -95 : move ? 128+a.level*21 : 0;
    a.vx=dir.x*speed; a.vy=dir.y*speed;
    moveWithSlide(a,a.vx*dt,a.vy*dt,walls);
    a.tx=a.x;a.ty=a.y;
    if (enemy && clear && d<460 && a.fireCd<=0) {
      const ang=a.angle+(Math.random()-.5)*[.42,.24,.11][a.level];
      a.fireCd=[.85,.6,.43][a.level];
      a.muzzleFlash=.09; a.recoil=.65;
      a.bushRevealTimer=Math.max(a.bushRevealTimer||0,1.35);
      s.bullets.push({botId:a.id,x:a.x,y:a.y,vx:Math.cos(ang)*430,vy:Math.sin(ang)*430,
        fromPlayer:false,damage:12+4*a.level,radius:5,color:a.team===mine?'#22d3ee':'#ff627d',distLeft:490});
    }
  }
  function step(dt) {
    const now=performance.now();
    for (const a of actors.values()) {
      if (!a.bot && now-a.lastSeen>10000) retire(a.id);
    }
    if (!owns()) return;
    for (const a of actors.values()) if (a.bot) stepBot(a,dt);
    if (s.time-lastSync<.14) return;
    lastSync=s.time;
    if (!roster.some(id=>!bot(id)&&id!==me&&!out.has(id))) return;
    const pack=a=>[a.id,Math.round(a.x),Math.round(a.y),Math.round(a.angle*100),a.hp];
    Net.sendGame({t:'world',bots:[...actors.values()].filter(a=>a.bot).map(pack),
      ...(s.cornPlazaAt!=null?{cornWaveAge:s.time-s.cornPlazaAt}:{}),
      mobs:s.enemies.filter(e=>e.hp>0).map(pack),left:s.timeLeft,
      drops:s.map.containers.filter(c=>c.id.startsWith('death_')).map(c=>[c.id,Math.round(c.x),Math.round(c.y)])});
  }
  function publishShots(start) {
    if (s.bullets.length<=start || !owns() || !roster.some(id=>!bot(id)&&id!==me&&!out.has(id))) return;
    const shots=s.bullets.slice(start).filter(b=>!b.fromPlayer)
      .map(b=>[b.x,b.y,b.vx,b.vy,b.radius,b.damage,b.distLeft,b.botId||'']);
    if (shots.length) Net.sendGame({t:'volley',shots});
  }
  function hazard(hits,damage){
    if(!owns())return;
    for(const a of actors.values())if(a.bot&&a.hp>0&&hits(a))hurtBot(a,Math.ceil(damage*.22));
  }
  function collide(b) {
    if (b.fromPlayer) {
      if (b.fromRemote) return false;
      for (const a of actors.values()) {
        if (!other(a) || b.hitIds?.has(a.id) || distance(a,b)>a.radius+b.radius) continue;
        b.hitIds?.add(a.id);
        strike(a,b.damage);
        if (!b.pierce) return true;
      }
      return false;
    }
    if (b.botId && team(b.botId)!==mine && distance(p,b)<p.radius+b.radius) {
      damagePlayer(b.damage,b.botId);
      return true;
    }
    if (b.botId) {
      for (const e of s.enemies) if (e.hp>0 && !e.cast?.air && distance(e,b)<e.radius+b.radius) {
        if (owns()) {
          const dmg=b.damage*2;
          damageEnemy(e,dmg,false,true);
          Net.sendGame({t:'hit_enemy',eid:e.id,dmg,bot:true});
        }
        return true;
      }
    }
    for (const a of actors.values()) {
      if (!a.bot || (b.botId && a.team===team(b.botId))) continue;
      if (distance(a,b)<a.radius+b.radius) { hurtBot(a,b.botId ? b.damage : Math.ceil(b.damage*.22),b.botId); return true; }
    }
    return false;
  }
  function receive(m) {
    if (!roster.includes(m.sid) || bot(m.sid) || out.has(m.sid)) return true;
    if (m.t==='pos' && ![m.x,m.y,m.hp,m.maxHp].every(Number.isFinite)) return true;
    if (m.t==='duo_exit') {retire(m.sid,m.source);return true;}
    if (m.t==='callout' && team(m.sid)!==mine) return true;
    if (m.t==='duo_hit') {
      if (!roster.includes(m.target) || team(m.sid)===team(m.target) || !Number.isFinite(m.amount)) return true;
      const amount=Math.max(1,Math.min(300,m.amount));
      if (m.target===me) damagePlayer(amount,m.sid);
      else hurtBot(actors.get(m.target),amount,m.sid);
      return true;
    }
    if (m.t==='hit_enemy' && m.bot && m.sid!==leader()) return true;
    if (!['world','volley','bot_down'].includes(m.t)) return false;
    if (m.sid!==leader()) return true;
    if (m.t==='bot_down') {
      if (actors.get(m.target)?.bot) retire(m.target,m.source);
      return true;
    }
    if (m.t==='volley') {
      if (!Array.isArray(m.shots)) return true;
      for (const v of m.shots.slice(0,100)) {
        if (!Array.isArray(v)||v.length!==8||!v.slice(0,7).every(Number.isFinite)) continue;
        const [x,y,vx,vy,radius,damage,distLeft,botId]=v;
        s.bullets.push({x,y,vx,vy,radius,damage,distLeft,botId,fromPlayer:false,
          color:botId && team(botId)===mine?'#22d3ee':'#ff627d'});
      }
      return true;
    }
    if (lastLeader!==m.sid) { lastLeader=m.sid; lastFrame=0; }
    if (!Array.isArray(m.bots)||!Array.isArray(m.mobs)||m.seq<=lastFrame) return true;
    lastFrame=m.seq;
    if (Number.isFinite(m.left) && m.left>0) s.timeLeft=Math.min(s.timeLeft,m.left);
    const live=new Set();
    for (const row of m.bots) {
      if (!Array.isArray(row)) continue;
      const [id,x,y,ang,hp]=row, a=actors.get(id);
      if (!a?.bot || ![x,y,ang,hp].every(Number.isFinite)) continue;
      Object.assign(a,{tx:x,ty:y,angle:ang/100,hp});
      live.add(id);
    }
    for (const a of actors.values()) if (a.bot && !live.has(a.id)) retire(a.id);
    const monsters=new Map(s.enemies.map(e=>[e.id,e]));
    for (const row of m.mobs) {
      if (!Array.isArray(row)) continue;
      const [id,x,y,ang,hp]=row,e=monsters.get(id);
      if (!e || ![x,y,ang,hp].every(Number.isFinite)) continue;
      e.x=x;e.y=y;e.angle=ang/100;
      // 不把本地刚命中的伤害回滚。
      if (hp>0 && hp<e.hp && e.hitFlash<=0) e.hp=hp;
    }
    for (const row of Array.isArray(m.drops)?m.drops:[]) {
      if (!Array.isArray(row)) continue;
      const [id,x,y]=row;
      if (typeof id!=='string' || !Number.isFinite(x) || !Number.isFinite(y)) continue;
      const e=monsters.get(id.slice(6));
      if (e?.hp>0) {e.x=x;e.y=y;damageEnemy(e,e.hp,false,true);}
      const drop=s.map.containers.find(c=>c.id===id);
      if (drop) {drop.x=x;drop.y=y;}
    }
    return true;
  }
  function status() {
    const count=new Set([mine,...Array.from(actors.values(),a=>a.team)]).size;
    return "我方"+(mine+1)+"队\n剩"+count+"队";
  }
  return {contact:id=>{const a=actors.get(id);return a&&!a.bot&&performance.now()-a.lastSeen<1000?{x:a.tx,y:a.ty,hp:a.hp}:null;},friendlyBot:id=>team(id)===mine,hazard,owns,isLeader:id=>leader()===id,step,collide,receive,nearest,fieldFor,targets,other,hitArea,publishShots,status,
    frags:()=>frag,
    result:()=>`第 ${mine+1} 队 · 击败对手 ${frag} 人`,
    exit:source=>Net.sendGame({t:'duo_exit',source})};
}
