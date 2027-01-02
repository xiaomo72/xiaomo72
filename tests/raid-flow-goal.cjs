// Recompute an unobstructed path only when its true destination changes.
// BASE_ENGINE can reference a previous version to print equivalent before counts.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.env.BASE_ENGINE||'src/engine.js','utf8');
const source=src.slice(src.indexOf('  function findNearestFreeCell('),src.indexOf('  // 实体所在格'));
const run=vm.runInNewContext('const clamp=(n,l,h)=>Math.min(h,Math.max(l,n)),NAV_CELL=20,hasLineOfSight=()=>true;'+source+';computeFlowField');
const w=128,h=96,f={cols:w,rows:h,blocked:new Uint8Array(w*h),queue:new Int32Array(w*h),dist:new Int32Array(w*h),targetC:-1,targetR:-1};
let fills=0;f.dist.fill=function(n){fills++;return Int32Array.prototype.fill.call(this,n);};
f.blocked[50*w+40]=1;for(let i=0;i<60;i++)run(f,40*20+9,50*20+8,[]);
assert.notDeepEqual([f.targetC,f.targetR],[40,50]);assert.equal(f.dist[50*w+40],-1);
const stillFills=fills;run(f,45*20+9,50*20+8,[]);assert.equal(f.dist[50*w+45],0);
if(!process.env.BASE_ENGINE)assert.equal(stillFills,1);assert.equal(fills,stillFills+1);
console.log(JSON.stringify({checks:60,grid:w*h,fullPassesAtWall:stillFills,fullPassesAfterMove:fills}));
