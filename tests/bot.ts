/**
 * 測試機器人：只透過與玩家相同的 InputState 與解謎 UI 動作進行遊玩。
 * 不使用無敵、跳關、傳送或直接改寫旗標；死亡後和玩家一樣由檢查點重試。
 */
import { GRAVITY, JUMP_V, moveAccel, T, TILE } from '../src/config/constants';
import type { Session } from '../src/core/Session';
import { makeBody, noInput, rectOf, type InputState } from '../src/core/types';
import type { World } from '../src/core/World';
import { Omega } from '../src/entities/bosses/Boss';
import type { Enemy } from '../src/entities/enemies/Enemy';
import { CircuitPuzzle, CodePuzzle, LaserPuzzle, PowerPuzzle, SequencePuzzle, type Puzzle } from '../src/puzzles/models';
import { collides, moveBody } from '../src/systems/physics';
import { approach, clamp, overlap, sign } from '../src/utils/math';
import { ITEMS } from '../src/data/items';
import { equip, spendPoint, upgradeGear, upgradeSkill } from '../src/systems/profile';

interface Edge { to: string; kind: 'walk' | 'jump' | 'fall' | 'drop' | 'toggle' | 'plat'; tx: number; hold: number; cost: number; prop?: string; mp?: number }
type Node = { x: number; y: number; s: number; mp?: number };
const key = (n: Node) => (n.mp !== undefined ? `m${n.mp},${n.s}` : `${n.x},${n.y},${n.s}`);
const parse = (k: string): Node => { const a = k.split(','); return k[0] === 'm' ? { mp: +a[0].slice(1), s: +a[1], x: 0, y: 0 } : { x: +a[0], y: +a[1], s: +a[2] }; };

