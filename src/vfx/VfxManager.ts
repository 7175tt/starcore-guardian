import type { Enemy } from '../entities/enemies/Enemy';
import { Boss, Omega } from '../entities/bosses/Boss';
import type { World } from '../core/World';
import type { GameEvent } from '../core/types';
import { DT } from '../config/constants';
import { CHAR_VFX } from '../data/vfx';
import { PAL, spray } from '../data/vfx/common';
import { BOSS_VFX, OMEGA_PAL } from '../data/vfx/bosses';
import { FOE_VFX, type FoeVfx } from '../data/vfx/enemies';
import { TIERS, type Tier } from '../data/quality';
import type { CharId } from '../data/characters';
import type { EnemyKind } from '../data/enemies';
import { planMove } from './VfxTimeline';
import { VfxPool } from './VfxPool';
import { anchorAt, baked, makePose, type Pose } from './WeaponAnchors';
import type { AnchorName, Burst, Cue, Pal, PartKind, VfxDef } from './VfxTypes';
import { Trails } from './ProjectileEffects';
import { impact, kill, wallHit } from './ImpactEffects';
import { characterEvent } from './CharacterEffects';
import { bossDeath, enemyEvent } from './BossEffects';
import { worldEvent } from './EnvironmentEffects';

/** 播放中的特效。欄位重複使用，不隨每次攻擊配置 */
export interface Fx { def: VfxDef; x: number; y: number; t: number; dir: number; g: number; r: number; h: number; len: number; rot: number; pal: Pal; seed: number; /** 出招序號與判定時刻：判定前被打斷就取消 */ seq: number; commit: number; anchor: AnchorName | null; foe: Enemy | null; /** 跟隨守衛至動作結束 */ hold: boolean; placed: boolean; lit: boolean; i: number; floor: number; fresh: boolean; /** 亮度係數 */ dim: number }
export interface Part { x: number; y: number; vx: number; vy: number; l: number; l0: number; r: number; c: number; k: PartKind; rot: number; vr: number }
export interface SpawnOpt { dir?: number; g?: number; r?: number; h?: number; len?: number; rot?: number; pal?: Pal; delay?: number; late?: number; seq?: number; commit?: number; foe?: Enemy | null; hold?: boolean; i?: number; dim?: number }
interface Line { seq: number; t0: number; dur: number; cues: Cue[]; i: number; /** 出手後的射擊角度 */ dir: number }
const DEF0: VfxDef = { id: '', shape: 'glow', dur: 1, pk: 0, pal: PAL.metal };
/** 特效的狀態與時間。只讀取模擬，不含任何 Phaser 程式，因此可直接測試 */
export class VfxManager {
  fx = new VfxPool<Fx>(96, () => ({ def: DEF0, x: 0, y: 0, t: 0, dir: 1, g: 1, r: 0, h: 0, len: 0, rot: 0, pal: PAL.metal, seed: 0, seq: -1, commit: 0, anchor: null, foe: null, hold: false, placed: false, lit: false, i: 0, floor: 9999, fresh: false, dim: 1 }), (f) => { f.foe = null; });
  parts = new VfxPool<Part>(460, () => ({ x: 0, y: 0, vx: 0, vy: 0, l: 0, l0: 1, r: 1, c: 0, k: 'spark', rot: 0, vr: 0 }));
  trails = new Trails(); pose: Pose = makePose(); tier: Tier = 'high'; /** 演練場可關閉次要效果 */ minor = true; simT = 0; private line: Line | null = null; private seed = 1; w: World | null = null;
  /** 護盾最近的受擊方向與時間；過去 0.2 秒的姿勢供殘影使用 */ shieldHit = { dir: 1, t: 9 }; past: (Pose & { t: number })[] = Array.from({ length: 14 }, () => ({ ...makePose(), t: -9 })); private pastI = 0; /** 演出紀錄，僅在測試指定時寫入 */ log: { id: string; stage: string; i?: number; t: number; seq: number }[] | null = null;
  /** 是否已有正式圖；由呈現層提供 */ hasArt: (id: string) => boolean = () => false;
  clear() { this.w = null; this.heat.clear(); this.evLate = 0; this.fx.clear(); this.parts.clear(); this.trails.clear(); this.line = null; this.shieldHit.t = 9; for (const p of this.past) p.t = -9; }
  bind(w: World) { this.clear(); this.w = w; this.simT = w.time; }
  /** 事件發生到本次繪製之間已經過的模擬時間：低幀率時一次推進多步，命中特效需補上這段 */ private evLate = 0;
  /** 同一目標短時間內的連續命中次數，用來逐次降低亮度 */ private heat = new Map<number, { t: number; n: number }>();
  hotness(id: number) { const t = this.w?.time ?? 0, h = this.heat.get(id); if (!h || t - h.t > 0.4) { this.heat.set(id, { t, n: 0 }); return 1; } h.t = t; h.n++; return Math.max(0.42, 1 - h.n * 0.15); }
  /** 槍口前方最近敵人的距離 */ gap() { const a = this.anchor('tip'), p = this.w!.player; let g = 999; for (const e of this.w!.enemies) { if (e.dead || Math.abs(e.cy - a.y) > e.b.h * 0.5 + 40) continue; const d = (e.b.x - a.x) * p.dir - e.b.w / 2; if (d > -e.b.w && d < g) g = d; } return Math.max(0, g); }
  anchor(n: AnchorName) { return anchorAt(this.pose, n); }
  get q() { return TIERS[this.tier]; }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  spawn(def: VfxDef, x: number, y: number, o: SpawnOpt = {}): Fx | null {
    if (def.minor && (!this.minor || this.tier === 'low')) return null; let f = this.fx.take();
    if (!f) { let k = -1; for (let i = 0; i < this.fx.n; i++) { const q = this.fx.all[i]; if ((q.def.pri ?? 1) < (def.pri ?? 1) || (k < 0 && q.def.minor)) k = i; } if (k < 0) return null; this.fx.free(k); f = this.fx.take()!; }
    f.def = def; f.x = x; f.y = y; f.dir = o.dir ?? 1; f.g = o.g ?? 1; f.r = o.r ?? def.r ?? 40; f.h = o.h ?? def.h ?? 0; f.len = o.len ?? def.len ?? 0; f.rot = (def.rot ?? 0) + (o.rot ?? 0); f.pal = o.pal ?? def.pal; f.seed = Math.floor(this.rnd() * 1e6); f.seq = o.seq ?? -1; f.commit = o.commit ?? 0; f.foe = o.foe ?? null; f.hold = o.hold ?? false; f.anchor = null; f.t = (o.late ?? Math.min(this.evLate, def.dur * 0.6)) - (o.delay ?? 0); f.dim = o.dim ?? 1; f.placed = f.lit = false; f.i = o.i ?? 0; f.floor = 9999; f.fresh = true; return f;
  }
  burst(b: Burst, x: number, y: number, dir = 1, g = 1, rot = 0) {
    if (b.minor && (!this.minor || this.tier === 'low')) return; const cap = this.q.maxParts, n = Math.max(1, Math.round(b.n * this.q.parts)); for (let i = 0; i < n; i++) { if (this.parts.n >= cap) return; const p = this.parts.take(); if (!p) return; const a = (b.a ?? 0) + rot + (this.rnd() * 2 - 1) * (b.spread ?? 3.15), v = b.v * (0.35 + this.rnd() * 0.75); const ar = b.area ?? 0, aa = ar ? this.rnd() * 6.283 : 0, rr = ar ? Math.sqrt(this.rnd()) * ar : 0; p.x = x + Math.cos(aa) * rr; p.y = y + Math.sin(aa) * rr; p.vx = Math.cos(a) * v * dir; p.vy = (Math.sin(a) * v + (b.up ?? 0) * this.rnd()) * g; p.l0 = b.l; p.l = b.l * (0.55 + this.rnd() * 0.45); p.r = b.r * (0.6 + this.rnd() * 0.7); p.c = b.c; p.k = b.k; p.rot = this.rnd() * 6.28; p.vr = (this.rnd() - 0.5) * 18; }
  }
  /** 敵人核心的位置與配色 */
  foePal(e: Enemy): Pal { return e instanceof Omega ? OMEGA_PAL[e.phase] : e.isBoss ? BOSS_VFX[e.def.kind].pal : FOE_VFX[e.def.kind as EnemyKind].pal; }
  foeCfg(e: Enemy): Pick<FoeVfx, 'mat' | 'swing' | 'core'> { return e.isBoss ? BOSS_VFX[e.def.kind] : FOE_VFX[e.def.kind as EnemyKind]; }
  coreOf(e: Enemy) { const c = this.foeCfg(e).core; return { x: e.b.x + c[0] * e.b.w * e.dir, y: e.cy - c[1] * e.b.h }; }
  foe(id: number) { return this.w?.enemies.find((e) => e.id === id) ?? null; }
  /** 出招：排入時間軸。輔助技能沒有揮擊項目，自然不會出現刀光 */
  handle(e: GameEvent) {
    const w = this.w; if (!w) return; const x = e.x ?? 0, y = e.y ?? 0; this.evLate = e.at === undefined ? 0 : Math.max(0, w.time - e.at);
    switch (e.t) {
      case 'move': { const p = w.player, v = CHAR_VFX[e.char as CharId][e.kind], at = e.at ?? w.time; /* 同一次繪製內接連出了兩招：上一招已到時間的演出先播出 */ if (this.line && this.line.seq !== e.seq) this.cues(w, at); this.cancel(); if (!p.move || p.seq !== e.seq) break; const cues = planMove(p.move, v); this.line = { seq: e.seq, t0: at - (e.dt ?? DT), dur: p.move.dur, cues, i: 0, dir: e.dir }; break; }
      case 'hit': impact(this, e, x, y); break; case 'kill': kill(this, e, x, y); break; case 'bossDead': if (w.boss) bossDeath(this, w.boss); break;
      case 'eswing': case 'atk': case 'windup': case 'phase': case 'bossGo': case 'bossIntro': case 'omegaPhase': case 'omegaShield': case 'stunned': enemyEvent(this, e, x, y); break;
      case 'release': case 'perfect': case 'pdmg': case 'heal': case 'levelup': case 'dmg': characterEvent(this, e, x, y); break;
      case 'fx': if (e.id === 'spark' && e.wall) wallHit(this, e, x, y); else if (!characterEvent(this, e, x, y)) worldEvent(this, e, x, y); break; default: worldEvent(this, e, x, y);
    } this.evLate = 0;
  }
  /** 被打斷：尚未到判定時刻的演出全部取消，已釋放的自然結束 */
  cancel() { const l = this.line; this.line = null; if (l) for (let i = this.fx.n - 1; i >= 0; i--) { const f = this.fx.all[i]; if (f.seq === l.seq && this.simT < f.commit - 0.001) this.fx.free(i); } }
  /** 播出時間軸上已到 until 的項目 */
  private cues(w: World, until: number) {
    const l = this.line, p = w.player; if (!l) return;
    while (l.i < l.cues.length && l.t0 + l.cues[l.i].t <= until + 1e-6) {
      const c = l.cues[l.i++], d = c.def, a = this.anchor(d.anchor ?? 'chest'), at = l.t0 + c.t, flash = d.shape === 'muzzle' || (d.anchor === 'tip' && c.stage === 'impact'), dim = flash ? (baked(this.pose.key, this.pose.f) ? 0.5 : 1) * (0.55 + 0.45 * Math.min(1, this.gap() / 130)) * Math.max(0.6, Math.pow(0.88, c.i ?? 0)) : 1, late = w.time - at; this.log?.push({ id: d.id, stage: c.stage, i: c.i, t: w.time, seq: l.seq }); if (late >= d.dur) continue;
      const f = this.spawn(d, a.x, a.y, { dir: p.dir, g: p.b.g, late, seq: l.seq, commit: c.commit === undefined ? 0 : l.t0 + c.commit, i: c.i, dim }); if (f) { if (flash) f.r *= 0.62 + 0.38 * dim; f.anchor = d.anchor ?? 'chest'; if (p.b.ground && f.anchor === 'chest') f.floor = this.pose.h * 0.56 + 4; }
      if (p.echoT > 0 && d.shape === 'arc') { const q = this.pastPose(0.09); if (q) this.spawn(d, q.x, q.y - q.h * 0.56 * q.g, { dir: q.dir, g: q.g, delay: 0.07, late: 0, r: f?.r ?? d.r, pal: ECHO, dim: 0.7 }); }
    }
  }
  private runLine(w: World) {
    const l = this.line, p = w.player; if (!l) return; if (p.seq !== l.seq || (!p.move && w.time < l.t0 + l.dur - DT * 1.5)) { this.cancel(); return; }
    this.cues(w, w.time);
    if (l.i >= l.cues.length && w.time > l.t0 + l.dur) this.line = null;
  }
  pastPose(ago: number) { let b: (Pose & { t: number }) | null = null; for (const p of this.past) if (p.key && p.t <= this.simT - ago && p.t > this.simT - ago - 0.08 && (!b || p.t > b.t)) b = p; return b; }
  /** rdt：真實時間（暫停時為 0）；模擬時間取自 World，因此停頓與慢動作自動一致 */
  update(rdt: number) {
    const w = this.w; if (!w) return; const sdt = Math.max(0, Math.min(0.2, w.time - this.simT)); this.simT = w.time; if (sdt > 0) { const p = this.past[this.pastI]; this.pastI = (this.pastI + 1) % this.past.length; Object.assign(p, this.pose); p.t = w.time; this.shieldHit.t += sdt; } this.runLine(w);
    for (let i = this.fx.n - 1; i >= 0; i--) {
      const f = this.fx.all[i], d = f.def, was = f.t; if (f.fresh) f.fresh = false; /* 產生的當格不前進，最亮點才會準確落在判定影格 */ else f.t += d.clock === 'real' ? rdt : sdt; if (f.t >= d.dur) { this.fx.free(i); continue; }
      if (f.foe) { if (f.hold && (f.foe.dead || f.foe.state !== 'windup')) { this.fx.free(i); continue; } const c = this.coreOf(f.foe); f.x = c.x; f.y = c.y; }
      else if (f.anchor && f.anchor !== 'world' && (!f.placed || f.t <= (d.shape === 'converge' ? d.dur : d.pk + (d.stick ?? 0.03)))) { const a = this.anchor(f.anchor); f.x = a.x + (d.ox ?? 0) * f.dir; f.y = a.y + (d.oy ?? 0) * f.g; } else if (!f.placed) { f.x += (d.ox ?? 0) * f.dir; f.y += (d.oy ?? 0) * f.g; }
      f.placed = true; if (!f.lit && f.t >= Math.min(d.pk, 0.03) && (was <= d.pk || f.t >= 0)) { f.lit = true; if (d.parts) for (const b of d.parts) { const at = d.shape === 'arc' ? f.r * 0.8 : 0; this.burst(b, f.x + at * f.dir, f.y, f.dir, f.g, f.rot); } }
    }
    const P = this.parts, N = Math.max(1, Math.ceil(sdt * 60 - 0.01)), h = sdt / N; /* 固定小步長積分：不同幀率下的拋物線與阻力一致 */ for (let k = 0; k < N && sdt > 0; k++) for (let i = P.n - 1; i >= 0; i--) { const p = P.all[i]; if ((p.l -= h) <= 0) { P.free(i); continue; } const g = p.k === 'debris' ? 900 : p.k === 'spark' ? 300 : p.k === 'ember' ? -40 : p.k === 'rise' ? -90 : p.k === 'bit' ? 0 : -18; p.vy += g * h; const dr = Math.max(0, 1 - h * (p.k === 'smoke' ? 3.4 : p.k === 'spark' ? 3 : 1.8)); p.vx *= dr; if (p.k !== 'debris') p.vy *= dr; p.x += p.vx * h; p.y += p.vy * h; p.rot += p.vr * h; }
    this.trails.update(this, w, sdt);
  }
  /** 每推進一個模擬步呼叫一次：拖尾依模擬時間取樣，與畫面更新率無關 */
  simStep() { if (this.w) this.trails.sample(this, this.w); }
  get count() { return this.fx.n; }
}
const ECHO: Pal = { core: 0xffc8f0, main: 0xc04cff, edge: 0xe8a0ff, dark: 0x5a1890 };
export { spray, Boss };
