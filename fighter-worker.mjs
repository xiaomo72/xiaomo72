import {court} from './court-worker.mjs';
function displayNickname(nickname,username) {
  const n=typeof nickname==='string' ? nickname.trim().normalize('NFC') : '';
  const valid=n && !/[<>\p{C}\p{Zl}\p{Zp}]/u.test(n) && /[\p{L}\p{N}\p{S}]/u.test(n);
  return Array.from(valid?n:(username||'特工')).slice(0,12).join('');
}

const guardActive=env=>env.GAME_GUARD==='true';
const blocked=()=>jsonRes({ok:false,error:'账号云端写入已冻结，请联系管理员。'},423);
const hiddenScope="NOT EXISTS (SELECT 1 FROM guard_state g WHERE g.username=players.username AND (g.hidden=1 OR g.frozen=1 OR g.review=1))";
function scope(env){
  const conditions=["players.username NOT IN ('222','xiao','xiao无版本')"];
  if(env.SELF_GRANTS_SCHEMA_READY==='true')conditions.push('NOT EXISTS (SELECT 1 FROM self_grant_log a WHERE a.username = players.username)');
  if(guardActive(env))conditions.push(hiddenScope);
  return conditions.length?'WHERE '+conditions.join(' AND '):'';
}
async function frozen(db,user){
  return !!(await db.prepare('SELECT frozen FROM guard_state WHERE username=?').bind(user).first())?.frozen;
}
// Read the original ledger while the atomic projection migration is unavailable.
const ledger=`WITH played AS (
 SELECT p0 AS username,v0 AS r FROM fighter_games WHERE credited=1
 UNION ALL SELECT p1,CASE v1 WHEN 2 THEN 2 ELSE 1-v1 END FROM fighter_games WHERE credited=1
 ), stats AS (SELECT username,COUNT(*) AS games,SUM(r=0) AS wins,SUM(r=1) AS losses,SUM(r=2) AS draws,
 SUM(CASE r WHEN 0 THEN 3 WHEN 2 THEN 1 ELSE 0 END) AS points FROM played GROUP BY username),
 `;
