/** 地圖資料：哪些看得到、標示在哪、完成了多少。畫面只負責繪製 */
import { T, TILE } from '../config/constants';
import type { World } from '../core/World';
import type { LevelDef, SecretDef } from '../data/levels/schema';
import { REGIONS } from '../data/levels/regions';
import type { Profile } from './profile';
export const CHUNK = 8;
export type PinKind = 'cp' | 'station' | 'chest' | 'puzzle' | 'exit' | 'boss' | 'beacon' | 'secret';
export interface Pin { k: PinKind; x: number; y: number; done: boolean }
export interface Region { id: string; name: string; x0: number; x1: number }
export function regionsOf(def: LevelDef): Region[] {
  const R = REGIONS[def.id]; if (!R) return []; const l: Region[] = [{ id: 'start', name: R.start, x0: 0, x1: def.w }]; for (const p of def.props) if (p.kind === 'checkpoint' && R[p.id]) l.push({ id: p.id, name: R[p.id], x0: Math.floor(p.x / TILE) - 1, x1: def.w }); const a = def.arenas.find((q) => q.boss); if (a) l.push({ id: 'boss', name: R.boss, x0: a.x0, x1: def.w });
  l.sort((a, b) => a.x0 - b.x0); l.forEach((r, i) => { if (l[i + 1]) r.x1 = l[i + 1].x0; }); return l;
}
export const regionAt = (l: Region[], tx: number) => l.find((r) => tx >= r.x0 && tx < r.x1) ?? null;
/** 已走過的區段與其相鄰區段才會顯示 */
export const seenAt = (w: World, tx: number) => { const i = Math.floor(tx / CHUNK); return !!(w.explored[i] || w.explored[i - 1] || w.explored[i + 1]); };
/** 密室與通往它的通道；left 為通道寬 */
const hides = (s: SecretDef, tx: number, ty: number) => tx >= s.x / TILE - s.pad && tx < (s.x + s.w) / TILE && ty >= s.y / TILE && ty < (s.y + s.h) / TILE;
export const hiddenAt = (w: World, tx: number, ty: number) => w.def.secrets.some((s) => !w.flags.has(s.id) && hides(s, tx, ty));
/** 地圖上的圖塊：未發現的密室畫成實心；可破壞的牆不特別標示 */
export const mapTile = (w: World, tx: number, ty: number) => { if (hiddenAt(w, tx, ty)) return T.SOLID; const t = w.tileAt(tx, ty); return t === T.BREAK ? T.SOLID : t; };
export function pins(w: World): Pin[] {
  const o: Pin[] = [], K: Record<string, PinKind> = { checkpoint: 'cp', station: 'station', chest: 'chest', console: 'puzzle', socket: 'puzzle', exit: 'exit', beacon: 'beacon' };
  for (const p of w.def.props) { const k = K[p.kind], x = p.x / TILE, y = p.y / TILE - 1; if (!k || p.id.startsWith('oc') || !seenAt(w, x) || hiddenAt(w, Math.floor(x), Math.floor(y))) continue; o.push({ k, x, y, done: k === 'cp' ? w.profile.checkpoint === p.id : k === 'station' || k === 'exit' ? false : w.propDone(p) }); }
  for (const s of w.def.secrets) if (w.flags.has(s.id)) o.push({ k: 'secret', x: (s.x + s.w / 2) / TILE, y: (s.y + s.h / 2) / TILE, done: true });
  for (const a of w.def.arenas) if (a.boss && seenAt(w, a.x0)) o.push({ k: 'boss', x: (a.x0 + a.x1) / 2, y: a.y - 3, done: w.flags.has(a.id) }); return o;
}
export interface Tally { objectives: [number, number]; secrets: [number, number]; chests: [number, number]; logs: [number, number]; events: [number, number]; explored: number; pct: number }
export function tally(w: World): Tally {
  const d = w.def, f = w.flags, c = (l: unknown[], ok: (q: any) => boolean): [number, number] => [l.filter(ok).length, l.length]; const objectives = c(d.objectives, (o) => f.has(o.target) || w.isDoneTarget(o.target)), secrets = c(d.secrets, (s) => f.has(s.id)), chests = c(d.props.filter((p) => p.kind === 'chest'), (p) => f.has(p.id)), logs = c(d.props.filter((p) => p.log), (p) => w.profile.logs.includes(p.log)), events = c(d.props.filter((p) => p.kind === 'beacon'), (p) => f.has(p.id));
  const all = [objectives, secrets, chests, logs, events], n = all.reduce((a, b) => a + b[0], 0), m = all.reduce((a, b) => a + b[1], 0); let e = 0; for (const v of w.explored) e += v; return { objectives, secrets, chests, logs, events, explored: e / w.explored.length, pct: Math.floor((100 * n) / m) };
}
// ---------- 自訂標記 ----------
export const MARKS = ['旗標', '疑問', '寶物', '危險'] as const, MARK_MAX = 12, MARK_CHAR = ['⚑', '？', '★', '！'];
export interface Mark { l: number; x: number; y: number; k: number }
/** 點在既有標記上為移除，否則新增；回傳結果供提示 */
export function toggleMark(p: Profile, l: number, x: number, y: number, k: number, near = 2.5): 'add' | 'remove' | 'full' {
  const i = p.marks.findIndex((m) => m.l === l && Math.hypot(m.x - x, m.y - y) < near); if (i >= 0) { p.marks.splice(i, 1); return 'remove'; } if (p.marks.filter((m) => m.l === l).length >= MARK_MAX) return 'full'; p.marks.push({ l, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, k }); return 'add';
}
