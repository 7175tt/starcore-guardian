import { OMEGA_SHIELD, type BossDef, type BossPhase } from '../../data/enemies/bosses';
import type { AttackDef } from '../../data/enemies';
import { INTRO } from '../../data/tactics';
import { Enemy } from '../enemies/Enemy';
import { sign } from '../../utils/math';
import type { World } from '../../core/World';
import type { Player } from '../players/Player';
import { CircuitPuzzle } from '../../puzzles/models';

/** 關卡守衛：多階段、招式庫隨階段擴充，各自具備專屬機制 */
export class Boss extends Enemy {
  phase = 0; lastAtk = ''; core: 0 | 1 = 0; coreT = 7; bphase: 0 | 1 = 0; bphaseT = 9; shieldUp = false; introT = INTRO.boss; fieldT = 4; /** 開場演出是否已看過（重新挑戰） */ quick = false;
  constructor(w: World, public bd: BossDef, x: number, y: number, scale: { hp: number; atk: number }) { super(w, bd, x, y, scale); this.isBoss = true; this.alerted = true; this.arena = true; this.quick = w.profile.seen.includes(bd.kind + '.in'); if (this.quick) this.introT = INTRO.quick; else if (bd.kind === 'omega') this.introT = INTRO.omega; this.go('intro', this.introT); this.dir = -1; if (bd.fly) this.b.y = y - 120; }
  get ph(): BossPhase { return this.bd.phases[this.phase]; }
  speedK() { return this.ph.speed; }
  protected pool(): AttackDef[] { return this.bd.attacks.filter((a) => this.ph.attacks.includes(a.id) && (a.id !== this.lastAtk || this.ph.attacks.length < 3)); }
  begin(a: AttackDef) { this.lastAtk = a.id; super.begin(a); }
  protected think(dt: number, p: Player) {
    if (this.state === 'intro') { this.t -= dt; this.b.vx = 0; if (this.t <= 0) { this.go('approach'); this.gapT = 0.35; this.w.emit({ t: 'bossGo', name: this.bd.name }); } return; }
    const P = this.ph; if (P.field && (this.fieldT -= dt) <= 0) { this.fieldT = P.field * this.w.diff.cooldown; this.w.field(this, p.b.x, p.cy, 1); }
    if (this.bd.mechanic === 'dual' && (this.coreT -= dt) <= 0) { this.core = this.core ? 0 : 1; this.coreT = this.ph.swap ?? 7; this.w.emit({ t: 'toast', text: this.core ? '蒼核 ● 啟動——特殊技能有效' : '赤核 ▲ 啟動——重攻擊有效' }); this.w.emit({ t: 'fx', id: 'ring', x: this.b.x, y: this.cy, r: 160, c: this.core ? '#4fb8ff' : '#ff6a5c' }); }
    if (this.bd.mechanic === 'phase' && (this.bphaseT -= dt) <= 0) { this.bphase = this.bphase ? 0 : 1; this.bphaseT = this.ph.swap ?? 11; if (this.ph.rift) for (const d of [-1, 0, 1]) this.w.column(this, this.w.clampArena(this, this.b.x + d * 130), 84, 1, this.atk * 0.6, RIFT); this.w.emit({ t: 'toast', text: `守護者移入${this.bphase ? '彼側 ◇' : '此側 ◆'}` }); this.w.emit({ t: 'fx', id: 'tp', x: this.b.x, y: this.cy }); }
    super.think(dt, p);
    if (this.state === 'reposition' && this.t > this.ph.gap * this.w.diff.cooldown) this.t = this.ph.gap * this.w.diff.cooldown;
  }
  protected weakness(o: { x: number; heavy?: boolean; emp?: boolean; skill?: boolean }) {
    const r = super.weakness(o); if (this.exposed || this.stun > 0) { r.k = 1.45; r.weak = true; r.blocked = false; }
    if (this.bd.mechanic === 'dual') { const good = this.core === 0 ? !!o.heavy && !o.skill : !!o.skill; r.k *= good ? 1.55 : 0.75; if (good) r.weak = true; }
    if (this.bd.mechanic === 'phase') { if (this.bphase !== this.w.phase) { r.k *= 0.25; r.weak = false; r.blocked = true; } else r.k *= 1.15; }
    return r;
  }
  damage(raw: number, o: any): number {
    const next = this.bd.phases[this.phase + 1], n0 = this.hp; let n = super.damage(raw, o);
    // 階段轉換：血量不會跨越門檻，確保每一階段都會呈現
    if (next && this.hp <= this.maxHp * next.at) { if (this.dead) return n; this.hp = this.maxHp * next.at; n = n0 - this.hp; this.enter(this.phase + 1); }
    return n;
  }
  kill() { const next = this.bd.phases[this.phase + 1]; if (next) { this.hp = this.maxHp * next.at; return; } super.kill(); }
  /** 略過開場：至少保留一小段時間讓玩家就位 */
  skipIntro() { if (this.state === 'intro' && this.t > INTRO.skip) { this.t = INTRO.skip; return true; } return false; }
  protected hover(dt: number, dx: number, dy: number, tgt: { y: number }) { const a = this.ph.alt; super.hover(dt, dx, dy, a ? { y: tgt.y + (1 - a) * 130 } : tgt); }
  protected finish(a: AttackDef) { const n = this.ph.trail; if (n && a.type === 'charge') for (let i = 1; i <= n; i++) this.w.column(this, this.w.clampArena(this, this.b.x - this.dir * i * 150), 84, 0.7 + i * 0.18, this.atk * 0.5, TRAIL); super.finish(a); }
  enter(i: number) { this.phase = i; const P = this.bd.phases[i]; if (P.armor !== undefined || P.guard !== undefined) this.def = { ...this.def, frontArmor: P.armor === 1 ? undefined : P.armor ?? this.def.frontArmor, guard: (this.def.guard ?? 0) * (P.guard ?? 1) }; if (this.ad.s) this.ad.s.life = 0; if (this.cur) this.cancel(); this.ad.lowG = 1; this.stun = 0; this.go('recover', 1.1); this.exposed = false; this.w.clearEnemyShots(); this.w.emit({ t: 'phase', i, name: this.ph.name, line: this.ph.line, x: this.b.x, y: this.cy }); this.w.emit({ t: 'sfx', id: 'phase' }); this.w.feel('phase', this.b.x, this.cy); }
  protected pickAnim() { if (this.state === 'intro') this.setAnim('intro'); else super.pickAnim(); }
}

