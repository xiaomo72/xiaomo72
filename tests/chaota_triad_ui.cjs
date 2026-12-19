const {chromium}=require('playwright'),a=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 let ctx=await browser.newContext({viewport:{width:390,height:844},offline:true,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[],network=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../public/chaota/index.html'))).href);
 await p.getByRole('button',{name:/启 航/}).click();await p.locator('.blessBtn').first().click();
 await p.locator('button.node.ready.fight').first().click();
 const q=expr=>p.evaluate(expr);
 const gates=await q(`(()=>{const normal=g.hp;g.rel=[16];g.deck=[120,201,14];g.eliteWins=2;
 let tests=[!triadOpen()];g.eliteWins++;tests.push(triadOpen());g.deck=[120,220,14];tests.push(!triadOpen());g.deck=[100,201,50];tests.push(!triadOpen());g.deck=[120,201,14];g.rel=[];tests.push(!triadOpen());
 g.rel=[16];g.mode='battle';g.node='boss';fight('boss');let f=g.f;Object.assign(f,{hp:1000,max:1000,affix:-1,sub:null,energy:20,hand:[100,201,3,1,0,3],draw:[1,1,1,1],discard:[217,114,50,103,100],charge:3});g.pearl=10;render();return tests})()`);a.deepEqual(gates,[true,true,true,true,true]);
 await q('play(0)');a.equal(await q('g.f.triadMask'),1); // echoed card counted only once
 await q('play(0);play(0)');a.equal(await q('g.f.triadMask'),7);
 a.deepEqual(await q('triadChoices(g.f)'),[100]); // exhausted cards, curse and free card are not candidates
 let conservation=await q('[g.f.discard.filter(v=>v===100).length,g.f.hand.filter(v=>v===100).length,g.f.energy,g.deck.length]');
 await p.getByRole('button',{name:'择牌回手 · 1 珍珠'}).click();
 await p.getByRole('button',{name:'泡泡弹+ · 1 费'}).click();
 a.deepEqual(await q('[g.f.discard.filter(v=>v===100).length,g.f.hand.filter(v=>v===100).length,g.f.energy,g.deck.length,g.pearl,g.f.triadMask,g.f.triadSpent]'),[conservation[0]-1,conservation[1]+1,conservation[2]+1,conservation[3],9,0,1]);
 a.equal(await q('triadTake(100)'),false);
 await q('play(0);play(0);play(0)');a.equal(await q('g.f.triadMask'),7);
 await p.getByRole('button',{name:'择牌回手 · 2 珍珠'}).click();await p.getByRole('button',{name:'泡泡弹+ · 1 费'}).click();
 a.equal(await q('g.pearl'),7);
 await p.setViewportSize({width:320,height:740});a.equal(await q('document.documentElement.scrollWidth<=innerWidth'),true);
 await p.setViewportSize({width:844,height:390});a.equal(await q('document.documentElement.scrollWidth<=innerWidth'),true);
 await p.setViewportSize({width:1280,height:800});a.equal(await q('document.documentElement.scrollWidth<=innerWidth'),true);
 await q('saveTail');await p.reload();await p.getByRole('button',{name:/继续航程/}).click();
 a.deepEqual(await q('[g.f.triadSpent,g.f.triadMask,g.pearl]'),[2,0,7]);
 const limits=await q(`(()=>{let f=g.f;f.triadMask=7;f.discard=[100];f.hand=Array(8).fill(2);let noSpace=!triadReady(f);f.hand.pop();g.pearl=2;let tooPoor=!triadReady(f);g.pearl=5;endTurn();return [noSpace,tooPoor,g.f.triadMask,g.f.triadSpent]})()`);a.deepEqual(limits,[true,true,0,2]);
 a.deepEqual(errors,[]);a.deepEqual(network,[]);
 console.log('PASS standalone offline entry; gate and exclusions; two consecutive loops by UI, costs 1 and 2; no copy; cap, reset, refresh, mobile/desktop widths, zero network requests or errors.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)})
