import { LEVEL_ROWS, T, TILE } from '../../config/constants';
import type { PuzzleSpec } from '../../puzzles/models';
import type { EnemyKind } from '../enemies';

export type PropKind = 'terminal' | 'holo' | 'chest' | 'checkpoint' | 'station' | 'console' | 'switch' | 'timer' | 'battery' | 'socket' | 'gravity' | 'phase' | 'supply' | 'camera' | 'hackturret' | 'exit' | 'card' | 'core' | 'lamp' | 'deco' | 'sign' | 'beacon';
/** 尚無專用圖的機關暫時沿用的既有圖 */
export const PROP_ART: Partial<Record<PropKind, string>> = { beacon: 'holo' };
export interface PropDef {
  id: string; kind: PropKind; x: number; y: number; /** 腳底 y（像素） */
  log?: string; loot?: string; crystals?: number; parts?: number; puzzle?: PuzzleSpec; needs?: string[]; flag?: string; time?: number; label?: string; dialogue?: string; secret?: boolean; deco?: string; tall?: number; skin?: string; optional?: boolean; /** beacon：啟動後出現的敵人 */ foes?: EnemyKind[];
}
export interface DoorDef { id: string; x: number; y0: number; y1: number; when: string[]; card?: boolean }
export interface LaserDef { x: number; y0: number; y1: number; x1?: number; on: number; off: number; phase: number; offFlag?: string }
export interface PlatDef { id: string; x: number; y: number; w: number; tx: number; ty: number; speed: number; mode: 'loop' | 'flag' | 'gravity' | 'lift'; flag?: string; wait?: number }
export interface SpawnDef { kind: EnemyKind; x: number; y: number; face?: number }
export interface ArenaDef { id: string; x0: number; x1: number; y: number; waves: SpawnDef[][]; boss?: string; bossX?: number }
export interface ZoneDef { kind: 'lowg' | 'flip'; x0: number; x1: number }
export interface TriggerDef { id: string; x: number; y0?: number; y1?: number; dialogue?: string; hint?: string; flag?: string }
export interface SyncDef { flags: string[]; done: string }
export interface SecretDef { id: string; x: number; y: number; w: number; h: number; /** 入口通道寬（格）；發現前於地圖上一併隱藏 */ pad: number }
export interface TileGroup { flag: string; tiles: { x: number; y: number; t: number }[]; invert?: boolean }
export interface Objective { target: string; text: string }
export interface LevelDef {
  id: number; name: string; theme: string; subtitle: string; w: number; h: number; tiles: Uint8Array; start: { x: number; y: number }; props: PropDef[]; doors: DoorDef[]; lasers: LaserDef[]; plats: PlatDef[];
  spawns: SpawnDef[]; arenas: ArenaDef[]; zones: ZoneDef[]; triggers: TriggerDef[]; secrets: SecretDef[]; groups: TileGroup[]; objectives: Objective[]; syncs: SyncDef[]; music: string;
}