/** 階段機制造成的落點；不屬於任何招式 */
const zone = (id: string, name: string): AttackDef => ({ id, name, type: 'rain', max: 0, windup: 0, active: 0, recover: 0, m: 0, cd: 0 });
const TRAIL = zone('trail', '衝撞餘波'), RIFT = zone('rift0', '殘留裂隙');
/** 狂暴階段持續落下的能量柱，不屬於任何招式 */
const STORM: AttackDef = { id: 'storm', name: '能量風暴', type: 'rain', max: 0, windup: 0, active: 0, recover: 0, m: 0, cd: 0 };
/** 終焉守護者・奧米伽：裝甲 → 高速 → 星核護盾（三座控制台）→ 狂暴 */
export class Omega extends Boss {
  consoles: { id: string; x: number; y: number; done: boolean; puzzle: CircuitPuzzle }[] = []; exposeT = 0; cycle = 0; crumbleT = 5; stormT = 3; transT = 0;
  begin(a: AttackDef) { super.begin(a); }
  protected think(dt: number, p: Player) {
    if (this.transT > 0) { this.transT -= dt; this.b.vx = 0; return; }
    if (this.phase === 2) {
      if (this.exposeT > 0) { this.exposeT -= dt; this.exposed = true; this.b.vx = 0; if (this.exposeT <= 0) this.raise(); return; }
      if (this.shieldUp && this.consoles.length && this.consoles.every((c) => c.done)) this.breakShield();
    }
    if (this.phase === 3) this.frenzy(dt);
    super.think(dt, p);
  }
  private frenzy(dt: number) {
    const w = this.w; if ((this.crumbleT -= dt) <= 0) { this.crumbleT = 5.5; w.crumble(); }
    if ((this.stormT -= dt) <= 0) { this.stormT = 2.4 * w.diff.cooldown; w.column(this, w.clampArena(this, w.player.b.x + (w.rng.next() - 0.5) * 900), 84, 1, this.atk * 0.55, STORM); }
  }
  enter(i: number) { super.enter(i); this.transT = 2; this.def = { ...this.def, frontArmor: undefined, def: [20, 13, 13, 10][i] }; if (i === 2) this.raise(); if (i === 3) { this.shieldUp = false; this.exposeT = 0; this.consoles = []; this.w.emit({ t: 'crumble' }); } this.w.emit({ t: 'omegaPhase', i }); }
  raise() {
    this.shieldUp = true; this.exposed = false; this.cycle++; const w = this.w; this.consoles = w.omegaConsoles().map((c, k) => ({ ...c, done: false, puzzle: new CircuitPuzzle(`護盾控制台 ${['甲', '乙', '丙'][k]}`, `將能源導離護盾。操作期間守護力場會保護你 ${OMEGA_SHIELD.field} 秒。`, 3, 3, 900 + this.cycle * 31 + k * 7) }));
    const free = this.cycle >= 2 ? OMEGA_SHIELD.free[w.profile.difficulty] : 0; for (let i = 0; i < free; i++) this.consoles[(this.cycle + i) % this.consoles.length].done = true;
    w.emit({ t: 'toast', text: free ? `護盾再次展開！${free} 座控制台已停機，再破解 ${this.consoles.length - free} 座` : '護盾展開！破解神殿中三座能源控制台' }); w.emit({ t: 'sfx', id: 'shield' }); w.emit({ t: 'omegaShield', up: true });
  }
  private breakShield() { this.shieldUp = false; this.exposeT = OMEGA_SHIELD.expose[this.w.profile.difficulty]; this.w.clearEnemyShots(); if (this.cur) this.cancel(); this.w.emit({ t: 'toast', text: '護盾瓦解——攻擊胸口核心！' }); this.w.emit({ t: 'sfx', id: 'shieldBreak' }); this.w.feel('break', this.b.x, this.cy); this.w.emit({ t: 'omegaShield', up: false }); this.b.vx = 0; }
  protected pickAnim() { if (this.transT > 0) this.setAnim('phase'); else if (this.exposeT > 0) this.setAnim('stun'); else super.pickAnim(); }
  protected weakness(o: { x: number; heavy?: boolean; emp?: boolean; skill?: boolean }) {
    const w = this.w; if (this.transT > 0) return { k: 0.02, weak: false, blocked: true }; if (this.shieldUp) return { k: 0.004, weak: false, blocked: true };
    if (this.phase === 2 && this.exposeT > 0) return { k: 1.7, weak: true, blocked: false };
    if (this.exposed) return { k: this.phase === 0 ? 1.55 : 1.4, weak: true, blocked: false };
    const front = sign(o.x - this.b.x) === this.dir; if (this.phase === 0) return front ? { k: o.heavy ? 0.5 : 0.32, weak: false, blocked: true } : { k: 0.6, weak: false, blocked: false };
    return w.player.counterT > 0 ? { k: 1.25, weak: true, blocked: false } : { k: 0.8, weak: false, blocked: false };
  }
}
