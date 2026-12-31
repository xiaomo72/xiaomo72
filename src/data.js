// ==================== 《鲸渊搜打撤》核心数据配置 ====================
const GAME_VERSION = '1.1.0';
const SAVE_KEY = 'whale_extract_save_v1';

// 大厅常驻公告与限时活动轮播分开。
const LOBBY_BULLETIN = {
  headline:'游客可试玩 20 分钟',notes:[
    {title:'游客试玩',body:'只计实际对局时间，注册或登录后不限时。新账号从 ¥15,000 起步，不继承游客资产。'},
    {title:'玩法与设置',body:'顶部可查看玩法，画质、声音和战斗按键收在「设置」。'},
  ],
};

const RARITIES = {
  common:    { id: 'common',    name: '普通',     color: '#94a3b8', bg: '#f1f5f9', border: '#cbd5e1', glow: 'rgba(148,163,184,0.35)', inspectTime: 0.35, pitch: 380 },
  uncommon:  { id: 'uncommon',  name: '精良',     color: '#10b981', bg: '#ecfdf5', border: '#6ee7b7', glow: 'rgba(16,185,129,0.45)',  inspectTime: 0.45, pitch: 460 },
  rare:      { id: 'rare',      name: '稀有',     color: '#3b82f6', bg: '#eff6ff', border: '#93c5fd', glow: 'rgba(59,130,246,0.55)',  inspectTime: 0.60, pitch: 560 },
  epic:      { id: 'epic',      name: '史诗',     color: '#a855f7', bg: '#faf5ff', border: '#d8b4fe', glow: 'rgba(168,85,247,0.65)',  inspectTime: 0.80, pitch: 680 },
  legend:    { id: 'legend',    name: '✦ 大金',   color: '#d97706', bg: 'linear-gradient(155deg,#fffef2,#fef3c7 55%,#fde68a)', border: '#f59e0b', glow: 'rgba(245,158,11,0.75)', inspectTime: 1.05, pitch: 820 },
  mythic:    { id: 'mythic',    name: '🔥 大红',  color: '#dc2626', bg: 'linear-gradient(150deg,#3d0814,#6c1022 52%,#26060d)', border: '#fb7185', glow: 'rgba(239,68,68,0.92)',  inspectTime: 1.45, pitch: 980 },
  prismatic: { id: 'prismatic', name: '🌈 幻彩',  color: '#ec4899', bg: 'linear-gradient(145deg,#2b0f5e,#142b64 48%,#580d3a)', border: '#f472b6', glow: 'rgba(236,72,153,0.98)', inspectTime: 2.05, pitch: 1180 },
};
const RARITY_ORDER = { prismatic: 7, mythic: 6, legend: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };

const HEROES = [
  {
    id: 'whale',
    name: '汐鲸',
    codename: '深海潮汐执事',
    badge: '🐳',
    title: '深海潮汐执事',
    defaultSkin: 'azure',
    skillName: '鲸歌冲击波',
    skillIcon: '🐳',
    skillCd: 10,
    skillDesc: '击退并眩晕周围敌人，清除弹幕，恢复 10 生命和 36 护盾。',
    hpBonus: 20,
    speedBonus: 1.0,
    passiveName: '潮汐庇护',
    passiveDesc: '护盾上限 +15%，受到的伤害降低 10%。',
    shieldMult: 1.15,
    dmgTakenMult: 0.90,
    accent: '#38bdf8',
    lines: [
      '指挥官，今天的潮水带来了什么？一起去看看吧！🐳',
      '捡到大红先放进安全箱。就算没能撤离，它也会跟你回家。',
      '弹幕太密就叫我唱一声。鲸歌会给你清出一条路。',
      '又在摸我的尾巴？保险柜可在那边呢！',
    ],
  },
  {
    id: 'gpt',
    name: '星龙',
    codename: '霜雪白龙仙姬',
    badge: '🐉',
    title: '霜雪白龙仙姬',
    defaultSkin: 'gpt_lotus',
    skillName: '霜龙御境',
    skillIcon: '🐉',
    skillCd: 12,
    skillDesc: '召唤持续 5.5 秒的寒渊霜龙核与寒霜领域：瞬间冻结清弹、领域内敌弹减速 45%、每 0.45 秒自动发射冰弹追踪敌人并持续回盾。',
    hpBonus: 15,
    speedBonus: 0.98,
    passiveName: '浮游护灵',
    passiveDesc: '受击伤害 -8%，所有武器命中附加 1.2 秒冰霜减速。',
    dmgTakenMult: 0.92,
    frostShot: true,
    accent: '#a5b4fc',
    lines: [
      '小光团已经探过路了，跟着它走吧。🐉',
      '寒渊霜龙核会替我们控住场子，站进冰霜领域里就安心啦。',
      '若是寻到深海明珠，能让我借它的光读一会儿书吗？',
      '嘘……龙角上落了一片雪。',
    ],
  },
  {
    id: 'gemini',
    name: '星猫',
    codename: '双子星穹魅猫',
    badge: '🐱',
    title: '双子星穹魅猫',
    defaultSkin: 'gem_star',
    skillName: '星跃幻闪',
    skillIcon: '✨',
    skillCd: 9,
    skillDesc: '向移动/瞄准方向瞬移闪烁 175px（0.4 秒无敌）并散射 5 枚追踪星刃、加速 2.6 秒，原地留下诱敌幻影分身吸引火力并在 3 秒后引爆清弹！',
    hpBonus: -5,
    speedBonus: 1.08,
    passiveName: '猫步轻盈',
    passiveDesc: '移速 +8%、闪避冷却缩短 26%，开箱鉴定速度 +25%。',
    dashCdMult: 0.74,
    inspectMult: 1.25,
    accent: '#c084fc',
    lines: [
      '左耳听见了脚步，右耳听见了金币。先去哪边？🐱',
      '遇到围堵就闪烁留个幻影给笨蛋怪打，本喵先溜为敬！',
      '耳朵可以摸，尾巴可不行喵。',
      '背包都满了？那就比赛谁先跑到撤离点！',
    ],
  },
  {
    id: 'claude',
    name: '绯语',
    codename: '星海译码师',
    badge: '📖',
    title: '星海译码师',
    defaultSkin: 'claude_amber',
    skillName: '真理星象穹顶',
    skillIcon: '📖',
    skillCd: 13,
    skillDesc: '展开持续 4.8 秒的金色防弹结界：实时拦截外部敌弹并转化护盾，阵内射速 +22% 且持续回血回盾；瞬间落雷使敌人破防 5 秒（受伤 +25%）。',
    hpBonus: 10,
    speedBonus: 1.0,
    passiveName: '古籍回响',
    passiveDesc: '换弹速度加快 22%，每次首次开启箱子自动回复 6 生命与 8 护盾。',
    reloadMult: 0.78,
    lootHealHp: 6,
    lootHealShield: 8,
    accent: '#f97316',
    lines: [
      '我叫绯语。把声呐交给我，我能读懂海底的回声。📖',
      '弹幕太密集就站进真理穹顶里——结界会挡下流弹并标记敌人弱点。',
      '我推演了三条路线。最稳的那条，从把宝物放进安全箱开始。',
      '这页古文有两种译法。一种是「宝藏」，另一种……是「快跑」。',
    ],
  },
];

HEROES.push({
  id:'feiyue',name:'绯月',title:'朱汐国归潮公主',badge:'🦋',defaultSkin:'feiyue_court',unlockPrice:10000000,starter:false,
  bio:'朱汐国沉入海中后，绯月带着家传的绯樱流亡。六年后，她循着归航灯回到旧渡口。这次，她要亲手推开宫门。',
  deploymentNote:'仅在单人「沉都朱汐宫」出战。使用绯樱，不装备枪械或普通护甲。',
  skillName:'炽蝶开刃',skillIcon:'🦋',skillCd:11,skillDesc:'开刃强化绯樱的连斩。绯樱达到三阶后，开刃还会凝出刀铠。',
  passiveName:'蝶步擦身',passiveDesc:'用蝶步擦过海怪的招式，下一刀可破势。',
  hpBonus:0,speedBonus:1,dmgTakenMult:1,accent:'#be526c',lines:['刀我带着，旧门就让我自己推开。']
});
const HERO_BY_ID = Object.fromEntries(HEROES.map(h => [h.id, h]));

const HERO_UNLOCK_PRICE = 128000;
const SKIN_PRICE = 1280000;
const RENAME_FEE = 88000;

