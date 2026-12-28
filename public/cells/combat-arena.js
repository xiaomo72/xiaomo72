/* ============================================================================
 * 绯月细胞 · Dead Cells Combat Arena, Enemy AI, Rally-HP, Perfect Dodge & Scrolls (2d-r4)
 * - 3 Vanillaware ink-shaded Crimson Palace enemies with iconic Dead Cells '!' telegraph:
 *     1) ashRonin   : 朱汐鬼卒 (fast melee katana rusher, parryable slash!)
 *     2) lanternBow : 纸灯弩手 (ranged crimson bolt archer, reflectable projectile!)
 *     3) oniSamurai : 赤甲鬼武士 (elite armored odachi boss, dash-cleave & heavy slam!)
 * - Authentic Dead Cells mechanics:
 *     * Orange Rally-HP bar (recover lost HP by counter-attacking within 3.2s!)
 *     * Perfect Parry ('!' window -> stun 2.2s, crit counter, heal +14, screen flash)
 *     * Perfect Dodge ('!' window -> 0.28s Witch-Time slow-mo + guaranteed next crit!)
 *     * Glowing turquoise Cells orbs magnetized into Feiyue on kill
 *     * End-of-wave 3-Scroll Picker (暴虐 Brutality / 战术 Tactics / 生存 Survival)
 * ========================================================================== */
