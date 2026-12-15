## 2026-12-16 独立按键尺寸、预警三折爆率与全品类价格上调（基于 3987f85）

- **单键独立缩放（取消统一大小）**：移除全局统一缩放，9 组局内按钮各自独立控制大小（65%–160% 滑块 + `−`/`+` 5% 步进微调）、拖拽位置与非核心键显隐；编辑面板新增 9 键快捷切换芯片栏（直观标注各键缩放比例/隐藏状态）及 `Escape` 退出；旧存档若存有全局 `scale` 会自动平滑展开迁移至各键独立配置。
- **攻击预警爆率下调**：`WARNING_DROP_RATE` 从 `0.6` 调整为 `0.3`（开启攻击预警时，所有掉落含保底、至宝与医疗箱补给均按原概率 ×0.3 结算），并统一全局动态文案。
- **全品类价格梯度上调**：按低阶温和、中高阶与毕业拉开曲线的原则上调全部付费物品价格——武器（1 阶 ¥55k 起、7 阶毕业 ¥4.88M–¥5.28M）、防具（2 阶 ¥72k 起、7 阶毕业 ¥4.38M–¥4.68M）、背包（¥88k–¥2.98M）、安全箱（¥188k–¥4.68M）、药品（¥6.8k / ¥8.8k / ¥11.8k）、修理包（¥28k–¥560k）、英雄解锁（¥128k）、付费皮肤（¥1.28M）、改名费（¥88k）。初始免费装备保持 ¥0，战利品卖价不变。
- **性能优化**：`updateHUD` 对频繁刷新的文本与样式增加脏值判断，减少局内每帧 DOM 重复写入。
- 验证：`node build.js`、`node --check .bundle-check.js` 与全部 15 项 `tests/*.cjs` 通过。

## 2026-12-16 战斗按键自定义与配乐优化（基于 3d2779b）

- **自定义局内战斗按键**：在大厅「海域出击」页、❓ 帮助弹窗以及局内右上角（`🎛️` 按钮）均可打开可视化按键编辑器。支持自由拖拽 9 组局内按钮（开火、技能、闪避、换弹、吃药、搜刮、快捷药品条、背包、修甲），自动限制在屏幕边界内并兼容虚拟 90° 横屏旋转；支持整体/单键缩放、整体透明度、非核心键隐藏与恢复、左右镜像与左右半屏移动/瞄准摇杆互换、3 套快捷预设（右手标准 / 左手镜像 / 大号舒适），且竖屏与横屏布局分开保存，随本地/云端存档持久化。
- **配乐替换**：`public/music/elite.mp3` 替换为 CC0 曲目 *RPG Battle Theme II*（Cleyton Kauffman），新增独立隐藏首领配乐 `public/music/secret.mp3`（*Epic Boss Battle*，Juhani Junkala），统一响度约 -20.5 LUFS。
- 验证：`node build.js`、`node --check .bundle-check.js` 及全部 15 个 `tests/*.cjs`（含新增 `tests/hud_customizer.cjs`）通过。

## 2026-12-15 八人双排版（基于 8a3815d）

- 大厅「联机 / 双排」支持单排或由房主携一位好友排队，同地图、同难度匹配。四队每队两人，15 秒后补随机难度人机。所有队员都要使用本版。
- 对手红名，青色队友免伤，前 5 秒免怪物伤害。利维坦、豆包与普通怪物在所有联机地图出没。对局以个人撤离结算，击败对手数另计。
- 三张图分别为 5、6、7 分钟，每局按种子从三个出口中选两个。Q 吃药、T 自动用最低适配品阶的修理包修甲；手机可直接点按。
- src/duo.js 负责排队和分队，src/arena.js 负责双排模拟与对手判定。匹配池及对局使用独立 MQTT 主题，好友房保留。按名单顺序由存活真人接管模拟。并非权威服务器；断线、跨节点和同时拾取时仍可能不同步。
- node build.js、node --check .bundle-check.js、node tests/network.cjs、node tests/duo.cjs。浏览器多窗口与内存 MQTT 联机测试通过，公网异地设备未实测。

## 2026-12-15 潮汐版（基于 1786083）

- 背包的装备栏和物品列表分开刷新。检索逐格更新，避免触屏按下后按钮被重建。
- 蓝鲸保险柜首次开启长按搜刮或 F 3 秒。松手、失焦、离开范围、失去视线、打开背包均中断。已开启可直接回看。随身安全箱存取无需读条。
- 精英晶匣、鲸王宝藏和极秘圣匣分别有紫钻、金冠和赤冠标记，未取空时有光柱和小地图标志。保留原掉落池与价格。
- 浅湾补给站加南门，船坞两侧货舱加外门、打通南北货运线，遗迹北祭坛加北门。调整高难掩体与南部碉堡，门洞有青色方向标。
- 联机由房主选择地图、难度和开局。每局新种子，过滤旧局数据、过期位置及双通道重复包。断线退避重试，修复换房残留回调。联机双方请使用同一版本。仍为客户端同步，未做断线快照恢复和同时拾取的服务端仲裁。
- 竖屏界面、搜刮抽屉、装备弹窗与地图卡片调整。保留旧存档格式。
- 构建与回归命令为 node build.js、node --check .bundle-check.js、node tests/network.cjs。浏览器模拟触屏和同机双窗口通过，外网跨设备未实测。
- 以下为原版本交接记录。原工作区和手机路径仅供参考。