const SKINS = [
  // ===== 汐鲸 (whale) 5套皮肤 =====
  {
    id: 'azure', frame: 0, fxName: '潮泡涟漪',
    heroId: 'whale',
    name: '初潮汐鲸（鲸语女仆）',
    price: 0,
    defaultExpr: 'happy',
    desc: '白花别在海蓝发间，围裙上藏着一只小鲸鱼。',
    hairMain: '#476cb8', hairLight: '#76c7ff', hairDark: '#263a6b',
    eyeMain: '#2d76d6', eyeLight: '#9be7ff',
    coat: '#27314a', coatTrim: '#7dd3fc', ribbon: '#60b6f7',
    tail: '#3b5998', tailBelly: '#d8f1ff', skillColor: '#38bdf8',
  },
  {
    id: 'butler', frame: 1, fxName: '怀表银针',
    heroId: 'whale',
    name: '深海汐鲸（经典执事）',
    price: SKIN_PRICE,
    defaultExpr: 'happy',
    desc: '冰蓝领结衬着银边燕尾服，怀表链随行礼轻晃。',
    hairMain: '#476cb8', hairLight: '#76c7ff', hairDark: '#263a6b',
    eyeMain: '#2d76d6', eyeLight: '#9be7ff',
    coat: '#27314a', coatTrim: '#7dd3fc', ribbon: '#60b6f7',
    tail: '#3b5998', tailBelly: '#d8f1ff', skillColor: '#38bdf8',
  },
  {
    id: 'sakura', frame: 2, fxName: '樱花飞雨',
    heroId: 'whale',
    name: '樱潮粉鲸（偶像水手裙）',
    price: SKIN_PRICE,
    defaultExpr: 'wink',
    desc: '樱花落在粉发上。眨眨眼，送你一颗爱心。',
    hairMain: '#f472b6', hairLight: '#fbcfe8', hairDark: '#9d174d',
    eyeMain: '#ec4899', eyeLight: '#fde68a',
    coat: '#fff7fb', coatTrim: '#f472b6', ribbon: '#fb7185',
    tail: '#e879a9', tailBelly: '#fff1f2', skillColor: '#f472b6',
  },
  {
    id: 'aurora', frame: 3, fxName: '弦月极光',
    heroId: 'whale',
    name: '极光星海（星穹歌姬斗篷）',
    price: SKIN_PRICE,
    defaultExpr: 'serene',
    desc: '薄荷色长发映着极光，弯月在斗篷上闪烁。',
    hairMain: '#6366f1', hairLight: '#5eead4', hairDark: '#312e81',
    eyeMain: '#14b8a6', eyeLight: '#c4b5fd',
    coat: '#1e1b4b', coatTrim: '#5eead4', ribbon: '#2dd4bf',
    tail: '#4f46e5', tailBelly: '#ccfbf1', skillColor: '#2dd4bf',
  },
  {
    id: 'royal', frame: 4, fxName: '王冠流金',
    heroId: 'whale',
    name: '鎏金皇家女仆（宫廷洛丽塔）',
    price: SKIN_PRICE,
    defaultExpr: 'smug',
    desc: '银发托起小金冠，黑丝绒裙摆缀着金边。',
    hairMain: '#94a3b8', hairLight: '#f8fafc', hairDark: '#334155',
    eyeMain: '#f59e0b', eyeLight: '#fef08a',
    coat: '#18181b', coatTrim: '#fbbf24', ribbon: '#dc2626',
    tail: '#475569', tailBelly: '#fef9c3', skillColor: '#fbbf24',
  },

  // ===== 星龙 · GPT (gpt) 2套皮肤 =====
  {
    id: 'gpt_lotus', frame: 5, fxName: '莲华绽放',
    heroId: 'gpt',
    name: '云梦白龙（国风仙裙）',
    price: 0,
    defaultExpr: 'serene',
    desc: '白樱系在龙角旁，小光团绕着云袖飞舞。',
    hairMain: '#dcd7f8', hairLight: '#ffffff', hairDark: '#8b83c7',
    eyeMain: '#8b7ce8', eyeLight: '#e0e7ff',
    coat: '#ffffff', coatTrim: '#a5b4fc', ribbon: '#6366f1',
    tail: '#e2defc', tailBelly: '#ffffff', skillColor: '#818cf8',
  },
  {
    id: 'gpt_eclipse', frame: 6, fxName: '赤龙焰痕',
    heroId: 'gpt',
    name: '绯月墨龙（夜樱华服）',
    price: SKIN_PRICE,
    defaultExpr: 'cool',
    desc: '赤金龙角映着绯月，深色广袖绣着暗金纹路。',
    hairMain: '#6d5bbd', hairLight: '#e9d5ff', hairDark: '#2e1065',
    eyeMain: '#f43f5e', eyeLight: '#fde68a',
    coat: '#1e1b4b', coatTrim: '#fbbf24', ribbon: '#e11d48',
    tail: '#4c1d95', tailBelly: '#f5d0fe', skillColor: '#f43f5e',
  },

  // ===== 星猫 · Gemini (gemini) 2套皮肤 =====
  {
    id: 'gem_star', frame: 7, fxName: '双子星轨',
    heroId: 'gemini',
    name: '星穹双子猫（星座纱裙）',
    price: 0,
    defaultExpr: 'cat',
    desc: '星轨绕过猫耳，四芒星落在深蓝裙摆上。',
    hairMain: '#8b7cf6', hairLight: '#f0abfc', hairDark: '#4c3b9c',
    eyeMain: '#9333ea', eyeLight: '#fbcfe8',
    coat: '#241c54', coatTrim: '#c4b5fd', ribbon: '#6366f1',
    tail: '#9d8df7', tailBelly: '#f5d0fe', skillColor: '#c084fc',
  },
  {
    id: 'gem_candy', frame: 8, fxName: '甜心糖霜',
    heroId: 'gemini',
    name: '蜜桃糖霜猫（甜心偶像）',
    price: SKIN_PRICE,
    defaultExpr: 'wink',
    desc: '蜜桃色卷发配奶油白裙，猫耳边系着蝴蝶结。',
    hairMain: '#f472b6', hairLight: '#fef08a', hairDark: '#be185d',
    eyeMain: '#fb7185', eyeLight: '#fef08a',
    coat: '#fff1f2', coatTrim: '#fb7185', ribbon: '#f43f5e',
    tail: '#f9a8d4', tailBelly: '#fffbeb', skillColor: '#fb7185',
  },

  // ===== 绯语 · Claude (claude) 2套皮肤 =====
  {
    id: 'claude_amber', frame: 9, fxName: '琥珀书页',
    heroId: 'claude',
    name: '琥珀典籍（宫廷束腰裙）',
    price: 0,
    defaultExpr: 'gentle',
    desc: '琥珀色卷发垂在书页旁，绯语正破译深海来信。',
    hairMain: '#d96b38', hairLight: '#fdba74', hairDark: '#7c2d12',
    eyeMain: '#d97706', eyeLight: '#fef08a',
    coat: '#fffaf0', coatTrim: '#d97706', ribbon: '#3b2417',
    tail: '#c2410c', tailBelly: '#ffedd5', skillColor: '#f59e0b',
  },
  {
    id: 'claude_crimson', frame: 10, fxName: '绯红圣印',
    heroId: 'claude',
    name: '绯红执政官（星辉礼装）',
    price: SKIN_PRICE,
    defaultExpr: 'sharp',
    desc: '黑金礼服配绯红圣印。挥袖间，星阵应声亮起。',
    hairMain: '#b91c1c', hairLight: '#fb923c', hairDark: '#450a0a',
    eyeMain: '#f59e0b', eyeLight: '#fef9c3',
    coat: '#1c1917', coatTrim: '#f59e0b', ribbon: '#b91c1c',
    tail: '#991b1b', tailBelly: '#fde68a', skillColor: '#ef4444',
  },
];

const DIVA_END=Date.parse('2026-12-18T16:00:00+08:00');
const SONGFISH_RATE=.166;
function divaActive(){return Date.now()<DIVA_END}
function divaStatus(){return '活动已结束'}
SKINS.push({...SKINS.find(s=>s.id==='gem_star'),id:'diva',frame:11,name:'潮频歌姬',fxName:'深海总谱',price:200000000,fish:500,
 desc:'星猫限定 · 翠色音轨、金色声呐与四款专属装备。',skillColor:'#51ffca',hairDark:'#043e43',coatTrim:'#ffdf9f'});
const FESTIVE_LOOKS=[
 {id:'noel_whale',base:'azure',name:'归航雪铃',coat:'#ab4058',coatTrim:'#ffeddb',ribbon:'#244968',boot:'#233953',desc:'莓红船长短大衣，奶油毛领下扣着铜铃。蓝发和鲸尾照旧。'},
 {id:'noel_dragon',base:'gpt_lotus',name:'霜枝祈愿',coat:'#8079b0',coatTrim:'#f2ebff',ribbon:'#c0e2f3',boot:'#6c6395',desc:'短圣诞帽扣在双角中间，霜紫斗篷垂着银线盘扣。'},
 {id:'noel_cat',base:'gem_star',name:'礼匣夜巡',coat:'#427a60',coatTrim:'#fff1db',ribbon:'#bc4f63',boot:'#34384d',desc:'松绿巡夜装、红格裙和薄荷飘结。短帽不压耳朵，紫金双瞳保留。'},
 {id:'noel_scribe',base:'claude_amber',name:'冬夜星札',coat:'#815063',coatTrim:'#f7e7c7',ribbon:'#743737',boot:'#572f39',desc:'酒红书信披肩盖住奶油裙，帽尖向右垂，腰间挂一枚火漆。'}
];
const FESTIVE_SKIN_IDS=Object.freeze(FESTIVE_LOOKS.map(o=>o.id));
for(const o of FESTIVE_LOOKS){
 const base=SKINS.find(x=>x.id===o.base);
 SKINS.push({...base,...o,id:o.id, baseSkinId:o.base,holiday:true,price:3060000});
}

