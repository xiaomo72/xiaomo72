// 防丢档三件套:空档拦截、历史版本、Discord 名字认领旧号(本地 sqlite + mock Discord)。
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict'),crypto=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const mem=new DatabaseSync(':memory:');
mem.exec(read('cloudflare/schema.sql'));mem.exec(read('cloudflare/guard.sql'));mem.exec(read('cloudflare/discord-review.sql'));
const query=(sql,args=[])=>({bind:(...x)=>query(sql,x),
  first:async()=>mem.prepare(sql).get(...args)||null,
  run:async()=>({meta:{changes:mem.prepare(sql).run(...args).changes}}),
  all:async()=>({results:mem.prepare(sql).all(...args)})});
const db={prepare:query,batch:async q=>{const out=[];for(const s of q)out.push(await s.run());return out;}};
const limiter={limit:async()=>({success:true})};
const env={DB:db,GAME_GUARD:'false',AUTH_LIMIT:limiter,READ_LIMIT:limiter,WRITE_LIMIT:limiter,
  DISCORD_OAUTH_ENABLED:'true',DISCORD_CLIENT_ID:'1582594398300938362',
  DISCORD_CLIENT_SECRET:crypto.randomUUID(),DISCORD_REDIRECT_URI:'https://xiaomo72.cc.cd/hub/'};
let dcIdentity={id:'1375755199687426101',username:'819921505',global_name:'819921505',avatar:null};
const mockFetch=async(url,options)=>{
  if(url==='https://discord.com/api/oauth2/token')return Response.json({access_token:'mock',scope:'identify'});
  if(url==='https://discord.com/api/v10/users/@me')return Response.json(dcIdentity);
  throw Error('unexpected fetch '+url);
};
const cx={URLSearchParams,AbortSignal,AbortController,URL,Request,Response,TextEncoder,TextDecoder,
  crypto:globalThis.crypto,console,atob,btoa,fetch:mockFetch,setTimeout,clearTimeout};
vm.runInNewContext(read('cloudflare/worker.js').replace('export default {','globalThis.worker={')+
  ';globalThis.saveTooWeak=saveTooWeak;globalThis.extractStats=extractStats',cx);
