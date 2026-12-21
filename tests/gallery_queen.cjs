// Run after node build.js. All network traffic is handled by local fixtures.
const assert=require('node:assert/strict'), path=require('node:path');
const {chromium}=require('playwright');
const host='https://xiaomo72.cc.cd';
const normal=[{id:'whale_tiara',value:28320000},{id:'whale_song',value:16000000},
  {id:'heart_of_whale',value:4900000},{id:'star_crown',value:4000000},{id:'eternal_pocket',value:3600000}];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-gpu']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  p.setDefaultTimeout(6000);
  const errors=[],writes=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.routeWebSocket('**/*',s=>s.close());
  await p.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url()),name=url.pathname;
   if(url.origin===host&&name==='/')return route.fulfill({path:path.resolve(__dirname,'../public/index.html')});
   const headers={'Access-Control-Allow-Origin':host,'Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET, POST, OPTIONS'};
   const reply=json=>route.fulfill({json,headers});
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   if(name==='/api/gallery'){
    const id=url.searchParams.get('user');
    const queenEdition={owner:2,other:10,invalid:'09'}[id];
    if(id==='empty')return reply({ok:true,nickname:'新藏家',items:[]});
    if(id==='other'){
     const slots=Array.from({length:16},(_,i)=>normal[i%normal.length]);
     return reply({ok:true,nickname:'另一位藏家',items:slots,slots,queenEdition});
    }
    return reply({ok:true,nickname:'蓝鲸',items:normal,queenEdition});
   }
   if(name==='/api/court'){
    if(req.postDataJSON().action!=='status')writes.push(name);
    return reply({ok:true,red:true,edition:7,remaining:0});
   }
   if(name==='/api/discord/profile')return reply({ok:true,linked:true,username:'viewer',discordName:'访客'});
   if(name==='/api/leaderboard')return reply({ok:true,totalCount:1,list:[{username:'owner',nickname:'蓝鲸',rank:1,extracts:1,kills:1}]});
   if(name==='/api/save')writes.push(name);
   if(name.startsWith('/api/'))return reply({ok:true,list:[],recent:[],open:false,onlineCount:1});
   return route.abort();
  });
  const card=p.locator('#galleryDialog[open] .gallery-crown');
  const gallery=p.locator('#galleryDialog[open]');
  const close=()=>gallery.getByText('关闭',{exact:true}).click();
  const fits=async()=>assert(await gallery.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().width<=innerWidth));
  async function check(serial,slots){
   await card.waitFor();
   assert.equal(await card.count(),1);
   assert.equal(await card.locator('.crown-serial b').textContent(),serial);
   assert.equal(await gallery.locator('.display-case').count(),slots);
   assert.equal(await card.locator('.lqc-etch').count(),2);
   await fits();
   await card.click();
   await p.locator('#artDialog[open]').waitFor();
   assert.equal(await p.locator('#artName').textContent(),'潮冠留影 · 编号 '+serial);
   assert.equal(await p.locator('#artImage .lqc-etch').count(),2);
   await p.locator('#artDialog .art-close').click();
   assert(await card.isVisible());
  }
  await p.goto(host+'/#gallery=owner');
  await check('02',6);
  assert.equal(await gallery.locator('.display-case:not(.empty)').count(),normal.length);
  await close();
  await p.evaluate(()=>{
   localStorage.setItem('whale.theme.v1','night');
   localStorage.setItem('whale_cloud_cfg_v1',JSON.stringify({username:'viewer',token:'b'.repeat(48),lastSyncAt:1}));
  });
  await p.reload();
  await p.waitForFunction(()=>CourtAccount.status().edition===7);
  await check('02',6);
  await close();
  await p.locator('#moreNavBtn').click();
  await p.locator('#cloudTabBtn').click();
  await p.locator('.lb-list .lb-row .visit-btn').first().click();
  await check('02',6);
  await close();
  await p.setViewportSize({width:320,height:640});
  await p.evaluate(()=>App.visitUser('other'));
  await check('10',16);
  assert.equal(await gallery.locator('.display-case:not(.empty)').count(),16);
  await close();
  await p.setViewportSize({width:844,height:390});
  await p.evaluate(()=>App.visitUser('owner'));
  await check('02',6);
  await close();
  for(const name of ['empty','invalid']){
   await p.evaluate(user=>App.visitUser(user),name);
   await gallery.locator('.display-grid').waitFor();
   assert.equal(await card.count(),0);
   assert.equal(await gallery.locator('.display-case').count(),6);
   await close();
  }
  assert.equal(await p.evaluate(()=>QueenEdition.owned().edition),7);
  assert.deepEqual(errors,[]);
  assert.deepEqual(writes,[]);
  console.log('PASS shared link, leaderboard, player visits, guest and owner, distinct serials, 6/16 slots, empty/invalid, no save or award writes');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