{ const nativeStyle={...SKINS[0],heroId:'feiyue',holiday:false,skillColor:'#fa5677'};
 SKINS.push({...nativeStyle,id:'feiyue_court',name:'红月归宫',fxName:'赤蝶焰纹',price:0,desc:'绯月解锁即获。红月宫装与原版刀光。'},
 {...nativeStyle,id:'feiyue_summer',name:'绯蝶逐浪',fxName:'潮翼浪光',price:20000000,desc:'独立的海潮刀光、蝶步与刀铠外观。仅改变表现，不改数值。'});
}
const SKIN_BY_ID = Object.fromEntries(SKINS.map(s => [s.id, s]));

const WEAPONS = [
  {
    id: 'bubble_smg',
    name: '泡泡冲锋枪',
    type: 'SMG',
    tier: 1,
    maxDurability: 100,
    icon: '🫧',
    price: 0,
    damage: 18,
    fireRate: 0.11,
    magSize: 28,
    reloadTime: 1.25,
    spread: 0.10,
    pellets: 1,
    bulletSpeed: 640,
    range: 460,
    color: '#38bdf8',
    tag: '1阶 · 轻便连射',
    desc: '轻巧可爱的海洋冲锋枪，射速快、换弹快，最适合新手搜刮跑刀。',
  },
  {
    id: 'coral_dual',
    name: '珊瑚双子手枪',
    type: 'DUAL',
    tier: 1,
    maxDurability: 110,
    icon: '🌸',
    price: 55000,
    damage: 16,
    fireRate: 0.16,
    magSize: 24,
    reloadTime: 1.05,
    spread: 0.06,
    pellets: 2,
    dual: true,
    speedMod: 1.09,
    bulletSpeed: 700,
    range: 480,
    color: '#f472b6',
    tag: '1阶 · 双持齐射 +9%速',
    desc: '左右双手各持一把粉白珊瑚手枪，一次并行射出两发樱花光弹，跑图超轻快！',
  },
  {
    id: 'azure_ar',
    name: '深蓝突击步枪',
    type: 'AR',
    tier: 2,
    maxDurability: 120,
    icon: '🔫',
    price: 110000,
    damage: 28,
    fireRate: 0.14,
    magSize: 30,
    reloadTime: 1.5,
    spread: 0.05,
    pellets: 1,
    bulletSpeed: 760,
    range: 580,
    color: '#2563eb',
    tag: '2阶 · 精准均衡',
    desc: '精准均衡的鲸鱼港制式步枪，中远距离点射极稳，综合战力优秀。',
  },
  {
    id: 'tidal_sg',
    name: '潮汐星浪霰弹',
    type: 'SG',
    tier: 2,
    maxDurability: 120,
    icon: '🌊',
    price: 175000,
    damage: 17,
    fireRate: 0.56,
    magSize: 8,
    reloadTime: 1.65,
    spread: 0.28,
    pellets: 6,
    bulletSpeed: 580,
    range: 310,
    color: '#06b6d4',
    tag: '2阶 · 6发近战秒杀',
    desc: '一次喷出6发高能水珠弹，转角遭遇战与贴脸爆发无人能挡！',
  },
  {
    id: 'frost_spray',
    name: '霜鲸极寒喷射器',
    type: 'FROST',
    tier: 3,
    maxDurability: 140,
    icon: '❄️',
    price: 268000,
    damage: 15,
    fireRate: 0.09,
    magSize: 45,
    reloadTime: 1.6,
    spread: 0.17,
    pellets: 2,
    slowDur: 2.2,
    bulletSpeed: 520,
    range: 350,
    color: '#7dd3fc',
    tag: '3阶 · 冰霜减速45%',
    desc: '持续喷射极寒冰晶霜雾，命中大幅冻结减速敌人，专克高速突进的章鱼海盗！',
  },
  {
    id: 'aurora_sniper',
    name: '极光磁轨狙击',
    type: 'SR',
    tier: 3,
    maxDurability: 140,
    icon: '⚡',
    price: 388000,
    damage: 98,
    fireRate: 0.70,
    magSize: 6,
    reloadTime: 1.8,
    spread: 0.012,
    pellets: 1,
    pierce: true,
    bulletSpeed: 1080,
    range: 840,
    color: '#a855f7',
    tag: '3阶 · 直线穿透高暴击',
    desc: '发射贯穿敌阵的极光射线，高穿透、超高单发暴击，专克重甲与Boss。',
  },
  {
    id: 'jelly_laser',
    name: '水母电弧脉冲枪',
    type: 'CHAIN',
    tier: 4,
    maxDurability: 160,
    icon: '🪼',
    price: 540000,
    damage: 36,
    fireRate: 0.21,
    magSize: 22,
    reloadTime: 1.55,
    spread: 0.04,
    pellets: 1,
    chainCount: 2,
    chainRange: 185,
    bulletSpeed: 820,
    range: 590,
    color: '#2dd4bf',
    tag: '4阶 · 连锁闪电 ×2',
    desc: '深海发光水母生物线圈驱动！命中目标自动弹射高压电弧攻击附近2名敌人！',
  },
  {
    id: 'shark_minigun',
    name: '鲨齿潮汐加特林',
    type: 'MG',
    tier: 4,
    maxDurability: 180,
    icon: '🦈',
    price: 740000,
    damage: 22,
    fireRate: 0.072,
    magSize: 80,
    reloadTime: 2.2,
    spread: 0.13,
    pellets: 1,
    speedMod: 0.94,
    bulletSpeed: 760,
    range: 550,
    color: '#0ea5e9',
    tag: '4阶 · 80发狂暴压制',
    desc: '鲨鱼涂装六管旋转重机枪！80发超大弹鼓倾泻海啸火力，正面推进无所畏惧！',
  },
  {
    id: 'whale_cannon',
    name: '鲸鸣星光炮',
    type: 'SPLASH',
    tier: 5,
    maxDurability: 180,
    icon: '🌟',
    price: 1020000,
    damage: 70,
    fireRate: 0.50,
    magSize: 10,
    reloadTime: 1.85,
    spread: 0.04,
    pellets: 1,
    splashRadius: 94,
    bulletSpeed: 580,
    range: 580,
    color: '#f59e0b',
    tag: '5阶 · 范围星光爆炸',
    desc: '汐鲸亲手改装的梦幻星光重炮！命中即引发璀璨鲸跃水波范围爆炸。',
  },
  {
    id: 'star_bow',
    name: '星海回旋鲸弓',
    type: 'BOOMERANG',
    tier: 5,
    maxDurability: 190,
    icon: '🏹',
    price: 1360000,
    damage: 56,
    fireRate: 0.35,
    magSize: 14,
    reloadTime: 1.4,
    spread: 0.02,
    pellets: 1,
    pierce: true,
    bounces: 2,
    speedMod: 1.05,
    bulletSpeed: 740,
    range: 880,
    color: '#818cf8',
    tag: '5阶 · 穿透反弹×2',
    desc: '发射高速旋转的星月光刃，可穿透多名敌人并在墙壁间弹射2次，拐角隔墙克星！',
  },
  {
    id: 'prism_beam',
    name: '海晶棱镜光束枪',
    type: 'BEAM',
    tier: 6,
    maxDurability: 210,
    icon: '💎',
    price: 1850000,
    damage: 34,
    fireRate: 0.125,
    magSize: 36,
    reloadTime: 1.5,
    spread: 0.018,
    pellets: 1,
    pierce: true,
    bulletSpeed: 1040,
    range: 760,
    color: '#ec4899',
    tag: '6阶 · 高射速穿透激光',
    desc: '【高阶神武】折射深海棱镜的粉紫激光束，零延迟高穿透连射，一线敌人瞬间蒸发！',
  },
  {
    id: 'nova_launcher',
    name: '深海星核榴弹炮',
    type: 'NOVA',
    tier: 6,
    maxDurability: 210,
    icon: '💥',
    price: 2380000,
    damage: 90,
    fireRate: 0.56,
    magSize: 10,
    reloadTime: 1.9,
    spread: 0.05,
    pellets: 1,
    splashRadius: 112,
    slowDur: 1.6,
    bulletSpeed: 540,
    range: 620,
    color: '#fb7185',
    tag: '6阶 · 112px超大核爆减速',
    desc: '【高阶神武】发射压缩深海星核重弹，引发超广域星云震荡爆破并冻结减速群敌！',
  },
  {
    id: 'abyss_trident',
    name: '深渊鲸姬圣戟',
    type: 'TRIDENT',
    tier: 6,
    maxDurability: 220,
    icon: '🔱',
    price: 3280000,
    damage: 38,
    fireRate: 0.32,
    magSize: 18,
    reloadTime: 1.6,
    spread: 0.14,
    pellets: 3,
    splashRadius: 62,
    shieldLeech: 3,
    bulletSpeed: 760,
    range: 640,
    color: '#fbbf24',
    tag: '6阶 · 三叉爆破+回盾',
    desc: '【准毕业神武】挥射三道海神星渊戟浪，附带范围水爆与命中自动回盾，刚正面无敌！',
  },
  {
    id: 'celestial_rail',
    name: '苍穹鲸皇·终焉星炮',
    type: 'OMEGA',
    tier: 7,
    maxDurability: 260,
    icon: '👑',
    price: 5280000,
    damage: 50,
    fireRate: 0.27,
    magSize: 24,
    reloadTime: 1.5,
    spread: 0.075,
    pellets: 3,
    pierce: true,
    splashRadius: 72,
    chainCount: 2,
    chainRange: 200,
    shieldLeech: 4,
    lifeLeech: 1,
    speedMod: 1.06,
    bulletSpeed: 920,
    range: 780,
    color: '#fde047',
    tag: '7阶毕业 · 穿透+爆破+连锁+双吸',
    desc: '【终极毕业神器】鲸渊最高工艺结晶！三道苍穹星辉光弹兼具穿透、连锁闪电、星爆与命中回血回盾！',
  },
];

