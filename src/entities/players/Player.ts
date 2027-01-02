import { ATTACK_BUFFER, BUFFER, COMBO_WINDOW, CORNER, COYOTE, moveAccel, HEAVY_BUFFER, GRAVITY, JUMP_V, MAX_FALL, PERFECT_WINDOW, T, TILE } from '../../config/constants';
import { CHARACTERS, type CharDef, type HitSpec, type Move } from '../../data/characters';
import { makeBody, noInput, type Body, type InputState } from '../../core/types';
import { collides, moveBody } from '../../systems/physics';
import { CORE, CORE_K, PASSIVE } from '../../data/characters/core';
import { AFFIXES } from '../../data/items/affixes';
import { Procs } from '../../systems/procs';
import { derive, mitigate, type Derived, type Profile } from '../../systems/profile';
import { approach, clamp, sign } from '../../utils/math';
import { COMBO } from '../../data/feedback';
import type { World } from '../../core/World';
import { moveClass } from '../../data/vfx';
import { ENV, type HurtBy } from '../../systems/death';

export class Player {
  b: Body; def: CharDef; d: Derived; dir: 1 | -1 = 1; dead = false; anim = 'idle'; animT = 0;
  prev: InputState = noInput(); buf = { jump: 0, attack: 0, heavy: 0, skill: 0, dash: 0 };
  coyote = 0; airJump = 0; move: Move | null = null; moveT = 0; fired = 0; moveKind = ''; comboI = 0; comboT = 0; charge = 0; charging = false;
  dodgeT = 0; dodgeCd = 0; dodgeDir = 1; dodgeAge = 9; inv = 0; hurtT = 0; guard = false; guardAge = 9; guardBreak = 0; crouch = false; /** 按住上／下查看：-1、0、1（僅供攝影機） */ look = 0;
  cds = [0, 0, 0, 0]; sel = 0; shield = 0; shieldMax = 0; shieldT = 0; echoT = 0; droneT = 0; droneCd = 0; counterT = 0; dodgeBuffT = 0; fuel = 1; healT = 0; winT = 0; landT = 0; carrying: string | null = null; dashHits = new Set<any>(); prevInteract = false;
  /** 角色核心資源（不屈／殘影／專注／超載） */ core = 0; coreT = 0; /** 必定暴擊的出招序號 */ sureSeq = -1; private coreSeq = -1; overT = 0; private spent = 0; procs = new Procs(this);
  /** 諾瓦被動的內建冷卻 */ private passT = 0; /** 受反擊強化的出招序號，與已計過第一下命中的序號 */ private boostSeq = -1; private boostDone = -1;
  /** 出招序號，供連擊評級辨識同一次出招 */ seq = 0; safe = { x: 0, y: 0, g: 1 as 1 | -1 }; stat = { melee: 0, ranged: 0 };
  constructor(public w: World, public p: Profile, x: number, y: number) { this.def = CHARACTERS[p.char]; this.d = derive(p); this.b = makeBody(x, y, 36, 84); this.safe = { x, y, g: 1 }; }
  refresh() { const old = this.d; this.d = derive(this.p); if (this.d.hp > old.hp) this.p.hp += this.d.hp - old.hp; this.p.hp = Math.min(this.p.hp, this.d.hp); this.p.ep = Math.min(this.p.ep, this.d.ep); }
  gainCore(n: number) { const c = CORE[this.def.id], o = this.core; this.core = clamp(this.core + n, 0, c.max); if (n > 0) this.coreT = c.hold; if (this.core === c.max && o < c.max) { this.w.emit({ t: 'sfx', id: 'ready' }); this.w.emit({ t: 'coreFull', name: c.name }); } }
  /** 攻擊命中：同一次出招只計一次 */
  onHit(mv: string | undefined, seq: number | undefined, dist: number) {
    if (!mv || mv === 'drone' || mv === 'trap' || seq === undefined) return; if (mv.startsWith('skill')) this.procs.skillHit(+mv.slice(5)); if (seq === this.coreSeq) return; this.coreSeq = seq; const id = this.def.id; if (id === 'aria') this.gainCore(1); else if (id === 'kairo' && seq !== this.sureSeq) { if (dist > CORE_K.kairoFar) this.gainCore(1); else if (dist < CORE_K.kairoNear) this.gainCore(-1); }
  }
  /** 專屬被動：本次命中額外的暴擊率（凱洛遠距射擊） */
  passiveCrit(shot: boolean, mv: string | undefined, dist: number) { return this.def.id === 'kairo' && shot && !!mv && dist > PASSIVE.kairoFar ? PASSIVE.kairoCrit : 0; }
  /** 專屬被動：造成傷害後的能量回復（凱洛遠距射擊、諾瓦技能與無人機） */
  passiveHit(shot: boolean, skill: boolean, mv: string | undefined, dist: number) {
    let n = 0; if (this.passiveCrit(shot, mv, dist)) n = PASSIVE.kairoEp; else if (this.def.id === 'nova' && skill && this.passT <= 0) { n = PASSIVE.novaEp; this.passT = PASSIVE.novaCd; } if (n) this.p.ep = Math.min(this.d.ep, this.p.ep + n);
  }
  /** 這一擊是否為反擊強化後的第一下命中 */
  takeBoost(mv: string | undefined, seq: number | undefined) { if (seq === undefined || seq !== this.boostSeq || seq === this.boostDone || mv === 'dash') return false; this.boostDone = seq; return true; }
  /** 反擊與閃避增益合計的傷害倍率；沒有時為 1 */
  get boost() { return (this.counterT > 0 ? CORE_K.counter : 1) * (this.dodgeBuffT > 0 ? CORE_K.counter : 1); }
  get cx() { return this.b.x; }
  get cy() { return this.b.y - this.b.h / 2; }
  get busy() { return !!this.move && this.moveT < this.move.cancel; }

