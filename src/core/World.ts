import { DT, T, TILE, type DiffCfg } from '../config/constants';
import { ENEMIES, type AttackDef, type EnemyKind } from '../data/enemies';
import { BOSSES, OMEGA_SHIELD } from '../data/enemies/bosses';
import type { ArenaDef, DoorDef, LevelDef, PropDef, SpawnDef } from '../data/levels/schema';
import { Enemy } from '../entities/enemies/Enemy';
import { Boss, Omega } from '../entities/bosses/Boss';
import { Player } from '../entities/players/Player';
import { CircuitPuzzle, makePuzzle, type Puzzle } from '../puzzles/models';
import { solidTile } from '../systems/physics';
import { Combo, type ComboEnd } from '../systems/combo';
import { COMBO, COUNTER_HIT, FEEL, STOP_COOLDOWN, type FeelKind } from '../data/feedback';
import { addItem, addXp, type LevelStat, type Profile } from '../systems/profile';
import { ENV, explain, type DeathInfo, type HurtBy, type HurtRec } from '../systems/death';
import { Rng, clamp, overlap, segDist, sign, type Rect } from '../utils/math';
import { diffOf } from '../systems/ngplus';
import { NG } from '../data/ngplus';
import { AFFIXES } from '../data/items/affixes';
import { COORD, FIELD, RANGED, SUPPORT, TACTICS } from '../data/tactics';
import { noInput, rectOf, type Field, type Beam, type Body, type Column, type GameEvent, type InputState, type Modal, type MovingPlat, type Pickup, type Projectile, type Strike, type Trap } from './types';