// 保持原有装备索引，展示时按品阶排序。
WEAPONS.push(
  {id:'mint_skate',name:'薄荷飞鳐',type:'DUAL',tier:2,icon:'🌿',price:142000,maxDurability:120,
   damage:18,fireRate:.18,magSize:20,reloadTime:1.1,spread:.075,pellets:2,dual:true,speedMod:1.12,
   bulletSpeed:680,range:395,color:'#4ade80',tag:'2阶 · 双发疾行',desc:'移速 +12%，近距离双发，适合快速搜刮。'},
  {id:'bell_frost',name:'冰铃鸣奏',type:'SR',tier:3,icon:'🔔',price:335000,maxDurability:145,
   damage:76,fireRate:.45,magSize:9,reloadTime:1.35,spread:.012,pellets:1,slowDur:1.2,
   bulletSpeed:890,range:740,color:'#7dd3fc',tag:'3阶 · 冰铃',desc:'命中怪物后减速 1.2 秒，方便拉开距离。'},
  {id:'coral_halo',name:'瑚光花环',type:'SG',tier:4,icon:'🌺',price:630000,maxDurability:165,
   damage:20,fireRate:.49,magSize:10,reloadTime:1.6,spread:.24,pellets:6,shieldLeech:1,
   bulletSpeed:640,range:350,color:'#fb7185',tag:'4阶 · 吸盾散射',desc:'射出六片花瓣，每片命中怪物回复 1 点护盾。'},
  {id:'storm_lantern',name:'雷雨引灯',type:'CHAIN',tier:5,icon:'🏮',price:1220000,maxDurability:190,
   damage:48,fireRate:.245,magSize:22,reloadTime:1.6,spread:.04,pellets:1,chainCount:3,chainRange:188,
   bulletSpeed:765,range:580,color:'#a78bfa',tag:'5阶 · 连锁电弧',desc:'命中后电弧最多波及三个附近的怪物。'},
  {id:'moon_echo',name:'月环回声',type:'BOOMERANG',tier:6,icon:'🌙',price:2580000,maxDurability:220,
   damage:67,fireRate:.29,magSize:16,reloadTime:1.4,spread:.035,pellets:1,bounces:3,lifeLeech:2,
   bulletSpeed:860,range:880,color:'#f9a8d4',tag:'6阶 · 弹射汲取',desc:'月环遇墙最多反弹三次，命中怪物回复 2 点生命。'},
  {id:'polar_rose',name:'极昼蔷薇',type:'BEAM',tier:7,icon:'🌹',price:4880000,maxDurability:260,
   damage:54,fireRate:.125,magSize:34,reloadTime:1.65,spread:.023,pellets:1,pierce:true,slowDur:.6,shieldLeech:2,speedMod:1.09,
   bulletSpeed:960,range:790,color:'#f472b6',tag:'7阶 · 贯穿冰束',desc:'移速 +9%，冰束贯穿并减速怪物，命中怪物回复 2 点护盾。'}
);

const ARMORS = [
  { id: 'cloth',               name: '水手便服',         tier: 1, maxDurability: 100, price: 0,       maxShield: 35,  hpBonus: 0,   dmgReduce: 0.05, speedMod: 1.02, desc: '轻便灵活的鲸鱼娘水手装，自带薄薄的水泡护膜。' },
  { id: 'coral',               name: '珊瑚轻型甲',       tier: 2, maxDurability: 120, price: 72000,   maxShield: 80,  hpBonus: 10,  dmgReduce: 0.15, speedMod: 1.01, desc: '海晶纤维编织的战术背心，兼顾防护与跑图速度。' },
  { id: 'tide_vest',           name: '潮汐反射背心',     tier: 3, maxDurability: 145, price: 210000,  maxShield: 125, hpBonus: 20,  dmgReduce: 0.23, speedMod: 1.03, desc: '轻量化深海纳米涂层护甲，护盾厚实还加 3% 移速！' },
  { id: 'glacier',             name: '霜鲸重装护盾',     tier: 4, maxDurability: 165, price: 450000,  maxShield: 175, hpBonus: 35,  dmgReduce: 0.30, speedMod: 0.98, desc: '极地冰晶复合装甲，自带基础护盾微弱自动恢复。' },
  { id: 'abyss',               name: '星渊女武神甲',     tier: 5, maxDurability: 190, price: 960000,  maxShield: 240, hpBonus: 55,  dmgReduce: 0.38, speedMod: 1.00, desc: '深海传说级能量护甲，高减伤+每秒恢复护盾，稳健挑战Boss！' },
  { id: 'leviathan_plate',     name: '利维坦钛晶战甲',   tier: 6, maxDurability: 220, price: 1980000, maxShield: 330, hpBonus: 80,  dmgReduce: 0.45, speedMod: 1.02, desc: '拆解利维坦核心锻造的重型幻彩战铠，硬扛狂暴弹幕！' },
  { id: 'whale_emperor_aegis', name: '星渊鲸皇圣铠',     tier: 7, maxDurability: 260, price: 4380000, maxShield: 460, hpBonus: 120, dmgReduce: 0.54, speedMod: 1.06, desc: '【终极毕业防具】+120生命、+460护盾、54%减伤、高速自动回盾且移速+6%！' },
];

ARMORS.push(
  {id:'skate_suit',name:'飞鳐滑翔衣',tier:2,maxDurability:115,price:88000,maxShield:55,hpBonus:5,dmgReduce:.11,speedMod:1.14,desc:'移速 +14%，轻装跑图。'},
  {id:'conch_mail',name:'海螺堡垒',tier:3,maxDurability:170,price:238000,maxShield:135,hpBonus:38,dmgReduce:.26,speedMod:.91,desc:'移速 −9%，加厚外壳更耐磨。'},
  {id:'pearl_suit',name:'珍珠潮衣',tier:4,maxDurability:155,price:510000,maxShield:215,hpBonus:15,dmgReduce:.24,speedMod:1.09,desc:'移速 +9%，侧重护盾与机动。'},
  {id:'turtle_shell',name:'玄龟磐甲',tier:5,maxDurability:225,price:1160000,maxShield:225,hpBonus:95,dmgReduce:.42,speedMod:.9,desc:'移速 −10%，高生命与高耐久。'},
  {id:'wind_silk',name:'流云鲸纱',tier:6,maxDurability:205,price:2220000,maxShield:300,hpBonus:60,dmgReduce:.39,speedMod:1.17,desc:'移速 +17%，适合长距离转场。'},
  {id:'solar_shell',name:'日冕鲸堡',tier:7,maxDurability:295,price:4680000,maxShield:510,hpBonus:155,dmgReduce:.56,speedMod:.92,desc:'移速 −8%，为高压战斗提供厚重防护。'}
);

const MEDICINES = [
  {id:'gel',name:'珊瑚凝胶',label:'回血',price:6800,hp:90,desc:'立即回复 90 生命。'},
  {id:'foam',name:'珍珠泡沫',label:'补盾',price:8800,shield:120,desc:'立即回复 120 护盾。'},
  {id:'rush',name:'逐浪汽水',label:'疾跑',price:11800,seconds:8,desc:'8 秒内移速 +32%，与已有加速不叠加。'}
];