# 《鲸渊搜打撤》项目交接摘要（新对话用）

## 一句话
已用纯单文件 HTML5（Canvas + Web Audio + SVG）做出动漫卡通鲸鱼娘风格的「搜打撤」网页游戏《鲸渊搜打撤》，并上线到 Cloudflare：
- 正式网址：https://xiaomo72.cc.cd
- GitHub 仓库：https://github.com/xiaomo72/xiaomo72 （main 分支，Cloudflare Git 自动部署）
- 在线云存档后端：https://whale-cloud.2441736283bb.workers.dev （Worker + D1，绑定变量名 DB）
- 最新功能提交：`793d858` 怪物AI重构（精确视线+三体型流场）+ 汐鲸加强 + 平衡调整

## 工作区（源码）
`/root/workspace/whale-extract/`
- `src/data.js`：英雄/皮肤/武器/防具/背包/安全箱/修理包/藏品/地图/难度/怪物/掉落配置
- `src/art.js`：4 英雄 SVG 立绘、Canvas Q 版小人与武器、敌人/Boss 绘制
- `src/audio.js`：Web Audio 合成音效
- `src/engine.js`：局内核心（战斗、搜刮、地图生成、BFS 寻路 AI、耐久度、隐藏 Boss）
- `src/ui.js`：大厅、商店、仓库、换装、云档、排行榜、HUD、结算、英雄选择
- `src/net.js`：零后端联机（MQTT over WSS，EMQX/HiveMQ + BroadcastChannel）
- `src/cloud.js`：云存档与排行榜前端（默认指向在线 Worker）
- `src/styles.css`、`src/template.html`
- `build.js`：打包为单文件 `index.html` 与 `public/index.html`
- `wrangler.toml`（name=curly-meadow-222d, assets=./public）
- `cloudflare/worker.js`、`cloudflare/schema.sql`、`cloudflare/wrangler.toml`（云存档后端源码）

## 导出文件（手机下载目录）
- `/sdcard/Download/DSH-Go/鲸渊搜打撤.html`（单文件直接玩）
- `/sdcard/Download/DSH-Go/鲸渊搜打撤_Cloudflare上传包.zip`（含 index.html）
- `/sdcard/Download/DSH-Go/whale-cloud-worker.js`（云存档 Worker 脚本）
- `/sdcard/Download/DSH-Go/鲸渊搜打撤_项目交接摘要.md`（本文件副本）

## 当前已实现功能
1. **核心搜打撤**：5 种容器（木箱/医疗箱/武器箱/保险柜/敌人礼盒）逐格转圈鉴定、背包/安全箱、撤离点 5 秒倒计时、阵亡仅保安全箱；仓库出售、商店升级、皮肤收藏。
2. **地图与难度**：3 张独立布局地图（浅湾科研站/霜鲸港船坞/深渊潮汐遗迹）；4 档难度（简单/普通/困难/高难）改变怪物强度、爆率估值、门洞宽度、掩体、碉堡/迷宫和秘密金库。
3. **英雄与皮肤**：4 可选英雄（汐鲸 DeepSeek、星龙 GPT、星猫 Gemini、绯典 Claude），各 2~4 套皮肤、共 10 套，皮肤有独立默认表情；首次进入/注册时可选初始英雄，其余金币解锁；每位英雄独立 E 技能。本轮加强汐鲸：技能更大更疼、可回血、CD 更短，并新增被动（见下方平衡）。
4. **装备**：14 把武器（含毕业神武 `celestial_rail 苍穹鲸皇·终焉星炮`，最高 ¥2,880,000）；7 套防具（毕业 `whale_emperor_aegis` ¥2,400,000）；6 款背包；6 款安全箱；价格整体较高。武器/防具带品阶与耐久度，局内损耗与低耐久惩罚，大厅和局内都能修。
5. **修理包**：4 档（基础¥18k/精良¥55k/军工¥145k/鲸皇¥320k），按装备品阶限制，局内背包里也可用。
6. **怪物**：diver/octo/crab，精英「豆包」拟人；常规 Boss「利维坦 MK-II」（50%血二阶段狂暴）；隐藏 Boss「开源肌肉战神」（触发器不对玩家明示，位于 engine.js 的 checkSecretBossTrigger，击败掉极秘大红「算力圣碑·MoE核」）。本轮基础伤害整体下调约 10~15%（diver 15 / octo 12 / crab 18 / 豆包 14 / 利维坦 22 / 肌肉战神 24）。
7. **AI 寻路（本轮重点重做）**：
   - `hasLineOfSight` 改为精确线段-矩形求交，修复原 24px 采样漏掉墙角/门框、怪物隔角“看见”玩家后顶墙的问题；玩家自动锁定也随之更准。
   - 三套按体型区分的导航网格（格宽 20px）：小怪 clearance 22 / 精英与蟹卫 28 / Boss 44，Boss 可正常穿过 112px 窄门。
   - BFS 流场 + 最多 10 格前瞻拉直，路径更顺滑；寻路目标吸附改为“最近可走格 + 与目标点通视线”，不会再吸附到墙另一侧。
   - 卡墙时用最近一圈“流场距离最近且有视线”的可走格脱困，避免在门框旁左右抖动；卡住 0.28s 会强制走流场 0.7s。
   - 怪物现在用“直接压上”还是“流场绕路”会根据流场与直线方向的夹角判断，并探一步 42px 查墙体，不再顶着墙角。
   - 近身 150px（Boss 260px）内无视视线警觉并绕路查看；仍只对真实可见目标开火。
   - 性能：流场每 0.28s 刷新一次、`navVersion` 使怪物缓存失效；怪物流场步进每 0.16s 缓存一次。
   - 移动边界夹紧，避免被挤压到地图外。
