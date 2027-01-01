import { GRAVITY, MAX_FALL, TILE } from '../../config/constants';
import type { AttackDef, EnemyDef } from '../../data/enemies';
import { makeBody, type Body } from '../../core/types';
import { FAIR, MEND, SEARCH, SUPPORT, TACTICS, type Tactic } from '../../data/tactics';
import type { EnemyKind } from '../../data/enemies';
import { moveBody, sight } from '../../systems/physics';
import { approach, clamp, sign } from '../../utils/math';
import type { World } from '../../core/World';
import type { Player } from '../players/Player';

export type EState = 'idle' | 'patrol' | 'detect' | 'approach' | 'windup' | 'attack' | 'recover' | 'guard' | 'dodge' | 'hurt' | 'reposition' | 'stunned' | 'intro' | 'search' | 'retreat' | 'dead';
let NEXT = 1;
export class Enemy {
  id = NEXT++; b: Body; hp: number; maxHp: number; atk: number; dir: 1 | -1 = -1; state: EState = 'idle'; t = 0; anim = 'idle'; animT = 0; home: number; homeY: number;
  cds: Record<string, number> = {}; cur: AttackDef | null = null; ad: any = {}; combo = 0; gapT = 0; hitFlash = 0; stun = 0; kbx = 0; cloak = 0; token = false; alerted = false; ally = 0; exposed = false; poiseHit = 0; seed: number; arena = false; dieT = 0; emp = 0; guardT = 0; summoned = false;
  isBoss = false; reveal = 0; side = 1; dropped = false; /** 同伴呼叫後的反應延遲 */ callT = 0; /** 上次看見玩家至今秒數與位置 */ blind = 0; seenX = 0; private losT = 0; private fled = false; /** 等待進攻時站的一側 */ private post: 1 | -1 | 0 = 0; mends = 0; /** 自爆而亡：不給獎勵 */ selfKill = false;
  get tac(): Tactic | undefined { return TACTICS[this.def.kind as EnemyKind]; }
  constructor(public w: World, public def: EnemyDef, x: number, y: number, scale: { hp: number; atk: number }) {
    this.b = makeBody(x, y, def.w, def.h); this.home = x; this.homeY = y; this.maxHp = this.hp = Math.round(def.hp * scale.hp); this.atk = def.atk * scale.atk; this.seed = w.rng.next() * 9; if (def.fly) this.b.y = y - (def.h < 80 ? 120 : 150); this.homeY = this.b.y;
  }
  get cx() { return this.b.x; }
  get cy() { return this.b.y - this.b.h / 2; }
  get dead() { return this.state === 'dead'; }
  go(s: EState, t = 0) { this.state = s; this.t = t; if (s !== 'attack') this.exposed = false; }
  setAnim(a: string) { if (this.anim !== a) { this.anim = a; this.animT = 0; } }

