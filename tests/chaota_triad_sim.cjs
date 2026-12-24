// Fresh accounts, no early extraction. Runs current and baseline engines with identical actions/policies and seeds.
// node tests/chaota_balance_sim.cjs 500 [BASELINE_HTML]  (500 seeds x 4 heroes x 6 tiers x 4 policies per version).
// Does not collect or infer real player win rates. Source must be a trusted checkout of this game's single-file page.
const fs=require('node:fs'),path=require('node:path'),read=p=>fs.readFileSync(p,'utf8');
function simulate(N){
 const emptyMeta=JSON.stringify(meta), raw=spec,cache=[];spec=id=>cache[id]||(cache[id]=raw(id));
 const rank=(items,fn)=>{let ix=-1,b=-Infinity;items.forEach((v,i)=>{let a=fn(v,i);if(a>b){b=a;ix=i}});return ix};
 function val(id){let {cost,x}=spec(id),d=(x.d||0)*(x.n||1)+(x.shield?7:0)+(x.venom?7:0)+(x.burst?7:0);
  return (d+1.05*(x.b||0)+2.4*(x.p||0)+1.35*(x.w||0)+5*(x.th||0)+5*(x.power||0)+2.5*(x.heal||0)+3*(x.draw||0)+(x.en||0)*6+(x.charge||0)*2+(x.retain?3:0)+(x.firstDraw||0)*1.4)/(1+.38*cost);}
 const totals=[];
 let caps=0;
 for(let style=0;style<4;style++)for(let dif=0;dif<6;dif++)for(let hero=0;hero<4;hero++){
  let eligible=0,used=0,chains=0,elites=0,wins=0,first=0,eliteDeaths=0,finite=0;const smart=!!(style&2),risk=!!(style&1);
  for(let seed=0;seed<N;seed++){
   let formed=false,casts=0;meta=JSON.parse(emptyMeta);sel=hero;hard=dif;start(172908+seed);pickBless(0);
   for(let k=0;g.mode!=='end';k++){
    if(k>800)throw Error('stall '+g.seed+' '+g.mode);
    if(g.mode==='helm'){helmPick(risk?'outer':'wreck');continue}
    if(g.mode==='drydock'){drydockPick(-1);continue}
    if(g.mode==='map'){let l=g.history.length,r=g.route[l],prev=g.history.at(-1);
     const scores={boss:100,elite:risk&&g.hp>=g.max*.63?10:-4,fight:2,fire:8,shop:g.gold>=65?7:3,event:5,box:9,rift:7};
     const j=rank(r,(v,i)=>(l===0||l===g.route.length-1||Math.abs(i-prev)<=1)?(scores[v]??2)+(g.tides[l][i]===1?.2:0):-Infinity);enter(j);continue}
    if(g.mode==='battle'){
     const f=g.f;formed ||= !!f.triad;if(f.turn===1&&g.node==="elite")elites++;if(f.sub&&f.sub.hp+f.sub.armor<f.hp+f.armor)swapTarget();
     if(g.pot.length){const pi=g.pot.findIndex(p=>p===0?g.max-g.hp>=12:p===5?g.hp<g.max-6&&f.rot>0:p===1?predictedLoss(f)>=10:p===3||p===2?g.node==='boss':p===4&&f.energy<=1);if(pi>=0)usePot(pi)}
     let cardsPlayed=0;
     while(g.mode==='battle'&&cardsPlayed<20){
      if(f.triad&&triadReady(f)&&f.energy<2){
       const c=triadChoices(f).filter(id=>spec(id).cost<=f.energy+1);
       if(c.length&&triadTake(c[rank(c,val)]))casts++;
      }
      const est=predictedLoss(f);
      const i=rank(f.hand,id=>{const c=spec(id),x=c.x;if(c.cost>f.energy||x.curse)return -Infinity;
       const dmg=(x.d||0)*(x.n||1)+(x.p||0)*2+(x.shield?Math.min(14,f.shield):0)+(x.burst?f.poison:0);
       const def=(x.b||0)+(x.w||0)*(intentFor(f).t||1);
       return (dmg+(smart?Math.min(est,def)*1.8:def*.55)+(x.en||0)*7+(x.draw||0)*(f.energy>0?2.6:1.7)+(x.th||0)*3.2+(x.power||0)*4+(x.heal||0)*(g.hp<g.max?1.9:0)+(smart&&dmg>=f.hp+f.armor?12:0))/(1+.48*c.cost)+(c.cost===0?3:0)});
      if(i<0)break;
      if(smart&&g.node==='boss'&&g.pearl>0&&!f.used&&f.charge<g.echoNeed-1&&val(f.hand[i])>=12)usePearl();
      play(i);cardsPlayed++;
     }
     if(cardsPlayed===20&&g.mode==='battle'&&f.hand.some(id=>!spec(id).x.curse&&spec(id).cost<=f.energy))caps++;
     if(g.mode==='battle')endTurn();continue
    }
    if(g.mode==='reward'){let i=rank(g.offer,id=>val(id));if(g.deck.length>=18||val(g.offer[i])<(g.deck.length>=14?13:8))i=-2;reward(i);continue}
    if(g.mode==='event'){let preferred=[[0,1],[0,1],[1,0],[0,2],[1,0],[1,0],[0,1],[1,0],[2,1,0],[2,0,1],[1,0,2],[0,1,2],[0,1,2],[1,0,2],[0,1,2]][g.event]||[0,1,2];
     let opts=eventOptions();let i=preferred.find(i=>{let f=opts[i]?.[1];return opts[i]&&(!f||f())});eventPick(i??0);continue}
    if(g.mode==='rift'){
     const rf=ANCIENT_RIFTS[g.riftKind||0],opts=rf.opts();
     const safe=opts.findIndex(o=>!o[1]||o[1]());
     if(g.riftKind===0&&g.deck.some(isEnchantable)){const idx=g.deck.findIndex(isEnchantable);g.deck[idx]+=(g.riftEnch||1)*ENCH_STEP;next();continue}
     if(g.riftKind===2&&g.deck.some(isFusable)){const idx=g.deck.findIndex(isFusable);g.deck[idx]+=(3-cardUp(g.deck[idx]))*100;next();continue}
     riftPick(safe>=0?safe:2);if(g.mode==='rift')next();continue}
    if(g.mode==='eventRemove'){next();continue}
    if(g.mode==='fire'||g.mode==='eventUp'){
     const idx=rank(g.deck,id=>isUpgradable(id)?Math.max(val(id+100),val(id+200))-val(id):-Infinity);
     if(g.mode==='fire'&&!has(23)&&(idx<0||g.hp<g.max*.73)){heal(Math.ceil(g.max*(has(15)?.47:.32))+(g.tide===1?8:0)+(g.blessSpa||0));next();continue}
     if(idx<0){if(g.mode==='fire'){next();continue}throw Error('no legal upgrade')}let id=g.deck[idx];pickUp(idx,val(id+200)>val(id+100)?200:100);continue}
    if(g.mode==='shop'){if(g.loot>=0&&g.gold>=shopPrice(75))buy(3);
     const i=rank(g.offer,id=>id!=null&&cardPrice(id)<=g.gold?val(id):-Infinity);if(i>=0&&val(g.offer[i])>13&&g.deck.length<18)buy(i);next();continue}
    if(g.mode==='box'){boxOpen();continue}
    if(g.mode==='bossRelic'){pickBoss(rank(g.bossOffer,i=>([4,6,5,0,3,2,5,4,5,3,4,3][i-16]??2)));continue}
    if(g.mode==='port'){next();continue}
    if(g.mode==='godGate'){finish('登顶');continue}throw Error(g.mode)
   }
   if(!Number.isFinite(g.hp)||!Number.isFinite(g.score))throw Error('non-finite');
   eligible+=formed;used+=casts>0;chains+=casts;wins+=g.result==='登顶';first+=g.floor>7;eliteDeaths+=g.result!=='登顶'&&g.node==='elite';finite++;
  }totals.push({style,dif,hero,wins,first,eliteDeaths,elites,eligible,used,chains,n:finite})
 }
 return {totals,caps}
}
function run(file,n){let src=read(file).match(/<script>\s*const \$=id=>[\s\S]*?<\/script>/)[0].replace(/^<script>/,'').split('let lpTimer=')[0].replace(/data:[^'";]*?;base64,[A-Za-z0-9+/=]+/g,'');
 // The engine is executed verbatim. Graphics, DOM I/O, persistence and achievement presentation are unnecessary in a model.
 const pre="const localStorage={getItem(){return null},setItem(){}},location={protocol:'file:'},document={getElementById:()=>({paused:true,close(){}}),addEventListener(){},querySelectorAll:()=>[]},window={addEventListener(){}};function tone(){};"; 
 return new Function(pre+src+"\nrender=ring=impact=toast=confetti=()=>{};return ("+simulate.toString()+")("+n+");")()
}
const n=Number(process.argv[2])||50, files=[...(process.argv[3]?[process.argv[3]]:[]),path.join(__dirname,'../public/chaota/index.html')];
for(const file of files){let t=Date.now(),r=run(file,n);
 console.log(JSON.stringify({file,n,seconds:((Date.now()-t)/1000).toFixed(1),...r}));}