8. **联机**：4 位房间号，Host 统一地图/难度/raidSeed，同图同箱子，同步走位/射击/技能/命中/舔包/快捷呼喊。
9. **云存档 + 全服排行榜**：Cloudflare Worker + D1（注册/登录/加盐SHA-256/Token/自动上传/登录读档），排行榜按总资产/最高撤离/图鉴数；也有离线存档码导出导入。D1 表结构详见 schema.sql，worker 首次请求自动建表。
10. **其他**：手机竖屏/横屏切换（含虚拟 90° 横屏）；横屏紧凑布局；竖屏 Grid 溢出已修复（minmax(0,1fr)、2×2 卡片、页签横滑）；顶部 ❓ 帮助弹窗；去掉了副标题「动漫卡通撤离大作战」；Web Audio 音效含英雄技能、开箱、心跳、连胜等。

## 本轮平衡调整
- **汐鲸加强**：技能「鲸歌冲击波」范围 245→290、伤害 38→55、护盾 20→36、新增回复 10 生命、眩晕 2.1→2.6 秒（Boss 0.9→1.1）、CD 11→10；生命加成 0→+20；新增被动「潮汐庇护」（护盾上限 +15%，受到伤害 -10%）。英雄界面已展示被动。
- **敌人伤害回调**：配合更聪明的寻路和近身警觉，小怪基础伤害降低约 10~15%。
- **护甲耐用性**：每次受击耐久损耗从 `max(0.45, 伤害×0.14)` 降到 `max(0.35, 伤害×0.08)`，不再二十几秒就把高阶甲打烂。
- 说明：本轮未改爆率、装备价格和掉落池；如果还要调经济（太肝/太容易），优先看 `src/data.js` 的 `rarityBias`、`DIFFICULTIES.*.rarityMult` 与 `WEAPONS/ARMORS/BACKPACKS/SAFEBOXES` 价格。

## 已踩坑/注意点
- 竖屏布局不要再给 grid 用裸 `1fr`，必须 `minmax(0, 1fr)` 并加 `min-width: 0`，否则横滑页签会把整页撑出屏幕。
- Cloudflare 的「纯静态资产 Worker」不能加 D1 绑定，所以网页 Worker（curly-meadow-222d）与云存档 Worker（whale-cloud）是两个独立 Worker。
- GitHub 部署靠 `git push origin main`，Cloudflare 自动拉代码执行构建（构建命令 `node build.js`，部署命令 `npx wrangler deploy`）。线上 HTML 会被 Cloudflare 自动压缩，文件体积比本地小属正常。
- 本地 git 凭证保存在 `~/.git-credentials`（不要外泄），Token 为用户提供，必要时可在 GitHub 撤销。
- 修改流程：改 `src/` 下文件 → `node build.js` → 可选导出到 `/sdcard/Download/DSH-Go/鲸渊搜打撤.html` 与 zip → `git add/commit/push`（自动上线）。
- `hasLineOfSight` 现在是精确线段求交，不要再改回 24px 采样；导航三张表需在 `startRaid` 与 `updateNavFields` 同步维护，新增体型要同步改 `getNavFieldFor`。

## 常用命令
```bash
cd /root/workspace/whale-extract
node build.js
node --check .bundle-check.js
cp index.html "/sdcard/Download/DSH-Go/鲸渊搜打撤.html"
git add . && git commit -m "更新说明" && git push origin main
```

## 本次新对话建议
上下文已很长，尽量在新会话里基于本文件继续。新对话里可直接说：
「先读 `/root/workspace/whale-extract/HANDOFF.md` 和源码，然后帮我……」