/** 以真實物理模擬產生的導覽圖，同時作為關卡可達性驗證器 */
export class Nav {
  cache = new Map<string, Edge[]>(); ver = -1;
  /** 與遊戲使用同一份角色加速度，預測才會準 */ private get accel() { return this.w.player.def.accel; }
  constructor(public w: World, public speed = 255, public ignoreBreak = false) {}
  private withState<A>(s: number, fn: () => A): A {
    const w = this.w, p0 = w.phase, f0 = w.flipped, pl = w.plats, tiles = w.tiles; w.phase = (s & 1) as 0 | 1; w.flipped = !!(s & 2);
    w.plats = pl.filter((m) => m.def.mode === 'flag' || m.def.mode === 'gravity').map((m) => { const on = m.def.mode === 'flag' ? w.has(m.def.flag!) : w.flipped; return { ...m, x: on ? m.x1 : m.x0, y: on ? m.y1 : m.y0, dx: 0, dy: 0 }; });
    if (this.ignoreBreak) { w.tiles = tiles.map((t) => (t === T.BREAK ? 0 : t)) as Uint8Array; }
    const r = fn(); w.phase = p0; w.flipped = f0; w.plats = pl; w.tiles = tiles; return r;
  }
  grav(px: number, s: number): 1 | -1 { return this.w.zoneAt(px) === 'flip' && s & 2 ? -1 : 1; }
  private ghost(n: Node, act: { jump?: boolean; hold: number; tx: number; drop?: boolean }): Node | null {
    const w = this.w, sx = (n.x + 0.5) * TILE, g = this.grav(sx, n.s); const b = makeBody(sx, g === 1 ? (n.y + 1) * TILE : n.y * TILE + 84, 36, 84); b.g = g; const goal = (act.tx + 0.5) * TILE; let t = 0, fuel = 1; if (act.jump) b.vy = -JUMP_V * g; if (act.drop) { b.drop = 0.2; b.y += 2; }
    for (; t < 4; t += 1 / 60) {
      const low = w.zoneAt(b.x) === 'lowg', G = this.grav(b.x, n.s); if (G !== b.g) b.g = G; const hold = t < act.hold; if (!hold && b.vy * G < -380 && !low) b.vy = -380 * G; if (low && hold && fuel > 0 && t > 0.02 && b.vy > -330) { b.vy = Math.max(-340, b.vy - 1700 / 60); fuel -= 0.55 / 60; }
      const d = goal - b.x; const ax = Math.abs(d) < 8 ? 0 : sign(d); b.vx = approach(b.vx, ax * this.speed, moveAccel(this.accel, b.ground, ax * b.vx < 0) / 60); b.vy = clamp(b.vy + (GRAVITY * (low ? 0.34 : 1) * G) / 60, -980, 980);
      moveBody(w, b, 1 / 60); if (w.hazardAt(b) || b.y > w.def.h * TILE || b.y < 0) return null;
      if (b.ground && t > 0.05) { if (Math.abs(goal - b.x) > 16 && t < 3.5 && !b.wall && act.jump === undefined && !act.drop) continue; const x = Math.floor(b.x / TILE), y = b.g === 1 ? Math.floor((b.y - 2) / TILE) : Math.floor((b.y - b.h + 2) / TILE); return this.stand(x, y, n.s) ? { x, y, s: n.s } : null; }
    } return null;
  }
  stand(x: number, y: number, s: number): boolean {
    const w = this.w, g = this.grav((x + 0.5) * TILE, s); if (w.solidAt(x, y) || w.solidAt(x, y - g)) return false; const f = w.tileAt(x, y + g); if (w.solidAt(x, y + g) || (g === 1 && f === T.ONEWAY)) return true;
    return g === 1 && w.plats.some((m) => (x + 0.5) * TILE > m.x && (x + 0.5) * TILE < m.x + m.w && Math.abs(m.y - (y + 1) * TILE) < 6);
  }
  near(px: number, py: number, s: number): Node | null { return this.withState(s, () => { const g = this.grav(px, s), x = Math.floor(px / TILE), y = g === 1 ? Math.floor((py - 2) / TILE) : Math.floor((py - 82) / TILE); for (const [dx, dy] of [[0, 0], [0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1]]) if (this.stand(x + dx, y + dy * g, s)) return { x: x + dx, y: y + dy * g, s }; return null; }); }
  edges(k: string): Edge[] {
    const v = this.w.tileVer * 1000 + this.w.flags.size; if (this.ver !== v) { this.cache.clear(); this.ver = v; } const c = this.cache.get(k); if (c) return c; const n = parse(k); const out = this.withState(n.s, () => this.build(n)); this.cache.set(k, out); return out;
  }
  private platEnds(m: World['plats'][0]) { return [[m.x0, m.y0], [m.x1, m.y1]]; }
  private build(n: Node): Edge[] {
    const w = this.w, es: Edge[] = []; const add = (t: Node | null, kind: Edge['kind'], tx: number, hold: number, cost: number, o: Partial<Edge> = {}) => { if (t && key(t) !== key(n)) es.push({ to: key(t), kind, tx, hold, cost, ...o }); };
    if (n.mp !== undefined) { // 站在移動平台上：可跳向兩端附近的落點或其他平台
      const m = w0plats(this)[n.mp]; const seen = new Set<string>(); for (const [ex, ey] of this.platEnds(m)) { const cx = Math.floor((ex + m.w / 2) / TILE), cy = Math.round(ey / TILE) - 1; for (let dx = -5; dx <= 5; dx++) for (let dy = -3; dy <= 4; dy++) { const x = cx + dx, y = cy + dy; if (Math.abs(dx) >= 1 && this.stand(x, y, n.s) && !seen.has(x + ',' + y) && this.clear(cx, cy, x, y)) { seen.add(x + ',' + y); add({ x, y, s: n.s }, 'plat', x, dy < 0 ? 0.4 : 0.12, 6 + Math.abs(dx) * 2.5, { mp: -1 }); } } }
      w0plats(this).forEach((o, i) => { if (i !== n.mp && o.def.mode === 'loop' && this.hull(m, o) < 3.5 * TILE) add({ mp: i, s: n.s, x: 0, y: 0 }, 'plat', 0, 0.2, 8, { mp: i }); }); return es;
    }
    const px = (n.x + 0.5) * TILE, low = w.zoneAt(px) === 'lowg';
    for (const d of [-1, 1]) { const m = { x: n.x + d, y: n.y, s: n.s }; if (this.stand(m.x, m.y, n.s)) add(m, 'walk', m.x, 0, 1); else if (!w.solidAt(n.x + d, n.y) && !w.solidAt(n.x + d, n.y - this.grav(px, n.s))) add(this.ghost(n, { hold: 0, tx: n.x + d * 2 }), 'fall', n.x + d * 2, 0, 3); }
    const span = low ? 12 : 5, holds = low ? [0.05, 0.5, 1.1, 1.9] : [0.4, 0.08]; const got = new Set<string>();
    for (let dx = -span; dx <= span; dx++) { if (low && Math.abs(dx) > 4 && dx % 2) continue; for (const h of holds) { const r = this.ghost(n, { jump: true, hold: h, tx: n.x + dx }); if (r && !got.has(key(r)) && !(r.y === n.y && Math.abs(r.x - n.x) <= 1)) { got.add(key(r)); add(r, 'jump', n.x + dx, h, 4 + Math.abs(dx) * 0.8 + h * 3); } } }
    if (w.tileAt(n.x, n.y + 1) === T.ONEWAY && this.grav(px, n.s) === 1) add(this.ghost(n, { drop: true, hold: 0, tx: n.x }), 'drop', n.x, 0, 3);
    for (const p of w.props) if ((p.def.kind === 'phase' || p.def.kind === 'gravity') && Math.abs(p.x - px) < 46) { const cy = this.grav(px, n.s) === 1 ? (n.y + 1) * TILE - 42 : n.y * TILE + 42; if (cy > p.y || cy < p.y - (p.def.tall ?? 0)) continue; const s2 = p.def.kind === 'phase' ? n.s ^ 1 : n.s ^ 2; const l = this.withState(s2, () => { const b = makeBody(px, (n.y + 1) * TILE, 36, 84); if (this.grav(px, n.s) === -1) b.y = n.y * TILE + 84; b.g = this.grav(px, s2); for (let i = 0; i < 120; i++) { b.vy = clamp(b.vy + 40 * b.g, -980, 980); moveBody(w, b, 1 / 60); if (b.ground) break; } if (w.hazardAt(b)) return null; const x = Math.floor(b.x / TILE), y = b.g === 1 ? Math.floor((b.y - 2) / TILE) : Math.floor((b.y - b.h + 2) / TILE); return this.stand(x, y, s2) ? { x, y, s: s2 } : null; }); add(l, 'toggle', n.x, 0, 5, { prop: p.def.id }); }
    w0plats(this).forEach((m, i) => { if (m.def.mode !== 'loop' && m.def.mode !== 'lift') return; if (m.def.flag && !w.has(m.def.flag)) return; for (const [ex, ey] of this.platEnds(m)) { const gap = Math.max(0, ex - px, px - ex - m.w), dy = (n.y + 1) * TILE - ey; if (gap < (m.def.mode === 'lift' ? 1.2 : 3.4) * TILE && dy < 3 * TILE && dy > -4 * TILE && (gap > 0 || Math.abs(dy) < 60)) { add({ mp: i, s: n.s, x: 0, y: 0 }, 'plat', 0, dy > 20 ? 0.4 : 0.15, 10, { mp: i }); break; } } });
    return es;
  }
  private hull(a: World['plats'][0], b: World['plats'][0]) { let best = 1e9; for (const [ax] of this.platEnds(a)) for (const [bx] of this.platEnds(b)) best = Math.min(best, Math.max(0, bx - ax - a.w, ax - bx - b.w)); return best; }
  private clear(x0: number, y0: number, x1: number, y1: number) { const top = Math.min(y0, y1) - 1; for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) if (this.w.solidAt(x, top)) return false; return true; }
  path(from: Node, goal: (n: Node) => boolean, h: (n: Node) => number, max = 26000): { k: string; e: Edge | null }[] | null {
    const s = key(from), g = new Map([[s, 0]]), prev = new Map<string, [string, Edge]>(); const heap: [number, string][] = [[0, s]]; const done = new Set<string>();
    const pop = () => { const r = heap[0], l = heap.pop()!; if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return r; };
    const push = (v: [number, string]) => { heap.push(v); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    while (heap.length && done.size < max) { const [, k] = pop(); if (done.has(k)) continue; done.add(k); const n = parse(k); if (n.mp === undefined && goal(n)) { const out: { k: string; e: Edge | null }[] = []; let c = k; while (prev.has(c)) { const [p, e] = prev.get(c)!; out.push({ k: c, e }); c = p; } return out.reverse(); } for (const e of this.edges(k)) { const c = g.get(k)! + e.cost; if (c < (g.get(e.to) ?? 1e9)) { g.set(e.to, c); prev.set(e.to, [k, e]); const t = parse(e.to); push([c + (t.mp !== undefined ? 0 : h(t)), e.to]); } } }
    return null;
  }
  reach(from: Node): Set<string> { const seen = new Set([key(from)]), q = [key(from)]; while (q.length) for (const e of this.edges(q.pop()!)) if (!seen.has(e.to)) { seen.add(e.to); q.push(e.to); } return seen; }
}
let platRef: World['plats'] = []; const w0plats = (n: Nav) => { void n; return platRef; };
export const setNavPlats = (w: World) => { platRef = w.plats; };

