// The main save stays on the cloud service. This route only writes the court ledger.
const schema=[
  'CREATE TABLE IF NOT EXISTS court_runs_v1 (username TEXT PRIMARY KEY, run TEXT NOT NULL UNIQUE, started INTEGER NOT NULL, revision INTEGER NOT NULL, raids INTEGER NOT NULL, extracts INTEGER NOT NULL, kills INTEGER NOT NULL, defeated INTEGER NOT NULL DEFAULT 0, finished INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS court_awards_v1 (username TEXT PRIMARY KEY, first_win TEXT NOT NULL, charm INTEGER NOT NULL DEFAULT 0, edition INTEGER UNIQUE CHECK(edition BETWEEN 1 AND 10))'
];
let initialized=false;
const profileQuery='SELECT username,updated_at AS revision,coalesce(json_extract(save_json,\'$.stats.raids\'),0) raids,extracts,kills FROM players WHERE token=?';
const editionSQL = 'WITH serial(n) AS (VALUES (1),(2),(3),(4),(5),(6),(7),(8),(9),(10)) SELECT min(n) FROM serial WHERE NOT EXISTS(SELECT 1 FROM court_awards_v1 a WHERE a.edition=serial.n)';
export async function court(request, env, frozen){
  const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private,no-store'}});
  const fail=(error,status=400)=>reply({ok:false,error},status);
  const url=new URL(request.url);
  if(request.method!=='POST'||url.hostname!=='xiaomo72.cc.cd'||request.headers.get('Origin')!==url.origin)return fail('请从游戏厅进入王廷',403);
  if(!(await env.DUEL_LIMIT.limit({key:'court:'+(request.headers.get('CF-Connecting-IP')||'unknown')})).success)return fail('请稍后再试',429);
  if(!request.headers.get('Content-Type')?.startsWith('application/json')||Number(request.headers.get('Content-Length'))>1536)return fail('无效请求');
  const token=request.headers.get('Authorization')?.match(/^Bearer ([^\s]+)$/)?.[1];
  const db=env.DB;
  const p=token?await db.prepare(profileQuery).bind(token).first():null;
  if(!p)return fail('请登录鲸渊账号',401);
  const user=p.username;
  if(await frozen(db,user))return fail('账号暂不可结算',423);
  const data=await request.json().catch(()=>null);
  if(!['status','start','defeat','finish'].includes(data?.action))return fail('请求无效');
  if(!initialized){
    await db.batch(schema.map(s=>db.prepare(s)));
    initialized=true;
  }
  async function profile(run){
    const row=await db.prepare('SELECT first_win,charm,edition FROM court_awards_v1 WHERE username=?').bind(user).first();
    const total=(await db.prepare('SELECT count(edition) count FROM court_awards_v1 WHERE edition IS NOT NULL').first()).count;
    return reply({ok:true,run,red:!!row,charm:row?.charm===1,edition:row?.edition||null,remaining:Math.max(0,10-total)});
  }
  if(data.action==='status')return profile();
  const now=Date.now();
  if(data.action==='start'){
    if(data.revision!==p.revision || data.raids!==p.raids)return fail('请先同步最新云档',409);
    const run=crypto.randomUUID();
    const changed=await db.prepare('INSERT OR REPLACE INTO court_runs_v1 (username,run,started,revision,raids,extracts,kills) SELECT username,?,?,updated_at,?,extracts,kills FROM players WHERE username=? AND token=? AND updated_at=?')
      .bind(run,now,p.raids,user,token,p.revision).run();
    if(!changed.meta.changes)return fail('请先同步最新云档',409);
    return profile(run);
  }
  const run=data.run;
  if(typeof run!=='string'||run.length!==36)return fail('行动无效');
  const session=await db.prepare('SELECT * FROM court_runs_v1 WHERE username=? AND run=?').bind(user,run).first();
  if(!session)return fail('此行动已被新一局替代',410);
  if(session.finished)return profile(run);
  const elapsed=now-session.started;
  if(elapsed<1000||elapsed>86400000)return fail('行动时间异常或已过期',410);
  const eligible='username=? AND run=? AND finished=0 AND EXISTS (SELECT 1 FROM players p WHERE p.username=court_runs_v1.username AND p.token=? AND p.updated_at=?)';
  const bind=s=>db.prepare(s).bind(user,run,token,p.revision);
  if(data.action==='defeat'){
    await db.batch([
      bind('UPDATE court_runs_v1 SET defeated=1 WHERE '+eligible),
      bind('INSERT OR IGNORE INTO court_awards_v1 (username,first_win) SELECT username,run FROM court_runs_v1 WHERE defeated=1 AND '+eligible)
    ]);
    return profile(run);
  }
  if(!session.defeated)return fail('等待女王战果同步',409);
  if(!Number.isInteger(data.seconds)||data.seconds<1||data.seconds>451||data.seconds*1000>elapsed+2000)return fail('行动用时不符');
  if(typeof data.charm!=='boolean'||typeof data.memorial!=='boolean')return fail('无效战利品');
  if(p.revision<=session.revision||p.raids<=session.raids||p.kills<=session.kills||p.extracts<=session.extracts)return fail('等待撤离战果同步',409);
  // D1 serializes this batch. Allot the first free serial inside the guarded
  // update, never in JS. A replay cannot add a different reward to a spent run.
  const q='UPDATE court_awards_v1 SET charm=MAX(charm,?),edition=CASE WHEN ?=1 AND edition IS NULL THEN ('+editionSQL+') ELSE edition END WHERE username=? AND EXISTS(SELECT 1 FROM court_runs_v1 WHERE defeated=1 AND '+eligible+')';
  await db.batch([
    db.prepare(q).bind(+data.charm,+data.memorial,user,user,run,token,p.revision),
    bind('UPDATE court_runs_v1 SET finished=1 WHERE defeated=1 AND '+eligible)
  ]);
  const done=await db.prepare('SELECT finished FROM court_runs_v1 WHERE username=? AND run=?').bind(user,run).first();
  if(!done?.finished)return fail('请重新确认云档',409);
  return profile(run);
}