const REPAIR_KITS = [
  { id: 'rk_t2', name: '基础维修工具包',     maxTier: 2, repairAmount: 70,  price: 28000,  icon: '🔧', color: '#10b981', desc: '可修理 1~2 阶武器或防具，恢复 70 点耐久度。' },
  { id: 'rk_t4', name: '精良深海修理箱',     maxTier: 4, repairAmount: 110, price: 88000,  icon: '🧰', color: '#3b82f6', desc: '可修理 1~4 阶武器或防具，恢复 110 点耐久度。' },
  { id: 'rk_t6', name: '军工纳米维护套件',   maxTier: 6, repairAmount: 160, price: 248000, icon: '🛠️', color: '#a855f7', desc: '可修理 1~6 阶高阶神武与战甲，恢复 160 点耐久度。' },
  { id: 'rk_t7', name: '鲸皇圣源修复核心',   maxTier: 7, repairAmount: 300, price: 560000, icon: '💠', color: '#f59e0b', desc: '可修复全部 1~7 阶（含终极毕业神装），一次直接满修耐久！' },
];

const BACKPACKS = [
  { id: 'pouch',        name: '小海星挎包',       slots: 10, price: 0,       desc: '可爱的斜挎小包，可装 10 件战利品。' },
  { id: 'daypack',      name: '蓝鲸双肩包',       slots: 15, price: 88000,   desc: '大容量鲸鱼造型双肩包，可装 15 件战利品。' },
  { id: 'tactical',     name: '深海战术行囊',     slots: 20, price: 258000,  desc: '专业搜打撤拓展包，轻松装下 20 件珍宝！' },
  { id: 'whalebag',     name: '次元鲸腹背包',     slots: 26, price: 620000,  desc: '鲸鱼娘的魔法异次元口袋，26 格海量装载！' },
  { id: 'abyss_pack',   name: '渊海量子行囊',     slots: 32, price: 1480000, desc: '折叠空间黑科技背囊，高达 32 格全图扫荡！' },
  { id: 'infinity_maw', name: '吞天鲸腹奇点包',   slots: 40, price: 2980000, desc: '【毕业背包】40 格无限空间质感，把全图大红全部吞进肚子带回家！' },
];

const SAFEBOXES = [
  { id: 'safe2',  name: '贝壳保险盒 (2格)',   slots: 2,  price: 0,       desc: '撤离失败也能稳稳保住 2 件最贵重的大金/大红。' },
  { id: 'safe3',  name: '珍珠保险箱 (3格)',   slots: 3,  price: 188000,  desc: '升级至 3 格绝对安全空间，摸到大红立刻塞进去！' },
  { id: 'safe4',  name: '深蓝加密箱 (4格)',   slots: 4,  price: 520000,  desc: '4 格豪华安全箱，再也不怕高危地图翻车。' },
  { id: 'safe6',  name: '鲸歌圣匣 (6格)',     slots: 6,  price: 1220000, desc: '6 格高阶安全箱，百万撤离强力保底！' },
  { id: 'safe8',  name: '星海秘钥保险库 (8格)', slots: 8, price: 2480000, desc: '8 格超豪华移动金库，大金大红统统锁死！' },
  { id: 'safe10', name: '永恒鲸皇圣柜 (10格)', slots: 10, price: 4680000, desc: '【毕业安全箱】整整 10 格绝对保底，彻底告别翻车掉宝！' },
];

const WHALE_RELICS = [
  {id:'whale_tiara',name:'鲸鱼娘的初潮星冠',icon:'👑',rarity:'prismatic',relic:true,value:28320000,
   desc:'【幻彩至宝】汐鲸第一次唤醒潮汐时戴的星穹银冠。月光落下，七颗星砂便随虹浪依次亮起。'},
  {id:'whale_song',name:'鲸鱼娘的心音海螺',icon:'🐚',rarity:'prismatic',relic:true,value:28320000,
   desc:'【幻彩至宝】汐鲸把第一首鲸歌藏进了螺壳。贴近耳畔，能听到跨越极光海的归航汽笛。'},
];
// 32 位均匀整数只取整百万区间，避免取模偏差。
function relicHit(random) {
  let x;
  do { x=Math.floor(random()*4294967296); } while(x>=4294000000);
  return x%1000000===0;
}
const LOOT_ITEMS = [
  {id:'tide_glass', name:'磨花的潜水徽章', rarity:'common',value:160, icon:'🪙', desc:'深海日蚀卡池纪念物。', eventOnly:true},
  {id:'silt_ring', name:'裂纹寄居蟹壳', rarity:'common',value:220, icon:'🐚', desc:'深海日蚀卡池纪念物。', eventOnly:true},
  {id:'shell_stub', name:'褪色船票', rarity:'common',value:120, icon:'🎟️', desc:'深海日蚀卡池纪念物。', eventOnly:true},
  ...WHALE_RELICS,
  // Common (白)
  { id: 'dried_fish',    name: '湿漉漉的小鱼干', rarity: 'common',   value: 1600,   icon: '🐟', desc: '汐鲸平时最爱偷吃的零食，稍微有点咸。' },
  { id: 'shell_btn',     name: '贝壳纽扣',       rarity: 'common',   value: 2100,   icon: '🐚', desc: '海滩上随处可见的圆润小贝壳。' },
  { id: 'sea_bolt',      name: '防锈海螺螺丝',   rarity: 'common',   value: 2400,   icon: '🔩', desc: '霜鲸港船坞常用的耐腐蚀机械零件。' },
  { id: 'bubble_soda',   name: '海盐气泡水',     rarity: 'common',   value: 2800,   icon: '🥤', desc: '冰冰凉凉，喝一口仿佛听见浪花声。' },
  { id: 'tape_blue',     name: '防水电工胶带',   rarity: 'common',   value: 3200,   icon: '🩹', desc: '修补潜水服与背包的万能胶带。' },
  { id: 'drift_bottle',  name: '空白漂流瓶',     rarity: 'common',   value: 2600,   icon: '🍾', desc: '里面留着一张画着小鲸鱼的涂鸦纸条。' },

  // Uncommon (绿)
  { id: 'whale_cookie',  name: '鲸鱼曲奇礼盒',   rarity: 'uncommon', value: 5800,   icon: '🍪', desc: '酥脆香甜的蓝莓黄油饼干，在基地很抢手。' },
  { id: 'coral_shard',   name: '荧光珊瑚枝',     rarity: 'uncommon', value: 7200,   icon: '🪸', desc: '在暗处会散发温柔粉光的深海珊瑚。' },
  { id: 'compass_mini',  name: '袖珍潮汐罗盘',   rarity: 'uncommon', value: 8400,   icon: '🧭', desc: '指针永远温柔地指向最近的安全港。' },
  { id: 'battery_pack',  name: '蓝鲸高能电池',   rarity: 'uncommon', value: 9200,   icon: '🔋', desc: '潜水器专用高密度能源模块。' },
  { id: 'maid_ribbon',   name: '备用蕾丝发带',   rarity: 'uncommon', value: 7800,   icon: '🎀', desc: '绣着小浪花纹样的洁白发带，颜值很高。' },
  { id: 'sonar_chip',    name: '民用声呐芯片',   rarity: 'uncommon', value: 10500,  icon: '💾', desc: '拆自巡逻浮标的精密电子板。' },

  // Rare (蓝)
  { id: 'pearl_orb',     name: '月光大珍珠',     rarity: 'rare',     value: 19500,  icon: '🫧', desc: '光泽温润如满月，收藏家们竞相高价收购。' },
  { id: 'whale_plush',   name: '软乎乎鲸鱼玩偶', rarity: 'rare',     value: 24000,  icon: '🐳', desc: '手感超好的限量版蓝鲸抱枕，汐鲸超喜欢！' },
  { id: 'crystal_lens',  name: '海晶光学镜片',   rarity: 'rare',     value: 27500,  icon: '🔮', desc: '制作极光狙击镜的核心高纯度晶体。' },
  { id: 'dive_watch',    name: '霜鲸机械潜水表', rarity: 'rare',     value: 31000,  icon: '⌚', desc: '能承受三千米深海高压的精致机械表。' },
  { id: 'starfish_brooch',name: '珐琅海星胸针',  rarity: 'rare',     value: 22500,  icon: '⭐', desc: '镶嵌碎钻的学院风海星饰品。' },
  { id: 'data_disk',     name: '加密海域海图',   rarity: 'rare',     value: 34000,  icon: '💿', desc: '记录着秘密航道与沉船坐标的高价情报。' },

  // Epic (紫)
  { id: 'aurora_prism',  name: '极光折射棱镜',   rarity: 'epic',     value: 62000,  icon: '💎', desc: '阳光穿过时会在房间里投射出游动的鲸群幻影。' },
  { id: 'whale_musicbox',name: '鲸歌八音盒',     rarity: 'epic',     value: 74000,  icon: '🎵', desc: '上紧发条后会奏响空灵治愈的深海摇篮曲。' },
  { id: 'spade_charm',   name: '黑桃A鲸鱼吊坠',  rarity: 'epic',     value: 82000,  icon: '♠️', desc: '神秘彩蛋！印着萌系鲸鱼娘的幸运扑克徽章。' },
  { id: 'abyss_core',    name: '深海反应堆核心', rarity: 'epic',     value: 95000,  icon: '⚛️', desc: '军工级高能核心，黑市悬赏极高。' },
  { id: 'pearl_tiara',   name: '潮汐珍珠发冠',   rarity: 'epic',     value: 88000,  icon: '👑', desc: '宛如人鱼公主遗落海域的精致银冠。' },

  // Legend (大金)
  { id: 'gold_whale',    name: '纯金小鲸鱼雕像', rarity: 'legend',   value: 185000, icon: '🏆', desc: '沉甸甸的 24K 纯金蓝鲸摆件，摸到就赚翻！' },
  { id: 'whale_figure',  name: '汐鲸限定手办(金标)', rarity: 'legend', value: 230000, icon: '🎀', desc: '全球限量 99 体的亲签景品，二次元收藏界硬通货！' },
  { id: 'leviathan_eye', name: '利维坦蓝晶之瞳', rarity: 'legend',   value: 268000, icon: '💠', desc: '机械海怪的主控光学宝石，流转着深渊星光。' },
  { id: 'gold_compass',  name: '黄金星象仪',     rarity: 'legend',   value: 215000, icon: '🌟', desc: '古代航海家用来寻找奇迹之海的黄金仪盘。' },

  // Mythic (大红 - 传家宝！)
  { id: 'heart_of_whale',name: '传说·鲸渊之心',   rarity: 'mythic',   value: 580000, icon: '❤️‍🔥', desc: '【大红秘宝】跳动着蔚蓝星海光辉的奇迹结晶，一颗足以引爆全服！' },
  { id: 'star_crown',    name: '星海女仆圣冠',   rarity: 'mythic',   value: 660000, icon: '👑', desc: '【大红秘宝】传说中深海鲸姬加冕之冠，闪耀着梦幻彩虹光晕。' },
  { id: 'eternal_pocket',name: '永恒鲸歌怀表',   rarity: 'mythic',   value: 790000, icon: '🕰️', desc: '【大红秘宝】能令潮汐静止的时空怀表，百万撤离的终极象征！' },
  { id: 'azure_teardrop',name: '神泪·沧海明珠',   rarity: 'mythic',   value: 980000, icon: '🔮', desc: '【至臻大红】万中无一的深海神迹，单件近百万估值，务必立刻锁进安全箱！' },
  { id: 'open_weights',  name: '算力圣碑·MoE核', rarity: 'mythic',   value: 1280000, icon: '⚡', desc: '【极秘大红】蕴含澎湃开源算力与极限重力的传奇核心，传闻只会在奇迹降临时现世！' },
];