const origin='https://xiaomo72.cc.cd';
const call=async(path,body,token)=>{
  const r=await cx.worker.fetch(new Request(origin+path,{method:body?'POST':'GET',
    headers:{Origin:origin,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
    body:body&&JSON.stringify(body)}),env);
  return {status:r.status,body:await r.json().catch(()=>null)};
};
const bigSave={money:3192720,stash:[{uid:'u1',id:'gold_whale',value:185000}],
  discovered:['gold_whale'],ownedSkins:['azure'],equipped:{heroId:'whale',skinId:'azure'},
  stats:{raids:60,extracts:50,kills:2364,bestRun:15841800}};
const emptySave={money:15000,stash:[],discovered:[],ownedSkins:['azure'],
  equipped:{heroId:'whale',skinId:'azure'},stats:{raids:0,extracts:0,kills:0,bestRun:0}};
(async()=>{
  // 纯函数:空档盖大档拦,正常花钱(战绩不倒退)不拦
  a.equal(cx.saveTooWeak(cx.extractStats(emptySave),cx.extractStats(bigSave)),true);
  a.equal(cx.saveTooWeak(cx.extractStats({...bigSave,money:1000,stash:[]}),cx.extractStats(bigSave)),false);
  a.equal(cx.saveTooWeak(cx.extractStats(emptySave),cx.extractStats(emptySave)),false);

  // 建大档玩家(旧号),直接写库模拟已有进度
  const token='a'.repeat(48);
  mem.prepare(`INSERT INTO players(username,pass_salt,pass_hash,token,save_json,money,total_wealth,extracts,discovered_count,updated_at)
    VALUES('819921505','s','h',?,?,?,?,?,?,?)`).run(token,JSON.stringify(bigSave),bigSave.money,3377720,50,1,1000);
  const loaded=await call('/api/load',null,token);a.equal(loaded.body.saveData.money,3192720);

  // 1) 空档上传被拒(unguarded 路径也拦),云端不变
  const weak=await call('/api/save',{saveData:emptySave,expectedUpdatedAt:loaded.body.updatedAt},token);
  a.equal(weak.status,409);a.equal(weak.body.code,'save_too_weak');
  a.equal(weak.body.cloud.extracts,50);
  a.equal((await call('/api/load',null,token)).body.saveData.money,3192720);

  // 正常花钱:财富大跌但战绩不倒退,不拦
  let rev=loaded.body.updatedAt;
  const spent=await call('/api/save',{saveData:{...bigSave,money:2000,stash:[]},expectedUpdatedAt:rev},token);
  a.equal(spent.status,200,JSON.stringify(spent.body));rev=spent.body.updatedAt;

  // 3) 历史版本:连续保存 7 次,节流合并后不超过 5 份
  for(let i=1;i<=7;i++){
    const r=await call('/api/save',{saveData:{...bigSave,money:2000+i,stash:[]},expectedUpdatedAt:rev},token);
    a.equal(r.status,200,JSON.stringify(r.body));rev=r.body.updatedAt;
  }
  const hist=await call('/api/save/history',null,token);
  a.equal(hist.status,200);a.ok(hist.body.history.length>=1&&hist.body.history.length<=5);
  a.equal((await call('/api/save/history')).status,401);

  // 恢复最旧保留版本,恢复前当前档也进历史
  const target=hist.body.history[hist.body.history.length-1];
  const restored=await call('/api/save/restore',{historyId:target.id},token);
  a.equal(restored.status,200,JSON.stringify(restored.body));
  a.equal(restored.body.saveData.money,target.money);
  const hist2=await call('/api/save/history',null,token);
  a.ok(hist2.body.history.length<=5);
  a.equal(hist2.body.history[0].money,2007); // 恢复前的当前档
  // 不能恢复别人的版本
  mem.prepare(`INSERT INTO players(username,pass_salt,pass_hash,token,save_json,updated_at)
    VALUES('other_one','s','h',?,?,1000)`).run('b'.repeat(48),JSON.stringify(emptySave));
  a.equal((await call('/api/save/restore',{historyId:hist2.body.history[0].id},'b'.repeat(48))).status,404);

  // 2) Discord 名字命中未绑定旧号:直接认领,不建带后缀空号
  const verifier='a'.repeat(43);
  const challenge=crypto.createHash('sha256').update(verifier).digest('base64url');
  const start=await call('/api/discord/start',{action:'login',challenge});
  a.equal(start.status,200,JSON.stringify(start.body));
  const finish=await call('/api/discord/finish',{state:start.body.state,code:'mock-code',verifier});
  a.equal(finish.status,200,JSON.stringify(finish.body));
  a.equal(finish.body.username,'819921505');
  a.equal(finish.body.created,false);
  a.equal(finish.body.autoClaimed,true);
  a.equal(mem.prepare("SELECT count(*) n FROM players WHERE username LIKE '819921505_%'").get().n,0);
  a.equal(mem.prepare('SELECT username FROM discord_identity_link WHERE discord_id=?').get(dcIdentity.id).username,'819921505');

  // 4) 付费扩建/服务端权益变更后：旧历史被重置为新基线，不能恢复到扣款前白嫖金币
  const preExpand = await call('/api/load', null, token);
  const expandSave = { ...bigSave, money: 5000000 };
  const updBig = await call('/api/save', { saveData: expandSave, expectedUpdatedAt: preExpand.body.updatedAt }, token);
  a.equal(updBig.status, 200);
  const expReqId = crypto.randomUUID();
  const expanded = await call('/api/collection-room/expand', { wing: 0, requestId: expReqId, expectedUpdatedAt: updBig.body.updatedAt }, token);
  a.equal(expanded.status, 200, JSON.stringify(expanded.body));
  a.equal(expanded.body.saveData.money, 4000000);
  const histAfterExpand = await call('/api/save/history', null, token);
  a.equal(histAfterExpand.body.history.length, 1);
  a.equal(histAfterExpand.body.history[0].money, 4000000);
  // 即使历史表里残留一条扣款前的快照，restore 也必须拒绝（409）
  mem.prepare(`INSERT INTO save_history(username,revision,save_json,money,total_wealth,extracts,discovered_count,created_at)
    VALUES('819921505',1,?,?,?,?,?,?)`).run(JSON.stringify(expandSave), 5000000, 5185000, 50, 1, Date.now() - 10000);
  const forgedRow = mem.prepare(`SELECT id FROM save_history WHERE username='819921505' AND money=5000000 ORDER BY id DESC LIMIT 1`).get();
  const cheatRestore = await call('/api/save/restore', { historyId: forgedRow.id }, token);
  a.equal(cheatRestore.status, 409);
  a.equal((await call('/api/load', null, token)).body.saveData.money, 4000000);

  // 5) 封禁账号在 GAME_GUARD 开启时无法调用 /api/save/restore
  mem.prepare(`INSERT OR REPLACE INTO guard_state(username,frozen) VALUES('819921505',1)`).run();
  const guardedEnv = { ...env, GAME_GUARD: 'true' };
  const frozenRes = await cx.worker.fetch(new Request(origin + '/api/save/restore', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify({ historyId: histAfterExpand.body.history[0].id })
  }), guardedEnv);
  a.equal(frozenRes.status, 423);
  mem.prepare(`DELETE FROM guard_state WHERE username='819921505'`).run();

  console.log('Save protection: weak-save block, normal spending, history(5), restore, anti-dupe, frozen guard, discord auto-claim passed');
})().catch(e=>{console.error(e);process.exitCode=1});