const projection='WITH stats AS (SELECT * FROM fighter_totals_v1),';
// One immutable vote per authenticated seat. Only identical final votes count.
async function fighterRank(request,env) {
 const db=env.DB, now=Date.now(), auth=request.headers.get('Authorization')||'';
 const out=(body,status=200)=>{const r=jsonRes(body,status);r.headers.set('Cache-Control','private,no-store');return r};
 const fail=(error,status=400)=>out({ok:false,error},status);
 const token=auth.startsWith('Bearer ')?auth.slice(7).trim():'';
 const user=token?(await db.prepare('SELECT username FROM players WHERE token=?').bind(token).first())?.username:null;
 if(auth&&!user)return fail('请重新登录鲸渊账号',401);
 if(request.method==='GET'){
 const sql=`${ready?projection:ledger} board AS (
 SELECT stats.*,ROW_NUMBER() OVER(ORDER BY points DESC,wins DESC,losses,stats.username) AS pos
 FROM stats JOIN players USING(username) ${scope(env)}
 ), page AS (SELECT * FROM board WHERE pos<=50 OR username=?)
 SELECT page.*,CASE WHEN json_valid(p.save_json) THEN json_extract(p.save_json,'$.nickname') END AS nickname
 FROM page JOIN players p USING(username) ORDER BY pos`;
 const {results}=await db.prepare(sql).bind(user||'').all();
 const dcMap=new Map();
 if(results.length){
  try{
   const names=[...new Set(results.map(r=>r.username).filter(Boolean))];
   const ph=names.map(()=>'?').join(',');
   const avatars=profiles=>db.prepare(`SELECT i.username,i.discord_id,a.avatar_hash,a.discord_username,a.discord_global_name
     FROM (${profiles}) i LEFT JOIN hub_discord_avatar a ON a.username=i.primary_name
     WHERE i.username IN (${ph})`).bind(...names).all();
   const primary='SELECT username,discord_id,username AS primary_name FROM discord_identity_link';
   let dcRes;
   try{
    dcRes=await avatars(primary+` UNION ALL SELECT l.username,l.discord_id,p.username FROM discord_legacy_profile l
      JOIN discord_identity_link p ON p.discord_id=l.discord_id`);
   }catch{
    // The cloud service creates the recovery table at the next Discord request.
    dcRes=await avatars(primary);
   }
   for(const d of (dcRes.results||[])){
    const dcName=String(d.discord_global_name||d.discord_username||'').trim();
    const idOk=/^\d{17,20}$/.test(String(d.discord_id||''));
    const hOk=/^(?:a_)?[a-f0-9]{32}$/.test(String(d.avatar_hash||''));
    let dcAvatar=null;
    if(idOk&&hOk)dcAvatar=`https://cdn.discordapp.com/avatars/${d.discord_id}/${d.avatar_hash}.png?size=64`;
    else if(idOk){try{dcAvatar=`https://cdn.discordapp.com/embed/avatars/${Number((BigInt(d.discord_id)>>22n)%6n)}.png`;}catch{}}
    dcMap.set(d.username,{dcName,dcAvatar});
   }
  }catch{}
 }
 const rows=results.map(({username,nickname,...r})=>{
  const dc=dcMap.get(username);
  return {...r,name:displayNickname((dc&&dc.dcName)||nickname,username),discordAvatarUrl:dc?.dcAvatar||null,me:user===username};
 });
 return out({ok:true,rows:rows.slice(0,50),mine:rows.find(r=>r.me)||null});
 }
 if(request.method!=='POST')return fail('请求方法错误',405);
 if(!user)return fail('请先登录',401);
 if(guardActive(env)&&await frozen(db,user))return fail('账号不可参赛',403);
 if(Number(request.headers.get('Content-Length'))>1024)return fail('请求过大',413);
 const b=await request.json().catch(()=>null);
 if(!b||b.mode!=='online'||typeof b.id!=='string'||!(/^[a-f0-9]{32}$/).test(b.id)||![0,1].includes(b.side))return fail('无效场次');
 const {id,side,op,winner}=b, own='p'+side, other='p'+(1-side),vote='v'+side;

 if(op==='join'){
 await db.prepare(`INSERT INTO fighter_games(id,started,${own})
 SELECT ?,?,? WHERE (SELECT COUNT(*) FROM fighter_games WHERE started>? AND ? IN(p0,p1))<12
 ON CONFLICT(id) DO UPDATE SET ${own}=excluded.${own},paired=excluded.started
 WHERE ${own} IS NULL AND ${other}!=excluded.${own} AND started>=?`).bind(id,now,user,now-60000,user,now-60000).run();
 if(Math.random()<.05)await db.prepare('DELETE FROM fighter_games WHERE id IN (SELECT id FROM fighter_games WHERE started<? AND credited IS NULL LIMIT 100)').bind(now-86400000).run();
 }else if(op==='active'){
 await db.prepare(`UPDATE fighter_games SET a${side}=? WHERE id=? AND ${own}=? AND a${side} IS NULL AND paired BETWEEN ? AND ? AND ${vote} IS NULL`).bind(now,id,user,now-7200000,now-1500).run();
 }else if(op==='finish'&&[0,1,2].includes(winner)){
 await db.prepare(`UPDATE fighter_games SET ${vote}=?,firstVote=COALESCE(firstVote,?)
 WHERE id=? AND ${own}=? AND ${vote} IS NULL AND paired BETWEEN ? AND ?
 AND a0<=? AND a1<=? AND (firstVote IS NULL OR firstVote>=?)`).bind(winner,now,id,user,now-7200000,now-10000,now-2000,now-2000,now-30000).run();
 // One atomic decision. Reject overlapping games even if submitted in reverse order.
 await db.prepare(`UPDATE fighter_games AS g SET ended=?,credited=CASE WHEN
 NOT EXISTS(SELECT 1 FROM fighter_games h WHERE h.credited=1 AND h.ended>g.paired AND
 (g.p0 IN(h.p0,h.p1) OR g.p1 IN(h.p0,h.p1)))
 AND (SELECT COUNT(*) FROM fighter_games h WHERE h.credited=1 AND h.ended>? AND
 h.p0 IN(g.p0,g.p1) AND h.p1 IN(g.p0,g.p1))<5
 AND (SELECT COUNT(*) FROM fighter_games h WHERE h.credited=1 AND h.ended>? AND g.p0 IN(h.p0,h.p1))<30
 AND (SELECT COUNT(*) FROM fighter_games h WHERE h.credited=1 AND h.ended>? AND g.p1 IN(h.p0,h.p1))<30
 THEN 1 ELSE 0 END WHERE id=? AND ${own}=? AND credited IS NULL AND v0=v1`).bind(now,now-86400000,now-3600000,now-3600000,id,user).run();
 }else return fail('无效结算');
 const game=await db.prepare('SELECT * FROM fighter_games WHERE id=?').bind(id).first();
 if(!game||game[own]!==user)return fail('需两个不同账号同时参赛',409);
 if(op==='join')return out({ok:true});
 if(op==='active')return out({ok:true,active:!!game['a'+side]});
 if(game[vote]!==winner)return out({ok:true,rejected:'时长、操作或确认时间不符合要求'});
 if(game.v0!==null&&game.v1!==null&&game.v0!==game.v1)return out({ok:true,rejected:'双方赛果不一致'});
 if(game.credited===0)return out({ok:true,rejected:'场次重叠或已达计分上限'});
 return out({ok:true,counted:game.credited===1});
}

const jsonRes=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});