  /** 訓練場的靜止對手 */ passive = false;
  update(dt: number) {
    const w = this.w, b = this.b, d = this.def, p = w.player; b.px = b.x; b.py = b.y; this.animT += dt; if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.dead) { this.dieT += dt; if (!d.fly || this.dieT > 0.1) { b.vx = approach(b.vx, 0, 600 * dt); b.vy = Math.min(MAX_FALL, b.vy + GRAVITY * dt); moveBody(w, b, dt); } this.setAnim('die'); return; }
    for (const k in this.cds) if (this.cds[k] > 0) this.cds[k] -= dt;
    if (this.emp > 0) this.emp -= dt; if (this.reveal > 0) this.reveal -= dt; if (this.gapT > 0) this.gapT -= dt;
    if (this.cloak > 0) this.cloak -= dt;
    if (this.stun > 0) { this.stun -= dt; b.vx = approach(b.vx, 0, 900 * dt); if (this.stun <= 0 && this.state !== 'recover') this.go('approach'); this.phys(dt); this.setAnim(this.isBoss ? 'stun' : 'hurt'); return; }
    if (this.passive) b.vx = approach(b.vx, 0, 900 * dt); else this.think(dt, p); this.phys(dt); this.pickAnim();
  }
  protected phys(dt: number) {
    const b = this.b, w = this.w;
    if (this.def.fly) { if (this.stun > 0) b.vy = approach(b.vy, this.isBoss ? 120 : 60, 500 * dt); }
    else if (this.def.fixed) { b.vx = 0; } if (!this.def.fly) b.vy = Math.min(MAX_FALL, b.vy + GRAVITY * (this.ad.lowG ?? 1) * dt);
    if (this.arena && w.arena) b.x = w.clampArena(this, b.x); const x0 = b.x; moveBody(w, b, dt);
    if (!this.def.fly && b.ground && this.state !== 'attack' && !this.isBoss && Math.abs(b.vx) > 1) { const f = b.x + sign(b.vx) * (b.w / 2 + 4); if (!this.floorAt(f)) { b.x = x0; b.vx = 0; this.side *= -1; } }
    if (w.hazardAt(b) && !this.isBoss) this.damage(9999, { x: b.x, kb: 0, stun: 0 });
  }
  floorAt(x: number) { const tx = Math.floor(x / TILE), ty = Math.floor((this.b.y + 4) / TILE); return this.w.solidAt(tx, ty) || this.w.tileAt(tx, ty) === 2 || this.w.solidAt(tx, ty + 1); }

  protected think(dt: number, p: Player) {
    const w = this.w, b = this.b, d = this.def, tgt = w.target(this), dx = tgt.x - b.x, dy = tgt.y - this.cy, dist = Math.hypot(dx, dy); this.t -= dt;
    switch (this.state) {
      case 'idle': case 'patrol': {
        if (d.ambush && !this.alerted) { b.vx = 0; }
        else if (!d.fixed) { if (this.state === 'idle') { b.vx = approach(b.vx, 0, 600 * dt); if (this.t <= 0) { this.go('patrol', 1.5 + w.rng.next() * 1.5); this.side = b.x > this.home + 60 ? -1 : b.x < this.home - 60 ? 1 : this.side; this.dir = this.side as 1 | -1; } } else { b.vx = this.side * d.speed * 0.35; this.dir = this.side as 1 | -1; if (this.t <= 0 || b.wall) this.go('idle', 0.8 + w.rng.next()); } }
        if (d.fly) b.vy = Math.sin(w.time * 2 + this.seed) * 30 + (this.homeY - b.y) * 0.5;
        if (this.callT > 0 && (this.callT -= dt) <= 0) this.alerted = true;
        if (!p.dead && (dist < d.detect && Math.abs(dy) < 330 && (this.arena || sight(w, b.x, this.cy, tgt.x, tgt.y)) || this.alerted)) { this.alerted = true; this.blind = 0; this.seenX = tgt.x; w.callAllies(this); this.go('detect', d.ambush ? 0.08 : 0.3); this.dir = sign(dx) as 1 | -1; w.emit({ t: 'alert', x: b.x, y: b.y - b.h }); }
        break;
      }
      case 'detect': b.vx = approach(b.vx, 0, 900 * dt); if (this.t <= 0) this.go('approach'); break;
      case 'approach': this.approach(dt, dx, dy, dist, tgt); break;
      case 'search': { // 前往最後看見玩家的位置，左右察看後返回崗位
        const go = this.seenX - b.x, near = Math.abs(go) < 50 || b.wall !== 0; if (!near && !this.ad.look) { this.dir = sign(go) as 1 | -1; b.vx = d.fixed ? 0 : approach(b.vx, this.dir * d.speed * 0.6, 900 * dt); } else { this.ad.look = (this.ad.look ?? 0) + dt; b.vx = approach(b.vx, 0, 900 * dt); this.dir = (Math.floor(this.ad.look / 0.7) % 2 ? -1 : 1) as 1 | -1; }
        if (d.fly) b.vy = Math.sin(w.time * 2 + this.seed) * 30;
        if (!p.dead && dist < d.detect * 1.15 && sight(w, b.x, this.cy, tgt.x, tgt.y)) { this.blind = 0; this.ad = {}; this.go('detect', 0.15); w.emit({ t: 'alert', x: b.x, y: b.y - b.h }); }
        else if (this.t <= 0 || (this.ad.look ?? 0) > SEARCH.look) { this.ad = {}; this.alerted = false; this.go('idle', 0.6); } break;
      }
      case 'retreat': { const v = -sign(dx); this.dir = sign(dx) as 1 | -1; b.vx = approach(b.vx, v * d.speed * 1.25, 1400 * dt); if (d.fly) b.vy = approach(b.vy, -60, 400 * dt); if (this.t <= 0 || b.wall || (!d.fly && !this.floorAt(b.x + v * (b.w / 2 + 10)))) this.go('approach'); break; }
      case 'windup': this.windup(dt, tgt); break;
      case 'attack': this.active(dt, tgt); break;
      case 'recover': b.vx = approach(b.vx, 0, 800 * dt); if (d.fly) b.vy = approach(b.vy, 0, 500 * dt); this.exposed = !!this.cur?.exposed; if (this.t <= 0) { this.release(); this.cur = null; this.go('reposition', (0.25 + w.rng.next() * 0.45) * w.diff.cooldown); this.side = w.rng.next() < 0.5 ? 1 : -1; } break;
      case 'reposition': {
        if (d.fixed) { if (this.t <= 0) this.go('approach'); break; } this.dir = sign(dx) as 1 | -1;
        if (d.fly) { this.hover(dt, dx, dy, tgt); } else { const want = Math.abs(dx) < d.near * 1.3 ? -sign(dx) : d.flank && Math.abs(dx) < 260 ? sign(dx) : this.side; b.vx = approach(b.vx, want * d.speed * 0.6, 900 * dt); }
        if (this.t <= 0) this.go('approach'); break;
      }
      case 'guard': b.vx = approach(b.vx, 0, 900 * dt); this.dir = sign(dx) as 1 | -1; if (this.t <= 0) { this.go('approach'); this.gapT = 0; } break;
      case 'dodge': if (this.t <= 0) this.go('approach'); break;
      case 'hurt': b.vx = approach(b.vx, 0, 900 * dt); if (this.t <= 0) this.go('approach'); break;
      default: this.go('approach');
    }
  }
  protected hover(dt: number, dx: number, dy: number, tgt: { y: number }) {
    const b = this.b, d = this.def, w = this.w, want = Math.abs(dx) < d.near ? -sign(dx) : Math.abs(dx) > d.far ? sign(dx) : 0; b.vx = approach(b.vx, want * d.speed + Math.sin(w.time * 1.3 + this.seed) * 40, 500 * dt);
    const ty = tgt.y - (d.kind === 'jelly' ? 10 : 130 + Math.sin(w.time * 0.9 + this.seed) * 60); b.vy = approach(b.vy, clamp((ty - this.cy) * 1.8, -d.speed, d.speed), 700 * dt); void dy;
  }
  protected approach(dt: number, dx: number, dy: number, dist: number, tgt: { x: number; y: number }) {
    const b = this.b, d = this.def, w = this.w, p = w.player; this.dir = sign(dx) as 1 | -1;
    if (p.dead) { b.vx = approach(b.vx, 0, 600 * dt); if (d.fly) b.vy = 0; return; }
    if (!this.arena && !this.isBoss) { if ((this.losT -= dt) <= 0) { this.losT = 0.2; if (dist < d.detect * 1.9 && sight(w, b.x, this.cy, tgt.x, tgt.y)) { this.blind = 0; this.seenX = tgt.x; } else this.blind += 0.2; } if (this.blind > (this.tac?.memory ?? 3)) { this.blind = 0; this.ad = {}; this.go('search', SEARCH.max); w.emit({ t: 'alert', x: b.x, y: b.y - b.h, q: 1 }); return; } }
    // 依玩家行為調整（精英）
    if (p.move && p.moveT < 0.1 && Math.abs(dx) < 170 && !d.fixed && this.gapT <= 0) {
      const adapt = d.kind === 'elite' ? clamp((p.stat.melee - p.stat.ranged) / 40, -0.2, 0.25) : 0, dod = ((d.dodge ?? 0) + adapt) * w.diff.dodge;
      if (d.guard && w.rng.next() < d.guard * 0.35 * w.diff.dodge) { this.go('guard', 0.7); this.gapT = 2; return; }
      if (dod > 0 && w.rng.next() < dod * 0.3) { this.go('dodge', 0.28); b.vx = -this.dir * 520; if (!d.fly) b.vy = -220; this.gapT = 1.6; w.emit({ t: 'fx', id: 'dash', x: b.x, y: this.cy, dir: -this.dir }); return; }
    }
    if (this.gapT <= 0 && this.emp <= 0) { const a = this.choose(Math.abs(dx), dist, dy); if (a && w.claim(this, a)) { this.post = 0; this.begin(a); return; } if (a && !this.isBoss && !this.post) this.post = w.flankSide(this); if (!a) this.post = 0; }
    if (d.fixed) return;
    if (d.fly) return this.hover(dt, dx, dy, tgt);
    const ad = Math.abs(dx); let v = 0; const hold = this.tac?.hold ?? 0; if (this.post && hold && !w.boss) { const gx = tgt.x + this.post * hold - b.x; v = Math.abs(gx) > 36 ? sign(gx) * 0.75 : 0; } else if (ad > d.far) v = sign(dx); else if (ad < d.near) v = -sign(dx) * 0.7;
    if (v && !this.isBoss && b.ground && !this.floorAt(b.x + sign(v) * (b.w / 2 + 10))) v = 0;
    if (b.wall && b.ground && v && !this.isBoss) b.vy = -840; // 躍過低牆
    // 追擊上下層的玩家：跳上平台或穿越落下
    if (b.ground && !this.isBoss && d.speed > 100 && ad < 230 && this.gapT <= 0) { if (tgt.y < b.y - 150 && p.b.ground) { b.vy = -Math.min(1050, Math.sqrt(2 * GRAVITY * (b.y - p.b.y + 40))); v = v || sign(dx); this.gapT = 0.5; } else if (tgt.y > b.y + 40) { b.drop = 0.2; b.ground = false; b.y += 2; } }
    b.vx = approach(b.vx, v * d.speed * this.speedK(), 1100 * dt);
  }
  speedK() { return 1; }
  protected pool(): AttackDef[] { return this.def.attacks; }
  protected choose(ax: number, dist: number, dy: number): AttackDef | null {
    const w = this.w; const l = this.pool().filter((a) => (a.weight ?? 1) > 0 && (this.cds[a.id] ?? 0) <= 0 && (a.type === 'burst' ? dist < a.max : ax <= a.max) && ax >= (a.min ?? 0) && (this.isBoss || this.def.fly || a.type === 'shoot' || a.type === 'beam' || Math.abs(dy) < 130) && (a.type !== 'mend' || (this.mends < MEND.uses && !!this.patient())) && (a.type !== 'summon' || w.aliveOf(a.kind!) < (a.cap ?? 2)) && !((a.type === 'shoot' || a.type === 'beam') && !this.isBoss && !sight(w, this.b.x, this.cy, w.target(this).x, w.target(this).y)));
    if (!l.length) return null; const md = l.find((a) => a.type === 'mend') ?? (this.def.kind === 'warden' ? l.find((a) => a.type === 'field') : null); if (md) return md; const pr = this.def.kind === 'elite' && w.player.stat.ranged > w.player.stat.melee * 1.5 ? l.find((a) => a.id === 'rush') : null; return pr ?? w.rng.pick(l);
  }
  /** 範圍內受傷最重的同伴 */
  patient(): Enemy | null { let best: Enemy | null = null, bk = 0.85; for (const q of this.w.enemies) if (q !== this && !q.dead && !q.isBoss && q.def.kind !== 'medic' && Math.hypot(q.b.x - this.b.x, q.cy - this.cy) < MEND.range && q.hp / q.maxHp < bk) { bk = q.hp / q.maxHp; best = q; } return best; }
  begin(a: AttackDef) {
    this.cur = a; this.ad = {}; const w = this.w; this.go('windup', Math.max(Math.min(a.windup, a.weight === 0 ? FAIR.follow : FAIR.windup), a.windup * w.diff.windup / (this.isBoss ? Math.sqrt(this.speedK()) : 1))); this.ad.w0 = this.t; const tgt = w.target(this); this.dir = sign(tgt.x - this.b.x) as 1 | -1;
    w.emit({ t: 'windup', e: this.id, kind: a.type, heavy: a.heavy, dur: this.t }); if (this.isBoss && a.name) w.emit({ t: 'bossAtk', name: a.name });
    if (a.type === 'beam') { const ang = Math.atan2(tgt.y - this.cy + (this.isBoss ? this.b.h * 0.15 : 0), tgt.x - this.b.x); this.ad.beam = w.beam({ src: this, x: this.b.x, y: this.cy, ang, len: a.len!, width: a.width!, warn: this.t, life: a.active, sweep: a.sweep ? a.sweep * (this.dir) : 0, dmg: this.atk * a.m, aim: !!a.aim, oy: this.isBoss ? -this.b.h * 0.15 : 0 }); }
    if (a.type === 'mend') this.ad.pt = this.patient(); if (a.type === 'field') w.field(this, tgt.x, tgt.y, this.t);
    if (a.type === 'summon' && this.def.kind === 'scout') w.emit({ t: 'sfx', id: 'alarm' });
  }
  protected windup(dt: number, tgt: { x: number; y: number }) {
    const b = this.b, a = this.cur!; b.vx = approach(b.vx, 0, 1000 * dt); if (this.def.fly) { b.vy = approach(b.vy, 0, 600 * dt); if (a.type === 'dive' && this.cy > tgt.y - 190) b.vy = -260; }
    if (a.type === 'dive' && !this.def.fly) { b.vy = -520; this.ad.lowG = 0; b.vx = (tgt.x - b.x) * 1.6; } if (a.type === 'teleport' && this.t < this.ad.w0 * 0.45 && !this.ad.tp) { this.ad.tp = 1; this.t = Math.max(this.t, FAIR.tp); const s = this.w.player.dir, nx = this.w.clampArena(this, tgt.x - s * (b.w / 2 + 70)); this.w.emit({ t: 'fx', id: 'tp', x: b.x, y: this.cy }); b.x = b.px = nx; if (this.def.fly) b.y = b.py = Math.min(this.w.floorY(nx, tgt.y) - 4, tgt.y + b.h / 2); this.dir = sign(tgt.x - b.x) as 1 | -1; this.w.emit({ t: 'fx', id: 'tp', x: nx, y: this.cy }); this.w.emit({ t: 'sfx', id: 'teleport' }); }
    if (this.emp > 0) { this.cancel(); return; } if (a.type === 'blast' && b.ground) b.vx = approach(b.vx, sign(tgt.x - b.x) * (Math.abs(tgt.x - b.x) > 30 && this.floorAt(b.x + sign(tgt.x - b.x) * 34) ? 90 : 0), 2200 * dt);
    if (this.t <= 0) this.execute(tgt);
  }
  cancel() { if (this.ad.beam) this.ad.beam.life = this.ad.beam.warn = 0; this.release(); this.cur = null; this.go('approach'); this.gapT = 0.5; }
  protected release() { this.w.releaseSlot(this); }
  protected execute(tgt: { x: number; y: number }) {
    const a = this.cur!, w = this.w, b = this.b, dmg = this.atk * a.m; this.go('attack', a.active); this.ad.next = 0; this.ad.n = 0; w.emit({ t: 'atk', e: this.id, kind: a.type, atk: a.id, heavy: a.heavy, x: b.x, y: this.cy, dir: this.dir });
    if (!['charge', 'dive', 'leap', 'combo'].includes(a.type)) this.dir = sign(tgt.x - b.x) as 1 | -1;
    switch (a.type) {
      case 'melee': this.swing(a, dmg, a.active); break;
      case 'charge': b.vx = this.dir * a.v!; this.ad.s = this.bodyStrike(dmg, a.active, !!a.heavy); break;
      case 'leap': { const T = 0.62; b.vy = -GRAVITY * T / 2; b.vx = clamp((tgt.x - b.x) / T, -620, 620); this.ad.s = this.bodyStrike(dmg, 1.2, !!a.heavy); this.ad.air = true; b.ground = false; break; }
      case 'dive': { if (this.def.fly) { const dx = tgt.x - b.x, dy = tgt.y - this.cy, l = Math.hypot(dx, dy) || 1, v = this.isBoss ? 760 : 480; b.vx = (dx / l) * v; b.vy = (dy / l) * v; } else { b.vx = 0; b.vy = 950; this.ad.lowG = 1; this.ad.air = true; } this.ad.s = this.bodyStrike(dmg, a.active, !!a.heavy); break; }
      case 'shock': w.strike({ owner: 'e', src: this, ox: this.dir * a.w! * 0.3, oy: 0, w: a.w! + b.w, h: 70, both: false, life: 0.14, dmg, kb: 340, stun: 0, heavy: true, emp: false, fixedDir: 1 }); w.waves(this, a.v!, dmg * 0.8); w.emit({ t: 'shake', a: this.isBoss ? 12 : 6 }); w.emit({ t: 'sfx', id: 'slam' }); break;
      case 'burst': w.strike({ owner: 'e', src: this, ox: 0, oy: a.w! / 2 - b.h / 2, w: a.w!, h: a.w!, both: true, life: a.active, dmg, kb: 260, stun: 0, heavy: false, emp: false }); w.emit({ t: 'fx', id: 'ring', x: b.x, y: this.cy, r: a.w! / 2, c: this.def.color }); w.emit({ t: 'sfx', id: 'zap' }); break;
      case 'summon': for (let i = 0; i < a.n!; i++) w.summon(this, a.kind!, i); w.emit({ t: 'sfx', id: 'alarm' }); break;
      case 'invis': this.cloak = a.active + 1.2; w.emit({ t: 'sfx', id: 'teleport' }); break;
      case 'teleport': this.swing(a, dmg, a.active); break;
      case 'beam': w.emit({ t: 'sfx', id: 'beam' }); break;
      case 'mend': { const q = this.ad.pt as Enemy | null; if (q && !q.dead) { const n = Math.min(q.maxHp - q.hp, q.maxHp * MEND.k); q.hp += n; this.mends++; w.emit({ t: 'emend', x: q.b.x, y: q.b.y - q.b.h, n: Math.round(n) }); w.emit({ t: 'sfx', id: 'heal' }); } break; }
      case 'field': w.emit({ t: 'sfx', id: 'shield' }); break;
      case 'blast': w.strike({ owner: 'e', src: this, ox: 0, oy: a.w! / 2 - b.h / 2, w: a.w!, h: a.w!, both: true, life: 0.08, dmg, kb: 420, stun: 0, heavy: true, emp: false }); break;
      default: break;
    }
  }
  private swing(a: AttackDef, dmg: number, life: number) { this.w.strike({ owner: 'e', src: this, ox: this.b.w / 2 + a.w! / 2 - 24, oy: 0, w: a.w!, h: a.h!, both: false, life, dmg, kb: a.heavy ? 420 : 260, stun: 0, heavy: !!a.heavy, emp: false, fixedDir: this.dir }); this.w.emit({ t: 'eswing', x: this.b.x + this.dir * this.b.w * 0.6, y: this.cy, dir: this.dir, w: a.w!, h: a.h!, c: this.def.color, e: this.id, heavy: !!a.heavy, n: this.ad.n ?? 0, atk: a.id }); }
  private bodyStrike(dmg: number, life: number, heavy: boolean) { return this.w.strike({ owner: 'e', src: this, ox: 0, oy: 0, w: this.b.w * 0.92, h: this.b.h * 0.9, both: true, life, dmg, kb: 340, stun: 0, heavy, emp: false }); }
  protected active(dt: number, tgt: { x: number; y: number }) {
    const a = this.cur!, w = this.w, b = this.b, dmg = this.atk * a.m, el = a.active - this.t;
    if (a.type === 'combo') { const step = a.active / a.n!; if (el >= this.ad.next && this.ad.n < a.n!) { this.ad.n++; this.ad.next += step; this.dir = sign(tgt.x - b.x) as 1 | -1; b.vx = this.dir * (this.isBoss ? 340 : 230) * (Math.abs(tgt.x - b.x) > b.w * 0.6 ? 1 : 0.1); this.swing(a, dmg, 0.12); w.emit({ t: 'sfx', id: a.heavy ? 'swingHeavy' : 'swing' }); } b.vx = approach(b.vx, 0, 900 * dt); }
    else if (a.type === 'shoot') {
      const gap = a.gap ?? 0, n = a.n!; while (this.ad.n < n && el >= this.ad.n * gap) { const i = this.ad.n++; const base = Math.atan2(tgt.y - this.cy, tgt.x - b.x) + (a.grav ? -0.45 * this.dir : 0), ang = base + (n > 1 && a.spread ? (i / (n - 1) - 0.5) * a.spread : 0);
        w.shoot({ owner: 'e', src: this, kind: a.proj!, x: b.x + this.dir * b.w * 0.45, y: this.cy - (this.isBoss ? b.h * 0.12 : 0), vx: Math.cos(ang) * a.v!, vy: Math.sin(ang) * a.v!, r: a.r ?? (this.isBoss ? 13 : 9), dmg, life: a.life ?? 2.4, kb: 160, stun: 0, heavy: false, pierce: false, homing: a.homing ?? 0, grav: a.grav }); w.emit({ t: 'sfx', id: 'eshot' }); }
    } else if (a.type === 'rain') { while (this.ad.n < a.n! && el >= this.ad.n * a.gap!) { const i = this.ad.n++; const off = i % 3 === 0 ? 0 : (w.rng.next() - 0.5) * 760; w.column(this, w.clampArena(this, tgt.x + off), a.w!, 0.75 * Math.max(0.85, w.diff.windup), dmg); } }
    else if (a.type === 'charge') { b.vx = this.dir * a.v!; if (b.wall) { this.ad.s.life = 0; w.emit({ t: 'shake', a: this.isBoss ? 12 : 5 }); w.emit({ t: 'sfx', id: 'slam' }); if (a.v! < 800 && (this.isBoss || a.heavy)) { this.release(); this.cur = null; this.go('recover', 0); this.stun = this.isBoss ? 2.1 : 1.4; this.exposed = true; b.vx = -this.dir * 120; w.emit({ t: 'stunned', x: b.x, y: b.y - b.h }); w.feel('break', b.x, this.cy); return; } this.t = 0; } else if (!this.isBoss && !this.floorAt(b.x + this.dir * (b.w / 2 + 12))) { b.vx = 0; this.t = 0; } }
    else if ((a.type === 'leap' || (a.type === 'dive' && !this.def.fly)) && this.ad.air) { if (b.ground && el > 0.08) { this.ad.s.life = 0; this.ad.lowG = 1; if (a.waves) { w.waves(this, 420, dmg * 0.6); w.emit({ t: 'shake', a: 11 }); w.emit({ t: 'sfx', id: 'slam' }); } b.vx = 0; this.t = 0; } else if (this.t <= 0 && !b.ground) this.t = 0.05; }
    else if (a.type === 'dive') { if (b.ground || b.wall) { this.t = Math.min(this.t, 0.05); this.ad.s.life = 0; if (this.isBoss) w.emit({ t: 'shake', a: 8 }); } }
    else if (a.type === 'invis') { const s = tgt.x - w.player.dir * 70 - b.x; b.vx = clamp(s * 3, -this.def.speed * 1.5, this.def.speed * 1.5); }
    if (this.t <= 0) { if (a.type === 'blast') { this.selfKill = true; this.kill(); return; } this.finish(a); }
  }
  protected finish(a: AttackDef) {
    const w = this.w; if (this.ad.s) this.ad.s.life = 0; this.ad.lowG = 1; if (a.type === 'charge') this.b.vx *= 0.3; if (a.type === 'dive' && this.def.fly) this.b.vx = this.b.vy = 0;
    this.cds[a.id] = a.cd * w.diff.cooldown * (0.85 + w.rng.next() * 0.3);
    if (a.follow) { const f = this.def.attacks.find((x) => x.id === a.follow); if (f) { this.begin(f); return; } }
    if (this.combo < 1 && w.rng.next() < w.diff.combo && (!this.isBoss || (this as any).phase > 0)) { const n = this.pool().find((x) => (x.weight ?? 1) > 0 && x.id !== a.id && !SUPPORT.includes(x.type) && (this.cds[x.id] ?? 0) <= 0 && Math.abs(w.player.b.x - this.b.x) >= (x.min ?? 0) && Math.abs(w.player.b.x - this.b.x) <= x.max); if (n) { this.combo++; this.begin(n); return; } }
    this.combo = 0; this.go('recover', a.recover * w.diff.recover); this.exposed = !!a.exposed;
  }
  parried() { if (this.def.fixed) return; if (this.isBoss) { this.exposed = true; if (this.cur && this.cur.type !== 'beam' && this.cur.type !== 'rain' && this.cur.type !== 'shoot') { this.release(); if (this.ad.s) this.ad.s.life = 0; this.ad.lowG = 1; this.go('recover', 1.3); this.exposed = true; } } else { if (this.ad.s) this.ad.s.life = 0; this.release(); this.cur = null; this.go('recover', 0.1); this.stun = 1.3; this.exposed = true; } }
  protected pickAnim() { const s = this.state; this.setAnim(s === 'windup' ? 'windup' : s === 'attack' ? 'attack' : s === 'hurt' ? 'hurt' : s === 'guard' ? 'guard' : s === 'recover' ? 'recover' : Math.abs(this.b.vx) > 12 || this.def.fly ? 'move' : 'idle'); }

  /** 依敵種弱點計算傷害倍率 */
  protected weakness(o: { x: number; heavy?: boolean; emp?: boolean; skill?: boolean }): { k: number; weak: boolean; blocked: boolean } {
    const d = this.def, front = sign(o.x - this.b.x) === this.dir; let k = 1, weak = false, blocked = false;
    if (this.exposed || this.stun > 0) { k = d.kind === 'sniper' ? 2 : 1.5; weak = true; }
    else if (d.frontArmor && front) { k = d.frontArmor * (o.heavy ? 1.6 : 1); blocked = true; }
    if (d.kind === 'hmech' && !front) { k = 2; weak = true; blocked = false; }
    if (d.kind === 'behemoth' && !front) { k = Math.max(k, 1.3); }
    if (d.kind === 'flyer' && this.state === 'windup') { k = 2; weak = true; }
    if (d.kind === 'parasite' && !this.alerted) { k = 2.2; weak = true; }
    if (d.kind === 'scout' && this.state === 'windup') { k = 1.6; weak = true; }
    if (this.state === 'guard' && front) { if (o.heavy) { this.go('recover', 1); this.stun = 0.8; k = 1.3; weak = true; this.w.emit({ t: 'stunned', x: this.b.x, y: this.b.y - this.b.h }); this.w.feel('break', this.b.x, this.cy); this.w.emit({ t: 'sfx', id: 'guardBreak' }); } else { k = 0.12; blocked = true; } }
    if (o.emp && d.mech) k *= 1.5; return { k, weak, blocked };
  }
  damage(raw: number, o: { x: number; kb: number; stun: number; heavy?: boolean; emp?: boolean; skill?: boolean; crit?: boolean }): number {
    if (this.dead || this.state === 'intro') return 0; const w = this.w, wk = this.weakness(o); const n = Math.max(1, raw * wk.k * (100 / (100 + this.def.def * 2)));
    this.hp -= n; this.hitFlash = 0.1; this.cloak = Math.min(this.cloak, 0); this.reveal = 2; this.alerted = true; this.lastWeak = wk.weak; this.lastBlock = wk.blocked;
    if (o.emp && this.def.mech && !this.isBoss) { this.emp = 3; this.stun = Math.max(this.stun, 3); if (this.state === 'windup' || this.state === 'attack') this.cancel(); }
    if (this.hp <= 0) { this.kill(); return n; }
    if (!wk.blocked && !this.isBoss) { this.poiseHit += o.heavy ? 3 : 1; if (this.poiseHit > this.def.poise && o.stun > 0) { this.poiseHit = 0; if (this.ad.s) this.ad.s.life = 0; if (this.cur) this.cancel(); if (!this.def.fixed) this.b.vx = sign(this.b.x - o.x) * o.kb; this.go('hurt', o.stun); if (o.stun >= 0.8) this.stun = o.stun; } }
    if (this.cur?.type === 'mend' && this.state === 'windup') { this.cancel(); this.gapT = 1.2; w.emit({ t: 'stunned', x: this.b.x, y: this.b.y - this.b.h }); }
    if (!this.isBoss) { this.blind = 0; this.seenX = w.player.b.x; const r = this.tac?.retreat ?? 0; if (r && !this.fled && !this.def.fixed && this.hp < this.maxHp * r && this.stun <= 0 && this.state !== 'windup' && this.state !== 'attack') { this.fled = true; this.release(); this.go('retreat', 1.1); } }
    if (this.state === 'idle' || this.state === 'patrol' || this.state === 'search') this.go('detect', 0.12); return n;
  }
  lastWeak = false; lastBlock = false;
  kill() { this.hp = 0; if (this.ad.s) this.ad.s.life = 0; if (this.ad.beam) this.ad.beam.life = this.ad.beam.warn = 0; this.release(); this.go('dead'); this.w.onEnemyDeath(this); }
}