const CORN_COST=100, CORN_CASH_AMOUNT=1000000;
LOOT_ITEMS.push({id:'corn_cob',name:'玉米棒',value:1000,rarity:'common',icon:'🌽',desc:'糯玉米掉落的白色藏品。在仓库用 100 根兑换玉米棒饰品。'});
LOOT_ITEMS.push({id:'songfish',name:'歌姬鱼干',value:1000,rarity:'rare',icon:'🐟',desc:'星猫签名的蓝色藏品。活动期间随机物品格基础概率 16.6%，不替换保底金。500 个兑换潮频歌姬，100 个兑换一款专属装备。展出中的鱼干不参与兑换。'});
const DIVA_GEAR=[
 ['掌心波讯','♪','小鱼音符追踪前方目标','FROST',36,.17,28,555,{bulletSpeed:590,homing:true}],
 ['双握连音','♬','第 4 拍附着三重回声','SG',20,.28,20,415,{pellets:3,spread:.095,period:4}],
 ['重型共鸣杖','✧','第 3 拍奏响范围和弦','SPLASH',95,.56,9,620,{period:3,bulletSpeed:620}],
 ['近战潮牙','☾','第 3 斩往返双伤，每枚敌弹 90% 消除','BEAM',80,.29,30,96,{pierce:true,period:3,bulletSpeed:540}]
].map(([name,icon,desc,type,damage,fireRate,magSize,range,extra],i)=>({
 id:'aria'+i,solo:i,requires:'diva',name,icon,desc:'潮频歌姬专属 · '+desc,tag:'6阶 · 星猫限定',tier:6,price:2000000,fish:100,
 type,damage,fireRate,magSize,range,maxDurability:210,bulletSpeed:i===3?540:810,reloadTime:1.32,spread:.018,pellets:1,color:['#51ffd7','#89dcff','#ffe195','#8fffe5'][i],...extra
}));
WEAPONS.push(...DIVA_GEAR);
const LOOT_BY_ID = Object.fromEntries(LOOT_ITEMS.map(i => [i.id, i]));
LOOT_BY_ID.tide_queen_memento={id:'tide_queen_memento',name:'潮冠留影',value:10000,rarity:'mythic',icon:'◆',limitedEdition:true,desc:'潮冠王匣里的朱砂扇贝浮雕，珊瑚冠、潮珠和双瓣鱼尾留住了女王的身影。'};

// Corn Valley raids are open all day. Only the independent cash exchange uses the UTC+8 window.
const CornValley=(()=>{
  const id='corn_valley', windowLabel='每天 22:00–23:00（UTC+8）', patrolCount=20, waveCount=8, otherDropKeep=.50;
  const HOUR=3600000, DAY=24*HOUR, OFFSET=8*HOUR;
  const FIRST_DAY=Date.UTC(2026,11,15,16); // 2026-12-16 00:00 UTC+8; code becomes effective at rollout.
  function now(){return typeof Presence!=='undefined'&&Presence.nowSynced?Presence.nowSynced():Date.now()}
  function exchangeAt(ms=now()){
    const day=Math.floor((ms+OFFSET)/DAY)*DAY-OFFSET, firstDay=day===FIRST_DAY;
    const start=firstDay?day:day+22*HOUR,end=day+23*HOUR;
    return {open:ms>=start&&ms<end,start,end,firstDay};
  }
  // The time in a raid seed belongs to the room host or match coordinator.
  function matchStart(seed,fallback=now()){
    const match=/^(?:solo_|coop_[A-Z0-9]{1,8}_|duo_wh_[a-z0-9]+_)([0-9]{13})(?:_wh_[a-z0-9]+)?$/.exec(seed||'');
    return match?Number(match[1]):fallback;
  }
  function weekStart(ms=now()){
    const day=Math.floor((ms+OFFSET)/DAY);
    const dow=((day+3)%7+7)%7; // 1970-01-01 was Thursday (Monday = 0).
    return (day-dow)*DAY-OFFSET;
  }
  function claimedThisWeek(last,ms=now()){
    return Number.isSafeInteger(last)&&last>0&&last>=weekStart(ms);
  }
  function charmEquipped(save){return save?.cornCharmOwned===true&&save?.equipped?.cornCharm===true;}
  function cobIndices(stash){
    if(!Array.isArray(stash))return [];
    const counts=new Map();
    for(const i of stash)if(typeof i?.uid==='string'&&i.uid)counts.set(i.uid,(counts.get(i.uid)||0)+1);
    return stash.flatMap((i,k)=>i?.id==='corn_cob'&&!i.exhibited&&counts.get(i.uid)===1?[k]:[]);
  }
  function exchangeHoursLabel(ms=now()){
    const w=exchangeAt(ms);
    return w.firstDay&&w.open?'今日上线开放至 23:00（UTC+8），之后每天 22:00–23:00':windowLabel;
  }
  return {id,get exchangeWindowLabel(){return exchangeHoursLabel()},exchangeHoursLabel,now,exchangeAt,matchStart,weekStart,claimedThisWeek,charmEquipped,cobIndices,patrolCount,waveCount,otherDropKeep};
})();
const MAPS = [
  {
    id: 'shallow_station',
    name: '浅湾科研站',
    tag: '简单 · 萌新推荐',
    tagColor: '#10b981',
    duration: 300, // 5分钟
    lootMult: 1.0,
    rarityBias: { common: 58, uncommon: 28.5, rare: 9.8, epic: 3.1, legend: 0.50, mythic: 0.08 },
    enemyCount: 15,
    hasBoss: false,
    worldW: 2200,
    worldH: 1700,
    palette: {
      floor: '#e2f3ff',
      floorGrid: '#cce8fb',
      roomFloor: '#f6fbff',
      wall: '#3b6ea5',
      wallTop: '#609ad6',
      wallStroke: '#1e3a5f',
      accent: '#38bdf8',
      water: '#bae6fd',
    },
    desc: '阳光明媚的浅海生态科研浮岛，驻守巡逻队与蓝耳精英巡查员出没。',
  },
  {
    id: 'frost_dock',
    name: '霜鲸港船坞',
    tag: '进阶 · 精英火力',
    tagColor: '#3b82f6',
    duration: 360, // 6分钟
    lootMult: 1.38,
    rarityBias: { common: 46, uncommon: 31, rare: 15.5, epic: 5.9, legend: 1.35, mythic: 0.25 },
    enemyCount: 22,
    hasBoss: false,
    worldW: 2500,
    worldH: 1900,
    palette: {
      floor: '#dbeafe',
      floorGrid: '#bfdbfe',
      roomFloor: '#eef6ff',
      wall: '#334e7b',
      wallTop: '#5b7db1',
      wallStroke: '#172554',
      accent: '#818cf8',
      water: '#93c5fd',
    },
    desc: '冰霜与海雾交织的繁忙货运码头，章鱼突击队与重装蟹壳盾卫成群协防。',
  },
  {
    id: 'abyss_ruins',
    name: '深渊潮汐遗迹',
    tag: '极危 · 狂暴利维坦',
    tagColor: '#ef4444',
    duration: 420, // 7分钟
    lootMult: 1.9,
    rarityBias: { common: 34, uncommon: 30, rare: 22, epic: 10.6, legend: 2.8, mythic: 0.6 },
    enemyCount: 24,
    hasBoss: true,
    worldW: 2700,
    worldH: 2100,
    palette: {
      floor: '#1e294b',
      floorGrid: '#283663',
      roomFloor: '#27365e',
      wall: '#4338ca',
      wallTop: '#6366f1',
      wallStroke: '#0f172a',
      accent: '#2dd4bf',
      water: '#1d4ed8',
    },
    desc: '发光水母照亮的古老星海圣殿！深处盘踞着二阶段狂暴 Boss「机械利维坦」，有机会掉落传说大红！',
  },
  {
    id:CornValley.id, name:'糯玉米空降谷', tag:'🌽 全天开放', tagColor:'#795536', cornOnly:true,
    duration:300, lootMult:1.0, enemyCount:CornValley.patrolCount, hasBoss:false, worldW:2000, worldH:1500,
    rarityBias:{common:58, uncommon:28.5, rare:9.8, epic:3.1, legend:0.50, mythic:0.08},
    palette:{floor:'#495850', floorGrid:'#506456', roomFloor:'#425959', wall:'#846047', wallTop:'#bc8d57', wallStroke:'#342b33', accent:'#ffe487', water:'#1c2845'},
    desc:'只有糯玉米出没。绕种植田和谷仓走位，穿过月照空降坪后选一处撤离。',
  },
];