/** 逐步解謎：每次呼叫執行一個與 UI 相同的操作 */
export function solveStep(p: Puzzle, w: World): void {
  if (p.solved) return;
  if (p instanceof CircuitPuzzle) { const i = p.cells.findIndex((c, k) => c.sol && p.maskAt(k) !== c.mask); if (i >= 0) p.rotate(i); else p.evaluate(); }
  else if (p instanceof LaserPuzzle) { const i = p.cells.findIndex((c) => c.k === 'mirror' && c.o !== c.sol); if (i >= 0) p.rotate(i); }
  else if (p instanceof SequencePuzzle) p.press(p.answer[p.input.length]);
  else if (p instanceof PowerPuzzle) { const s = p.solutions()[0]; const d = p.devices.find((x) => p.on.has(x.id) !== s.includes(x.id)); if (d) p.toggle(d.id); else p.commit(); }
  else if (p instanceof CodePuzzle) { const ans = w.def.id === 2 ? '3971' : '2864'; p.press(ans[p.input.length]); }
}
export interface BotOpt { collect?: boolean; skill?: number }
export class Bot {
  nav: Nav; plan: { k: string; e: Edge | null }[] = []; planFor = ''; stuckT = 0; lastX = 0; lastY = 0; jumpHold = 0; steer: number | null = null; modalT = 0; atkT = 0; jinx = 0; world: World; t = 0; log: string[] = []; skipped = new Set<string>(); heavyT = 0; phaseT = 0; reactMiss = new Map<any, boolean>(); airT = 0; fail = 0; actE: Edge | null = null; noPath = '';
  constructor(public s: Session, public o: BotOpt = {}) { this.world = s.world; this.nav = new Nav(s.world, s.world.player.d.speed); setNavPlats(s.world); }
  bind() { this.retryAt.clear(); this.world = this.s.world; this.nav = new Nav(this.world, this.world.player.d.speed); setNavPlats(this.world); this.plan = []; this.planFor = ''; this.actE = null; this.stuckT = 0; }
  private rnd() { this.jinx = (this.jinx * 16807 + 11) % 2147483647; return this.jinx / 2147483647; }
  /** 自動配點與裝備：正常玩家可做的操作 */
  outfit() {
    const p = this.s.profile, w = this.world; const order = ['atk', 'hp', 'atk', 'def', 'hp', 'skill'] as const; while (p.points > 0) if (!spendPoint(p, order[(p.stats.atk + p.stats.hp + p.stats.def + p.stats.skill) % 6])) if (!spendPoint(p, 'regen')) break;
    for (const g of p.bag) { const it = ITEMS[g.id], cur = ITEMS[p.equip[it.slot]]; if (it.rarity > cur.rarity) equip(p, g.id); } w.player.refresh();
  }
  station() { this.outfit(); const p = this.s.profile; for (let i = 0; i < 20; i++) { const c = [p.equip.weapon, p.equip.armor].sort((a, b) => p.bag.find((g) => g.id === a)!.plus - p.bag.find((g) => g.id === b)!.plus); if (!upgradeGear(p, c[0]) && !upgradeSkill(p, i % 4)) break; } this.world.player.refresh(); }
  /** 回傳 'next' 代表請外部切換關卡 */
  modal(): 'next' | 'dead' | 'end' | null {
    const w = this.world, m = w.modal!; this.modalT += 1; const wait = m.type === 'puzzle' ? 14 : 4; if (this.modalT < wait) return null; this.modalT = 0;
    if (m.type === 'puzzle') { if (m.puzzle.solved) w.closeModal(); else solveStep(m.puzzle, w); return null; }
    if (m.type === 'levelEnd') { w.closeModal(); return 'next'; } if (m.type === 'dead') return 'dead'; if (m.type === 'ending') return 'end'; if (m.type === 'station') this.station(); w.closeModal(); return null;
  }
  private goalTarget(): { id: string; x: number; y: number; use: boolean; tall?: number } | null {
    const w = this.world, P = (id: string) => w.props.find((q) => q.def.id === id)!; const mk = (id: string, use = true) => { const p = P(id); return { id, x: p.x, y: p.y, use, tall: p.def.tall }; }; const c = w.player.carrying; if (c) return mk(w.def.props.find((p) => p.kind === 'socket')!.id);
    if (this.o.collect !== false) for (const p of w.props) { const d = p.def; if (this.skipped.has(d.id)) continue; if (!(d.kind === 'chest' || d.kind === 'supply' || d.kind === 'card' || d.kind === 'station' || (d.kind === 'switch' && d.optional) || ((d.kind === 'terminal' || d.kind === 'holo') && !this.s.profile.logs.includes(d.log!)))) continue; if (d.kind === 'station' ? this.used.has(d.id) : w.propDone(d)) continue; if (d.needs && !d.needs.every((f) => w.has(f))) continue; if (Math.abs(p.x - w.player.b.x) < 1300) { const g = mk(d.id); if (this.planFor === d.id && this.plan.length) return g; if (this.t < (this.retryAt.get(d.id) ?? 0)) continue; if (this.find(g)) return g; this.retryAt.set(d.id, this.t + 600); } }
    const o = w.objective(); if (!o) return w.def.id === 8 ? null : mk(`L${w.def.id}.exit`);
    if (o.target === 'L2.pass') { const t = w.timed['L2.tmF'] ?? 0; return t > 0.2 ? { id: 'latch' + (w.doorOpen['L2.d2'] ? 1 : 0), x: w.def.triggers.find((q) => q.flag === 'L2.pass')!.x, y: P('L2.tm').y, use: false } : mk('L2.tm'); }
    const sy = w.def.syncs.find((q) => q.done === o.target); if (sy) { const l = w.props.filter((q) => q.def.kind === 'timer' && sy.flags.includes(q.def.flag!) && !w.has(q.def.flag!)); return mk(l[0].def.id); }
    if (o.target === 'L1.batt') return mk('L1.batt'); const a = w.def.arenas.find((q) => q.id === o.target); if (a) return { id: a.id, x: (a.x0 + 6) * TILE, y: a.y * TILE, use: false }; return mk(o.target);
  }
  used = new Set<string>(); retryAt = new Map<string, number>();
  private find(g: { id: string; x: number; y: number; tall?: number }): boolean {
    const w = this.world, b = w.player.b, st = w.phase | (w.flipped ? 2 : 0), ri = b.ride && (b.ride.def.mode === 'loop' || b.ride.def.mode === 'lift') ? w.plats.indexOf(b.ride) : -1, from: Node | null = ri >= 0 ? { mp: ri, s: st, x: 0, y: 0 } : this.nav.near(b.x, b.y, st); if (!from) return false;
    const goal = (n: Node) => { const px = (n.x + 0.5) * TILE, g1 = this.nav.grav(px, n.s); return Math.abs(px - g.x) < 40 && (g.tall ? true : g1 === 1 && Math.abs((n.y + 1) * TILE - g.y) < 80); };
    const p = this.nav.path(from, goal, (n) => Math.abs((n.x + 0.5) * TILE - g.x) / TILE * 0.8); if (p) { this.plan = p; this.planFor = g.id; this.actE = null; return true; } return false;
  }
  think(): InputState {
    const w = this.world, i = noInput(), pl = w.player, b = pl.b; this.t++; if (pl.dead) return i; if (this.s.profile.points > 0 || this.t % 600 === 0) this.outfit();
    if (Math.abs(b.x - this.ox) > 60 || Math.abs(b.y - this.oy) > 90) { this.plan = []; this.planFor = ''; this.actE = null; } this.ox = b.x; this.oy = b.y;
    if (this.defend(i)) return i;
    if (this.s.profile.hp < pl.d.hp * 0.5 && this.s.profile.heals > 0 && this.t % 8 === 0) i.heal = true;
    if (!pl.carrying && !((this.actE || this.plan[0]?.e?.kind === 'plat') && (!b.ground || b.ride)) && this.fight(i)) { if (!(w.boss instanceof Omega && w.boss.shieldUp)) { this.plan = []; this.planFor = ''; this.actE = null; } return i; }
    this.travel(i); return i;
  }
  // ---------- 戰鬥 ----------
  private defend(i: InputState): boolean {
    const w = this.world, pl = w.player, b = pl.b, r = rectOf(b); if (pl.inv > 0.1) return false; let danger = 0, from = 0; const see = (o: any, p: number) => { if (!this.reactMiss.has(o)) this.reactMiss.set(o, this.rnd() > p); return !this.reactMiss.get(o); }; if (this.reactMiss.size > 400) this.reactMiss.clear();
    const sk = this.o.skill ?? 0.85;
    for (const s of w.strikes) if (s.owner === 'e') { const br = { x: s.x - s.w / 2 - 60, y: s.y - s.h / 2 - 20, w: s.w + 120, h: s.h + 40 }; if (overlap(br, r) && see(s, sk)) { danger = 2; from = s.src.b.x; } }
    for (const s of w.shots) if (s.owner === 'e') { const t = 0.14, nx = s.x + (s.vx - b.vx) * t, ny = s.y + s.vy * t; if (s.wave) { if (Math.abs(s.x - b.x) < 130 && sign(s.vx) === sign(b.x - s.x) && Math.abs(s.y - b.y) < 80 && b.ground) { i.jump = !pl.prev.jump; this.jumpHold = 14; return this.steerAir(i); } } else if (overlap({ x: Math.min(s.x, nx) - s.r, y: Math.min(s.y, ny) - s.r, w: Math.abs(nx - s.x) + 2 * s.r, h: Math.abs(ny - s.y) + 2 * s.r }, r) && see(s, sk)) { danger = 1; from = s.x; } }
    for (const c of w.columns) if (c.warn < 0.3 && Math.abs(c.x - b.x) < c.w / 2 + 30) { if (c.warn > 0.1) { (b.x >= c.x ? (i.right = true) : (i.left = true)); if (pl.dodgeCd <= 0 && c.warn < 0.14) i.dash = !pl.prev.dash; return true; } danger = 1; from = c.x; }
    for (const q of w.beams) if (q.warn < 0.03 && see(q, sk)) { const dx = b.x - q.x, dy = pl.cy - q.y, c = Math.cos(q.ang), s = Math.sin(q.ang), along = dx * c + dy * s, per = Math.abs(dx * s - dy * c); if (along > 0 && per < q.width / 2 + 70 + Math.abs(q.sweep) * 60) { danger = 1; from = q.x; } }
    if (!danger) return false;
    if (pl.dodgeCd <= 0) { i.dash = !pl.prev.dash; const boss = w.boss; const thru = danger === 2 && (!boss || Math.abs(from - b.x) < 400); (from > b.x) === thru ? (i.right = true) : (i.left = true); return true; }
    if (b.ground && !pl.carrying && this.s.profile.ep > 15) { i.guard = true; if (from > b.x) i.right = pl.dir === -1; else i.left = pl.dir === 1; return true; } return false;
  }
  private steerAir(i: InputState) { i.jump = true; return true; }
  private fight(i: InputState): boolean {
    const w = this.world, pl = w.player, b = pl.b, boss = w.boss; if (this.jumpHold > 0) { this.jumpHold--; i.jump = true; if (this.jumpHold > 2) { return true; } }
    if (boss instanceof Omega && boss.shieldUp && boss.transT <= 0) return this.omegaShield(i, boss);
    if (boss?.bd.mechanic === 'phase' && boss.bphase !== w.phase && boss.bphaseT > 2) { const p = w.props.filter((q) => q.def.kind === 'phase' && q.x > w.arena!.x0 * TILE).sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x))[0]; if (Math.abs(p.x - b.x) < 50) { i.interact = !pl.prevInteract; return true; } p.x > b.x ? (i.right = true) : (i.left = true); if (b.wall) i.jump = !pl.prev.jump; return true; }
    let best: Enemy | null = null, bd = 1e9; for (const e of w.enemies) { if (e.dead || e.state === 'intro' || (e.cloak > 0 && e.reveal <= 0)) continue; const d = Math.hypot(e.b.x - b.x, (e.cy - pl.cy) * 1.3); if (!(e.arena || (e.alerted && d < 640) || d < 380)) continue; if (!w.arena && Math.abs(e.cy - pl.cy) > 260) continue; if (w.arena && !e.arena) continue; if (d < bd) { bd = d; best = e; } }
    if (!best || (!w.arena && this.fail > 0 && this.fail--)) return false; const e = best, dx = e.b.x - b.x, ax = Math.abs(dx) - e.b.w / 2, dir = sign(dx), rng = pl.def.combatRange, melee = rng < 150, dy = e.cy - pl.cy;
    const zoneHaz = !w.arena && !this.safeStep(b.x, dir) ; if (!w.arena) { this.engage++; if (this.engage > 900) { this.engage = 0; this.fail = 400; return false; } }
    const strong = e.exposed || e.stun > 0; const facing = pl.dir === dir;
    // 走位
    const want = melee ? (e.isBoss && !strong && e.state === 'windup' ? 150 : rng * 0.55) : strong ? rng * 0.5 : rng * 0.72; const flank = !!(e.def.frontArmor && !strong && e.def.kind !== 'omega');
    let mv = 0; if (ax > want + 14) mv = dir; else if (ax < want - (melee ? 45 : 110)) mv = -dir; if (flank && melee && ax < 60 && e.dir === -dir && e.state !== 'windup' && pl.dodgeCd <= 0 && this.rnd() < 0.06) { i.dash = true; dir > 0 ? (i.right = true) : (i.left = true); return true; }
    if (!facing && ax < rng) mv = dir; if (mv && !this.safeStep(b.x, mv)) { mv = 0; } if (mv > 0) i.right = true; if (mv < 0) i.left = true; if (zoneHaz && ax > rng && !melee) void 0;
    if (b.wall && mv && b.ground) { i.jump = !pl.prev.jump; this.jumpHold = 12; }
    if (mv && w.arena && b.ground && Math.abs(dx) > 80 && pl.dodgeCd <= 0 && ax > 320 && melee) i.dash = !pl.prev.dash;
    const reachY = melee ? Math.abs(dy) < e.b.h / 2 + 50 : Math.abs(dy) < 90 + Math.abs(dx) * 1.3;
    if (melee && ax < 90 && dy < -(e.b.h / 2 + 40) && b.ground && w.zoneAt(b.x) !== 'flip') { i.jump = !pl.prev.jump; this.jumpHold = Math.min(16, 6 + Math.abs(dy) / 14); return true; }
    if (dy > e.b.h / 2 + 40 && b.ground && ax < 260 && (melee || !reachY) && w.tileAt(Math.floor(b.x / TILE), Math.floor((b.y + 4) / TILE)) === T.ONEWAY) { i.left = i.right = false; i.down = true; i.jump = !pl.prev.jump; return true; }
    if (!w.arena && melee && ax < 90 && dy > e.b.h / 2 + 60) return false;
    // 久攻不下（多半是被掩體擋住）：前進並翻越
    const hpSum = w.enemies.reduce((a, q) => a + (q.dead ? 0 : q.hp), 0); if (hpSum !== this.lastHp) { this.lastHp = hpSum; this.noDmg = 0; } else this.noDmg++; if (this.noDmg > 360) { if (this.noDmg > 480) this.noDmg = 0; i.left = i.right = false; if (this.safeStep(b.x, dir)) dir > 0 ? (i.right = true) : (i.left = true); if (b.wall || !b.ground) i.jump = b.ground ? !pl.prev.jump : true; return true; }
    // 出招
    if (ax < rng && reachY && facing) {
      const dual = boss?.bd.mechanic === 'dual' && e === boss; const ready = [0, 1, 2, 3].filter((k) => pl.cds[k] <= 0 && this.s.profile.ep >= pl.def.skills[k].ep + 12 && !(k === 2 && pl.def.id === 'rayne' && pl.shield > 0));
      if (ready.length && (!dual || boss!.core === 1) && !pl.busy) { const k = ready.includes(pl.sel) ? pl.sel : ready[0]; i.sel = k; if (pl.sel === k) i.skill = !pl.prev.skill; return true; }
      if ((dual && boss!.core === 0) || e.state === 'guard' || (strong && this.rnd() < 0.02)) { if (!pl.busy) this.heavyT = this.heavyT > 0 ? this.heavyT : 5; }
      if (this.heavyT > 0) { this.heavyT--; i.heavy = this.heavyT > 1; return true; } if (!pl.busy || pl.moveT > 0.05) i.attack = this.t % 5 < 3;
    } else if (this.heavyT > 0) this.heavyT = 0;
    return true;
  }
  engage = 0; private lastHp = 0; private noDmg = 0;
  private safeStep(x: number, d: number) { const w = this.world, b = w.player.b; if (b.g === -1 || w.zoneAt(x) === 'lowg') { if (!w.arena) return false; } if (!b.ground) return true; const tx = Math.floor((x + d * 40) / TILE); for (let y = Math.floor((b.y + 4) / TILE), k = 0; k < 4; k++, y++) { const t = w.tileAt(tx, y); if (t === T.HAZARD) return false; if (w.solidAt(tx, y) || t === T.ONEWAY) return true; } return false; }
  private omegaShield(i: InputState, boss: Omega): boolean {
    const w = this.world, c = boss.consoles.filter((q) => !q.done); if (!c.length) return false; const near = w.near; if (near?.def.id.startsWith('oc')) { i.interact = !w.player.prevInteract; return true; }
    const b = w.player.b; c.sort((a, d) => Math.abs(a.x - b.x) - Math.abs(d.x - b.x)); const pr = w.props.find((q) => q.def.id === c[0].id)!; if (pr.cool > 0 && Math.abs(pr.x - b.x) < 60) return true; const g = { id: c[0].id, x: c[0].x, y: c[0].y, use: true }; this.cur = g; if (this.actE && b.ground && this.airT > 1.5) { this.plan = []; this.actE = null; this.planFor = ''; } if (!this.actE && b.ground && this.t % 45 === 0) this.planFor = ''; if (this.planFor !== g.id || !this.plan.length) { if (!b.ground || !this.find(g)) { if (this.t % 40 < 20) c[0].x > b.x ? (i.right = true) : (i.left = true); return true; } } this.follow(i, g); return true;
  }
  // ---------- 移動 ----------
  private travel(i: InputState) {
    const w = this.world, b = w.player.b; if (!b.ground && !this.actE && this.plan[0]?.e?.kind !== 'plat') { if (this.t % 90 > 80) i.left = true; return; }
    if (b.ride && this.plan.length) { if (++this.rideT > 900) { this.rideT = 0; this.plan = []; this.planFor = ''; this.actE = null; } } else this.rideT = 0;
    if (b.ground || this.actE) { const moved = Math.abs(b.x - this.lastX) + Math.abs(b.y - this.lastY) > 3; if (moved) { this.stuckT = 0; this.lastX = b.x; this.lastY = b.y; } else this.stuckT++; if (this.stuckT > 420) { this.stuckT = 0; this.plan = []; this.planFor = ''; this.actE = null; this.log.push(`stuck L${w.def.id} x=${(b.x / TILE).toFixed(1)} y=${(b.y / TILE).toFixed(1)} goal=${w.objective()?.target}`); if (this.log.length > 60) this.log.shift(); i.jump = true; this.rnd() < 0.5 ? (i.left = true) : (i.right = true); return; } }
    if (this.actE || (this.plan.length && this.t % 240)) { const g = this.cur; if (g) return this.follow(i, g); }
    const g = this.goalTarget(); this.cur = g; if (!g) return; if (this.planFor !== g.id || !this.plan.length) { if (this.t < (this.retryAt.get('!') ?? 0)) return; if (!this.find(g)) { this.retryAt.set('!', this.t + 90); this.noPath = `${g.id} from ${(b.x / TILE).toFixed(1)},${(b.y / TILE).toFixed(1)}`; if (g.use && this.t % 20 === 0) i.interact = true; return; } if (!this.plan.length) this.planFor = g.id; }
    this.follow(i, g);
  }
  private cur: { id: string; x: number; y: number; use: boolean; tall?: number } | null = null;
  private follow(i: InputState, g: { id: string; x: number; y: number; use: boolean; tall?: number }) {
    const w = this.world, pl = w.player, b = pl.b;
    if (!this.plan.length && !this.actE) { if (Math.abs(b.x - g.x) > 20) { b.x < g.x ? (i.right = true) : (i.left = true); } if (g.use && w.near && w.near.def.id === g.id) { i.interact = !pl.prevInteract; this.used.add(g.id); if (this.t % 200 === 0) this.skipped.add(g.id); } else if (Math.abs(b.x - g.x) <= 20 && ++this.idle > 150) { this.idle = 0; this.skipped.add(g.id); this.cur = null; } if (!g.use && Math.abs(b.x - g.x) < 24) this.cur = null; if (!w.usable(w.props.find((q) => q.def.id === g.id) ?? ({ def: { kind: 'x', id: '' } } as any)) && this.t % 30 === 0) this.cur = null, this.plan = [], this.planFor = ''; if (this.cur === null) this.planFor = ''; return; }
    this.idle = 0; const st = this.plan[0], e = st?.e ?? this.actE; if (!e) return; const go = (x: number) => { const d = x - b.x; if (Math.abs(d) > 7) d > 0 ? (i.right = true) : (i.left = true); return Math.abs(d) <= 9; };
    const done = () => { this.plan.shift(); this.actE = null; this.airT = 0; };
    // 雷射：等待關閉
    if (b.ground && !this.actE) for (const l of w.def.lasers) if (l.x1 === undefined && Math.abs(l.x - b.x) < 74 && (l.x - b.x) * (((e.tx + 0.5) * TILE) - b.x) > 0) { const cyc = l.on + l.off, ph = (w.time + l.phase) % cyc; if (!(l.offFlag && w.has(l.offFlag)) && w.empT <= 0 && !(ph > l.on + 0.02 && cyc - ph > 0.62)) return; }
    if (e.kind === 'plat') return this.platMove(i, e, done);
    if (e.kind === 'toggle') { const px = parse(st.k); if (!this.actE) { if (w.near?.def.id === e.prop) { i.interact = !pl.prevInteract; if (i.interact) this.actE = e; } else go(w.props.find((q) => q.def.id === e.prop)!.x); } else if (b.ground && ++this.airT > 25) { void px; done(); } return; }
    if (e.kind === 'walk') { const n = parse(st.k); if (go((e.tx + 0.5) * TILE) || (sign((e.tx + 0.5) * TILE - b.x) !== sign(b.vx) && Math.abs(b.x - (e.tx + 0.5) * TILE) < 24)) done(); else { const wantY = b.g === 1 ? (n.y + 1) * TILE : n.y * TILE + 84; if (Math.abs(b.y - wantY) > 60 || Math.abs(b.x - (e.tx + 0.5) * TILE) > 150) { this.plan = []; this.planFor = ''; } } return; }
    // 跳躍 / 落下 / 穿越平台
    if (!this.actE) { const from = this.srcX ?? Math.floor(b.x / TILE); void from; const sx = (Math.floor(b.x / TILE) + 0.5) * TILE; if (e.kind === 'fall') { this.actE = e; this.airT = 0; } else if (Math.abs(b.x - sx) > (this.onBelt() ? 26 : 9)) { go(sx); return; } else if (Math.abs(b.vx) > 60 && !this.onBelt()) return; else { this.actE = e; this.airT = 0; if (e.kind === 'drop') { i.down = true; i.jump = !pl.prev.jump; if (!i.jump) this.actE = null; return; } i.jump = !pl.prev.jump; if (!i.jump) { this.actE = null; return; } go((e.tx + 0.5) * TILE); return; } }
    this.airT += 1 / 60; if (e.kind === 'jump') i.jump = this.airT < e.hold; if (e.kind === 'drop' && this.airT < 0.05) { i.down = true; return; } go((e.tx + 0.5) * TILE);
    if (b.ground && this.airT > (e.kind === 'fall' ? 0.25 : 0.12)) { const n = parse(st.k), nx = (n.x + 0.5) * TILE, wantY = b.g === 1 ? (n.y + 1) * TILE : n.y * TILE + 84; if (Math.abs(b.y - wantY) < 30 && Math.abs(b.x - nx) < 60) done(); else if (e.kind !== 'fall' || this.airT > 1.2) { this.plan = []; this.planFor = ''; this.actE = null; } } else if (this.airT > 5) { this.plan = []; this.actE = null; this.planFor = ''; }
  }
  private ox = 0; private oy = 0; private rideT = 0; private idle = 0; private srcX: number | null = null;
  private platMove(i: InputState, e: Edge, done: () => void) {
    const w = this.world, pl = w.player, b = pl.b; const go = (x: number) => { const d = x - b.x; if (Math.abs(d) > 7) d > 0 ? (i.right = true) : (i.left = true); return Math.abs(d) <= 9; };
    if (e.mp! >= 0) { const m = w.plats[e.mp!], cx = m.x + m.w / 2; if (b.ride === m) { if (go(cx)) done(); return; } if (m.def.mode === 'lift') { if (Math.abs(m.y - b.y) < 70) { go(cx); if (Math.abs(b.x - cx) < m.w / 2 && b.ground && b.y > m.y + 4) i.jump = !pl.prev.jump; } return; }
      if (b.ground) { const gap = Math.max(0, m.x - b.x, b.x - m.x - m.w); const edge = !this.safeStep(b.x, sign(cx - b.x)) || b.ride; if (!edge && gap > 60) { go(cx); return; } const r = b.ride; if (r) { const ex = cx > b.x ? r.x + r.w - 14 : r.x + 14; if (Math.abs(b.x - ex) > 9) { go(ex); return; } } if (gap < 125 && Math.abs(m.y - b.y) < 140 && Math.abs(b.vx) < 400) { i.jump = !pl.prev.jump; this.jumpH = m.y < b.y - 20 ? 24 : 14; go(cx); } return; } this.jumpH--; i.jump = this.jumpH > 0; go(cx + m.dx * 12); return; }
    const n = parse(this.plan[0].k), tx = (n.x + 0.5) * TILE, ty = (n.y + 1) * TILE; if (b.ground && !b.ride && Math.abs(b.y - ty) < 30 && Math.abs(b.x - tx) < 70) return done();
    if (b.ride) { const m = b.ride, d = tx - b.x; const lift = m.def.mode === 'lift'; if (lift) { if (Math.abs(m.y - ty) < 8) go(tx); else go(m.x + m.w / 2); return; } const edgeX = d > 0 ? m.x + m.w - 16 : m.x + 16; if (Math.abs(tx - edgeX) < 175 && ty > m.y - 150) { if (go(edgeX) || Math.abs(d) < 120) { i.jump = !pl.prev.jump; this.jumpH = ty < m.y - 20 ? 22 : 9; go(tx); } } else go(m.x + m.w / 2); return; }
    if (b.ground) { if (Math.abs(b.x - tx) < 200 && Math.abs(b.y - ty) < 60) go(tx); else { this.plan = []; this.planFor = ''; } return; } this.jumpH--; i.jump = this.jumpH > 0; go(tx);
  }
  private onBelt() { const b = this.world.player.b, t = this.world.tileAt(Math.floor(b.x / TILE), Math.floor((b.y + 4) / TILE)); return t === T.CONV_L || t === T.CONV_R; }
  private jumpH = 0;
  /** 執行一個模擬影格；切關與重試透過正式流程 */
  step(): 'run' | 'end' | 'dead' | 'level' {
    if (this.world !== this.s.world) this.bind(); const w = this.world;
    if (w.modal && !(w.modal.type === 'puzzle' && w.modal.live)) { const r = this.modal(); if (r === 'next') { if (!this.s.next()) return 'end'; this.bind(); return 'level'; } if (r === 'dead') { this.s.retry(); this.bind(); return 'dead'; } if (r === 'end') return 'end'; return 'run'; }
    if (w.modal) { this.modal(); if (w.modal) w.update(noInput()); return 'run'; } w.update(this.think()); return 'run';
  }
}
export { collides };