/** 關卡建構器：以游標由左至右放置手工設計的區段；x 為圖塊欄、h 為離地高度 */
export class Builder {
  cols: number[][] = []; gy = 18; ceil = 4; props: PropDef[] = []; doors: DoorDef[] = []; lasers: LaserDef[] = []; plats: PlatDef[] = []; spawns: SpawnDef[] = []; arenas: ArenaDef[] = [];
  zones: ZoneDef[] = []; triggers: TriggerDef[] = []; secrets: SecretDef[] = []; groups: TileGroup[] = []; objectives: Objective[] = []; syncs: SyncDef[] = []; startAt = { x: 3, y: 18 };
  constructor(public id: number, public name: string, public subtitle: string, public theme: string, public music: string) {}
  get x() { return this.cols.length; }
  private col(solidFrom: number) { const c = new Array(LEVEL_ROWS).fill(0); for (let y = 0; y < LEVEL_ROWS; y++) if (y < this.ceil || y >= solidFrom) c[y] = T.SOLID; this.cols.push(c); return c; }
  /** 地面 */
  g(w: number) { const s = this.x; for (let i = 0; i < w; i++) this.col(this.gy); return s; }
  /** 坑洞，底部為能量尖刺 */
  pit(w: number, depth = 5) { const s = this.x; for (let i = 0; i < w; i++) { const c = this.col(Math.min(LEVEL_ROWS - 1, this.gy + depth)); c[Math.min(LEVEL_ROWS - 1, this.gy + depth) - 1] = T.HAZARD; } return s; }
  up(n = 1) { this.gy -= n; return this; }
  down(n = 1) { this.gy += n; return this; }
  set(x: number, y: number, t: number) { if (this.cols[x]) this.cols[x][y] = t; return this; }
  fill(x: number, h0: number, w: number, hh: number, t: number) { for (let i = 0; i < w; i++) for (let j = 0; j < hh; j++) this.set(x + i, this.gy - h0 - j, t); return this; }
  /** 單向平台：h = 平台頂端離地高度（格） */
  p(x: number, h: number, w: number) { for (let i = 0; i < w; i++) this.set(x + i, this.gy - h, T.ONEWAY); return this; }
  /** 實心方塊：站在地面、高 h */
  block(x: number, w: number, h: number) { this.fill(x, 1, w, h, T.SOLID); return this; }
  solid(x: number, h: number, w: number, hh = 1) { this.fill(x, h, w, hh, T.SOLID); return this; }
  wall(x: number, above: number) { for (let y = 0; y < this.gy - above; y++) this.set(x, y, T.SOLID); return this; }
  px(x: number) { return (x + 0.5) * TILE; }
  py(h = 0) { return (this.gy - h) * TILE; }
  add(kind: PropKind, id: string, x: number, h = 0, o: Partial<PropDef> = {}) { this.props.push({ id, kind, x: this.px(x), y: this.py(h), ...o }); return this; }
  e(kind: EnemyKind, x: number, h = 0) { this.spawns.push({ kind, x: this.px(x), y: this.py(h) }); return this; }
  door(id: string, x: number, when: string[], card = false) { this.wall(x, 4); for (let i = 1; i <= 4; i++) this.set(x, this.gy - i, T.DOOR); this.doors.push({ id, x, y0: this.gy - 4, y1: this.gy - 1, when, card }); return this; }
  laser(x: number, h0: number, h1: number, on = 1.2, off = 1.4, phase = 0, offFlag?: string) { this.lasers.push({ x: this.px(x), y0: this.py(h1), y1: this.py(h0), on, off, phase, offFlag }); return this; }
  hlaser(x: number, w: number, h: number, on = 1.2, off = 1.4, phase = 0, offFlag?: string) { const y = this.py(h); this.lasers.push({ x: x * TILE, x1: (x + w) * TILE, y0: y, y1: y, on, off, phase, offFlag }); return this; }
  mp(id: string, x: number, h: number, w: number, dx: number, dh: number, speed: number, mode: PlatDef['mode'] = 'loop', flag?: string, wait = 0.8) { this.plats.push({ id, x: x * TILE, y: this.py(h), w: w * TILE, tx: (x + dx) * TILE, ty: this.py(h + dh), speed, mode, flag, wait }); return this; }
  arena(id: string, x0: number, x1: number, waves: [EnemyKind, number, number?][][]) { this.arenas.push({ id, x0, x1, y: this.gy, waves: waves.map((w) => w.map(([kind, x, h]) => ({ kind, x: this.px(x), y: this.py(h ?? 0) }))) }); for (const x of [x0, x1]) this.wall(x, 5); return this; }
  boss(id: string, x0: number, x1: number, bossId: string, bossX: number) { this.arenas.push({ id, x0, x1, y: this.gy, waves: [], boss: bossId, bossX: this.px(bossX) }); for (const x of [x0, x1]) this.wall(x, 5); return this; }
  zone(kind: ZoneDef['kind'], x0: number, x1: number) { this.zones.push({ kind, x0: x0 * TILE, x1: x1 * TILE }); return this; }
  talk(id: string, x: number, o: Partial<TriggerDef> = {}) { this.triggers.push({ id, x: this.px(x), dialogue: id, ...o }); return this; }
  hint(id: string, x: number, text: string) { this.triggers.push({ id, x: this.px(x), hint: text }); return this; }
  latch(id: string, x: number, flag: string) { this.triggers.push({ id, x: this.px(x), flag }); return this; }
  goal(target: string, text: string) { this.objectives.push({ target, text }); return this; }
  /**
   * 地下密室：地面格柵（可按 下＋跳 落下）→ 可破壞牆 → 密室。x 起需已有寬 w+4 的地面。
   * 格柵與裂紋牆皆有可見外觀作為線索。
   */
  cellar(id: string, x: number, w = 7) {
    for (let i = 0; i < 3; i++) for (let d = 0; d < 5; d++) this.set(x + i, this.gy + d, 0);
    for (let i = 0; i < 3; i++) { this.set(x + i, this.gy, T.ONEWAY); this.set(x + i, this.gy + 3, T.ONEWAY); }
    for (let i = 4; i < 4 + w; i++) for (let d = 1; d < 5; d++) this.set(x + i, this.gy + d, 0);
    for (let d = 1; d < 5; d++) this.set(x + 3, this.gy + d, d === 1 ? T.SOLID : T.BREAK);
    this.secrets.push({ id, x: (x + 4) * TILE, y: (this.gy + 1) * TILE, w: w * TILE, h: 4 * TILE, pad: 4 });
    return { c: x + 4, h: -5 };
  }
  /** 高處密室：由平台往上、破壞牆後進入。天花板內挖空 */
  attic(id: string, x: number, h: number, w = 6) {
    const y = this.gy - h; for (let i = 0; i < w; i++) { this.set(x + i, y, T.SOLID); for (let d = 1; d <= 3; d++) this.set(x + i, y - d, 0); this.set(x + i, y - 4, T.SOLID); }
    for (let d = 0; d <= 4; d++) this.set(x + w, y - d, T.SOLID); for (let d = 1; d <= 3; d++) this.set(x, y - d, T.BREAK);
    this.secrets.push({ id, x: (x + 1) * TILE, y: (y - 3) * TILE, w: (w - 1) * TILE, h: 3 * TILE, pad: 1 }); return this;
  }
  build(): LevelDef {
    const w = this.cols.length, h = LEVEL_ROWS, tiles = new Uint8Array(w * h);
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) tiles[y * w + x] = this.cols[x][y];
    for (let y = 0; y < h; y++) { tiles[y * w] = T.SOLID; tiles[y * w + w - 1] = T.SOLID; }
    const { id, name, subtitle, theme, props, doors, lasers, plats, spawns, arenas, zones, triggers, secrets, groups, objectives, syncs, music } = this;
    return { id, name, subtitle, theme, w, h, tiles, start: { x: this.startAt.x * TILE, y: this.startAt.y * TILE }, props, doors, lasers, plats, spawns, arenas, zones, triggers, secrets, groups, objectives, syncs, music };
  }
}