// 只为联机生成扩展地图，不改写单机的共享定义。
const DEEP_TIDE_MAP = {
id:'deep_tide',name:'珊瑚王廷',tag:'超难 · 人鱼女王',tagColor:'#8055b3',deepTide:true,armorReductionScale:.90,
worldW:2910,worldH:2210,duration:450,lootMult:1.40,enemyCount:19,hasBoss:true,
rarityBias:{common:41,uncommon:31,rare:17,epic:8.5,legend:2.15,mythic:0.35},
palette:{floor:'#194b62',floorGrid:'#21556b',roomFloor:'#3a5671',wall:'#45728d',wallTop:'#76b6c0',wallStroke:'#123048',accent:'#83f6dd',water:'#102743'},
desc:'从南侧潜水钟下潜，穿过沉船、珊瑚拱廊与能潜伏的长海草。中央贝殿里，人鱼女王会三次改变潮流。',
};
function raidMap(base, online) {
  if (!online) return base;
  return { ...base, online:true, worldW:Math.round(base.worldW*1.3),
    worldH:Math.round(base.worldH*1.3), enemyCount:base.enemyCount+(base.cornOnly?0:6), hasBoss:!base.cornOnly };
}

const READINESS = {easy:0, normal:0, hard:6, extreme:10};
const GEAR_CAP = {easy:4, normal:8, hard:12, extreme:14};
function gearIssue(id,score,total) {
  if (total>GEAR_CAP[id]) return '战备超限 '+(total-GEAR_CAP[id])+' 分';
  if (score<READINESS[id]) return '战备还差 '+(READINESS[id]-score)+' 分';
  return '';
}
function gearScore(weaponTier, armorTier, weaponDur, armorDur) {
  return (weaponDur>0 ? weaponTier : 0) + (armorDur>0 ? armorTier : 0);
}
const CourtRewardStats=Object.freeze({tide_shark:{hp:960,damage:53},tide_lion:{hp:740,damage:47},tide_clam:{hp:760,damage:54},tide_eel:{hp:825,damage:58},tide_queen:{hp:6900,damage:91}});
const ENEMY_TYPES = {
tide_shark:{id:'tide_shark',name:'锚牙鲨卫',hp:CourtRewardStats.tide_shark.hp,radius:29,speed:159,damage:CourtRewardStats.tide_shark.damage,fireRate:1.40,bulletSpeed:0,range:410,sight:435,idealDist:115,lootRolls:3,color:'#fcb47b',score:480},
tide_lion:{id:'tide_lion',name:'绯针狮鱼',hp:CourtRewardStats.tide_lion.hp,radius:26,speed:165,damage:CourtRewardStats.tide_lion.damage,fireRate:1.39,bulletSpeed:0,range:345,sight:400,idealDist:185,lootRolls:3,color:'#fa8db7',score:470},
tide_clam:{id:'tide_clam',name:'珠盾砗磲',hp:CourtRewardStats.tide_clam.hp,radius:33,speed:132,damage:CourtRewardStats.tide_clam.damage,fireRate:1.49,bulletSpeed:0,range:250,sight:365,idealDist:130,lootRolls:4,color:'#ffdb91',score:500},
tide_eel:{id:'tide_eel',name:'蓝弧电鳗',hp:CourtRewardStats.tide_eel.hp,radius:28,speed:178,damage:CourtRewardStats.tide_eel.damage,fireRate:1.42,bulletSpeed:0,range:360,sight:410,idealDist:153,lootRolls:4,color:'#80f7ef',score:500},
tide_shrimp:{id:'tide_shrimp',name:'虾兵',hp:177,radius:24,speed:183,damage:31,fireRate:1.30,bulletSpeed:0,range:244,sight:410,idealDist:105,lootRolls:2,color:'#fa9975',score:195},
tide_crab:{id:'tide_crab',name:'蟹将',hp:316,radius:36,speed:126,damage:39,fireRate:1.48,bulletSpeed:0,range:153,sight:400,idealDist:79,armorReduce:.45,lootRolls:3,color:'#8795e9',score:285},
tide_queen:{id:'tide_queen',name:'潮冠人鱼女王',hp:CourtRewardStats.tide_queen.hp,radius:55,speed:168,damage:CourtRewardStats.tide_queen.damage,fireRate:1.76,bulletSpeed:0,range:560,sight:640,idealDist:185,armorReduce:.12,isBoss:true,guaranteedGold:true,bossMythicChance:.62,lootRolls:6,color:'#d08be1',score:1650},
  corn:{id:'corn',name:'糯玉米',hp:100,speed:122,radius:21,fireRate:.84,damage:16,
    bulletSpeed:0,range:71,idealDist:61,sight:415,color:'#ffce45',accent:'#94ce64',lootRolls:2,score:240},
  eel: {
    id:'eel', name:'闪潮电鳗', hp:108, speed:205, radius:19,
    fireRate:1.15, damage:10, burstCount:2, bulletSpeed:330, range:235, sight:465,
    canLunge:true, idealDist:85, color:'#18b9a6', accent:'#fef08a', lootRolls:2, score:220,
  },
  jelly: {
    id:'jelly', name:'星灯水母', hp:155, speed:92, radius:22,
    fireRate:1.65, damage:9, pellets:7, spread:.88, bulletSpeed:210, range:395, sight:510,
    idealDist:285, color:'#db63c4', accent:'#fbcfe8', lootRolls:3, score:260,
  },
  ray: {
    id:'ray', name:'霜翼蝠鲼', hp:198, speed:155, radius:27,
    fireRate:1.38, damage:16, pellets:2, spread:.09, bulletSpeed:405, range:530, sight:630,
    idealDist:365, color:'#4274e2', accent:'#b4f7ff', lootRolls:3, score:340,
  },
  diver: {
    id: 'diver',
    name: '发条泡泡兵',
    hp: 118,
    speed: 145,
    radius: 20,
    fireRate: 0.88,
    burstCount: 2,
    damage: 15,
    bulletSpeed: 305,
    range: 410,
    sight: 540,
    color: '#60a5fa',
    accent: '#fef08a',
    lootRolls: 2,
    score: 160,
  },
  octo: {
    id: 'octo',
    name: '章鱼突击手',
    hp: 170,
    speed: 180,
    radius: 22,
    fireRate: 1.08,
    damage: 12,
    pellets: 5,
    spread: 0.34,
    bulletSpeed: 320,
    range: 340,
    sight: 560,
    canLunge: true,
    color: '#a855f7',
    accent: '#f472b6',
    lootRolls: 3,
    score: 280,
  },
  crab: {
    id: 'crab',
    name: '重装蟹壳卫士',
    hp: 345,
    speed: 112,
    radius: 27,
    fireRate: 0.60,
    damage: 18,
    pellets: 3,
    spread: 0.20,
    bulletSpeed: 340,
    range: 460,
    sight: 580,
    armorReduce: 0.28,
    color: '#f97316',
    accent: '#fde047',
    lootRolls: 4,
    score: 480,
  },
  doubao: {
    id: 'doubao',
    name: '豆包 · 语音精英',
    hp: 390,
    speed: 158,
    radius: 25,
    fireRate: 0.96,
    damage: 14,
    pellets: 4,
    spread: 0.24,
    bulletSpeed: 315,
    range: 460,
    sight: 590,
    armorReduce: 0.14,
    isElite: true,
    color: '#38bdf8',
    accent: '#bae6fd',
    lootRolls: 4,
    score: 680,
  },
  boss: {
    id: 'boss',
    name: '深渊鲸影·利维坦 MK-II',
    hp: 1480,
    speed: 132,
    radius: 44,
    fireRate: 0.66,
    damage: 22,
    pellets: 3,
    spread: 0.16,
    bulletSpeed: 360,
    range: 640,
    sight: 720,
    armorReduce: 0.15,
    lootRolls: 5,
    guaranteedGold: true,
    bossMythicChance: 0.04,
    isBoss: true,
    score: 2500,
  },
  catgod: {
    id:'catgod',name:'小猫之神',hp:3000,speed:147,radius:38,fireRate:.84,
    damage:28,pellets:4,spread:.38,bulletSpeed:369,range:640,sight:850,
    armorReduce:.23,isBoss:true,isSecretBoss:true,lootRolls:0,
    color:'#b03928',accent:'#ffd387',score:6600
  },
  muscle_liang: {
    id: 'muscle_liang',
    name: '？？？ · 开源肌肉战神',
    hp: 2150,
    speed: 154,
    radius: 40,
    fireRate: 0.60,
    damage: 24,
    pellets: 5,
    spread: 0.22,
    bulletSpeed: 380,
    range: 660,
    sight: 820,
    armorReduce: 0.22,
    canLunge: true,
    lootRolls: 5,
    guaranteedGold: true,
    bossMythicChance: 0.08,
    secretRewardId: 'open_weights',
    isBoss: true,
    isSecretBoss: true,
    color: '#1d4ed8',
    accent: '#fbbf24',
    score: 5000,
  },
};