const CP_R = 60;
export interface PropState { def: PropDef; x: number; y: number; hidden: boolean; t: number; cool: number; aim: number }
/** 攻擊與受擊者重疊處最靠近攻擊來源的點：命中特效的位置。只供畫面使用，不影響判定 */
export function contact(a: Rect | undefined, e: Rect, sx: number, sy: number) {
  if (!a) return { x: clamp(sx, e.x, e.x + e.w), y: clamp(sy, e.y + e.h * 0.15, e.y + e.h * 0.85) };
  const x0 = Math.max(a.x, e.x), x1 = Math.min(a.x + a.w, e.x + e.w), y0 = Math.max(a.y, e.y), y1 = Math.min(a.y + a.h, e.y + e.h), from = sx < e.x + e.w / 2; return { x: from ? x0 + (x1 - x0) * 0.3 : x1 - (x1 - x0) * 0.3, y: clamp(a.y + a.h / 2, y0 + (y1 - y0) * 0.2, y1 - (y1 - y0) * 0.2) };
}
export class World {
  time = 0; rng: Rng; tiles: Uint8Array; phase: 0 | 1 = 0; flipped = false; player: Player; enemies: Enemy[] = []; props: PropState[]; plats: MovingPlat[]; strikes: Strike[] = []; shots: Projectile[] = []; beams: Beam[] = []; columns: Column[] = []; fields: Field[] = []; /** 上一次有敵人開始進攻的時間 */ private lastAtk = -9; /** 玩家上次受擊的時間 */ private lastHurt = -9;
  pickups: Pickup[] = []; traps: Trap[] = []; events: GameEvent[] = []; modal: Modal | null = null; queue: Modal[] = []; flags: Set<string>; timed: Record<string, number> = {}; diff: DiffCfg; slots = new Set<Enemy>(); boss: Boss | null = null; arena: ArenaDef | null = null; wave = 0; waveT = 0;
  slowT = 0; slowK = 1; stop = 0; empT = 0; near: PropState | null = null; combat = 0; doorOpen: Record<string, boolean> = {}; puzzles: Record<string, Puzzle> = {}; nid = 1; tileDirty: number[] = []; tileVer = 0; liveT = 0; crumbled: { tiles: number[]; t: number; warn: number }[] = []; deadT = 0; endT = 0; explored: Uint8Array; lastArena = 0; combo = new Combo(); /** 近期受到的傷害 */ hurts: HurtRec[] = []; death: DeathInfo | null = null; /** 目前守衛戰的時間與受擊次數 */ fight = { time: 0, hits: 0 }; /** 挑戰模式：守衛倒下後結算，不給予獎勵 */ trial = false; /** 訓練場設定 */ lab: { still: boolean; hp: boolean; ep: boolean; cd: boolean } | null = null; labStat = { dmg: 0, t: 0, best: 0 }; /** 目前這場交戰持續秒數 */ fightT = 0; private calm = 0; private stopCd = 0; private stopLv = 0; private latch: Partial<InputState> = {}; private rawPrev: InputState = noInput(); onSave: (reason: string) => void = () => {};
  constructor(public def: LevelDef, public profile: Profile, seed = 1) {
    this.rng = new Rng(seed + def.id * 977); this.tiles = def.tiles.slice(); this.flags = new Set(profile.flags); this.diff = diffOf(profile, profile.difficulty); this.explored = new Uint8Array(Math.ceil(def.w / 8)); [...(profile.map[def.id] ?? '')].forEach((c, i) => { if (c === '1' && i < this.explored.length) this.explored[i] = 1; });
    this.props = def.props.map((d) => ({ def: d, x: d.x, y: d.y, hidden: false, t: 0, cool: 0, aim: 0 }));
    this.plats = def.plats.map((d) => ({ id: d.id, x: d.x, y: d.y, w: d.w, h: 18, x0: d.x, y0: d.y, x1: d.tx, y1: d.ty, dx: 0, dy: 0, dir: 1, wait: 0, def: d, px: d.x, py: d.y }));
    const cp = profile.checkpoint ? def.props.find((p) => p.id === profile.checkpoint) : null; const s = cp ? { x: cp.x, y: cp.y } : def.start; this.player = new Player(this, profile, s.x, s.y);
    for (const p of this.props) if (p.def.kind === 'battery' && this.flags.has(p.def.flag!)) p.hidden = true;
    for (const sp of def.spawns) if (Math.abs(sp.x - s.x) > 260) this.spawn(sp);
    for (const m of this.plats) if (m.def.mode === 'flag' && this.has(m.def.flag!)) { m.x = m.x1; m.y = m.y1; }
    this.syncTiles(true); this.tileDirty = [];
  }
  // ---------- 查詢 ----------
  has(f: string) { return this.flags.has(f) || (this.timed[f] ?? 0) > 0; }
  setFlag(f: string) { if (!this.flags.has(f)) { this.flags.add(f); this.profile.flags = [...this.flags]; } }
  tileAt(x: number, y: number) { return x < 0 || x >= this.def.w ? T.SOLID : y < 0 || y >= this.def.h ? T.EMPTY : this.tiles[y * this.def.w + x]; }
  solidAt(x: number, y: number) { return solidTile(this.tileAt(x, y), this.phase); }
  setTile(x: number, y: number, t: number) { const i = y * this.def.w + x; if (this.tiles[i] !== t) { this.tiles[i] = t; this.tileVer++; this.tileDirty.push(i); } }
  zoneAt(x: number) { for (const z of this.def.zones) if (x >= z.x0 && x < z.x1) return z.kind; return null; }
  hazardAt(b: Body) { const y = b.g === 1 ? b.y - 6 : b.y - b.h + 6; return this.tileAt(Math.floor(b.x / TILE), Math.floor(y / TILE)) === T.HAZARD || (b.g === 1 && this.tileAt(Math.floor(b.x / TILE), Math.floor((b.y + 2) / TILE)) === T.HAZARD); }
  safeGround(b: Body) { const ty = Math.floor((b.g === 1 ? b.y + 2 : b.y - b.h - 2) / TILE); for (const o of [-40, 0, 40]) { const t = this.tileAt(Math.floor((b.x + o) / TILE), ty); if (!(t === T.SOLID || t === T.ONEWAY)) return false; } for (const l of this.def.lasers) if (Math.abs(l.x - b.x) < 60) return false; return true; }
  floorY(x: number, y: number) { const tx = Math.floor(x / TILE); for (let ty = Math.max(0, Math.floor((y - 20) / TILE)); ty < this.def.h; ty++) if (this.solidAt(tx, ty)) return ty * TILE; return y; }
  nearest(x: number, y: number, r: number): Enemy | null { let best: Enemy | null = null, bd = r; for (const e of this.enemies) { if (e.dead || e.state === 'intro' || (e.cloak > 0 && e.reveal <= 0)) continue; const d = Math.max(0, Math.hypot(e.b.x - x, e.cy - y) - e.b.w / 2); if (d < bd) { bd = d; best = e; } } return best; }
  target(_e: Enemy) { return { x: this.player.b.x, y: this.player.cy }; }
  aliveOf(k: string) { return this.enemies.filter((e) => !e.dead && e.def.kind === k && e.summoned).length; }
  clampArena(e: Enemy, x: number) { const a = this.arena; return a && e.arena ? clamp(x, (a.x0 + 1) * TILE + e.b.w / 2 + 6, a.x1 * TILE - e.b.w / 2 - 6) : x; }
  /** 同時進攻名額：避免被無法應對的圍攻 */
  claim(e: Enemy, a?: AttackDef) {
    if (e.isBoss) { this.slots.add(e); return true; } if (a && SUPPORT.includes(a.type)) return true;
    const c = COORD[this.profile.difficulty], l = [...this.slots].filter((s) => !s.isBoss); if (l.length >= (this.boss ? 1 : this.diff.slots)) return false;
    if (l.length && this.time - this.lastAtk < c.gap) return false; if (this.time - this.lastHurt < c.mercy) return false;
    if (a && RANGED.includes(a.type) && l.filter((s) => s.cur && RANGED.includes(s.cur.type)).length >= c.ranged) return false;
    this.slots.add(e); this.lastAtk = this.time; return true;
  }
  /** 等待進攻時該站哪一側：補上人數較少的一邊，形成包圍 */
  flankSide(e: Enemy): 1 | -1 { const x = this.player.b.x; let l = 0, r = 0; for (const q of this.enemies) if (q !== e && !q.dead && q.alerted && !q.def.fly && Math.abs(q.b.x - x) < 520) q.b.x < x ? l++ : r++; return l === r ? (e.b.x < x ? -1 : 1) : l < r ? -1 : 1; }
  /** 發現玩家後呼叫附近同伴 */
  callAllies(e: Enemy) { const r = TACTICS[e.def.kind as EnemyKind]?.call ?? 0; if (r) for (const q of this.enemies) if (q !== e && !q.dead && !q.alerted && !q.def.ambush && Math.abs(q.b.x - e.b.x) < r && Math.abs(q.cy - e.cy) < 220) q.callT = Math.max(q.callT, 0.35 + Math.abs(q.b.x - e.b.x) / 1200); }
  field(src: Enemy, x: number, y: number, warn: number) { if (this.fields.length >= FIELD.max) this.fields.shift(); this.fields.push({ id: this.nid++, x, y, r: FIELD.r, warn, warn0: warn, life: FIELD.life, src }); }
  /** 減速力場對玩家的速度倍率 */
  fieldK(b: Body) { return this.fields.some((f) => f.warn <= 0 && Math.hypot(b.x - f.x, b.y - 42 - f.y) < f.r) ? FIELD.slow : 1; }
  /** 自爆：玩家由攻擊判定處理，這裡處理被波及的敵人 */
  blast(e: Enemy, r: number, dmg: number) { this.emit({ t: 'fx', id: 'ring', x: e.b.x, y: e.cy, r, c: '#ff9a4a' }); this.emit({ t: 'shake', a: 7 }); this.emit({ t: 'sfx', id: 'explode' }); for (const q of this.enemies) if (q !== e && !q.dead && Math.hypot(q.b.x - e.b.x, q.cy - e.cy) < r + q.b.w / 2) { const n = q.damage(dmg, { x: e.b.x, kb: 260, stun: 0.5, heavy: true }); if (n > 0) this.emit({ t: 'dmg', x: q.b.x, y: q.b.y - q.b.h * 0.75, n: Math.round(n), k: 'normal', e: q.id }); } }
  releaseSlot(e: Enemy) { this.slots.delete(e); }
  /** at：發生時的模擬時間，供畫面精確對時 */
  /** 目前這一步實際推進的模擬時間（慢動作時較短），隨事件送出供畫面校正 */ stepDt = DT;
  emit(e: GameEvent) { if (this.events.length < 400) { e.at = this.time; e.dt = this.stepDt; this.events.push(e); } }
  slowmo(t: number, k: number) { this.slowT = t; this.slowK = k; }
  /** 打擊停頓。冷卻期內只有更重的打擊能再次停頓 */
  hitstop(n: number) { if (n <= 0 || (this.stopCd > 0 && n <= this.stopLv)) return; this.stop = Math.max(this.stop, n); this.stopLv = n; this.stopCd = n * STOP_COOLDOWN; }
  /** 發出一次統一的戰鬥回饋：停頓屬於模擬，其餘交由畫面與音訊解讀 */
  feel(k: FeelKind, x: number, y: number) { const f = FEEL[k]; this.hitstop(f.stop); if (f.shake) this.emit({ t: 'shake', a: f.shake }); this.emit({ t: 'feel', k, x, y }); }
  private endCombo(r: ComboEnd | null) { if (!r) return; const s = this.profile.s; s.bestCombo = Math.max(s.bestCombo, r.n); s.bestRank = Math.max(s.bestRank, r.rank); if (r.crystals) this.profile.crystals += r.crystals; this.emit({ t: 'comboEnd', ...r }); }
  comboHurt() { this.endCombo(this.combo.hurt(this.profile.difficulty, this.player.procs.has('linger') ? 0.5 : 0)); }
  recordHurt(n: number, by: HurtBy, blocked: boolean) { if (!blocked) { this.lastHurt = this.time; if (this.boss) this.fight.hits++; } this.hurts.push({ ...by, t: this.time, n: Math.round(n), blocked }); if (this.hurts.length > 24) this.hurts.shift(); }
  private by(src: any, atk?: AttackDef | null): HurtBy { const e = src instanceof Enemy ? src : null; return { who: e?.def.name ?? '未知來源', atk: atk?.name ?? '攻擊', type: atk?.type ?? 'melee', weak: e?.def.weak, boss: e?.isBoss }; }
  // ---------- 生成 ----------
  scale() { const L = this.def.id; return { hp: 1.15 * (1 + 0.38 * (L - 1)) * this.diff.enemyHp, atk: 1.35 + 0.42 * (L - 1) }; }
  spawn(s: SpawnDef) { const e = new Enemy(this, ENEMIES[s.kind], s.x, s.y, this.scale()); this.enemies.push(e); return e; }
  summon(src: Enemy, kind: string, i: number) { const x = this.clampArena(src, src.b.x + (i ? -1 : 1) * 150 * src.dir), y = this.floorY(x, src.cy); const e = this.spawn({ kind: kind as EnemyKind, x, y }); e.summoned = true; e.alerted = true; e.arena = src.arena; e.maxHp = e.hp = e.hp * 0.7; this.emit({ t: 'fx', id: 'tp', x, y: y - 40 }); }
  strike(s: Omit<Strike, 'x' | 'y' | 'hits'>, atX?: number): Strike { const o = { atk: s.src instanceof Enemy ? s.src.cur : null, ...s, hits: new Set(), x: 0, y: 0 } as Strike; if (atX !== undefined) { o.src = { b: { ...s.src.b, x: atX }, dir: 1, player: s.src }; } this.strikes.push(o); return o; }
  shoot(s: any): Projectile { const p = { id: this.nid++, grav: 0, hits: new Set(), atk: s.src instanceof Enemy ? s.src.cur : null, ...s, px: s.x, py: s.y }; p.grav ??= 0; if (this.shots.length < 160) this.shots.push(p); return p; }
  waves(e: Enemy, v: number, dmg: number) { for (const d of [-1, 1]) this.shoot({ owner: 'e', src: e, kind: 'wave', x: e.b.x + d * e.b.w * 0.5, y: e.b.y - 24, vx: d * v, vy: 0, r: 22, dmg, life: 1.5, kb: 240, stun: 0, heavy: false, pierce: true, homing: 0, wave: true }); }
  beam(o: any): Beam { const b = { id: this.nid++, hit: false, atk: o.src instanceof Enemy ? o.src.cur : null, warn0: o.warn, life0: o.life, ...o }; this.beams.push(b); return b; }
  column(src: Enemy, x: number, w: number, warn: number, dmg: number, atk: AttackDef | null = src.cur) { const y = this.floorY(x, this.arena ? (this.arena.y - 2) * TILE : this.player.cy); this.columns.push({ id: this.nid++, x, y, w, warn, warn0: warn, life: 0.22, dmg, hit: false, src, atk }); }
  aimAssist(p: Player, v: number) { const e = this.aimTarget(p, 620); if (!e) return 0; const dx = Math.abs(e.b.x - p.b.x), dy = e.cy - p.cy; void v; return clamp(Math.atan2(dy, dx), -1.05, 1.05); }
  aimTarget(p: Player, r: number) { let best: Enemy | null = null, bs = 1e9; for (const e of this.enemies) { if (e.dead || e.state === 'intro' || (e.cloak > 0 && e.reveal <= 0)) continue; const dx = (e.b.x - p.b.x) * p.dir, dy = e.cy - p.cy; if (dx < -10 || dx > r || Math.abs(dy) > 90 + dx * 1.3) continue; const s = dx + Math.abs(dy) * 1.4; if (s < bs) { bs = s; best = e; } } return best; }
  droneShot(p: Player, e: Enemy) { const x = p.b.x - p.dir * 40, y = p.cy - 60, a = Math.atan2(e.cy - y, e.b.x - x); this.shoot({ owner: 'p', src: p, kind: 'pulse', x, y, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, r: 8, dmg: p.d.atk * p.d.skill * 0.45, life: 0.8, kb: 40, stun: 0.08, heavy: false, pierce: false, homing: 0, skill: true, mv: 'drone' }); this.emit({ t: 'sfx', id: 'drone', x }); this.emit({ t: 'fx', id: 'drone', x, y, r: a }); }
  dashStrike(p: Player) { const r = rectOf(p.b); for (const e of this.enemies) if (!e.dead && !p.dashHits.has(e) && overlap(r, rectOf(e.b))) { p.dashHits.add(e); this.hurtEnemy(e, p.d.atk * 0.9, { x: p.b.x, kb: 60, stun: 0.2, mv: 'dash', seq: p.seq }); } }
  thorns(p: Player) { for (const e of this.enemies) if (!e.dead && Math.hypot(e.b.x - p.b.x, e.cy - p.cy) < 170) this.hurtEnemy(e, p.d.atk * 0.8, { x: p.b.x, kb: 200, stun: 0.3 }); this.emit({ t: 'fx', id: 'ring', x: p.b.x, y: p.cy, r: 150, c: '#ffd08a' }); }
  hurtEnemy(e: Enemy, dmg: number, o: { x: number; kb: number; stun: number; heavy?: boolean; emp?: boolean; skill?: boolean; mv?: string; seq?: number; /** 由投射物命中 */ shot?: boolean; /** 攻擊判定範圍，用來求接觸點 */ area?: Rect }) {
    const p = this.player, dist = Math.abs(e.b.x - p.b.x); p.onHit(o.mv, o.seq, dist); const sure = o.seq !== undefined && o.seq === p.sureSeq && o.mv !== 'drone', crit = this.rng.next() < p.d.crit + (p.procs.critT > 0 ? AFFIXES.ambush.v : 0) + p.passiveCrit(!!o.shot, o.mv, dist) || sure; let k = crit ? 1.75 : 1; k *= 1 + (e.def.mech ? p.d.mech : p.d.bio); if (p.d.fx.has('execute') && e.hp < e.maxHp * 0.3) k *= 1.4; if (p.procs.has('slayer') && (e.isBoss || e.def.kind === 'elite')) k *= 1 + AFFIXES.slayer.v;
    const base: FeelKind = !o.mv || o.mv === 'drone' ? 'light' : o.mv === 'charged' ? 'charged' : o.heavy ? 'heavy' : o.skill ? 'skill' : 'normal'; const hard = crit && base !== 'light'; const n = e.damage(dmg * k, { ...o, kb: o.kb * FEEL[base].kb * (hard ? FEEL.crit.kb : 1), crit }); if (n <= 0) return 0; p.passiveHit(!!o.shot, !!o.skill, o.mv, dist); const boost = p.takeBoost(o.mv, o.seq); if (this.lab) { if (this.combo.n === 0) this.labStat = { dmg: 0, t: 0, best: this.labStat.best }; this.labStat.dmg += n; } if (p.echoT > 0) { const n2 = e.damage(dmg * 0.5, { x: o.x, kb: 0, stun: 0 }); if (n2 > 0) this.emit({ t: 'dmg', x: e.b.x + 24, y: e.cy - 20, n: Math.round(n2), echo: true, e: e.id }); }
    const fk: FeelKind = e.lastBlock ? 'block' : base, f = FEEL[fk], c2 = hard && !e.lastBlock ? FEEL.crit : f; this.combat = 4; this.combo.hit(o.mv ?? 'other', o.seq ?? -1, fk, crit, e.lastWeak); this.emit({ t: 'dmg', k: fk, x: e.b.x, y: e.b.y - e.b.h * 0.75, n: Math.round(n), e: e.id, crit, weak: e.lastWeak, block: e.lastBlock, heavy: o.heavy }); const at = contact(o.area, rectOf(e.b), o.x, p.cy); this.emit({ t: 'hit', k: fk, boost, crit: hard, id: e.id, kind: e.def.kind, mv: o.mv, seq: o.seq, weak: e.lastWeak, guard: e.state === 'guard' || (e as Boss).shieldUp, dir: sign(e.b.x - o.x), x: at.x, y: at.y, heavy: o.heavy, mech: e.def.mech, block: e.lastBlock, c: p.def.color });
    const S = { x: e.b.x, kind: e.def.kind, mv: o.mv }; this.emit({ t: 'sfx', id: c2 === f || f.sfx === 'hitHeavy' ? f.sfx : c2.sfx, ...S }); if (c2 !== f && f.sfx === 'hitHeavy') this.emit({ t: 'sfx', id: c2.sfx, ...S }); this.emit({ t: 'shake', a: Math.max(f.shake, c2.shake) }); if (base !== 'light') this.hitstop(Math.max(f.stop, c2.stop) + (boost ? COUNTER_HIT.stop : 0)); if (o.heavy && p.d.fx.has('lifesteal')) p.heal(p.d.hp * 0.02); return n;
  }
  drop(x: number, y: number, kind: Pickup['kind'], n: number) { this.pickups.push({ id: this.nid++, kind, n, x, y, px: x, py: y, vx: (this.rng.next() - 0.5) * 260, vy: -260 - this.rng.next() * 160, t: 0 }); }
  onEnemyDeath(e: Enemy) {
    const p = this.profile, L = this.def.id; if (e.isBoss) { this.bossDown(e as Boss); return; } if (e.def.kind === 'bomber') this.blast(e, 125, this.scale().atk * 40); if (e.selfKill) { this.emit({ t: 'kill', x: e.b.x, y: e.cy, mech: false, big: false, c: e.def.color, kind: e.def.kind }); return; }
    this.player.procs.kill(); p.s.kills++; this.combo.kills++; this.feel('kill', e.b.x, e.cy); this.gainXp(e.def.xp * (1 + 0.32 * (L - 1)) * (e.summoned ? 0.4 : 1)); const r = this.rng, dr = this.diff.drop; this.drop(e.b.x, e.cy, 'crystal', e.summoned ? 1 : 3 + Math.round(e.def.xp / 9)); if (!e.summoned) { if (r.next() < 0.22 * dr) this.drop(e.b.x, e.cy, 'hp', 1); if (r.next() < 0.3 * dr) this.drop(e.b.x, e.cy, 'ep', 1); if (r.next() < 0.1 + e.def.xp / 260) this.drop(e.b.x, e.cy, 'part', 1); }
    this.emit({ t: 'kill', x: e.b.x, y: e.cy, mech: e.def.mech, big: e.def.w > 70, c: e.def.color, kind: e.def.kind }); this.emit({ t: 'sfx', id: e.def.mech ? 'explode' : 'squish' });
  }
  private bossDown(b: Boss) {
    const p = this.profile, a = this.arena!; p.s.kills++; this.combo.kills++; this.clearEnemyShots(); for (const e of this.enemies) if (e !== b && !e.dead) e.kill(); this.slowmo(1.4, 0.25); this.emit({ t: 'bossDead', x: b.b.x, y: b.cy, id: b.bd.kind, time: this.fight.time, hits: this.fight.hits }); this.emit({ t: 'sfx', id: 'bossDie' }); this.feel('bossKill', b.b.x, b.cy);
    this.setFlag(a.id); this.gainXp(b.def.xp); p.crystals += Math.round((60 + this.def.id * 15 + (p.ng ? NG.bossCrystals : 0)) * (1 + p.chal.length * NG.chalReward)); p.parts += 3; this.endT = 2.6; this.player.winT = 2.4; this.player.inv = 5;
  }
  gainXp(n: number) { const u = addXp(this.profile, n); if (u) { this.player.refresh(); this.profile.hp = Math.min(this.player.d.hp, this.profile.hp + this.player.d.hp * 0.25); this.emit({ t: 'levelup', lvl: this.profile.lvl }); this.emit({ t: 'sfx', id: 'levelup' }); } }
  /** 更新本關的試玩統計 */
  levelStat(f: (s: LevelStat) => void) { const s = this.profile.s.perLevel[this.def.id]; if (s) f(s); }
  onPlayerDeath() { this.profile.s.deaths++; this.levelStat((s) => s.deaths++); this.death = explain(this); this.deadT = 1.6; this.emit({ t: 'sfx', id: 'die' }); this.slowmo(1, 0.4); }
  clearEnemyShots() { this.shots = this.shots.filter((s) => s.owner === 'p'); this.columns = []; this.fields = []; for (const b of this.beams) b.life = b.warn = 0; for (const s of this.strikes) if (s.owner === 'e') s.life = 0; }
  // ---------- 奧米伽專用 ----------
  omegaConsoles() { return this.props.filter((p) => p.def.id.startsWith('oc')).map((p) => ({ id: p.def.id, x: p.x, y: p.y })); }
  crumble() {
    const a = this.arena; if (!a || this.crumbled.length > 1) return; const runs: number[][] = []; for (let y = 0; y < this.def.h; y++) { let run: number[] = []; for (let x = a.x0; x <= a.x1; x++) { if (this.tileAt(x, y) === T.ONEWAY) run.push(y * this.def.w + x); else { if (run.length) runs.push(run); run = []; } } }
    if (runs.length < 2) return; const r = this.rng.pick(runs); this.crumbled.push({ tiles: r, t: 3.4, warn: 1.2 }); this.emit({ t: 'crumbleWarn', tiles: r }); this.emit({ t: 'sfx', id: 'rumble' });
  }
  // ---------- 互動 ----------
  propDone(p: PropDef): boolean { return this.flags.has(p.flag ?? p.id); }
  objective() { for (const o of this.def.objectives) if (!this.flags.has(o.target) && !this.isDoneTarget(o.target)) return o; return null; }
  isDoneTarget(id: string) { const p = this.def.props.find((q) => q.id === id); return !!p && this.propDone(p); }
  objectivePos() { const o = this.objective(); if (!o) return null; const c = this.player.carrying; if (c) { const s = this.props.find((q) => q.def.kind === 'socket' && q.def.flag === this.props.find((b) => b.def.id === c)?.def.flag); if (s) return { x: s.x, y: s.y }; } const p = this.props.find((q) => q.def.id === o.target); if (p) return { x: p.x, y: p.y }; const a = this.def.arenas.find((q) => q.id === o.target); if (a) return { x: ((a.x0 + a.x1) / 2) * TILE, y: a.y * TILE }; const s = this.def.syncs.find((q) => q.done === o.target); if (s) { const f = this.props.find((q) => q.def.kind === 'timer' && s.flags.includes(q.def.flag!) && !this.has(q.def.flag!)); if (f) return { x: f.x, y: f.y }; } return null; }
  usable(p: PropState): boolean {
    const d = p.def, om = this.boss instanceof Omega ? this.boss : null; if (p.hidden) return false; if (this.arena && !om && !['phase', 'gravity', 'hackturret', 'timer'].includes(d.kind)) return false;
    if (d.id.startsWith('oc')) return !!om && om.shieldUp && om.consoles.some((c) => c.id === d.id && !c.done) && p.cool <= 0;
    switch (d.kind) { case 'terminal': case 'holo': case 'station': case 'phase': case 'gravity': case 'timer': return true; case 'beacon': return !this.event && !this.propDone(d); case 'chest': case 'card': case 'supply': case 'switch': case 'core': return !this.propDone(d) && (!d.needs || d.needs.every((f) => this.has(f))); case 'console': return !this.propDone(d); case 'battery': return !this.player.carrying; case 'socket': return !this.propDone(d) && !!this.player.carrying; case 'hackturret': return p.t <= 0; case 'exit': return !d.needs || d.needs.every((f) => this.has(f)); default: return false; }
  }
  promptOf(p: PropState): string { const d = p.def; if (d.label) return d.label; const m: Record<string, string> = { terminal: '讀取紀錄', holo: '播放全息影像', chest: '開啟', station: '使用強化站', console: '操作控制台', switch: '啟動', timer: '啟動（限時）', battery: '搬運電池', socket: '安裝電池', gravity: '切換重力', phase: '切換空間狀態', supply: '取得補給', hackturret: '駭入砲台', exit: '前進', card: '取得通行卡', core: '接觸星核' }; return m[d.kind] ?? '調查'; }
  private interact(p: PropState) {
    const d = p.def, pr = this.profile, pl = this.player; this.emit({ t: 'use', id: d.id, kind: d.kind });
    switch (d.kind) {
      case 'terminal': case 'holo': this.readLog(d.log!); if (d.flag) this.setFlag(d.flag); break;
      case 'chest': { this.setFlag(d.id); this.emit({ t: 'sfx', id: 'chest' }); p.t = 0.01; pr.crystals += d.crystals ?? 25; pr.parts += d.parts ?? 1; this.emit({ t: 'toast', text: `獲得 能源晶石 ×${d.crystals ?? 25}、科技材料 ×${d.parts ?? 1}` }); if (d.skin && !pr.skins.includes(d.skin)) { pr.skins.push(d.skin); this.emit({ t: 'toast', text: '取得特殊外觀：守望者金輝（可於背包切換）' }); } if (d.loot) { const r = addItem(pr, d.loot); this.push({ type: 'loot', item: d.loot, dup: r === 'dup' }); } break; }
      case 'card': this.setFlag(d.id); this.emit({ t: 'sfx', id: 'item' }); this.emit({ t: 'toast', text: `取得 ${d.label?.replace('取得', '') ?? '特殊通行卡'}` }); this.save('card'); break;
      case 'supply': this.setFlag(d.id); this.emit({ t: 'sfx', id: 'item' }); if (d.loot === 'cell') { pr.cells += 1; this.emit({ t: 'toast', text: '能量恢復裝置 +1' }); } else if (d.loot === 'shield') { pr.shields += 1; this.emit({ t: 'toast', text: '緊急護盾 +1' }); } else { pr.heals += 1; this.emit({ t: 'toast', text: '生命恢復裝置 +1' }); } break;
      case 'station': pr.hp = pl.d.hp; pr.ep = pl.d.ep; this.emit({ t: 'sfx', id: 'heal' }); this.push({ type: 'station' }); break;
      case 'console': {
        if (d.id.startsWith('oc')) { const c = (this.boss as Omega).consoles.find((q) => q.id === d.id)!; this.modal = { type: 'puzzle', prop: d.id, puzzle: c.puzzle, live: true }; this.liveT = OMEGA_SHIELD.field; break; }
        if (d.needs && !d.needs.every((f) => this.has(f))) { this.emit({ t: 'deny', why: '裝置沒有回應——還缺少前置條件' }); break; } this.push({ type: 'puzzle', prop: d.id, puzzle: this.puzzleOf(d) }); break; }
      case 'switch': this.setFlag(d.flag ?? d.id); this.emit({ t: 'sfx', id: 'switch' }); this.emit({ t: 'shake', a: 4 }); if (d.dialogue) this.say(d.dialogue); this.save('switch'); break;
      case 'timer': this.timed[d.flag!] = (d.time ?? 8) * (pr.difficulty === 'story' ? 1.4 : 1); this.emit({ t: 'sfx', id: 'switch' }); this.checkSync(); break;
      case 'battery': pl.carrying = d.id; p.hidden = true; this.emit({ t: 'sfx', id: 'item' }); this.emit({ t: 'toast', text: '搬運能源電池中：移動變慢且無法攻擊，受傷會掉落' }); break;
      case 'socket': { const b = this.props.find((q) => q.def.id === pl.carrying)!; if (b.def.flag !== d.flag) { this.emit({ t: 'deny', why: '規格不符' }); break; } pl.carrying = null; this.setFlag(d.flag!); this.solved(d); break; }
      case 'gravity': if (p.cool > 0) break; this.flipped = !this.flipped; p.cool = 0.5; this.emit({ t: 'sfx', id: 'gravity' }); this.emit({ t: 'shake', a: 6 }); break;
      case 'phase': if (p.cool > 0) break; this.setPhase(this.phase ? 0 : 1); p.cool = 0.4; break;
      case 'hackturret': p.t = pr.char === 'nova' ? 40 : 24; this.emit({ t: 'sfx', id: 'device' }); this.emit({ t: 'toast', text: '砲台已改為友軍識別' }); break;
      case 'beacon': this.startEvent(d); break;
      case 'exit': this.push({ type: 'levelEnd' }); break;
      case 'core': this.setFlag(d.id); this.push({ type: 'ending' }); break;
    }
  }
  /** 失聯訊標：可選的小型遭遇戰，擊敗後取得材料與紀錄 */
  event: { def: PropDef; foes: Enemy[] } | null = null;
  private startEvent(d: PropDef) {
    const foes = d.foes!.map((kind, i) => { let x = d.x; for (const [s, r] of [[1, 300], [-1, 300], [1, 200], [-1, 200], [1, 110], [-1, 110]]) { const q = d.x + (i % 2 ? -s : s) * (r + 45 * i), t = Math.floor(q / TILE), y = Math.floor(d.y / TILE); if ([1, 2, 3].every((k) => !this.solidAt(t, y - k)) && this.solidAt(t, y) && this.solidAt(t + 1, y) && this.solidAt(t - 1, y)) { x = q; break; } } const e = this.spawn({ kind, x, y: d.y }); e.alerted = true; this.emit({ t: 'fx', id: 'tp', x, y: d.y - 40 }); return e; });
    this.event = { def: d, foes }; this.emit({ t: 'sfx', id: 'alarm' }); this.emit({ t: 'toast', text: '警告：訊標引來了失控單位' });
  }
  private eventDone() { const { def: d } = this.event!, p = this.profile, L = this.def.id, c = 50 + L * 12, k = 2 + Math.floor(L / 3); this.event = null; if (this.player.dead) return; this.setFlag(d.id); p.crystals += c; p.parts += k; this.emit({ t: 'sfx', id: 'solve' }); this.emit({ t: 'toast', text: `訊標已平息・能源晶石 ×${c}、科技材料 ×${k}` }); this.readLog(d.log!); this.save('event'); }
  setPhase(p: 0 | 1) { this.phase = p; this.emit({ t: 'phaseShift', p }); this.emit({ t: 'sfx', id: 'warp' }); }
  puzzleOf(d: PropDef) { return (this.puzzles[d.id] ??= makePuzzle(d.puzzle!)); }
  readLog(id: string) { if (!this.profile.logs.includes(id)) { this.profile.logs.push(id); this.gainXp(10 + this.def.id * 4); } this.push({ type: 'log', log: id }); }
  say(id: string) { if (!this.profile.seen.includes(id)) this.profile.seen.push(id); this.push({ type: 'dialogue', id }); }
  push(m: Modal) { if (this.modal) this.queue.push(m); else this.modal = m; }
  closeModal() {
    const m = this.modal; this.modal = null; if (m?.type === 'puzzle') { const p = this.props.find((q) => q.def.id === m.prop)!; if (m.live) { p.cool = 2.5; this.player.inv = Math.max(this.player.inv, 1.2); if (m.puzzle.solved) { const c = (this.boss as Omega).consoles.find((q) => q.id === m.prop); if (c) c.done = true; this.emit({ t: 'sfx', id: 'solve' }); this.emit({ t: 'toast', text: '護盾供應設備已關閉' }); } } else if (m.puzzle.solved && !this.propDone(p.def)) this.solved(p.def); }
    if (m?.type === 'station') this.player.refresh(); if (!this.modal && this.queue.length) this.modal = this.queue.shift()!;
  }
  private solved(d: PropDef) { this.setFlag(d.flag ?? d.id); this.profile.s.puzzles++; this.gainXp(30 + this.def.id * 14); this.emit({ t: 'sfx', id: 'solve' }); this.emit({ t: 'solved', x: d.x, y: d.y }); if (d.dialogue) this.say(d.dialogue); this.save('puzzle'); }
  private checkSync() { for (const s of this.def.syncs) if (!this.flags.has(s.done) && s.flags.every((f) => this.has(f))) { this.setFlag(s.done); this.profile.s.puzzles++; this.gainXp(120); this.emit({ t: 'sfx', id: 'solve' }); this.emit({ t: 'toast', text: '三座裝置同步完成' }); this.save('puzzle'); } }
  dropBattery(p: Player) { const b = this.props.find((q) => q.def.id === p.carrying); p.carrying = null; if (!b) return; b.hidden = false; b.x = p.safe.x; b.y = p.safe.y; b.cool = 0.6; }
  save(r: string) { this.onSave(r); }
  // ---------- 圖塊狀態 ----------
  private syncTiles(force = false) {
    for (const d of this.def.doors) { const open = d.when.every((f) => this.has(f)); if (open !== this.doorOpen[d.id] || force) { if (!open && !force && Math.abs(this.player.b.x - (d.x + 0.5) * TILE) < 50) continue; const was = this.doorOpen[d.id]; this.doorOpen[d.id] = open; for (let y = d.y0; y <= d.y1; y++) this.setTile(d.x, y, open ? T.EMPTY : T.DOOR); if (!force && was !== undefined) { if (open) this.emit({ t: 'opened', x: (d.x + 0.5) * TILE, y: d.y1 * TILE }); this.emit({ t: 'sfx', id: 'door' }); this.emit({ t: 'fx', id: 'door', x: (d.x + 0.5) * TILE, y: ((d.y0 + d.y1 + 1) / 2) * TILE }); } } }
    for (const g of this.def.groups) { const on = this.has(g.flag) !== !!g.invert; for (const c of g.tiles) this.setTile(c.x, c.y, on ? c.t : T.EMPTY); }
  }
  private arenaDoors(a: ArenaDef, closed: boolean) { for (const x of [a.x0, a.x1]) for (let i = 1; i <= 5; i++) this.setTile(x, a.y - i, closed ? T.DOOR : T.EMPTY); this.emit({ t: 'sfx', id: 'door' }); }
  // ---------- 主更新（固定步長） ----------
  update(inp: InputState) {
    let dt = DT; if (this.modal) { if (this.modal.type === 'puzzle' && this.modal.live) { this.liveT -= DT; if (this.liveT <= 0 || this.modal.puzzle.solved) { this.closeModal(); return; } dt = DT * 0.15; inp = noInput(); this.player.inv = Math.max(this.player.inv, 0.3); } else return; }
    // 停頓期間記住新按下的按鍵，恢復後的第一步一併送出，避免吃掉輸入
    const raw = this.rawPrev; this.rawPrev = inp; if (this.stop > 0) { this.stop--; for (const k in inp) { const q = k as keyof InputState; if (q === 'sel') { if (inp.sel >= 0) this.latch.sel = inp.sel; } else if (inp[q] && !raw[q]) this.latch[q] = true; } return; }
    const pressed = this.latch; this.latch = {}; if (pressed.sel !== undefined && inp.sel < 0) inp = { ...inp, sel: pressed.sel }; if (pressed.interact) { inp = { ...inp, interact: true }; this.player.prevInteract = false; }
    if (this.stopCd > 0) this.stopCd--; this.combo.extra = this.player.procs.has('linger') ? AFFIXES.linger.v : 0; this.endCombo(this.combo.tick(DT));
    if (this.slowT > 0) { this.slowT -= DT; dt *= this.slowK; }
    this.stepDt = dt; this.time += dt; this.profile.s.time += DT; this.levelStat((s) => (s.time += DT)); if (this.combat > 0) this.combat -= dt; if (this.empT > 0) this.empT -= dt;
    const p = this.player, pl = p.b; for (const f in this.timed) if (this.timed[f] > 0) { const o = this.timed[f]; this.timed[f] -= dt; if (Math.ceil(o) !== Math.ceil(this.timed[f])) this.emit({ t: 'sfx', id: 'tick' }); }
    this.syncTiles(); this.updPlats(dt); p.update(dt, inp, pressed);
    const ex = Math.floor(pl.x / TILE / 8); if (!this.explored[ex]) { this.explored[ex] = 1; this.profile.map[this.def.id] = [...this.explored].join(''); }
    if (this.event && this.event.foes.every((e) => e.dead)) this.eventDone();
    if (this.boss && !this.boss.dead && !p.dead && this.boss.state !== 'intro') this.fight.time += DT;
    if (this.lab) this.updLab(dt);
    if (this.boss && inp.interact && !p.prevInteract) this.boss.skipIntro();
    for (const e of this.enemies) if (e.isBoss || e.arena || Math.abs(e.b.x - pl.x) < 1500) e.update(dt);
    // 交戰時間：附近有警戒中的敵人即計時，脫離 4 秒後歸零
    if (this.arena || this.enemies.some((e) => !e.dead && e.alerted && Math.abs(e.b.x - pl.x) < 900)) { this.fightT += dt; this.calm = 0; } else if (this.fightT > 0 && (this.calm += dt) > 4) this.fightT = 0;
    this.updStrikes(dt); this.updShots(dt); this.updBeams(dt); this.updProps(dt, inp); this.updPickups(dt); this.updArena(dt); this.updTriggers();
    for (const t of this.traps) { t.life -= dt; if (t.life > 0) for (const e of this.enemies) if (!e.dead && !e.def.fly && Math.abs(e.b.x - t.x) < e.b.w / 2 + 20 && Math.abs(e.b.y - t.y) < 60) { t.life = 0; this.strike({ owner: 'p', src: { b: { x: t.x, y: t.y + 20, h: 120, g: 1 }, dir: 1, player: p }, ox: 0, oy: 0, w: 220, h: 130, both: true, life: 0.05, dmg: t.dmg, kb: 40, stun: 1.6, heavy: true, emp: true, skill: true, mv: 'trap' }); this.emit({ t: 'fx', id: 'trap', x: t.x, y: t.y }); this.emit({ t: 'sfx', id: 'zap' }); break; } }
    this.traps = this.traps.filter((t) => t.life > 0); this.enemies = this.enemies.filter((e) => !(e.dead && e.dieT > (e.isBoss ? 6 : 0.9)));
    for (const c of this.crumbled) { if (c.warn > 0) { c.warn -= dt; if (c.warn <= 0) for (const i of c.tiles) this.setTile(i % this.def.w, Math.floor(i / this.def.w), T.EMPTY); } else { c.t -= dt; if (c.t <= 0) for (const i of c.tiles) this.setTile(i % this.def.w, Math.floor(i / this.def.w), T.ONEWAY); } } this.crumbled = this.crumbled.filter((c) => c.t > 0);
    if (p.dead && this.deadT > 0 && (this.deadT -= DT) <= 0) this.modal = { type: 'dead' };
    if (this.endT > 0 && (this.endT -= DT) <= 0 && this.boss) { const b = this.boss; this.boss = null; this.arenaDoors(this.arena!, false); this.arena = null; if (this.trial) { this.push({ type: 'trial' }); return; } const r = addItem(this.profile, b.bd.reward); this.say(b.bd.kind + '.out'); this.push({ type: 'loot', item: b.bd.reward, dup: r === 'dup' }); this.save('boss'); }
  }
  /** 訓練場：依設定補滿資源；倒下的敵人稍後重新出現 */
  private updLab(dt: number) { const l = this.lab!, p = this.player, s = this.labStat; if (l.hp) this.profile.hp = p.d.hp; if (l.ep) this.profile.ep = p.d.ep; if (l.cd) p.cds.fill(0); if (this.combo.n > 0) { s.t += dt; if (s.t > 1) s.best = Math.max(s.best, s.dmg / s.t); } for (const e of this.enemies) if (e.dead && e.dieT > 0.8) { const q = this.spawn({ kind: e.def.kind as EnemyKind, x: this.player.b.x + (this.player.b.x > this.def.w * TILE / 2 ? -420 : 420), y: this.def.start.y - (e.def.fly ? 110 : 0) }); q.alerted = !l.still; q.passive = l.still; e.dieT = 9; } }
  private updPlats(dt: number) {
    for (const m of this.plats) {
      m.px = m.x; m.py = m.y; const d = m.def; let tx = m.x0, ty = m.y0;
      if (d.mode === 'loop') { if (d.flag && !this.has(d.flag)) { m.dx = m.dy = 0; continue; } if (m.wait > 0) { m.wait -= dt; m.dx = m.dy = 0; continue; } [tx, ty] = m.dir === 1 ? [m.x1, m.y1] : [m.x0, m.y0]; }
      else if (d.mode === 'flag') { if (this.has(d.flag!)) [tx, ty] = [m.x1, m.y1]; }
      else if (d.mode === 'gravity') { if (this.flipped) [tx, ty] = [m.x1, m.y1]; }
      else { // lift：站上才啟動，離開後自動返回，不會讓玩家受困
        const on = this.player.b.ride === m; if (d.flag && !this.has(d.flag)) { m.dx = m.dy = 0; continue; } if (on) { m.wait += dt; if (m.wait > 0.35) { if (m.gone === undefined && m.dir === 1) [tx, ty] = [m.x1, m.y1]; else [tx, ty] = [m.x0, m.y0]; } else [tx, ty] = [m.x, m.y]; } else { m.wait = 0; const pl = this.player.b, midx = (m.x0 + m.x1) / 2 + m.w / 2; const near0 = Math.abs(m.x0 - m.x1) > 10 ? pl.x < midx : pl.y > (m.y0 + m.y1) / 2 + 20; [tx, ty] = near0 ? [m.x0, m.y0] : [m.x1, m.y1]; if (m.x === tx && m.y === ty) m.dir = near0 ? 1 : -1; }
      }
      const dx = tx - m.x, dy = ty - m.y, l = Math.hypot(dx, dy), s = d.speed * dt; if (l <= s) { m.x = tx; m.y = ty; if (d.mode === 'loop') { m.dir = -m.dir as 1 | -1; m.wait = d.wait ?? 0.8; } } else { m.x += (dx / l) * s; m.y += (dy / l) * s; }
      m.dx = m.x - m.px; m.dy = m.y - m.py;
    }
  }
  private updStrikes(dt: number) {
    const p = this.player; for (const s of this.strikes) {
      if (s.life <= 0) continue; const b = s.src.b, dir = s.fixedDir ?? s.src.dir; const x = b.x + (s.both ? 0 : s.ox * dir), cy = b.y - b.h / 2 + s.oy; const r = { x: x - s.w / 2, y: cy - s.h / 2, w: s.w, h: s.h }; if (s.owner === 'e') r.y = b.y + s.oy - s.h; s.x = x; s.y = r.y + s.h / 2;
      if (s.owner === 'p') {
        for (const e of this.enemies) if (!e.dead && !s.hits.has(e) && overlap(r, rectOf(e.b))) { s.hits.add(e); this.hurtEnemy(e, s.dmg, { x: b.x, kb: s.kb, stun: s.stun, heavy: s.heavy, emp: s.emp, skill: s.skill, mv: s.mv, seq: s.seq, area: r }); }
        if (s.emp && s.w > 300) this.empT = 3.5; this.breakTiles(r);
        for (const q of this.shots) if (q.owner === 'e' && !q.wave && s.heavy && overlap(r, { x: q.x - q.r, y: q.y - q.r, w: q.r * 2, h: q.r * 2 })) { q.life = 0; this.emit({ t: 'fx', id: 'spark', x: q.x, y: q.y }); }
      } else if (!p.dead && !s.hits.has(p) && !(s.src instanceof Enemy && s.src.dead) && overlap(r, rectOf(p.b))) { const res = p.hit(s.dmg, b.x, { heavy: s.heavy, kb: s.kb, src: s.src, by: this.by(s.src, s.atk) }); if (res !== 'miss') s.hits.add(p); }
      s.life -= dt;
    }
    this.strikes = this.strikes.filter((s) => s.life > 0);
  }
  breakTiles(r: { x: number; y: number; w: number; h: number }) {
    const x0 = Math.floor(r.x / TILE), x1 = Math.floor((r.x + r.w) / TILE), y0 = Math.floor(r.y / TILE), y1 = Math.floor((r.y + r.h) / TILE);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (this.tileAt(x, y) === T.BREAK) { for (let yy = y - 4; yy <= y + 4; yy++) if (this.tileAt(x, yy) === T.BREAK) { this.setTile(x, yy, T.EMPTY); this.emit({ t: 'fx', id: 'rubble', x: (x + 0.5) * TILE, y: (yy + 0.5) * TILE }); } this.emit({ t: 'sfx', id: 'slam' }); }
  }
  private updShots(dt: number) {
    const p = this.player; for (const s of this.shots) {
      s.px = s.x; s.py = s.y; s.life -= dt; if (s.life <= 0) continue;
      if (s.homing) { const t = s.owner === 'p' ? this.nearest(s.x, s.y, 620) : p.dead ? null : p; if (t) { const a = Math.atan2(t.cy - s.y, t.b.x - s.x), c = Math.atan2(s.vy, s.vx); let d = a - c; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const v = Math.hypot(s.vx, s.vy), n = c + clamp(d, -s.homing * dt, s.homing * dt); s.vx = Math.cos(n) * v; s.vy = Math.sin(n) * v; } }
      s.vy += s.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt; const tx = Math.floor(s.x / TILE), ty = Math.floor(s.y / TILE);
      if (this.solidAt(tx, ty)) { if (s.owner === 'p') this.breakTiles({ x: s.x - 6, y: s.y - 6, w: 12, h: 12 }); s.life = 0; this.emit({ t: 'fx', id: 'spark', x: s.x, y: s.y, wall: 1, kind: s.kind, owner: s.owner, r: Math.atan2(s.vy, s.vx) }); continue; }
      if (s.wave && !this.solidAt(tx, Math.floor((s.y + 40) / TILE))) { s.life = 0; continue; }
      const r = { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 };
      if (s.owner === 'p') { for (const e of this.enemies) if (!e.dead && !s.hits.has(e) && overlap(r, rectOf(e.b))) { s.hits.add(e); const close = p.def.id === 'kairo' && Math.abs(e.b.x - p.b.x) < 90 ? 0.75 : 1; this.hurtEnemy(e, s.dmg * close, { x: s.x - sign(s.vx) * 20, kb: s.kb, stun: s.stun, heavy: s.heavy, emp: s.emp, skill: s.skill, mv: s.mv, seq: s.seq, shot: true, area: r }); if (!s.pierce) { s.life = 0; break; } } }
      else if (!p.dead && !s.hits.has(p) && overlap(r, rectOf(p.b))) { const res = p.hit(s.dmg, s.x - s.vx * 0.05, { kb: s.kb, by: this.by(s.src, s.atk), src: s.wave ? null : { parried: () => { this.shoot({ ...s, owner: 'p', src: p, vx: -s.vx * 1.4, vy: -s.vy * 1.4, life: 1.5, hits: new Set(), dmg: p.d.atk * 1.2, homing: 6, grav: 0 }); } } }); if (res !== 'miss') s.hits.add(p); if (res === 'hit' || res === 'block' || res === 'parry') { if (!s.pierce) s.life = 0; } }
    }
    this.shots = this.shots.filter((s) => s.life > 0);
  }
  private updBeams(dt: number) {
    const p = this.player; for (const b of this.beams) {
      const e = b.src as Enemy; b.x = e.b.x; b.y = e.cy + b.oy; if (b.warn > 0) { if (b.aim && b.warn > 0.35) { const a = Math.atan2(p.cy - b.y, p.b.x - b.x) - b.sweep / 2; let d = a - b.ang; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; b.ang += clamp(d, -3 * dt, 3 * dt); } b.warn -= dt; if (b.warn <= 0) { this.emit({ t: 'shake', a: b.width > 20 ? 8 : 4 }); this.emit({ t: 'sfx', id: 'beam' }); } continue; }
      if (b.life <= 0) continue; b.ang += (b.sweep / b.life0) * dt; b.life -= dt; if (!b.hit && !p.dead && segDist(p.b.x, p.cy, b.x, b.y, b.x + Math.cos(b.ang) * b.len, b.y + Math.sin(b.ang) * b.len) < b.width / 2 + (p.crouch ? 16 : 26)) { const r = p.hit(b.dmg, b.x, { heavy: b.width > 30, src: null, by: this.by(b.src, b.atk) }); if (r !== 'miss') b.hit = true; }
    }
    this.beams = this.beams.filter((b) => b.warn > 0 || b.life > 0);
    for (const c of this.columns) { if (c.warn > 0) { c.warn -= dt; if (c.warn <= 0) { this.emit({ t: 'fx', id: 'column', x: c.x, y: c.y, w: c.w }); this.emit({ t: 'sfx', id: 'zap' }); } } else { c.life -= dt; if (!c.hit && !p.dead && Math.abs(p.b.x - c.x) < c.w / 2 + 12) { const r = p.hit(c.dmg, c.x, { by: this.by(c.src, c.atk) }); if (r !== 'miss') c.hit = true; } } } this.columns = this.columns.filter((c) => c.life > 0);
    for (const f of this.fields) if (f.warn > 0) f.warn -= dt; else f.life -= dt; this.fields = this.fields.filter((f) => f.life > 0 && !(f.warn > 0 && f.src.dead));
    if (this.empT <= 0) for (const l of this.def.lasers) if (this.laserOn(l) && !p.dead) { const r = rectOf(p.b); if (l.x1 !== undefined ? r.x < l.x1 && r.x + r.w > l.x && r.y < l.y0 && r.y + r.h > l.y0 : r.x < l.x && r.x + r.w > l.x && r.y < l.y1 && r.y + r.h > l.y0) { const res = p.hit(15 + this.def.id * 1.5, l.x1 !== undefined ? p.b.x - p.dir : l.x, { unblockable: true, by: ENV.laser }); if (res === 'hit') this.emit({ t: 'fx', id: 'spark', x: p.b.x, y: p.cy }); } }
  }
  laserOn(l: LevelDef['lasers'][0]) { if (this.empT > 0 || (l.offFlag && this.has(l.offFlag))) return false; if (l.off <= 0) return true; return (this.time + l.phase) % (l.on + l.off) < l.on; }
  laserWarn(l: LevelDef['lasers'][0]) { if (this.laserOn(l) || (l.offFlag && this.has(l.offFlag)) || this.empT > 0) return false; const c = l.on + l.off, t = (this.time + l.phase) % c; return c - t < 0.45; }
  private updProps(dt: number, inp: InputState) {
    const p = this.player; let best: PropState | null = null, bd = 74;
    for (const q of this.props) {
      if (q.cool > 0) q.cool -= dt; const d = q.def; const dx = Math.abs(q.x - p.b.x);
      if (d.kind === 'hackturret' && q.t > 0) { q.t -= dt; if (q.cool <= 0) { const e = this.nearest(q.x, q.y - 40, 560); if (e) { q.cool = 0.34; const a = Math.atan2(e.cy - q.y + 40, e.b.x - q.x); q.aim = a; this.shoot({ owner: 'p', src: p, kind: 'bolt', x: q.x, y: q.y - 40, vx: Math.cos(a) * 800, vy: Math.sin(a) * 800, r: 8, dmg: 16 + this.def.id * 5, life: 0.9, kb: 40, stun: 0.08, heavy: false, pierce: false, homing: 0 }); this.emit({ t: 'sfx', id: 'shot' }); } } }
      if (d.kind === 'camera') { q.aim = Math.PI / 2 + Math.sin(this.time * 0.9 + q.x) * 0.75; if (q.cool <= 0 && !p.dead && this.empT <= 0 && !this.has(d.flag!) && !this.arena) { const a = Math.atan2(p.cy - q.y, p.b.x - q.x), l = Math.hypot(p.cy - q.y, p.b.x - q.x); if (l < 430 && Math.abs(a - q.aim) < 0.24 && !p.crouch) { q.t += dt; if (q.t > 0.4) { q.t = 0; q.cool = 18; this.emit({ t: 'sfx', id: 'alarm' }); this.emit({ t: 'toast', text: '警告：監控系統發現入侵者' }); const x = q.x + 330; const e = this.spawn({ kind: 'lmech', x: this.solidAt(Math.floor(x / TILE), Math.floor((p.b.y - 20) / TILE)) ? q.x - 200 : x, y: p.b.y }); e.alerted = true; e.summoned = true; } } else q.t = Math.max(0, q.t - dt); } }
      if (d.kind === 'checkpoint' && dx < CP_R && Math.abs(p.b.y - q.y) < 120 && this.profile.checkpoint !== d.id && !p.dead) this.checkpoint(d);
      const tall = d.tall ?? 0; if (dx < bd && !p.dead && (tall ? p.cy < q.y && p.cy > q.y - tall : Math.abs(p.b.y - q.y) < 86) && this.usable(q)) { bd = dx; best = q; }
    }
    this.near = best; if (best && inp.interact && !p.prevInteract && p.hurtT <= 0) this.interact(best); p.prevInteract = inp.interact;
  }
  checkpoint(d: PropDef) { const pr = this.profile, p = this.player; pr.checkpoint = d.id; pr.heals = Math.max(pr.heals, this.diff.heals - 1); pr.secondWind = true; p.heal(p.d.hp * 0.4); pr.ep = p.d.ep; this.emit({ t: 'sfx', id: 'checkpoint' }); this.emit({ t: 'toast', text: '檢查點已啟動・進度已儲存' }); this.save('checkpoint'); }
  private updPickups(dt: number) {
    const p = this.player, mag = p.d.fx.has('magnet'); for (const k of this.pickups) { k.px = k.x; k.py = k.y; k.t += dt; const dx = p.b.x - k.x, dy = p.cy - k.y, l = Math.hypot(dx, dy); if (k.t > 0.5 && l < (mag ? 520 : 210) && !p.dead) { k.vx = (dx / l) * 620; k.vy = (dy / l) * 620; k.x += k.vx * dt; k.y += k.vy * dt; } else { k.vy += 900 * dt; k.vx *= 0.97; const ny = k.y + k.vy * dt; if (this.solidAt(Math.floor(k.x / TILE), Math.floor((ny + 8) / TILE)) || this.tileAt(Math.floor(k.x / TILE), Math.floor((ny + 8) / TILE)) === T.ONEWAY) k.vy = 0; else k.y = ny; if (!this.solidAt(Math.floor((k.x + k.vx * dt) / TILE), Math.floor(k.y / TILE))) k.x += k.vx * dt; }
      if (l < 34 && k.t > 0.25 && !p.dead) { k.t = 99; const pr = this.profile; if (k.kind === 'crystal') pr.crystals += Math.round(k.n * (mag ? 1.25 : 1)); else if (k.kind === 'part') pr.parts += k.n; else if (k.kind === 'hp') p.heal(p.d.hp * 0.12); else pr.ep = Math.min(p.d.ep, pr.ep + 25); this.emit({ t: 'sfx', id: 'pickup' }); this.emit({ t: 'fx', id: 'pick', x: k.x, y: k.y, k: k.kind }); } }
    this.pickups = this.pickups.filter((k) => k.t < 40);
  }
  private updArena(dt: number) {
    const p = this.player, tx = p.b.x / TILE;
    if (!this.arena) { for (const a of this.def.arenas) if (!this.flags.has(a.id) && !p.dead && tx > a.x0 + 2.6 && tx < a.x1 - 1.2 && p.b.y <= a.y * TILE + 4 && p.b.y > (a.y - 12) * TILE) { this.arena = a; this.wave = -1; this.waveT = 0.5; this.arenaDoors(a, true); for (const e of this.enemies) if (!e.dead && e.b.x > a.x0 * TILE && e.b.x < a.x1 * TILE) { e.arena = true; e.alerted = true; } if (a.boss) { const L = this.def.id; const bd = BOSSES[a.boss]; const sc = { hp: this.diff.enemyHp, atk: 1 }; void L; this.boss = a.boss === 'omega' ? new Omega(this, bd, a.bossX!, a.y * TILE, sc) : new Boss(this, bd, a.bossX!, a.y * TILE, sc); this.enemies.push(this.boss); this.fight = { time: 0, hits: 0 }; this.emit({ t: 'bossIntro', id: a.boss }); this.emit({ t: 'sfx', id: 'bossIn' }); if (!this.profile.seen.includes(a.boss + '.in')) this.say(a.boss + '.in'); } else this.emit({ t: 'toast', text: '警告：區域封鎖' }); break; } return; }
    const a = this.arena; if (a.boss) return; const alive = this.enemies.some((e) => !e.dead && e.arena); if (!alive) { this.waveT -= dt; if (this.waveT <= 0) { this.wave++; this.waveT = 0.9; if (this.wave >= a.waves.length) { this.setFlag(a.id); this.arenaDoors(a, false); this.arena = null; this.emit({ t: 'toast', text: '封鎖解除' }); this.save('arena'); } else for (const s of a.waves[this.wave]) { const e = this.spawn(s); e.arena = true; e.alerted = true; this.emit({ t: 'fx', id: 'tp', x: s.x, y: s.y - 40 }); this.emit({ t: 'sfx', id: 'teleport' }); } } }
  }
  private updTriggers() {
    const p = this.player, pr = this.profile; for (const t of this.def.triggers) if (Math.abs(p.b.x - t.x) < 30 && !p.dead) { if (t.flag) { if (!this.flags.has(t.flag)) this.setFlag(t.flag); continue; } if (pr.seen.includes(t.id)) continue; pr.seen.push(t.id); if (t.hint) this.emit({ t: 'hint', text: t.hint }); if (t.dialogue) this.push({ type: 'dialogue', id: t.dialogue }); }
    const r = rectOf(p.b); for (const s of this.def.secrets) if (!this.flags.has(s.id) && overlap(r, s)) { this.setFlag(s.id); pr.s.secrets++; this.gainXp(25 + this.def.id * 10); this.emit({ t: 'toast', text: '✦ 發現隱藏區域' }); this.emit({ t: 'sfx', id: 'secret' }); this.save('secret'); }
  }
}
export type { DoorDef, CircuitPuzzle };
