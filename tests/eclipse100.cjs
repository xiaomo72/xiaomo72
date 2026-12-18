const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const worker=fs.readFileSync('cloudflare/worker.js','utf8');
let roll=.5,row,writes;
const ctx={TextEncoder,Response,crypto:{getRandomValues(a){return a instanceof Uint32Array||a.BYTES_PER_ELEMENT===4?a.fill(roll*4294967296):crypto.getRandomValues(a)}}};
const draw=vm.runInNewContext(worker.replace('export default {','const handler={')+'\neclipseRequest',ctx);
const poolId='deep-sea-eclipse-01';
function reset(money=10000000,tickets=30,pity=0,copies=0){
 writes=0;roll=.5;
 row={username:'local',updated_at:1,save_json:JSON.stringify({money,stash:[]}),eclipse_ledger:JSON.stringify({id:poolId,tickets,pity,copies,receipts:{}})};
}
const env={ECLIPSE_START_UTC:new Date(Date.now()-10000).toISOString().slice(0,19)+'Z',DB:{prepare(sql){
 return {all:()=>({results:[{name:'eclipse_ledger'}]}),bind(...args){return {first(){
 if(sql.startsWith('SELECT'))return row;
 assert.match(sql,/^UPDATE players SET eclipse_ledger/);
 assert.equal(args.at(-1),row.eclipse_ledger);assert.equal(args.at(-2),row.updated_at);
 writes++;row={...row,eclipse_ledger:args[0],save_json:args[1],updated_at:row.updated_at+1};return row;
 }}}}
}}};
const ui=fs.readFileSync('src/ui.js','utf8');
async function scenario({money=10000000,tickets=30,pity=0,copies=0,count=100,accept=true,hit=0,interrupt=0}={}){
 reset(money,tickets,pity,copies);
 const store=new Map(),posted=[],calls=[];
 const context={eclipseAccount:()=>'local',eclipsePool:poolId,eclipseBusy:false,eclipseLocalOpen:()=>true,
 eclipseState:{tickets,pity,copies},eclipsePost:m=>posted.push(m),confirm:()=>accept,
 RaidEngine:{isRunning:()=>false},formatMoney:String,clearTimeout,cloudSyncTimer:0,crypto,localStorage:{getItem(){},setItem(){}},
 sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
 save:{money},Cloud:{pushSave:async()=>{},getSession:()=>({lastSyncAt:row.updated_at}),eclipseAction:async(action,body,adopt)=>{
  calls.push(body);assert([1,10].includes(body.count));
  if(calls.length===hit)roll=0;
  const req=new Request('https://local.invalid',{method:'POST',headers:{Authorization:'Bearer local'},body:JSON.stringify(body)});
  const res=await draw(req,env,action),data=await res.json();
  if(!res.ok)throw Object.assign(Error(data.error),{status:res.status});
  if(calls.length===interrupt)throw Error('offline');
  adopt?.(data);return data;
 }},uploadLocalSave:async()=>{},prepareCloudAdoption:()=>r=>{context.save=r.saveData;},hydrateSave:s=>s,persist:()=>{},eclipseApply:s=>context.eclipseState=s,eclipsePublic:s=>s,renderLobby:()=>{},paintEclipse:()=>{}};
 const run=vm.runInNewContext(ui.slice(ui.indexOf('  const eclipseCoinConfirmations'),ui.indexOf('  function bindEclipse'))+'\ndrawEclipse',context);
 await Promise.all([run(count),run(count)]);
 if(interrupt){
   assert.equal(store.size,1);assert.equal(writes,interrupt);
   assert.equal(posted.at(-1).draw.results.length,10*(interrupt-1));
   await run(1);assert.equal(calls.length,interrupt);
   await run(100);assert.equal(calls.length,interrupt+1);assert.equal(calls.at(-1).requestId,calls.at(-2).requestId);
   assert.equal(writes,interrupt);
 }
 assert.equal(store.size,0);
 return {...posted.at(-1),save:context.save,calls};
}
(async()=>{
 const a=await scenario();assert.equal(a.draw.results.length,100);assert.equal(a.draw.spentTickets,30);assert.equal(a.draw.spentCoins,7000000);assert.equal(a.save.money,3000000);assert.equal(a.state.pity,100);
 assert.equal(new Set(a.save.stash.map(i=>i.uid)).size,100);
 assert.equal((await scenario({tickets:0})).save.money,0);
 const g=await scenario({tickets:0,pity:397});assert.equal(g.draw.results.length,3);assert(g.draw.results.at(-1).guaranteed);assert.equal(g.state.pity,0);
 const first=await scenario({hit:1});assert.equal(first.state.tickets,29);assert.equal(first.state.copies,1);assert.equal(first.draw.spentCoins,0);
 assert.equal((await scenario({hit:6})).draw.results.length,51);
 const low=await scenario({money:250000});assert.equal(low.draw.results.length,32);assert.equal(low.save.money,50000);
 assert.equal((await scenario({accept:false})).calls.length,0);
 assert.equal((await scenario({interrupt:5})).save.money,8000000);
 for(const count of [1,10])assert.equal((await scenario({count})).draw.results.length,count);
 for(const opts of [{money:0,tickets:0},{copies:4},{count:101}]){assert((await scenario(opts)).error);assert.equal(writes,0)}
 console.log('Eclipse integration tests passed');
})();