  update(dt: number, inp: InputState, latched: Partial<InputState> = {}) {
    this.look = inp.up ? -1 : inp.down ? 1 : 0;
    const w = this.w, b = this.b, pr = this.prev; b.px = b.x; b.py = b.y; this.animT += dt;
    if (this.dead) { b.vx = approach(b.vx, 0, 900 * dt); b.vy = Math.min(MAX_FALL, b.vy + GRAVITY * dt); moveBody(w, b, dt); this.setAnim('die'); return; }
    // ---- 計時器 ----
    for (const k of ['dodgeCd', 'inv', 'counterT', 'dodgeBuffT', 'echoT', 'comboT', 'healT', 'landT', 'winT', 'guardBreak'] as const) if (this[k] > 0) this[k] -= dt;
    if (this.passT > 0) this.passT -= dt; this.procs.tick(dt); if (this.overT > 0) this.overT -= dt; if (this.core > 0 && (this.coreT -= dt) <= 0) { this.core--; this.coreT = CORE[this.def.id].drop; }
    this.guardAge += dt; this.dodgeAge += dt; for (let i = 0; i < 4; i++) if (this.cds[i] > 0) this.cds[i] -= dt;
    if (this.shieldT > 0 && (this.shieldT -= dt) <= 0) this.shield = 0;
    this.p.ep = Math.min(this.d.ep, this.p.ep + this.d.regen * dt);
    // ---- 輸入緩衝 ----
    const press = (k: keyof InputState) => (!!inp[k] && !pr[k]) || !!latched[k]; const bf = this.buf as any;
    for (const k of ['jump', 'attack', 'heavy', 'skill', 'dash'] as const) bf[k] = press(k) ? (k === 'attack' ? ATTACK_BUFFER : k === 'heavy' ? HEAVY_BUFFER : BUFFER) : Math.max(0, bf[k] - dt);
    if (inp.sel >= 0 && inp.sel !== pr.sel) { this.sel = inp.sel; w.emit({ t: 'sfx', id: 'ui' }); }
    if (press('heal')) this.useHeal();
    const zone = w.zoneAt(b.x), low = zone === 'lowg', wantG: 1 | -1 = zone === 'flip' && w.flipped ? -1 : 1;
    if (wantG !== b.g) { b.g = wantG; b.ground = false; b.ride = null; w.emit({ t: 'fx', id: 'grav', x: b.x, y: this.cy }); }
    const G = b.g, gmul = low ? 0.34 : 1;
    if (this.hurtT > 0) { this.hurtT -= dt; this.move = null; this.charging = false; this.guard = false; b.vx = approach(b.vx, 0, 700 * dt); }
    const free = this.hurtT <= 0 && !this.busy && this.dodgeT <= 0;
    // 普通攻擊的傷害全部送出後，收招可直接以技能或重攻擊取消
    const chain = free || (this.hurtT <= 0 && this.dodgeT <= 0 && !!this.move && this.moveKind.startsWith('combo') && this.fired >= this.move.hits.length);
    const ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    // ---- 閃避（可取消攻擊） ----
    if (bf.dash > 0 && this.dodgeT <= 0 && this.dodgeCd <= 0 && this.hurtT <= 0 && (!this.move || this.moveT > 0.06)) {
      bf.dash = 0; this.dodgeT = 0.24; this.dodgeAge = 0; this.dodgeCd = this.d.dodgeCd; this.dodgeDir = ax || this.dir; this.dir = this.dodgeDir as 1 | -1; this.inv = Math.max(this.inv, 0.26); this.move = null; this.charging = false; this.guard = false; this.dashHits.clear();
      if (this.d.fx.has('dodgeBuff')) this.dodgeBuffT = 2; w.emit({ t: 'sfx', id: 'dodge' }); w.emit({ t: 'fx', id: 'dash', x: b.x, y: this.cy, dir: this.dodgeDir });
    }
    // ---- 防禦 ----
    const canGuard = free && !this.move && b.ground && !this.carrying && this.guardBreak <= 0;
    if (inp.guard && canGuard) { if (!this.guard) { this.guardAge = 0; w.emit({ t: 'sfx', id: 'guard' }); } this.guard = true; } else if (!inp.guard || !canGuard) this.guard = false;
    // ---- 蹲下 ----
    const wantCrouch = inp.down && b.ground && free && !this.guard && G === 1;
    if (wantCrouch !== this.crouch) { if (wantCrouch) { b.h = 50; this.crouch = true; } else { b.h = 84; if (collides(w, b) && G === 1) b.h = 50; else this.crouch = false; } }
    // ---- 水平移動 ----
    let sp = this.d.speed * (this.echoT > 0 ? 1.2 : 1) * (this.carrying ? 0.72 : 1) * (this.procs.speedT > 0 ? 1 + AFFIXES.tailwind.v : 1) * w.fieldK(b);
    if (this.dodgeT > 0) { this.dodgeT -= dt; b.vx = this.dodgeDir * this.def.dodgeV * (this.dodgeT > 0.05 ? 1 : 0.6); if (b.vy * G > 0) b.vy *= 0.8; if (this.d.fx.has('dashStrike')) w.dashStrike(this); }
    else if (this.hurtT <= 0) {
      const root = this.guard || (this.crouch && b.ground);
      if (this.move && (this.moveT < this.move.cancel || !ax)) { const spin = this.move.fx === 'spin'; b.vx = spin ? ax * sp * 0.75 : approach(b.vx, b.ground ? 0 : ax * sp * 0.5, 1500 * dt); }
      else { if (ax && !root) this.dir = ax as 1 | -1; if (this.guard && ax) this.dir = ax as 1 | -1; if (this.charging) sp *= 0.55; b.vx = approach(b.vx, root ? 0 : ax * sp, moveAccel(this.def.accel, b.ground, ax * b.vx < 0) * dt); }
    }
    // ---- 跳躍 ----
    if (b.ground) { this.coyote = COYOTE; this.airJump = this.d.fx.has('doubleJump') ? 1 : 0; this.fuel = Math.min(1, this.fuel + dt * 4); } else this.coyote -= dt;
    if (bf.jump > 0 && this.hurtT <= 0 && !(this.busy && this.moveT < 0.08) && this.dodgeT <= 0.1) {
      const on = Math.floor((b.y + 2) / TILE), l = w.tileAt(Math.floor(b.x / TILE), on);
      if (inp.down && b.ground && G === 1 && (l === T.ONEWAY || b.ride)) { b.drop = 0.2; b.ride = null; b.ground = false; bf.jump = 0; b.y += 2; this.crouch = false; b.h = 84; }
      else if (this.coyote > 0 || this.airJump > 0) {
        if (this.coyote <= 0) { this.airJump--; w.emit({ t: 'fx', id: 'djump', x: b.x, y: b.y }); } if (this.crouch) { b.h = 84; this.crouch = false; if (collides(w, b)) { b.h = 50; this.crouch = true; } }
        b.vy = -JUMP_V * G * (this.carrying ? 0.92 : 1); b.ground = false; b.ride = null; this.coyote = 0; bf.jump = 0; this.guard = false; if (this.move && this.moveT >= this.move.cancel) this.move = null; w.emit({ t: 'sfx', id: 'jump' }); w.emit({ t: 'fx', id: 'dust', x: b.x, y: G === 1 ? b.y : b.y - b.h });
      }
    }
    if (!inp.jump && b.vy * G < -380 && !low && !(this.move?.lift)) b.vy = -380 * G;
    if (low && inp.jump && !b.ground && this.fuel > 0 && b.vy > -330) { b.vy = Math.max(-340, b.vy - 1700 * dt); this.fuel -= dt * 0.55; w.emit({ t: 'fx', id: 'thrust', x: b.x, y: b.y }); }
    // ---- 攻擊 ----
    if (bf.heavy > 0 && !this.charging && chain && !this.guard && !this.carrying) { bf.heavy = 0; this.charging = true; this.charge = 0; this.move = null; }
    if (this.charging) {
      this.charge = Math.min(1, this.charge + dt / ((this.d.fx.has('overcharge') ? 0.42 : 0.7) / (this.procs.has('surge') ? 1 + AFFIXES.surge.v : 1)));
      if (!inp.heavy) { const full = this.charge >= 1; this.charging = false; if (!this.busy && this.dodgeT <= 0) this.start(full ? this.def.charged : this.def.heavy, full ? 'charged' : 'heavy'); }
    }
    if (chain && !this.charging && !this.carrying) {
      if (bf.skill > 0) { bf.skill = 0; this.cast(this.sel); }
      else if (free && bf.attack > 0 && (!this.move || this.moveT >= this.move.dur - 0.03)) { bf.attack = 0; this.guard = false; if (!b.ground) this.start(this.def.air, 'air'); else { if (this.comboT <= 0) this.comboI = 0; this.start(this.def.combo[this.comboI], 'combo' + this.comboI); this.comboT = this.def.combo[this.comboI].dur + COMBO_WINDOW; this.comboI = (this.comboI + 1) % this.def.combo.length; } }
    }
    if (this.move) {
      this.moveT += dt; const mv = this.move;
      while (this.move && this.fired < mv.hits.length && mv.hits[this.fired].t <= this.moveT) this.fire(mv.hits[this.fired++]);
      if (this.move && this.moveT >= mv.dur) { this.move = null; this.comboT = COMBO_WINDOW; }
    }
    // ---- 重力與移動 ----
    const wasG = b.ground, fall = b.vy * G; b.vy = clamp(b.vy + GRAVITY * gmul * G * dt, -MAX_FALL, MAX_FALL);
    if (b.ground && b.g === 1) { const under = w.tileAt(Math.floor(b.x / TILE), Math.floor((b.y + 2) / TILE)); if (under === T.CONV_L) b.x -= 110 * dt; if (under === T.CONV_R) b.x += 110 * dt; if ((under === T.CONV_L || under === T.CONV_R) && collides(w, b)) b.x += under === T.CONV_L ? 110 * dt : -110 * dt; }
    if (b.g === 1 && b.vy < 0) this.corner(dt);
    moveBody(w, b, dt);
    if (b.ground && !wasG && fall > 350) { this.landT = 0.12; w.emit({ t: 'sfx', id: 'land' }); w.emit({ t: 'fx', id: 'dust', x: b.x, y: G === 1 ? b.y : b.y - b.h }); }
    // ---- 陷坑 ----
    if (w.hazardAt(b) || b.y > w.def.h * TILE + 100 || b.y < -200) this.fallOut();
    else if (b.ground && !b.ride && this.inv <= 0 && w.safeGround(b)) this.safe = { x: b.x, y: b.y, g: b.g };
    // ---- 無人機 ----
    if (this.droneT > 0) { this.droneT -= dt; if ((this.droneCd -= dt) <= 0) { const e = w.nearest(b.x, this.cy, 520); if (e) { this.droneCd = this.overT > 0 ? 0.28 : 0.42; w.droneShot(this, e); } } }
    this.pickAnim(ax); this.prev = { ...inp };
  }
  /** 起跳時只有邊角擋住頭頂：往空處推開幾個像素，而不是撞頭落下 */
  private corner(dt: number) { const b = this.b, w = this.w, y = b.y, x = b.x; b.y = y + b.vy * dt; if (collides(w, b)) for (let s = 2; s <= CORNER; s += 2) for (const d of [this.dir, -this.dir]) { b.x = x + s * d; if (!collides(w, b)) { b.y = y; if (!collides(w, b)) return; b.y = y + b.vy * dt; } } b.x = x; b.y = y; }
  private pickAnim(ax: number) {
    const b = this.b;
    this.setAnim(this.winT > 0 ? 'win' : this.hurtT > 0 ? 'hurt' : this.dodgeT > 0 ? 'dodge' : this.move ? this.move.anim : this.guard ? 'guard' : this.charging ? 'charge' : !b.ground ? (b.vy * b.g < 0 ? 'jump' : 'fall') : this.crouch ? 'crouch' : this.landT > 0 && !ax ? 'land' : Math.abs(b.vx) > this.d.speed * 0.7 ? 'run' : Math.abs(b.vx) > 20 ? 'walk' : 'idle');
  }
  setAnim(a: string) { if (this.anim !== a) { this.anim = a; this.animT = 0; } }
  start(m: Move, kind: string) {
    this.seq++; const hv = kind === 'heavy' || kind === 'charged', id = this.def.id; this.spent = 0; if (hv && id === 'rayne') { this.spent = this.core; this.core = 0; } if (hv && id === 'kairo' && this.core >= CORE.kairo.max) { this.core = 0; this.sureSeq = this.seq; }
    this.move = m; this.moveT = 0; this.fired = 0; this.moveKind = kind; this.animT = 0; this.guard = false;
    const melee = m.hits.some((h) => h.type === 'melee'); this.stat[melee ? 'melee' : 'ranged']++;
    if (m.lunge) { const near = this.w.nearest(this.b.x, this.cy, 90); this.b.vx = this.dir * m.lunge * (near && this.b.ground && !m.fx ? 0.4 : 1); } if (m.lift) { this.b.vy = -m.lift * this.b.g; this.b.ground = false; } if (m.iframe) this.inv = Math.max(this.inv, m.iframe);
    this.w.emit({ t: 'move', x: this.b.x, y: this.cy, dir: this.dir, kind, cls: moveClass(m), seq: this.seq, char: this.def.id });
  }
  epCost(i: number) { return this.def.id === 'nova' && this.core >= CORE.nova.max ? 0 : Math.round(this.def.skills[i].ep * (this.procs.has('thrift') ? 1 - AFFIXES.thrift.v : 1)); }
  cast(i: number) {
    const s = this.def.skills[i]; if (this.cds[i] > 0) { this.w.emit({ t: 'deny', why: '技能冷卻中' }); return; } const over = this.def.id === 'nova' && this.core >= CORE.nova.max, cost = this.epCost(i); if (this.p.ep < cost) { this.w.emit({ t: 'deny', why: '能量不足' }); return; }
    this.p.ep -= cost; if (over) { this.core = 0; this.overT = CORE_K.novaDrone; if (this.droneT > 0) this.droneT += CORE_K.novaDrone; } else if (this.def.id === 'nova') this.gainCore(1); this.procs.cast(); this.p.s.skillCasts[i]++; this.cds[i] = s.cd * (this.d.fx.has('cdr') ? 0.75 : 1); this.start(s.move, 'skill' + i); this.w.emit({ t: 'cast', name: s.name });
  }
  /** 計算本次攻擊倍率：反擊、閃避增益、蓄力等 */
  private power(skill: boolean) {
    let k = this.d.atk; if (skill) k *= this.d.skill * (1 + this.p.skillLv[+this.moveKind.slice(5)] * 0.15);
    if (this.boost > 1) { k *= this.boost; this.boostSeq = this.seq; } if (this.def.id === 'aria') k *= 1 + this.core * CORE_K.ariaHit; if (this.spent) k *= 1 + this.spent * CORE_K.rayneHeavy; if (this.sureSeq === this.seq) k *= CORE_K.kairoShot; return k * this.procs.power(this.moveKind);
  }
  private fire(h0: HitSpec) {
    const h: HitSpec = h0.type !== 'call' && h0.heavy && this.procs.has('crush') && !this.moveKind.startsWith('skill') ? { ...h0, stun: h0.stun * 1.35 } : h0;
    const w = this.w, skill = this.moveKind.startsWith('skill'), pow = this.power(skill), cls = moveClass(this.move!);
    w.emit({ t: 'release', x: this.b.x, y: this.cy, dir: this.dir, kind: this.moveKind, cls, i: this.fired - 1, n: this.move!.hits.length, seq: this.seq, char: this.def.id, heavy: h.type !== 'call' && !!h.heavy });
    if (h.type === 'melee') w.strike({ owner: 'p', src: this, ox: h.both ? 0 : h.x, oy: 0, w: h.w, h: h.h, both: !!h.both, life: h.life ?? 0.09, dmg: pow * h.m, kb: h.kb, stun: h.stun, heavy: !!h.heavy, emp: !!h.emp, skill, mv: this.moveKind, seq: this.seq });
    else if (h.type === 'shot') {
      const n = h.n ?? 1; const aim = w.aimAssist(this, h.v);
      for (let i = 0; i < n; i++) { const a = aim + (n > 1 ? ((i / (n - 1)) - 0.5) * (h.spread ?? 0) : 0); w.shoot({ owner: 'p', src: this, kind: h.kind ?? 'bolt', x: this.b.x + this.dir * 30, y: this.cy - 6 * this.b.g, vx: Math.cos(a) * h.v * this.dir, vy: Math.sin(a) * h.v, r: h.r ?? 8, dmg: pow * h.m, life: h.life ?? 1, kb: h.kb, stun: h.stun, heavy: !!h.heavy, pierce: !!h.pierce, homing: h.homing ?? 0, skill, mv: this.moveKind, seq: this.seq }); }
      if (this.b.ground && h.heavy) this.b.vx = -this.dir * 120;
    } else this.call(h.fn);
    if (this.moveKind === 'combo' + (this.def.combo.length - 1) && this.d.fx.has('wave') && this.fired === this.move?.hits.length) w.shoot({ owner: 'p', src: this, kind: 'slashwave', x: this.b.x + this.dir * 40, y: this.cy, vx: this.dir * 720, vy: 0, r: 26, dmg: this.d.atk * 0.9, life: 0.5, kb: 100, stun: 0.15, heavy: false, pierce: true, homing: 0, mv: this.moveKind, seq: this.seq });
    if (this.fired === this.move?.hits.length) { this.counterT = 0; this.dodgeBuffT = 0; this.procs.riposteT = 0; }
  }
  private call(fn: string) {
    const w = this.w, lv = 1 + this.p.skillLv[this.sel] * 0.15;
    if (fn === 'shield') this.addShield(this.d.hp * 0.4 * lv, 7);
    if (fn === 'barrier') { this.addShield(this.d.hp * 0.35 * lv, 6); this.heal(this.d.hp * 0.08); }
    if (fn === 'echo') { this.echoT = 7; w.emit({ t: 'sfx', id: 'shield' }); }
    if (fn === 'drone') { this.droneT = 14; this.droneCd = 0.2; w.emit({ t: 'sfx', id: 'device' }); }
    if (fn === 'trap') { w.traps.push({ x: this.b.x + this.dir * 40, y: this.b.y, life: 12, dmg: this.power(true) * 2 }); w.emit({ t: 'sfx', id: 'device' }); }
    if (fn === 'blink') { const x0 = this.b.x; const pow = this.power(true) * 1.9; let moved = 0; while (moved < 270) { const ox = this.b.x; this.b.x += this.dir * 12; if (collides(w, this.b)) { this.b.x = ox; break; } moved += 12; } this.b.vy = 0; w.strike({ owner: 'p', src: this, ox: 0, oy: 0, w: Math.abs(this.b.x - x0) + 110, h: 100, both: true, life: 0.05, dmg: pow, kb: 60, stun: 0.5, heavy: false, emp: false, skill: true, mv: this.moveKind, seq: this.seq }, (x0 + this.b.x) / 2); w.emit({ t: 'fx', id: 'blink', x: x0, y: this.cy, x2: this.b.x }); }
  }
  addShield(n: number, t: number) { this.shield = Math.max(this.shield, n); this.shieldMax = Math.max(this.shield, 1); this.shieldT = t; this.w.emit({ t: 'sfx', id: 'shield' }); }
  heal(n: number) { n *= 1 + this.procs.set('life'); this.p.hp = Math.min(this.d.hp, this.p.hp + n); this.w.emit({ t: 'heal', x: this.b.x, y: this.cy, n: Math.round(n) }); }
  useHeal() { if (this.dead || this.healT > 0 || this.hurtT > 0) return; if (this.p.heals <= 0) return this.w.emit({ t: 'deny', why: '沒有生命恢復裝置' }); if (this.p.hp >= this.d.hp) return this.w.emit({ t: 'deny', why: '生命值已滿' }); this.p.heals--; this.w.levelStat((s) => s.healsUsed++); this.healT = 0.8; this.heal(this.d.hp * 0.45); this.w.emit({ t: 'sfx', id: 'heal' }); }
  useCell() { if (this.p.cells <= 0 || this.p.ep >= this.d.ep) return false; this.p.cells--; this.p.ep = Math.min(this.d.ep, this.p.ep + 60); this.w.emit({ t: 'sfx', id: 'heal' }); return true; }
  useShieldItem() { if (this.p.shields <= 0) return false; this.p.shields--; this.addShield(this.d.hp * 0.5, 12); return true; }
  fallOut() { const b = this.b; b.x = this.safe.x; b.y = this.safe.y; b.g = this.safe.g; b.vx = b.vy = 0; b.ride = null; this.move = null; this.dodgeT = 0; this.w.emit({ t: 'fx', id: 'respawn', x: b.x, y: this.cy }); this.takeRaw(this.d.hp * 0.12, ENV.pit); this.inv = 1.2; }
  private takeRaw(n: number, by: HurtBy, blocked = false, sx = this.b.x + this.dir) {
    this.w.recordHurt(n, by, blocked);
    if (this.shield > 0) { const a = Math.min(this.shield, n); this.shield -= a; n -= a; this.w.emit({ t: 'fx', id: this.shield > 0 ? 'shieldHit' : 'shieldBreak', x: this.b.x, y: this.cy, dir: sign(sx - this.b.x) || this.dir, r: this.shield / this.shieldMax }); if (this.shield <= 0) this.w.emit({ t: 'sfx', id: 'shieldBreak' }); } this.p.hp -= n; this.w.emit({ t: 'pdmg', x: this.b.x, y: this.cy, n: Math.round(n) });
    if (this.p.hp <= 0) { if (this.d.fx.has('secondWind') && this.p.secondWind) { this.p.secondWind = false; this.p.hp = this.d.hp * 0.3; this.inv = 1.5; this.w.emit({ t: 'toast', text: '守望者之鎧保護了你！' }); return; } this.p.hp = 0; this.dead = true; this.w.onPlayerDeath(); } this.procs.hurt();
  }
  /** 受擊判定：回傳結果供攻擊方決定後續 */
  hit(raw: number, sx: number, o: { heavy?: boolean; kb?: number; unblockable?: boolean; src?: any; by?: HurtBy } = {}): 'miss' | 'dodge' | 'block' | 'parry' | 'hit' {
    if (this.dead) return 'miss'; const w = this.w, by: HurtBy = { ...(o.by ?? { who: '未知來源', atk: '攻擊', type: 'melee' }), ...(o.heavy ? { heavy: true } : {}) };
    if (this.dodgeT > 0 || this.dodgeAge < 0.26) { if (this.dodgeAge < PERFECT_WINDOW && this.counterT <= 0) { this.counterT = 2.5; this.p.ep = Math.min(this.d.ep, this.p.ep + 12); this.p.s.dodges++; this.p.s.perfectDodges++; this.procs.perfect(); if (this.def.id === 'aria') { this.gainCore(3); for (let i = 0; i < 4; i++) this.cds[i] = Math.max(0, this.cds[i] - PASSIVE.ariaCd); } w.slowmo(0.35, 0.35); w.combo.bonus(COMBO.perfect); w.feel('perfect', this.b.x, this.cy); w.emit({ t: 'perfect', x: this.b.x, y: this.cy, text: '完美閃避' }); w.emit({ t: 'sfx', id: 'perfect' }); } return 'dodge'; }
    if (this.inv > 0) return 'miss';
    let dmg = mitigate(raw * w.diff.enemyDmg, this.d.def);
    if (this.guard && !o.unblockable && sign(sx - this.b.x) === this.dir) {
      if (this.def.id === 'rayne') this.gainCore(this.guardAge < PERFECT_WINDOW ? 3 : 1); this.procs.block(); if (this.guardAge < PERFECT_WINDOW) { this.p.s.parries++; this.p.s.perfectParries++; this.counterT = 2.5; this.inv = 0.4; if (this.d.fx.has('parryEp')) this.p.ep = Math.min(this.d.ep, this.p.ep + 35); if (o.src?.parried) o.src.parried(); w.slowmo(0.3, 0.3); w.combo.bonus(COMBO.parry); w.feel('parry', this.b.x + this.dir * 30, this.cy); w.emit({ t: 'perfect', x: this.b.x, y: this.cy, text: '完美防禦' }); w.emit({ t: 'sfx', id: 'parry' }); if (this.d.fx.has('thorns')) w.thorns(this); return 'parry'; }
      dmg *= (1 - this.def.guard) * (1 - this.procs.set('wall')); const cost = o.heavy ? 14 : 7; if (this.p.ep < cost) { this.guard = false; this.guardBreak = 1; dmg *= 1.5; } this.p.ep = Math.max(0, this.p.ep - cost); this.b.vx = -this.dir * 200; this.inv = 0.18; w.emit({ t: 'sfx', id: 'block' }); w.emit({ t: 'fx', id: 'block', x: this.b.x + this.dir * 24, y: this.cy }); if (this.d.fx.has('thorns')) w.thorns(this); this.takeRaw(dmg, by, true, sx); return 'block';
    }
    const armored = !!this.move && this.def.id === 'rayne' && this.moveKind !== 'air' && !o.heavy; if (armored) dmg *= 1 - PASSIVE.rayneCut;
    this.takeRaw(dmg, by, false, sx); if (this.dead) return 'hit'; if (this.def.id === 'aria') this.core = 0; if (armored) this.gainCore(1);
    this.inv = 0.75; if (!armored) { this.hurtT = o.heavy ? 0.34 : 0.2; this.b.vx = -sign(sx - this.b.x) * (o.kb ?? (o.heavy ? 380 : 240)); this.b.vy = -170 * this.b.g; this.dodgeT = 0; }
    if (this.carrying) this.w.dropBattery(this); w.emit({ t: 'sfx', id: 'hurt' }); w.feel(o.heavy ? 'hurtHeavy' : 'hurt', this.b.x, this.cy); w.comboHurt(); return 'hit';
  }
}