// All enemy spawns, including reinforcements and the secret boss, share this baseline.
for(const enemy of Object.values(ENEMY_TYPES)){
  enemy.hp=Math.round(enemy.hp*1.08);
  enemy.speed=Math.round(enemy.speed*1.05);
  enemy.fireRate=+(enemy.fireRate*.94).toFixed(3);
}

const WARNING_DROP_RATE=.5;
function searchable(c){
  return !!(c && (c.items.length || (!c.searched && (c.medBonus || c.emptySafe))));
}

const CONTAINER_TYPES = {
  crate:   { id: 'crate',   name: '海港木箱',     color: '#d97706', top: '#fbbf24', w: 46, h: 42, items: [2, 3], tierBoost: 0 },
  medbox:  { id: 'medbox',  name: '珊瑚医疗箱',   color: '#ec4899', top: '#fbcfe8', w: 44, h: 38, items: [2, 3], tierBoost: 0.15, medBonus: true },
  gunbox:  { id: 'gunbox',  name: '军备武器箱',   color: '#2563eb', top: '#60a5fa', w: 58, h: 40, items: [2, 3], tierBoost: 0.45 },
  safe:    { id: 'safe',    name: '蓝鲸保险柜',   color: '#0f172a', top: '#38bdf8', w: 52, h: 52, items: [3, 4], tierBoost: 1.35 },
  elitebox: { name: '精英晶匣', badge: '💎', color: '#512595', top: '#b296ff', accent: '#e2bcff', w: 46, h: 38 },
  bossbox: { name: '鲸王宝藏', badge: '👑', color: '#804015', top: '#ffa620', accent: '#ffea79', w: 56, h: 44 },
  secretbox: { name: '极秘圣匣', badge: '🔱', color: '#761635', top: '#ef3563', accent: '#ff789d', w: 56, h: 44 },
  deathbox:{ id: 'deathbox',name: '战利品礼盒',   color: '#7c3aed', top: '#c4b5fd', w: 42, h: 42, items: [2, 3], tierBoost: 0.50 },
};

const DIFFICULTIES = [
  {
    id: 'easy',
    name: '简单',
    icon: '🌱',
    color: '#10b981',
    bg: '#ecfdf5',
    hpMult: 0.65,
    dmgMult: 0.68,
    speedMult: 0.86,
    fireRateMult: 1.25,
    bulletSpeedMult: 0.78,
    countMult: 0.78,
    tierBoost: -0.35,
    rarityMult: 0.55,
    valueMult: 0.85,
    extraItemChance: 0,
    safeBonus: 0,
    mapDesc: '宽门疏散地形 · 撤离点更近',
    enemyBadge: '怪物强度 65%',
    lootBadge: '爆率 x0.55 · 估值 x0.85',
    desc: '地形开阔宽敞、怪物弹速偏慢，适合新手摸图熟悉撤离路线。',
  },
  {
    id: 'normal',
    name: '普通',
    icon: '⚓',
    color: '#3b82f6',
    bg: '#eff6ff',
    hpMult: 1.00,
    dmgMult: 1.00,
    speedMult: 1.00,
    fireRateMult: 1.00,
    bulletSpeedMult: 0.92,
    countMult: 1.00,
    tierBoost: 0,
    rarityMult: 0.90,
    valueMult: 1.00,
    extraItemChance: 0.08,
    safeBonus: 0,
    mapDesc: '标准海域建筑 · 均衡掩体',
    enemyBadge: '怪物强度 100%',
    lootBadge: '标准爆率 x0.9 · 估值 x1.0',
    desc: '标准搜打撤地形与节奏，稀有度珍贵、出货有惊喜感。',
  },
  {
    id: 'hard',
    name: '困难',
    icon: '🔥',
    color: '#f59e0b',
    bg: '#fffbeb',
    hpMult: 1.38,
    dmgMult: 1.32,
    speedMult: 1.12,
    fireRateMult: 0.84,
    bulletSpeedMult: 1.04,
    countMult: 1.22,
    tierBoost: 0.42,
    rarityMult: 1.18,
    valueMult: 1.28,
    extraItemChance: 0.25,
    safeBonus: 1,
    mapDesc: '增设战术防线碉堡 + 额外秘库',
    enemyBadge: '怪物强度 138%',
    lootBadge: '高阶爆率 x1.18 · 估值 x1.28',
    desc: '精锐小队驻守！海域新增警戒碉堡房与更多保险柜，爆率提升。',
  },
  {
    id: 'extreme',
    name: '高难',
    icon: '💀',
    color: '#ef4444',
    bg: '#fef2f2',
    hpMult: 1.85,
    dmgMult: 1.65,
    speedMult: 1.24,
    fireRateMult: 0.72,
    bulletSpeedMult: 1.15,
    countMult: 1.45,
    tierBoost: 0.85,
    rarityMult: 1.50,
    valueMult: 1.65,
    extraItemChance: 0.45,
    safeBonus: 2,
    mapDesc: '戒严迷宫封锁 + 秘密禁区金库',
    enemyBadge: '怪物强度 185%',
    lootBadge: '稀世爆率 x1.50 · 估值 x1.65',
    desc: '深渊戒严迷宫结构！新增重兵把守的秘密禁区金库，保险柜+2、单件估值飙升！',
  },
];

const WHALE_LINES = {
  lobby: [
    '指挥官，今天也一起去浅海摸个大红回来吧～🐳✨',
    '记得把最值钱的宝贝第一时间塞进【安全箱】哦，这样绝对不会丢！',
    '我的鲸歌冲击波（E键）可以震飞敌人的子弹，危急时刻超好用！',
    '听说深渊潮汐遗迹里藏着价值近百万的「沧海明珠」呢…好想要呀！',
    '出发前检查一下曲奇医疗包和武器弹药，汐鲸随时准备好陪你出击！',
    '哼哼～点我的尾巴可不会掉大金哦，乖乖去搜保险柜啦！',
  ],
  mythic: [
    '哇啊啊啊！！出大红啦！！快塞进安全箱快撤离！！✨🐳❤️',
    '发光了发光了！！是传说级鲸渊秘宝！心跳加速啦！',
  ],
  legend: [
    '哇哦！金光闪闪的大金！这趟稳赚不赔啦～✨',
  ],
  extractStart: [
    '鲸鱼潜艇正在上浮！坚持 5 秒，马上就能带着宝贝回家啦！',
  ],
  victory: [
    '太棒啦指挥官！满载而归的大胜利！今晚加餐豪华海鲜小鱼干～🎉🐳',
    '完美撤离！这些闪闪发光的战利品都安全入库啦！',
  ],
  defeat: [
    '呜呜没关系啦，紧急鲸泡把我们安全送回来了～安全箱里的宝贝都还在哦！',
    '别灰心指挥官，汐鲸给你准备了安慰补给，整备一下再把场子找回来！',
  ],
};

function formatMoney(n) {
  return '¥' + Math.floor(n).toLocaleString('zh-CN');
}