// D1 batch is transactional. Cold starts skip the historical scan after the marker.
// Count only new credited results; retries and mismatched votes cannot increment totals.
const tally=(seat,sign)=>{
 const row=sign===1?'NEW':'OLD',won=seat,lost=1-seat;
 return `INSERT INTO fighter_totals_v1(username,games,wins,losses,draws,points)
 VALUES(${row}.p${seat},${sign},${sign}*(${row}.v0=${won}),${sign}*(${row}.v0=${lost}),
 ${sign}*(${row}.v0=2),${sign}*(CASE ${row}.v0 WHEN ${won} THEN 3 WHEN 2 THEN 1 ELSE 0 END))
 ON CONFLICT(username) DO UPDATE SET games=games+excluded.games,wins=wins+excluded.wins,
 losses=losses+excluded.losses,draws=draws+excluded.draws,points=points+excluded.points;`;
};
const addBoth=tally(0,1)+tally(1,1);
const removeBoth=tally(0,-1)+tally(1,-1)+
 'DELETE FROM fighter_totals_v1 WHERE username IN(OLD.p0,OLD.p1) AND games=0;';
const schema=[...['CREATE TABLE IF NOT EXISTS fighter_games(\n id TEXT PRIMARY KEY, started INTEGER NOT NULL,\n paired INTEGER,a0 INTEGER,a1 INTEGER,firstVote INTEGER,ended INTEGER,credited INTEGER, p0 TEXT,p1 TEXT,v0 INTEGER CHECK(v0 IN(0,1,2)),v1 INTEGER CHECK(v1 IN(0,1,2)),\n CHECK(p0 IS NULL OR p1 IS NULL OR p0<>p1)\n)', '\nCREATE INDEX IF NOT EXISTS fighter_games_started ON fighter_games(started)', '\nCREATE INDEX IF NOT EXISTS fighter_games_end ON fighter_games(ended)'],
 'CREATE INDEX IF NOT EXISTS idx_players_token ON players(token)',
 'CREATE TABLE IF NOT EXISTS fighter_totals_v1(username TEXT PRIMARY KEY,games INTEGER,wins INTEGER,losses INTEGER,draws INTEGER,points INTEGER)',
 'CREATE TABLE IF NOT EXISTS fighter_meta(name TEXT PRIMARY KEY)',
 `CREATE TRIGGER IF NOT EXISTS fighter_v1_insert AFTER INSERT ON fighter_games WHEN NEW.credited=1 BEGIN ${addBoth} END`,
 `CREATE TRIGGER IF NOT EXISTS fighter_v1_credit AFTER UPDATE OF credited ON fighter_games WHEN OLD.credited IS NOT 1 AND NEW.credited=1 BEGIN ${addBoth} END`,
 `CREATE TRIGGER IF NOT EXISTS fighter_v1_revoke AFTER UPDATE OF credited ON fighter_games WHEN OLD.credited=1 AND NEW.credited IS NOT 1 BEGIN ${removeBoth} END`,
 `CREATE TRIGGER IF NOT EXISTS fighter_v1_delete AFTER DELETE ON fighter_games WHEN OLD.credited=1 BEGIN ${removeBoth} END`,
 `INSERT INTO fighter_totals_v1
 SELECT username,COUNT(*),SUM(r=0),SUM(r=1),SUM(r=2),SUM(CASE r WHEN 0 THEN 3 WHEN 2 THEN 1 ELSE 0 END)
 FROM (SELECT p0 AS username,v0 AS r FROM fighter_games WHERE credited=1 AND NOT EXISTS(SELECT 1 FROM fighter_meta WHERE name='v1')
 UNION ALL SELECT p1,CASE v1 WHEN 2 THEN 2 ELSE 1-v1 END FROM fighter_games WHERE credited=1 AND NOT EXISTS(SELECT 1 FROM fighter_meta WHERE name='v1'))
 GROUP BY username`,
 "INSERT OR IGNORE INTO fighter_meta VALUES('v1')"
];
let ready=false,retryAfter=0;
export default {async fetch(request,env){
 const u=new URL(request.url);
 if(u.pathname==='/api/court'){
   try{return await court(request,env,frozen)}
   catch(e){console.error('court',e.name);return jsonRes({ok:false,error:'王廷暂时无法连接，请稍后重试'},503)}
 }
 if(u.pathname!=='/api/fighter/rank')return env.ASSETS.fetch(request);
 if(u.hostname!=='xiaomo72.cc.cd'||(request.method==='POST'&&request.headers.get('Origin')!==u.origin))return jsonRes({ok:false},403);
 try{
 const key=request.headers.get('CF-Connecting-IP')||'unknown';
 if(!(await env.DUEL_LIMIT.limit({key})).success)return jsonRes({ok:false},429);
 if(!ready&&Date.now()>=retryAfter){
  try{
   const installed=await env.DB.prepare("SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name=?").bind('fighter_meta').first();
   if(!installed)await env.DB.batch(schema.map(q=>env.DB.prepare(q)));
   ready=true;
  }catch(error){
   // D1 rolls back the whole batch. Existing games remain playable.
   retryAfter=Date.now()+60000;
   console.warn('duel.migration.deferred',error.name);
  }
 }
 const response=await fighterRank(request,env);
 if(request.method==='GET')response.headers.set('X-Duel-Read',ready?'totals-v1':'ledger');
 return response;
 }catch(e){console.error('duel',e.name);return jsonRes({ok:false,error:'榜单暂不可用'},503)}
}};
