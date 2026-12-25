// Private binding only. Inputs describe controls, never state changes, position, loot or currency.
import {makeSimulation} from './feiyue-simulation.mjs';
const integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const lim=[[0,2047],[0,1],[0,3],[-1000,1000],[-1000,1000],[-1000,1000],[-1000,1000],[-3142,3142],[-4000,3142],[0,1],[0,1]];
const pad=s=>Array.isArray(s)&&s.length===lim.length&&s.every((v,i)=>integer(v,...lim[i]))&&(s[8]===-4000||s[8]>=-3142);
const uid=s=>typeof s==='string'&&s.length>=1&&s.length<=128;
const flag=x=>typeof x==='boolean';
function argsValid(id,a){if(!Array.isArray(a))return false;
 if([0,1,2,4,7,14,15].includes(id))return !a.length;
 if(id===3)return a.length===1&&integer(a[0],0,2);
 if(id===5||id===6)return a.length<=1&&(!a.length||integer(a[0],0,2147483647)||['key','touch','button','action','click','tap','pointer','mobile','search'].includes(a[0]));
 if(id===8)return a.length>=2&&a.length<=3&&uid(a[0])&&uid(a[1])&&(a.length<3||flag(a[2]));
 if(id===9||id===12)return a.length===1&&uid(a[0]);
 if(id===10||id===11)return a.length>=2&&a.length<=(id===11?3:2)&&uid(a[0])&&a.slice(1).every(flag);
 return id===13&&a.length===1&&['court','lower'].includes(a[0]);
}
export function replayTape({profile,config},encoded,elapsed=900000){
 if(typeof encoded!=='string'||!encoded.length||encoded.length>1800000)throw Error('invalid input tape');
 const tape=JSON.parse(encoded);
 if(!tape||tape.v!==1||!Array.isArray(tape.ops)||!integer(tape.ops.length,1,32000)||!integer(tape.t,1,14402)||tape.t>elapsed*30/1000+61)throw Error('invalid duration');
 let ticks=0,actions=0,burst=0;
 for(const row of tape.ops){
  if(!Array.isArray(row))throw Error('invalid input row');
  if(row[0]===0&&row.length===3&&integer(row[1],1,14402)&&pad(row[2])){ticks+=row[1];burst=0;}
  else if(row[0]===1&&row.length===4&&integer(row[1],0,15)&&argsValid(row[1],row[2])&&pad(row[3])){actions++;burst++;if(burst>64)throw Error('excess actions');}
  else throw Error('invalid controls');
  if(ticks>tape.t||actions>16000)throw Error('excess input');
 }
 if(ticks!==tape.t)throw Error('incomplete input');
 const sim=makeSimulation(profile,config);
 for(const row of tape.ops){
  if(sim.inspect().verdict)break;
  if(row[0]===1)sim.command(row[1],row[2],row[3]);else for(let i=0;i<row[1];i++)sim.step(row[2]);
 }
 return sim.inspect();
}
// Each independent run is replayed inside a private SQLite-backed object. Ordinary
// Free Worker invocations have a much smaller CPU allowance than a full game replay.
export class PalaceReplay {
 constructor(state,env){this.state=state;}
 async fetch(request){
 if(request.method!=='POST'||new URL(request.url).pathname!=='/verify')return new Response(null,{status:404});
 const data=await request.json().catch(()=>null);
 if(!data||!data.context||data.context.config?.mapId!=='moon_palace'||data.seed!==data.context.config?.raidSeed)return new Response(null,{status:422});
 try{
 const state=replayTape(data.context,data.evidence,data.elapsed);
 const v=state.verdict;
 if(v?.extracted!==true||v.bossDefeated!==true)return Response.json({ok:false},{status:422});
 return Response.json({...v,account:data.account,run:data.run,seed:data.seed});
 }catch{return Response.json({ok:false},{status:422});}
}
}
export default {async fetch(request,env){
 if(request.method!=='POST'||new URL(request.url).pathname!=='/verify')return new Response(null,{status:404});
 const run=request.headers.get('x-palace-run');
 if(!run||!/^[A-Za-z0-9_-]{12,120}$/.test(run)||!env?.PALACE_REPLAY)return new Response(null,{status:503});
 return env.PALACE_REPLAY.get(env.PALACE_REPLAY.idFromName(run)).fetch(request);
}};
