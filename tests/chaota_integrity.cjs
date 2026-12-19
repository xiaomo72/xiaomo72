/* Offline-only regression tests. Run with Node, Playwright and Chromium installed.
   CHROMIUM_EXECUTABLE=/path/to/chromium node tests/chaota_integrity.cjs */
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const data=fs.readFileSync(path.join(__dirname,'../public/chaota/index.html'));
 const server=http.createServer((req,res)=>{
  const pth=req.url.split('?')[0];
  if(pth==='/hub/dc-profile.js'){
   res.setHeader('Content-Type','text/javascript;charset=utf-8');
   return res.end(fs.readFileSync(path.join(__dirname,'../public/hub/dc-profile.js')));
  }
  if(pth.startsWith('/chaota/assets/')){
   const fp=path.join(__dirname,'../public',pth);
   if(fs.existsSync(fp)){res.setHeader('Content-Type',fp.endsWith('.mp3')?'audio/mpeg':fp.endsWith('.jpg')?'image/jpeg':'image/webp');return res.end(fs.readFileSync(fp))}
  }
  res.setHeader('Content-Type','text/html;charset=utf-8');res.end(data)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const ctx=await browser.newContext({reducedMotion:'reduce',viewport:{width:390,height:844}}),errors=[];
 ctx.on('page',p=>p.on('pageerror',e=>errors.push(String(e))));
 const url='http://127.0.0.1:'+server.address().port+'/chaota/';
 const p=await ctx.newPage();await p.goto(url);const Q=js=>p.evaluate(js),flush=()=>Q('saveTail');
 assert.match(await p.title(),/潮塔回响/);
 for(const [w,h] of [[390,844],[844,390],[1280,800]]){await p.setViewportSize({width:w,height:h});assert.equal(await Q('document.documentElement.scrollWidth<=innerWidth'),true)}
 // A passive home tab must not create a save. Persist an actual player action, then attempt a stale write.
 const b=await ctx.newPage();await b.goto(url);await b.getByRole('button',{name:'星龙',exact:true}).click();assert.equal(await Q('localStorage.getItem(key)'),null);
 await p.getByRole('button',{name:/启 航/}).click();await p.locator('.blessBtn').first().click();await p.locator('button.node.ready.fight').first().click();
 const i=await Q('g.f.hand.findIndex(v=>spec(v).cost<=g.f.energy&&!spec(v).x.curse)');await p.locator('.hand button').nth(i).click();await flush();
 const run=await Q('JSON.stringify(g)');await b.waitForFunction('stale');await b.evaluate('sel=1;render();save();saveTail');assert.equal(await Q('JSON.stringify(JSON.parse(localStorage.getItem(key)).g)'),run);
 await b.getByRole('button',{name:'读取最新航程'}).click();await b.waitForFunction("typeof stale!=='undefined'&&!stale");await b.getByRole('button',{name:/继续航程/}).click();assert.equal(await b.evaluate('JSON.stringify(g)'),run);await b.close();
 await p.reload();await p.getByRole('button',{name:/继续航程/}).click();assert.equal(await Q('JSON.stringify(g)'),run);
 console.log('PASS real UI, three viewports, stale tab and refresh preserve exact battle');
 // Check stale snapshot even if a storage event has not yet been dispatched.
 const c=await ctx.newPage();await c.goto(url);const protectedGold=await Q('g.gold+=37;render();saveTail.then(()=>g.gold)');
 await c.evaluate('stale=false;g.gold=1;save();saveTail');assert.equal(await c.evaluate('stale'),true);assert.equal(await Q('JSON.parse(localStorage.getItem(key)).g.gold'),protectedGold);await c.close();
 const evalTests=await Q(`(()=>{
  const groups=[];const eq=(a,b,msg)=>{if(a!==b)throw Error(msg+': '+JSON.stringify([a,b]))};
  const setup=(h=0)=>{sel=h;hard=0;start(76543);pickBless(0);g.rel=[];g.tide=0;g.node='fight';g.pot=[];g.offer=[8,9,10];g.loot=3};
  const fightAt=(floor=1)=>{g.floor=floor;g.node='fight';fight('fight');Object.assign(g.f,{m:1,hp:60,max:60,amp:0,affix:-1,sub:null,weak:0,rot:0,poison:0,armor:0,shield:0,turn:1,thorn:0,hand:[],sang:false});g.hp=g.max};
  setup(2);eq(heroCards(2).includes(50),false,'curse not in hero pool');eq(heroCards(2).includes(69),true,'starcat offer');let draws=Array.from({length:400},()=>makeOffer('elite')).flat();eq(draws.includes(69),true,'elite reward reachable');eq(draws.includes(50),false,'no curse reward');for(const id of [69,169,269]){eq(spec(id).name.startsWith('双子星轨'),true,'starcat variants');eq(Number.isInteger(spec(id).pic),true,'card icon');showLong('card:'+id);close()}showLong('card:68');close();showLong('card:160');close();
  fightAt();g.f.hand=[69];g.f.energy=3;g.f.charge=0;play(0);eq(g.f.shield,5,'shield');eq(g.f.power,1,'starcat track power');eq(g.f.energy,2,'cost');eq(g.f.hand.length,2,'draw 2');
  fightAt();g.f.affix=3;g.f.hand=[49];g.f.energy=3;g.f.charge=0;let thp=g.hp;play(0);eq(thp-g.hp,2,'thorn triggers once per multi-hit card');eq(g.f.hp,51,'all 3 hits land');
  fightAt();g.f.hand=[6];g.f.draw=[64,65];g.f.energy=1;g.f.charge=g.echoNeed-1;play(0);eq(g.f.energy,2,'starcat echo energy');eq(g.f.hand.length,1,'starcat echo draw');
  g.f.hand=[50];g.f.energy=12;play(0);eq(g.f.hand[0],50,'legacy curse unplayable');let hp=g.hp;endTurn();eq(hp-g.hp,2,'curse causes 2');groups.push('starcat rewards, upgrades, descriptions, thorn per-card, historical curse unchanged');
  setup(1);fightAt();g.blessEchoShield=0;
  for(const [id,cost,draw,en,ex] of [[17,1,2,0,0],[117,1,2,0,0],[217,0,2,0,1],[14,0,0,1,1],[114,0,0,2,1],[214,0,1,1,1],[58,2,3,0,1],[158,2,4,1,1],[258,1,3,0,1]]){let q=spec(id);eq(q.cost,cost,'branch cost');eq(q.x.draw||0,draw,'branch draw');eq(q.x.en||0,en,'branch energy');eq(q.x.ex||0,ex,'branch exhaustion');if(draw)eq(q.desc.includes('抽 '+draw),true,'branch displayed draw');if(en)eq(q.desc.includes(String(en)),true,'branch displayed energy');eq(q.desc.includes('消耗'),!!ex,'branch displayed exhaustion')}
  eq(spec(145).x.p,3,'dragon burst+ applies 3 erosion');eq(spec(145).desc.includes('施加 3 层侵蚀'),true,'dragon burst+ desc');
  fightAt();g.f.hand=[145];g.f.energy=1;g.f.charge=0;g.f.poison=4;play(0);eq(g.f.hp,53,'dragon burst+ deals 4+3 before halving');eq(g.f.poison,3,'dragon burst+ halves 7 to 3');
  g.deck=[217,217,60,60,60];Object.assign(g.f,{hand:[217,217],draw:[60,60,60],discard:[],energy:0,charge:g.echoNeed-1});
  play(0);eq(g.f.shield,10,'echoed dive shield');eq(g.f.hand.length,4,'echo draws available cards');play(0);eq(g.f.hand.includes(217)||g.f.draw.includes(217)||g.f.discard.includes(217),false,'neither copy can redraw');eq(g.deck.filter(v=>v===217).length,2,'deck ownership unchanged');fight('fight');eq([...g.f.hand,...g.f.draw,...g.f.discard].filter(v=>v===217).length,2,'returns next battle');
  eq(spec(149).x.d,5,'multi-hit + gains +2 per hit');eq(spec(249).x.d,3,'multi-hit * keeps base per hit');eq(spec(249).cost,0,'multi-hit * reduces cost');
  fightAt();g.f.armor=20;g.f.hand=[20];g.f.energy=3;g.f.charge=0;play(0);eq(g.f.armor,20,'harpoon pierce leaves armor untouched');eq(g.f.hp,32,'harpoon pierce deals full 28 to hp');
  fightAt();g.rel=[11];fight('fight');eq(g.f.poison,3,'erosion pin applies 3 on battle start');
  for(const [id,en,n] of [[14,1,0],[114,2,0],[214,1,1]]){Object.assign(g.f,{hand:[id],draw:[60,60,60],discard:[],charge:0,energy:0});play(0);eq(g.f.energy,en,'battery gives energy');eq(g.f.hand.length,n,'battery actual draw');eq(g.f.discard.includes(id),false,'battery exhausts')}
  Object.assign(g.f,{hand:[114],draw:[60,60,60],discard:[],energy:0,charge:g.echoNeed-1});play(0);eq(g.f.energy,4,'battery+ echo energy');eq(g.f.hand.length,0,'battery+ echo draw');groups.push('draw and exhaust branches, echo, combat-only removal');
  for(const swapped of [0,1])for(const dead of [null,'primary','secondary']){setup();fightAt();Object.assign(g.f,{m:0,hp:60,turn:1,weak:0,sub:{m:1,hp:60,max:60,amp:0,armor:0,weak:0,poison:0,affix:-1,angry:false},hand:[9,9],charge:0,energy:3});play(0);swapTarget();play(0);if(swapped)swapTarget();eq(g.f.weak,4,'active weakened');eq(g.f.sub.weak,4,'inactive weakened');if(dead){let v=dead==='primary'?g.f:g.f.sub;v.hp=1;v.poison=1}let expected=predictedLoss(g.f),h=g.hp;endTurn();eq(h-g.hp,expected,'weak applies to this attack');eq(g.f.weak,0,'target reset');if(dead)eq(g.f.sub,null,'only survivor');else eq(g.f.sub.weak,0,'sub reset');}groups.push('one-round debuffs expire regardless of target order and poison promotion');
  setup();fightAt();Object.assign(g.f,{hp:1,poison:1,turn:2,m:0,sub:{m:1,hp:50,max:50,amp:4,armor:0,weak:0,poison:0,affix:-1,angry:false}});
  eq(predictedLoss(g.f),20,'secondary expected');hp=g.hp;endTurn();eq(hp-g.hp,20,'secondary hit once');eq(g.f.m,1,'promote secondary');eq(g.f.sub,null,'no zombie');eq(g.f.log.includes('深水炮'),true,'secondary log');
  fightAt();Object.assign(g.f,{turn:2,m:1,shield:5,sub:{m:0,hp:1,max:1,amp:4,armor:0,weak:0,poison:1,affix:-1,angry:false}});hp=g.hp;eq(predictedLoss(g.f),11,'dead sub not predicted');endTurn();eq(hp-g.hp,11,'primary once');groups.push('double fights and lethal erosion');
  for(const insured of [false,true]){setup();g.mode='event';g.node='event';g.event=5;g.pearl=12;let cash=g.gold,oldFloor=g.floor;eventPick(insured?0:1);eq(g.mode,'map','node resolved');eq(g.floor,oldFloor+1,'advanced once');eq(g.gold,cash+(insured?0:10),'gold');const potCount=g.pot.length;eventPick(insured?1:0);eq(g.pot.length,potCount,'no extra potion');eq(g.gold,cash+(insured?0:10),'no second payout');g.mode='port';eq(scene().includes('保住 '+(insured?6:3)+' 颗'),true,'insurance preview');finish('战败');eq(g.bank,insured?6:3,'insurance actual')}groups.push('two beacon branches, retention forecast and settlement');
  for(const [m,t,echo,damage] of [[1,3,false,2],[1,3,true,0],[1,1,false,0],[8,3,false,2],[8,3,true,0]]){setup();fightAt(15);Object.assign(g.f,{m,turn:t,sang:echo,shield:99});hp=g.hp;const before=JSON.stringify(g.f);eq(predictedLoss(g.f),damage,'pressure predicted');eq(JSON.stringify(g.f),before,'preview must not change state');render();eq(document.querySelector('.hint b').textContent,String(damage),'real HUD');endTurn();eq(hp-g.hp,damage,'actual pressure')}groups.push('third sea, boss, shield and echo forecast');
  for(let h=0;h<4;h++){setup(h);g.mode='event';g.event=7;let n=g.deck.length;eq(stories[7].opts[1][1](),true,'starter basic');eventPick(1);eq(g.deck.length,n-1,'one basic removed');eq(g.mode,'map','event complete')}
  setup();g.mode='event';g.event=7;g.deck=[100,201,14];eventPick(1);eq(g.deck.includes(14),true,'non-basic retained');eq(g.deck.length,2,'legacy upgraded basics');groups.push('four starter decks and legacy basics');
  setup(3);meta.ach=[];meta.heroWins=[1,1,1,0];g.floor=21;g.mode='reward';finish('登顶');eq(meta.ach.includes('allHeroes'),true,'fourth climb achievement');eq(meta.heroWins[3],1,'one summit');finish('登顶');eq(meta.heroWins[3],1,'summit counted once');groups.push('four-hero unlock on summit, no duplicate');
  for(const missing of [9,1,0]){setup();fightAt();g.rel=[3];g.hp=g.max-missing;hp=g.hp;win();eq(g.hp-hp,Math.min(5,missing),'coral healing cap')}groups.push('coral heal +5 capped at maximum');
  return groups;
 })()`);
 evalTests.forEach(x=>console.log('PASS '+x));await flush();
 const old=await Q(`(()=>{let a=JSON.parse(localStorage.getItem(key));a.g.hero=2;a.g.mode='reward';a.g.deck=[50,64,65];a.g.offer=[50,15,20];delete a.g.echoNeed;delete a.g.bossOffer;a.meta.bank=431;return a})()`);
 await p.evaluate(x=>localStorage.setItem('whale.spire.story.02',JSON.stringify(x)),old);await p.reload();await p.getByRole('button',{name:/继续航程/}).click();await flush();
 assert.deepEqual(await Q('[g.deck,g.offer,g.echoNeed,meta.bank,spec(g.deck[0]).name]'),[[50,64,65],[69,15,20],4,431,'溺水']);
 console.log('PASS pre-fix save migration: old curse and bank preserved, pending Starcat offer restored');
 assert.deepEqual(errors,[]);console.log('PASS no browser exceptions');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
