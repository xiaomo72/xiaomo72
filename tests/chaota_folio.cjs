const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict'),path=require('path'),{pathToFileURL}=require('url');
// Optionally pass the previous production page (or the pre-folio triad page) to also compare all card definitions and reward pools.
const newPage=path.resolve(__dirname,'../public/chaota/index.html'),offline=pathToFileURL(newPage).href,base=pathToFileURL(process.argv[2]?path.resolve(process.argv[2]):newPage).href;
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
const bc=await browser.newContext({offline:true}),bp=await bc.newPage();await bp.goto(base);
const ledger='[...Array(70).keys()].flatMap(n=>(n===50?[0]:[0,100,200]).map(k=>{const {name,cost,type,x,rar}=spec(n+k);return [n+k,name,cost,type,x,rar]}))';
const old=await bp.evaluate(ledger),oldPools=await bp.evaluate('heroes.map((x,h)=>[x,heroCards(h)])');await bc.close();
for(const [w,h,touch,label] of [[390,844,true,'portrait'],[844,390,true,'landscape'],[1280,800,false,'desktop'],[320,692,true,'small']]){
 const ctx=await browser.newContext({offline:true,hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?2:1,viewport:{width:w,height:h},reducedMotion:'reduce'});
 const p=await ctx.newPage(),errors=[],net=[];p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())});
 await p.goto(offline);const q=(js)=>p.evaluate(js);
 assert.deepEqual(await q(ledger),old);assert.deepEqual(await q('heroes.map((x,h)=>[x,heroCards(h)])'),oldPools);
 await p.getByRole('button',{name:/英雄专属牌册/}).click();await p.locator('.inkTile').first().waitFor();
 const audit=await q(`(async()=>{let art=new Set(),n=0,count=0,bad=[];
 for(let h=0;h<4;h++){document.querySelectorAll('.inkSwitch button')[h].click();let ids=folioList(h);
 let imgs=[...document.querySelectorAll('.inkTile img')];await Promise.all(imgs.map(img=>img.decode()));if(imgs.length!==9||imgs.some(img=>!img.naturalWidth))bad.push('load');
 for(const [i,id] of ids.entries()){if(folioHero(id)!==h)bad.push('owner');document.querySelectorAll('.inkTile')[i].click();art.add(document.querySelector('.inkStudy img').src);
 for(let j=0;j<3;j++){document.querySelectorAll('.inkSwitch.three button')[j].click();let x=spec(id+100*j);let t=document.querySelector('.inkStudy');if(t.querySelector('h2').textContent!==x.name||t.querySelector('p').textContent!==x.desc||!t.innerText.includes(x.cost+' 费')||+t.querySelector('img').dataset.artId!==id||!x.desc||/undefined|NaN/.test(x.desc))bad.push(id+100*j);count++}
 document.querySelector('.inkSwitch.three').nextElementSibling.click();n++}}
 return [n,count,art.size,bad,JSON.parse(localStorage.getItem(key))]})()`);assert.deepEqual(audit,[36,108,36,[],null]);
 const bounds=await q(`(()=>{let q=document.querySelector('dialog'),t=[...q.querySelectorAll('.inkTile,.inkSwitch button')],r=q.getBoundingClientRect();return [document.documentElement.scrollWidth<=innerWidth,q.scrollWidth<=q.clientWidth+1,t.every(i=>i.offsetHeight>=44&&i.getBoundingClientRect().left>=r.left&&i.getBoundingClientRect().right<=r.right)]})()`);assert.deepEqual(bounds,[true,true,true]);
 await p.locator('dialog').getByRole('button',{name:'关闭',exact:true}).click();await p.getByRole('button',{name:'星猫',exact:true}).click();await p.getByRole('button',{name:/启 航/}).click();await p.locator('.blessBtn').first().click();await p.locator('button.node.ready.fight').first().click();
 await q('Object.assign(g.f,{hand:[49,64,65,6,69],energy:7,charge:0,hp:120,max:120,armor:0,turn:1,power:0,hit:true,affix:-1});g.rel=[];render()');
 const claw=p.locator('.hand button').filter({hasText:'猫爪连挠'});await claw.scrollIntoViewIfNeeded();assert.match(await claw.innerText(),/每段 3 伤害，连击 3 段/);
 if(touch){let cd=await ctx.newCDPSession(p),b=await claw.boundingBox(),pt={x:b.x+b.width*.5,y:b.y+12};
 await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});await p.locator('dialog[open] .skillInk.large').waitFor({timeout:2500});await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(680)}
 else{await claw.click({button:'right'});await p.locator('dialog[open] .skillInk.large').waitFor()}
 assert.equal(await p.locator('dialog h3').innerText(),'猫爪连挠');await p.getByRole('button',{name:'关闭',exact:true}).click();
 assert.equal(await q('g.f.hand.length'),5);const before=await q('[g.f.energy,g.f.hp]');await (touch?claw.tap():claw.click());await p.waitForFunction('g.f.hand.length===4');assert.deepEqual(await q('[g.f.energy,g.f.hp]'),[before[0]-1,before[1]-9]);
 // Verify no legacy alias, card overlay and pile/upgrade/codex all render same image ID.
 const lanes=await q(`(()=>{let got=[];function ids(s){return Array.from(document.querySelectorAll(s),x=>+x.dataset.artId)}
 g.deck=[49,149,249];deck();got.push(ids('.list img'));close();deck('升级',g.deck,'up');got.push(ids('.list img'));close();meta.seen.c=[49,69];codex(1);got.push(ids('.cxCell img'));close();g.offer=[49,149,249];g.income=4;g.prize=1;g.node='fight';g.mode='reward';render();got.push(ids('.cards img'));g.mode='shop';g.loot=-1;g.shopPot=-1;g.gold=500;render();got.push(ids('.cards img'));return got})()`);assert.deepEqual(lanes,[[49,49,49],[49],[49,69],[49,49,49],[49,49,49]]);
 assert.equal(await q('document.documentElement.scrollWidth<=innerWidth'),true);assert.deepEqual(errors,[]);assert.deepEqual(net,[]);console.log('PASS',label,w,h,audit.slice(0,3),'IDs, variants, artwork; full UI paths & isolated file, combat unchanged');await ctx.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