(function (global) {
  'use strict';

  const SCROLL_POOL = [
    {
      id: 'brutality',
      tag: '🔴 暴虐卷轴 · BRUTALITY',
      title: '绯月血刃',
      desc: '全招式伤害 +24%，暴击伤害额外 +20%，生命上限 +15',
      col: '#ff4d6a',
      apply(stats) { stats.dmgMult += 0.24; stats.critBonus += 0.20; stats.maxHp += 15; stats.hp = Math.min(stats.maxHp, stats.hp + 20); stats.scrolls.r++; },
    },
    {
      id: 'tactics',
      tag: '🟣 战术卷轴 · TACTICS',
      title: '极影居合',
      desc: '红月居合冷却 -35%，极影完美闪避触发必爆时间延长，伤害 +16%',
      col: '#c468ff',
      apply(stats) { stats.iaiCdMult *= 0.65; stats.dmgMult += 0.16; stats.dodgeBonus += 0.15; stats.maxHp += 10; stats.hp = Math.min(stats.maxHp, stats.hp + 15); stats.scrolls.p++; },
    },
    {
      id: 'survival',
      tag: '🟢 生存卷轴 · SURVIVAL',
      title: '不朽红蝶',
      desc: '生命上限 +40 并立刻回血 35%，弹反晕眩延长并回复 18 生命',
      col: '#4ee69a',
      apply(stats) { stats.maxHp += 40; stats.hp = Math.min(stats.maxHp, stats.hp + Math.round(stats.maxHp * 0.35)); stats.parryHeal += 10; stats.flasks = Math.min(stats.maxFlasks, stats.flasks + 1); stats.scrolls.g++; },
    },
  ];

  const ENEMY_TEMPLATES = {
    ashRonin: {
      name: '朱汐鬼卒',
      w: 44, h: 108, maxHp: 95, speed: 158, range: 76, dmg: 16, cells: 5,
      windup: 0.42, strike: 0.18, recover: 0.52, poise: 1, elite: false,
    },
    lanternBow: {
      name: '纸灯弩手',
      w: 42, h: 102, maxHp: 75, speed: 118, range: 310, dmg: 14, cells: 6,
      windup: 0.56, strike: 0.16, recover: 0.72, poise: 1, elite: false, ranged: true,
    },
    oniSamurai: {
      name: '赤甲鬼武士',
      w: 58, h: 132, maxHp: 240, speed: 130, range: 106, dmg: 26, cells: 16,
      windup: 0.52, strike: 0.22, recover: 0.64, poise: 3, elite: true,
    },
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  class CombatArena {
    constructor(hooks) {
      this.hooks = hooks; // { FLOOR_Y, WALL_L, WALL_R, hero, projectiles, particles, shockwaves, SFX, spawnBurst, spawnPopup, triggerShake, flash, onScrollChoice }
      this.active = false;
      this.wave = 0;
      this.kills = 0;
      this.cells = 0;
      this.bestWave = 0;
      this.enemies = [];
      this.orbs = [];
      this.waveClearTimer = 0;
      this.scrollPending = false;
      this.dead = false;
      this.slowMoT = 0;
      this.perfectCritReady = false;
      this.iaiCD = 0;
      this.rankScore = 0;

      this.stats = this._freshStats();
    }

    _freshStats() {
      return {
        maxHp: 120,
        hp: 120,
        rallyHp: 120,
        rallyTimer: 0,
        flasks: 3,
        maxFlasks: 3,
        dmgMult: 1.0,
        critBonus: 0.0,
        iaiCdMult: 1.0,
        dodgeBonus: 0.0,
        parryHeal: 14,
        scrolls: { r: 0, p: 0, g: 0 },
      };
    }

    startArena() {
      this.active = true;
      this.dead = false;
      this.scrollPending = false;
      this.wave = 0;
      this.kills = 0;
      this.cells = 0;
      this.rankScore = 0;
      this.enemies = [];
      this.orbs = [];
      this.slowMoT = 0;
      this.perfectCritReady = false;
      this.iaiCD = 0;
      this.stats = this._freshStats();
      this.hooks.projectiles.length = 0;
      this._spawnNextWave();
    }

    stopArena() {
      this.active = false;
      this.dead = false;
      this.scrollPending = false;
      this.enemies = [];
      this.orbs = [];
      this.slowMoT = 0;
      this.hooks.onScrollChoice(null);
    }

    chooseScroll(id) {
      const sc = SCROLL_POOL.find((x) => x.id === id);
      if (!sc || !this.scrollPending) return;
      sc.apply(this.stats);
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      this.scrollPending = false;
      this.hooks.onScrollChoice(null);
      this.hooks.SFX.flask();
      this.hooks.spawnBurst(this.hooks.hero.x, this.hooks.hero.y - 72, 22, sc.col, '#ffe59c', 180, -85);
      this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 138, sc.title + ' 激活!', sc.col, true);
      this._spawnNextWave();
    }

    _spawnNextWave() {
      this.wave++;
      this.bestWave = Math.max(this.bestWave, this.wave);
      const { WALL_L, WALL_R, FLOOR_Y, hero } = this.hooks;
      const scaleHp = 1 + (this.wave - 1) * 0.22;
      const scaleDmg = 1 + (this.wave - 1) * 0.12;

      const plan = [];
      if (this.wave === 1) {
        plan.push('ashRonin', 'ashRonin');
      } else if (this.wave === 2) {
        plan.push('ashRonin', 'lanternBow', 'ashRonin');
      } else if (this.wave % 3 === 0) {
        plan.push('oniSamurai', 'lanternBow');
        if (this.wave >= 6) plan.push('ashRonin');
      } else {
        plan.push('ashRonin', 'lanternBow', 'ashRonin', 'lanternBow');
      }

      plan.forEach((type, i) => {
        const tpl = ENEMY_TEMPLATES[type];
        const side = i % 2 === 0 ? 1 : -1;
        let sx = hero.x + side * (220 + i * 75);
        if (sx < WALL_L + 46) sx = WALL_R - 64 - i * 48;
        if (sx > WALL_R - 46) sx = WALL_L + 64 + i * 48;
        sx = clamp(sx, WALL_L + 50, WALL_R - 50);

        const maxHp = Math.round(tpl.maxHp * scaleHp);
        this.enemies.push({
          id: Math.random().toString(36).slice(2, 8),
          type,
          name: tpl.name,
          x: sx,
          y: FLOOR_Y,
          vx: 0, vy: 0,
          facing: sx > hero.x ? -1 : 1,
          w: tpl.w, h: tpl.h,
          hp: maxHp, maxHp,
          dmg: Math.round(tpl.dmg * scaleDmg),
          speed: tpl.speed,
          range: tpl.range,
          cells: tpl.cells,
          poise: tpl.poise,
          poiseMax: tpl.poise,
          elite: tpl.elite,
          ranged: !!tpl.ranged,
          state: 'chase', // 'chase' | 'windup' | 'strike' | 'recover' | 'stun' | 'hurt'
          stT: 0,
          cd: 0.45 + i * 0.32,
          hitDealt: false,
          flash: 0,
          walkPh: i * 1.7,
          windupDur: tpl.windup,
          strikeDur: tpl.strike,
          recoverDur: tpl.recover,
          dead: false,
        });
        this.hooks.spawnBurst(sx, FLOOR_Y - 52, 14, tpl.elite ? '#ffe38a' : '#ff385c', '#2a0d1c', 140, -60);
      });
      this.hooks.spawnPopup(hero.x, hero.y - 148, '第 ' + this.wave + ' 波 · 红月演武', '#ffe38a', true);
    }

    canUseFlask() {
      return !this.active || (this.stats.flasks > 0 && !this.dead && this.stats.hp < this.stats.maxHp);
    }

    useFlask() {
      if (!this.active) return true;
      if (this.dead || this.stats.flasks <= 0) {
        this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 128, '血瓶已空!', '#ff7a90', false);
        return false;
      }
      this.stats.flasks--;
      const heal = Math.round(this.stats.maxHp * 0.55);
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      this.hooks.spawnPopup(this.hooks.hero.x, this.hooks.hero.y - 128, '+' + heal + ' HP', '#8cffbe', true);
      return true;
    }

    canUseIai() {
      return !this.active || this.iaiCD <= 0;
    }

    consumeIai() {
      if (this.active) this.iaiCD = 4.2 * this.stats.iaiCdMult;
    }

    onHeroDamage(amount, knockDir) {
      if (!this.active || this.dead) return;
      const { hero, SFX, spawnPopup, spawnBurst, triggerShake, flash } = this.hooks;

      // Perfect Dodge / iFrame check!
      if (hero.action === 'roll') {
        const u = hero.actT / (global.FEIYUE_ACTIONS.roll.dur || 0.34);
        if (u >= 0.02 && u <= 0.82) {
          this.slowMoT = 0.28 + this.stats.dodgeBonus;
          this.perfectCritReady = true;
          this.rankScore += 18;
          SFX.perfectDodge();
          flash('#c876ff', 0.22);
          spawnBurst(hero.x, hero.y - 64, 18, '#d482ff', '#ffe38a', 220, -60);
          spawnPopup(hero.x, hero.y - 134, '⚡ 极影闪避 · 下击必爆!', '#e2b8ff', true);
          return;
        }
      }

      // Red Butterfly Perfect Parry check!
      if (hero.action === 'parry') {
        const u = hero.actT / (global.FEIYUE_ACTIONS.parry.dur || 0.38);
        if (u >= 0.03 && u <= 0.68) {
          hero.parryFlash = 1.0;
          hero.parryCD = 0; // Reset parry cooldown on successful parry (Dead Cells signature!)
          this.perfectCritReady = true;
          this.rankScore += 32;
          const heal = this.stats.parryHeal;
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + heal);
          this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
          SFX.parry();
          flash('#ffe38a', 0.30);
          triggerShake(11);
          spawnBurst(hero.x + hero.facing * 28, hero.y - 76, 26, '#ffe38a', '#ff4d6a', 280, -70);
          spawnPopup(hero.x, hero.y - 138, '🦋 完美弹反! +' + heal + ' HP', '#ffe38a', true);
          // Stun nearby attacking melee enemies!
          for (const e of this.enemies) {
            if (!e.dead && Math.abs(e.x - hero.x) < 155) {
              e.state = 'stun';
              e.stT = 2.35;
              e.vx = (e.x >= hero.x ? 1 : -1) * 210;
              e.poise = 0;
              e.flash = 1.0;
              spawnPopup(e.x, e.y - e.h - 14, '破防晕眩!', '#ffe38a', false);
            }
          }
          return;
        }
      }

      // Take real damage -> leave Dead Cells orange Rally-HP bar!
      this.stats.rallyHp = Math.max(this.stats.rallyHp, this.stats.hp);
      this.stats.rallyTimer = 3.2;
      this.stats.hp = Math.max(0, this.stats.hp - amount);
      this.rankScore = Math.max(0, this.rankScore - 25);
      hero.hurtFlash = 1.0;
      hero.vx = knockDir * 240;
      hero.vy = -210;
      hero.grounded = false;
      hero.action = 'hurt';
      hero.actT = 0;
      triggerShake(9.5);
      SFX.hurt();
      flash('#ff2b4e', 0.24);
      spawnBurst(hero.x, hero.y - 66, 14, '#ff385c', '#fff0dc', 200, -70);
      spawnPopup(hero.x, hero.y - 126, '-' + amount, '#ff5974', true);

      if (this.stats.hp <= 0) {
        this.dead = true;
        spawnPopup(hero.x, hero.y - 148, '绯月陨落 · 按 R 或点重开', '#ff4d6a', true);
      }
    }

    // Called from stage.js applyStrikeHit whenever hero attacks! Returns number of enemies hit.
    applyHeroHit(baseDmg, baseCrit, knockDir, bx, by, bw, bh) {
      if (!this.active || this.dead) return 0;
      const { hero, SFX, spawnBurst, spawnPopup, triggerShake, flash, shockwaves } = this.hooks;
      let hitCount = 0;

      for (const e of this.enemies) {
        if (e.dead) continue;
        const ex1 = e.x - e.w * 0.5, ey1 = e.y - e.h;
        if (bx < ex1 + e.w && bx + bw > ex1 && by < ey1 + e.h && by + bh > ey1) {
          hitCount++;
          const isStunCrit = e.state === 'stun';
          const isBackstab = (hero.facing === e.facing); // Attacking enemy from behind = Dead Cells backstab crit!
          const crit = baseCrit || isStunCrit || isBackstab || this.perfectCritReady;
          let dmg = Math.round(baseDmg * this.stats.dmgMult * (crit ? (1.45 + this.stats.critBonus) : 1.0));

          e.hp -= dmg;
          e.flash = 1.0;
          e.vx = knockDir * (crit ? 260 : 145);
          if (e.state !== 'stun') {
            e.poise -= crit ? 2 : 1;
            if (e.poise <= 0) {
              e.state = 'hurt';
              e.stT = 0.28;
              e.poise = e.poiseMax;
            }
          }

          // Dead Cells Rally-HP Vampire Recovery!
          if (this.stats.rallyHp > this.stats.hp && this.stats.rallyTimer > 0) {
            const recover = Math.min(this.stats.rallyHp - this.stats.hp, Math.max(4, Math.round(dmg * 0.28)));
            this.stats.hp += recover;
            spawnPopup(hero.x, hero.y - 118, '+' + recover, '#ffbe5c', false);
          }

          hero.comboCount++;
          hero.comboFade = 3.0;
          this.rankScore += crit ? 14 : 7;

          const label = isStunCrit ? (dmg + ' 破招暴击!') : isBackstab ? (dmg + ' 背刺暴击!') : crit ? (dmg + ' 暴击!') : String(dmg);
          spawnBurst(e.x, e.y - e.h * 0.55, crit ? 22 : 12, crit ? '#ffe38a' : '#ff4d6a', '#ffffff', crit ? 280 : 190, -80);
          spawnPopup(e.x + (Math.random() * 16 - 8), e.y - e.h - 14, label, crit ? '#ffe38a' : '#fff3e4', crit);
          if (crit) {
            shockwaves.push({ x: e.x, y: e.y - e.h * 0.55, r: 8, maxR: 68, col: '#ffe38a', life: 0.22, max: 0.22 });
          }

          if (e.hp <= 0) {
            this._killEnemy(e, knockDir);
          }
        }
      }

      if (hitCount > 0) {
        const hadCrit = baseCrit || this.perfectCritReady;
        this.perfectCritReady = false;
        this.hooks.setHitstop(hadCrit ? 0.068 : 0.032);
        triggerShake(hadCrit ? 9.5 : 4.5);
        SFX.hit(hadCrit);
        if (hadCrit) flash('#ff5470', 0.16);
      }
      return hitCount;
    }

    _killEnemy(e, knockDir) {
      e.dead = true;
      this.kills++;
      this.rankScore += e.elite ? 45 : 20;
      const { spawnBurst, spawnPopup, shockwaves, SFX } = this.hooks;
      SFX.enemyDie();
      spawnBurst(e.x, e.y - e.h * 0.55, e.elite ? 34 : 20, '#ff3b5c', '#ffe38a', 310, -110);
      shockwaves.push({ x: e.x, y: e.y - e.h * 0.5, r: 10, maxR: e.elite ? 110 : 72, col: '#ff4264', life: 0.28, max: 0.28 });
      spawnPopup(e.x, e.y - e.h - 26, e.elite ? '☠ 斩杀精英!' : '斩杀!', '#ff9eb0', e.elite);

      // Spawn glowing turquoise Dead Cells soul orbs!
      for (let i = 0; i < e.cells; i++) {
        this.orbs.push({
          x: e.x + (Math.random() - 0.5) * 28,
          y: e.y - e.h * 0.55 + (Math.random() - 0.5) * 26,
          vx: knockDir * (40 + Math.random() * 120) + (Math.random() - 0.5) * 140,
          vy: -130 - Math.random() * 160,
          life: 0,
        });
      }
    }

    // Check reflected player projectiles hitting enemies
    hitEnemyByProjectile(pr) {
      if (!this.active || !pr.reflected) return false;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.abs(pr.x - e.x) < e.w * 0.65 && pr.y > e.y - e.h && pr.y < e.y) {
          const dmg = Math.round(78 * this.stats.dmgMult);
          e.hp -= dmg;
          e.flash = 1.0;
          e.state = 'stun';
          e.stT = 1.4;
          e.vx = (pr.vx >= 0 ? 1 : -1) * 220;
          this.hooks.SFX.hit(true);
          this.hooks.spawnBurst(e.x, e.y - e.h * 0.55, 22, '#ffe38a', '#ff4d6a', 260, -80);
          this.hooks.spawnPopup(e.x, e.y - e.h - 18, dmg + ' 反弹暴击!', '#ffe38a', true);
          if (e.hp <= 0) this._killEnemy(e, pr.vx >= 0 ? 1 : -1);
          return true;
        }
      }
      return false;
    }

    getTimeScaleMultiplier() {
      return this.slowMoT > 0 ? 0.26 : 1.0;
    }

    getRankLabel() {
      if (this.rankScore >= 240) return { g: 'SS', sub: '绯月无双', col: '#ffe38a' };
      if (this.rankScore >= 165) return { g: 'S',  sub: '血月剑姬', col: '#ff6e8e' };
      if (this.rankScore >= 105) return { g: 'A',  sub: '疾风残影', col: '#d482ff' };
      if (this.rankScore >= 55)  return { g: 'B',  sub: '初露锋芒', col: '#7ae8ff' };
      return { g: 'C', sub: '试炼演武', col: '#d6c6d0' };
    }

    step(dtRaw, dtGame) {
      if (!this.active) return;
      if (this.slowMoT > 0) this.slowMoT = Math.max(0, this.slowMoT - dtRaw);
      if (this.iaiCD > 0) this.iaiCD = Math.max(0, this.iaiCD - dtGame);
      this.rankScore = Math.max(0, this.rankScore - dtGame * 2.2);

      // Rally HP decay after 3.2s window
      if (this.stats.rallyTimer > 0) {
        this.stats.rallyTimer -= dtGame;
      } else if (this.stats.rallyHp > this.stats.hp) {
        this.stats.rallyHp = Math.max(this.stats.hp, this.stats.rallyHp - dtGame * 34);
      }

      const { hero, FLOOR_Y, WALL_L, WALL_R, projectiles, SFX, spawnBurst } = this.hooks;

      // Update magnetized glowing turquoise Cell orbs
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.life += dtGame;
        if (o.life < 0.28) {
          o.vy += 680 * dtGame;
          o.x += o.vx * dtGame;
          o.y = Math.min(FLOOR_Y - 10, o.y + o.vy * dtGame);
        } else {
          const tx = hero.x, ty = hero.y - 68;
          const dx = tx - o.x, dy = ty - o.y;
          const d = Math.hypot(dx, dy) || 1;
          const spd = 480 + o.life * 420;
          o.x += (dx / d) * spd * dtGame;
          o.y += (dy / d) * spd * dtGame;
          if (d < 22) {
            this.cells++;
            SFX.cell();
            spawnBurst(tx, ty, 3, '#63f5ff', '#ffffff', 90, -25);
            this.orbs.splice(i, 1);
          }
        }
      }

      if (this.dead || this.scrollPending) return;

      // Step living enemies
      let alive = 0;
      for (const e of this.enemies) {
        if (e.dead) continue;
        alive++;
        e.flash = Math.max(0, e.flash - dtGame * 4.5);
        e.cd = Math.max(0, e.cd - dtGame);

        const dx = hero.x - e.x;
        const absDx = Math.abs(dx);
        const dirToHero = dx >= 0 ? 1 : -1;

        if (e.state === 'stun' || e.state === 'hurt') {
          e.stT -= dtGame;
          e.vx *= Math.pow(0.84, dtGame * 60);
          if (e.stT <= 0) { e.state = 'chase'; e.poise = e.poiseMax; }
        } else if (e.state === 'chase') {
          e.facing = dirToHero;
          if (e.ranged) {
            if (absDx < 175) { e.vx = -dirToHero * e.speed * 0.85; e.walkPh += dtGame * 8; }
            else if (absDx > e.range) { e.vx = dirToHero * e.speed; e.walkPh += dtGame * 8; }
            else {
              e.vx *= 0.82;
              if (e.cd <= 0) { e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false; SFX.warn(); }
            }
          } else {
            if (absDx > e.range) {
              e.vx = dirToHero * e.speed;
              e.walkPh += dtGame * 10;
            } else {
              e.vx *= 0.78;
              if (e.cd <= 0) { e.state = 'windup'; e.stT = e.windupDur; e.hitDealt = false; SFX.warn(); }
            }
          }
        } else if (e.state === 'windup') {
          e.vx *= 0.84;
          e.stT -= dtGame;
          if (e.stT <= 0) {
            e.state = 'strike';
            e.stT = e.strikeDur;
            if (!e.ranged) {
              e.vx = e.facing * (e.elite ? 340 : 220);
              SFX.slash(e.elite);
            } else {
              // Fire crimson energy bolt toward Feiyue!
              projectiles.push({
                x: e.x + e.facing * 24,
                y: e.y - 68,
                vx: e.facing * 430,
                vy: 0,
                reflected: false,
                trail: [],
                dmg: e.dmg,
              });
              e.hitDealt = true;
              SFX.slash(false);
            }
          }
        } else if (e.state === 'strike') {
          e.stT -= dtGame;
          e.vx *= Math.pow(0.88, dtGame * 60);
          if (!e.ranged && !e.hitDealt) {
            const reach = e.elite ? 102 : 76;
            const sx = e.x + e.facing * (reach * 0.5);
            if (Math.abs(hero.x - sx) < reach * 0.65 && Math.abs(hero.y - e.y) < 78) {
              e.hitDealt = true;
              this.onHeroDamage(e.dmg, e.facing);
            }
          }
          if (e.stT <= 0) { e.state = 'recover'; e.stT = e.recoverDur; }
        } else if (e.state === 'recover') {
          e.vx *= 0.84;
          e.stT -= dtGame;
          if (e.stT <= 0) { e.state = 'chase'; e.cd = e.elite ? 0.85 : 0.68; }
        }

        e.x = clamp(e.x + e.vx * dtGame, WALL_L + 28, WALL_R - 28);
        e.y = FLOOR_Y;
      }

      // Clean dead enemies & trigger Dead Cells 3-Scroll Picker when wave cleared!
      if (alive === 0 && !this.scrollPending) {
        this.waveClearTimer += dtGame;
        if (this.waveClearTimer >= 0.85) {
          this.waveClearTimer = 0;
          this.enemies = [];
          this.scrollPending = true;
          this.hooks.onScrollChoice(SCROLL_POOL);
        }
      }
    }

    // ==================== Painterly Vanillaware Enemy & HUD Renderers ====================
    drawEnemies(ctx, time) {
      if (!this.active) return;

      for (const e of this.enemies) {
        if (e.dead) continue;
        const x = Math.round(e.x), y = Math.round(e.y);
        const f = e.flash > 0.15;
        const bob = e.state === 'chase' ? Math.abs(Math.sin(e.walkPh)) * 4 : Math.sin(time * 4 + e.x) * 1.5;

        ctx.save();
        // Ground contact shadow
        ctx.fillStyle = 'rgba(4, 2, 10, 0.52)';
        ctx.beginPath(); ctx.ellipse(x, y + 1, e.elite ? 30 : 22, 5.5, 0, 0, Math.PI * 2); ctx.fill();

        ctx.translate(x, y - bob);
        ctx.scale(e.facing, 1);

        if (e.type === 'oniSamurai') this._drawOniSamurai(ctx, e, f, time);
        else if (e.type === 'lanternBow') this._drawLanternArcher(ctx, e, f, time);
        else this._drawAshRonin(ctx, e, f, time);

        ctx.restore();

        // Enemy HP bar + Stun stars + Dead Cells Iconic Golden '!' Parry Telegraph!
        const bw = e.elite ? 62 : 44;
        const bx = x - bw * 0.5, by = y - e.h - 16;
        ctx.fillStyle = 'rgba(12, 5, 16, 0.82)';
        ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
        ctx.fillStyle = e.elite ? '#ff9447' : '#e62e4d';
        ctx.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 5);

        if (e.state === 'stun') {
          ctx.save();
          ctx.fillStyle = '#ffe552';
          for (let s = 0; s < 3; s++) {
            const a = time * 6.5 + (s * Math.PI * 2) / 3;
            ctx.beginPath();
            ctx.arc(x + Math.cos(a) * 16, by - 10 + Math.sin(a) * 4, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (e.state === 'windup') {
          // DEAD CELLS SIGNATURE GOLDEN '!' ATTACK TELEGRAPH!
          const pulse = 1 + Math.sin(time * 48) * 0.14;
          ctx.save();
          ctx.translate(x, by - 22);
          ctx.scale(pulse, pulse);
          ctx.shadowColor = '#ffe347'; ctx.shadowBlur = 16;
          ctx.fillStyle = '#1a0812';
          ctx.beginPath(); ctx.roundRect(-7, -18, 14, 32, 4); ctx.fill();
          ctx.fillStyle = '#ffe95c';
          ctx.beginPath(); ctx.roundRect(-3.5, -14, 7, 17, 2); ctx.fill();
          ctx.beginPath(); ctx.arc(0, 8, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }

      // Draw glowing turquoise Dead Cells soul orbs!
      for (const o of this.orbs) {
        ctx.save();
        ctx.shadowColor = '#4ef0ff'; ctx.shadowBlur = 14;
        ctx.fillStyle = '#4ef0ff';
        ctx.beginPath(); ctx.arc(o.x, o.y, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(o.x, o.y, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    _drawAshRonin(ctx, e, f, time) {
      const lean = e.state === 'strike' ? 0.28 : e.state === 'windup' ? -0.18 : 0.08;
      ctx.rotate(lean);
      ctx.strokeStyle = '#1c0912'; ctx.lineWidth = 1.6;
      // Dark indigo tattered cloak + legs
      ctx.fillStyle = f ? '#ffffff' : '#261422';
      ctx.beginPath();
      ctx.moveTo(-14, -76); ctx.lineTo(14, -76); ctx.lineTo(20, -14); ctx.lineTo(-22, -14); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Legs
      ctx.fillStyle = f ? '#ffe8d6' : '#180c16';
      ctx.fillRect(-10, -24, 7, 24); ctx.fillRect(4, -24, 7, 24);
      // Crimson sash & chest armor plates
      ctx.fillStyle = f ? '#ffe38a' : '#8f162c';
      ctx.fillRect(-15, -52, 30, 9);
      ctx.fillStyle = f ? '#ffffff' : '#4a1524';
      ctx.beginPath(); ctx.roundRect(-14, -78, 28, 28, 5); ctx.fill(); ctx.stroke();
      // Woven Ronin Kasa straw hat & glowing red demon eyes!
      ctx.fillStyle = f ? '#ffe38a' : '#1a0a14';
      ctx.beginPath(); ctx.arc(0, -86, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff385c';
      ctx.beginPath(); ctx.arc(4, -86, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = f ? '#ffffff' : '#5e3c2c';
      ctx.beginPath();
      ctx.moveTo(-26, -90); ctx.quadraticCurveTo(0, -108, 26, -90); ctx.lineTo(18, -86); ctx.lineTo(-18, -86); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Katana blade
      ctx.save();
      const sAng = e.state === 'windup' ? -2.2 : e.state === 'strike' ? 0.35 : -0.45;
      ctx.translate(6, -64); ctx.rotate(sAng);
      ctx.fillStyle = e.state === 'strike' ? '#ffe38a' : '#cfdbe8';
      ctx.fillRect(0, -2, 54, 4);
      ctx.strokeRect(0, -2, 54, 4);
      ctx.restore();
    }

    _drawLanternArcher(ctx, e, f, time) {
      ctx.strokeStyle = '#1c0912'; ctx.lineWidth = 1.5;
      // Floating/striding palace robe
      const g = ctx.createLinearGradient(0, -86, 0, -6);
      g.addColorStop(0, f ? '#ffffff' : '#5c1428');
      g.addColorStop(1, f ? '#ffe4b0' : '#240c1a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-12, -78); ctx.lineTo(12, -78); ctx.lineTo(22, -8); ctx.lineTo(-22, -8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Gold trim & glowing spirit lantern head
      ctx.fillStyle = '#e8aa46';
      ctx.fillRect(-14, -52, 28, 5);
      const hg = ctx.createRadialGradient(2, -88, 2, 0, -88, 15);
      hg.addColorStop(0, '#fff6c4'); hg.addColorStop(0.55, f ? '#ffffff' : '#ff5468'); hg.addColorStop(1, '#5e0c1e');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.ellipse(0, -88, 12, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Bow / Crossbow aimed forward
      ctx.strokeStyle = '#f2c46b'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(14, -64, 18, -1.1, 1.1); ctx.stroke();
      if (e.state === 'windup') {
        ctx.shadowColor = '#ff385c'; ctx.shadowBlur = 12;
        ctx.strokeStyle = '#ff5470'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(4, -64); ctx.lineTo(36, -64); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    _drawOniSamurai(ctx, e, f, time) {
      const lean = e.state === 'strike' ? 0.30 : e.state === 'windup' ? -0.22 : 0.04;
      ctx.rotate(lean);
      ctx.strokeStyle = '#18070f'; ctx.lineWidth = 1.8;
      // Heavy crimson-gold armored cape & legs
      ctx.fillStyle = f ? '#ffffff' : '#3a0c1a';
      ctx.beginPath();
      ctx.moveTo(-22, -104); ctx.lineTo(20, -104); ctx.lineTo(30, -10); ctx.lineTo(-32, -10); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1c0a14';
      ctx.fillRect(-15, -30, 11, 30); ctx.fillRect(5, -30, 11, 30);
      // Heavy segmented samurai cuirass & pauldrons
      const ag = ctx.createLinearGradient(0, -106, 0, -48);
      ag.addColorStop(0, f ? '#ffffff' : '#b81a34'); ag.addColorStop(1, f ? '#ffe38a' : '#4d0a1a');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.roundRect(-22, -104, 44, 52, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e8b34c';
      ctx.fillRect(-24, -104, 48, 7); ctx.fillRect(-20, -68, 40, 6);
      // Horned Kabuto Demon Helmet + glowing golden eyes!
      ctx.fillStyle = f ? '#ffffff' : '#260b16';
      ctx.beginPath(); ctx.arc(0, -114, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -124); ctx.quadraticCurveTo(-16, -138, -18, -148);
      ctx.moveTo(0, -124); ctx.quadraticCurveTo(16, -138, 18, -148);
      ctx.stroke();
      ctx.fillStyle = '#ffe552';
      ctx.beginPath(); ctx.arc(6, -114, 3.2, 0, Math.PI * 2); ctx.fill();
      // Massive Odachi Greatsword
      ctx.save();
      const sAng = e.state === 'windup' ? -2.35 : e.state === 'strike' ? 0.42 : -0.65;
      ctx.translate(10, -82); ctx.rotate(sAng);
      ctx.fillStyle = e.state === 'strike' ? '#ffe38a' : '#e0e8f4';
      ctx.fillRect(0, -3.5, 86, 7);
      ctx.strokeStyle = '#300a14'; ctx.lineWidth = 1.4; ctx.strokeRect(0, -3.5, 86, 7);
      ctx.restore();
    }

    drawOverlayHud(ctx, W, H) {
      if (!this.active) return;

      // 1) Dead Cells Bottom-Left Vitality / Rally-HP / Flask / Cells Bar
      ctx.save();
      const x = 16, y = 16;
      ctx.fillStyle = 'rgba(12, 6, 18, 0.80)';
      ctx.strokeStyle = 'rgba(255, 214, 134, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(x, y, 254, 62, 12); ctx.fill(); ctx.stroke();

      // HP Bar Track + Orange Rally-HP + Crimson Current HP
      const bx = x + 12, by = y + 12, bw = 230, bh = 13;
      ctx.fillStyle = '#220b16';
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 5); ctx.fill();
      const rallyW = bw * clamp(this.stats.rallyHp / this.stats.maxHp, 0, 1);
      if (rallyW > 0) {
        ctx.fillStyle = '#ff9c38';
        ctx.beginPath(); ctx.roundRect(bx, by, rallyW, bh, 5); ctx.fill();
      }
      const hpW = bw * clamp(this.stats.hp / this.stats.maxHp, 0, 1);
      if (hpW > 0) {
        const hg = ctx.createLinearGradient(bx, by, bx + hpW, by);
        hg.addColorStop(0, '#c81434'); hg.addColorStop(1, '#ff4d6d');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.roundRect(bx, by, hpW, bh, 5); ctx.fill();
      }
      ctx.fillStyle = '#fff5ea';
      ctx.font = '800 10.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HP ' + Math.ceil(this.stats.hp) + ' / ' + this.stats.maxHp, bx + bw * 0.5, by + 10.2);

      // Flasks, Iai CD, Scrolls & Cells row
      ctx.textAlign = 'left';
      ctx.font = '750 11.5px system-ui, sans-serif';
      ctx.fillStyle = '#ff8da2';
      ctx.fillText('🧪 ' + this.stats.flasks + '/' + this.stats.maxFlasks, bx, y + 46);
      ctx.fillStyle = '#63f5ff';
      ctx.fillText('💠 ' + this.cells, bx + 54, y + 46);
      ctx.fillStyle = this.iaiCD <= 0 ? '#ffe38a' : '#8b7b86';
      ctx.fillText(this.iaiCD <= 0 ? '⚡ Q居合就绪' : ('Q ' + this.iaiCD.toFixed(1) + 's'), bx + 104, y + 46);
      ctx.fillStyle = '#f2dbe2';
      ctx.textAlign = 'right';
      ctx.fillText('第 ' + this.wave + ' 波', bx + bw, y + 46);
      ctx.restore();

      // 2) Top-Right Stylized Combat Rank Badge (C -> B -> A -> S -> SS)
      const rk = this.getRankLabel();
      ctx.save();
      const rx = W - 126, ry = 16;
      ctx.fillStyle = 'rgba(12, 6, 18, 0.80)';
      ctx.strokeStyle = rk.col;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(rx, ry, 110, 48, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rk.col;
      ctx.font = '900 22px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(rk.g, rx + 12, ry + 31);
      ctx.fillStyle = '#f4e4eb';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.fillText(rk.sub, rx + 46, ry + 22);
      ctx.fillStyle = '#b9a3ae';
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillText('斩杀 ' + this.kills, rx + 46, ry + 38);
      ctx.restore();

      // 3) Witch-Time Perfect Dodge vignette tint
      if (this.slowMoT > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(154, 62, 224, ' + clamp(this.slowMoT * 0.45, 0, 0.16) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }
  }

  global.FeiyueCombatArena = CombatArena;
})(window);
