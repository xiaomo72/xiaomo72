// 进度由存档战绩推导，老玩家的击败、撤离和图鉴记录直接生效。
const Honors = (() => {
  const goals=[
    ['return','远洋常客','成功撤离',100,'extracts'],
    ['hunt','清道夫','累计击败怪物',3000,'kills'],
    ['archive','海图编纂者','带回不同物品',30,'catalog'],
    ['gold','浮金航线','成功撤离且单局带回 200 万',20,'goldRuns'],
    ['keys','金库巡游','成功撤离局中累计开启保险柜',200,'locks'],
    ['duo','逆流双星','八人双排单局击败至少 3 名对手并撤离',15,'duoRuns'],
    ['dark','无光航道','高难单局亲手击败至少 20 只怪物并撤离',30,'darkRuns'],
    ['twins','双王落幕','高难同局亲手击败利维坦和隐藏首领并撤离',10,'doubleRuns'],
    ['tide','万潮归航','累计成功撤离',1000,'extracts',true],
    ['abyss','深渊裁决者','累计击败怪物',30000,'kills',true],
    ['crown','鲸渊无冕王','高难同局亲手击败双王并撤离',100,'doubleRuns',true],
  ].map(([id,name,text,need,key,top=false])=>({id,name,text,need,key,top}));
  function progress(save,g) {
    return g.key==='catalog' ? new Set(save.discovered||[]).size : Math.max(0,Number(save.stats?.[g.key])||0);
  }
  const earned=save=>goals.filter(g=>progress(save,g)>=g.need);
  function record(save,r) {
    if (!r.success) return;
    const add=(key,n=1)=>save.stats[key]=(save.stats[key]||0)+n;
    add('locks',r.searchedSafes||0);
    if(r.totalValue>=2000000) add('goldRuns');
    if(r.duo && r.frags>=3) add('duoRuns');
    if(r.diffDef?.id==='extreme'){
      if(r.kills>=20) add('darkRuns');
      if(r.ownBoss && r.ownSecret) add('doubleRuns');
    }
  }
  return {goals,progress,earned,record};
})();

// 上架只锁定指定的仓库实例，估值仍计入原资产。
const Cabinet = (() => {
  const placed=s=>s.stash.filter(i=>i.exhibited===true);
  function move(s,uid,on) {
    const it=s.stash.find(i=>i.uid===uid);
    if (!it || !LOOT_BY_ID[it.id] || !!it.exhibited===on) return '该物品已移动或售出';
    if (on && placed(s).length>=6) return '展柜已满，请先取回一件';
    if(on) it.exhibited=true;
    else delete it.exhibited;
    return '';
  }
  return {placed,move};
})();
