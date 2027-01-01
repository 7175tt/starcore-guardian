import type { AssetSpec } from '../art/catalog';
import type { PlayMode, VfxDef } from './VfxTypes';
type Spec = Pick<AssetSpec, 'frames' | 'peak' | 'loop' | 'fps'>;
/** 爆發類由第一格衝到最亮格所需時間的上限（秒） */
export const RISE = 0.1;
/** 播放模式：由定義指定；未指定時依造形與圖集推斷 */
export function playMode(d: Pick<VfxDef, 'play' | 'shape' | 'pk'>, a: Spec): PlayMode { return d.play ?? (a.loop ? 'loop' : d.shape === 'converge' ? 'windup' : d.pk > 0 ? 'attack' : (a.peak ?? 0) > 0 ? 'release' : 'impact'); }
/** 正式圖集在 t 秒時應顯示的影格 */
export function sheetFrame(d: Pick<VfxDef, 'play' | 'shape' | 'pk' | 'dur'>, a: Spec, t: number): number {
  const n = a.frames, pk = Math.min(n - 1, a.peak ?? 0), T = Math.max(0, t), last = (f: number) => Math.max(0, Math.min(n - 1, Math.floor(f + 1e-6))), fall = (at: number, from = pk) => last(from + ((T - at) / Math.max(0.01, d.dur - at)) * (n - from));
  switch (playMode(d, a)) {
    case 'loop': return Math.floor(T * (a.fps ?? 12)) % n;
    case 'hold': return pk;
    case 'windup': /* 0..peak 平均分配在整段前搖，最後一段時間停在最亮格 */ return Math.min(pk, last((T / Math.max(0.01, d.dur)) * (pk + 1)));
    case 'attack': return T < d.pk - 1e-6 ? Math.min(pk, last((T / d.pk) * pk)) : fall(d.pk);
    case 'release': { const r = Math.min(RISE, (d.dur * pk) / n); return T < r ? Math.min(pk, last((T / r) * pk)) : fall(r); }
    case 'decay': return fall(0, Math.min(n - 1, pk + 1));
    default: return fall(0);
  }
}
/** 蓄力中的角色：依蓄力比例播到最亮格，蓄滿後停住並輕微呼吸 */
export const chargeFrame = (a: Spec, f: number, t: number) => { const pk = a.peak ?? a.frames - 1; return f >= 1 ? (pk > 0 && Math.floor(t * 12) % 4 === 0 ? pk - 1 : pk) : Math.min(pk, Math.floor(f * (pk + 1))); };

// ---------- 刀光變形 ----------
export type M2 = [a: number, b: number, c: number, d: number]; // [x'] = [a b][x]，[y'] = [c d][y]
const mul = (p: M2, q: M2): M2 => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
const rot = (r: number): M2 => [Math.cos(r), -Math.sin(r), Math.sin(r), Math.cos(r)], sc = (x: number, y: number): M2 => [x, 0, 0, y];
/** 圖上畫的揮砍：起訖角（度，0 為正前方、負值向上）與垂直比例 */
export type ArtArc = readonly [a0: number, a1: number, ry: number];
export interface ArcSpec { a0?: number; a1?: number; ry?: number }
/** 把圖上的標準劍弧轉成該招式設計的方向、弧長、扁平程度與揮砍方向；dir／g 為左右翻轉與重力反轉 */
export function arcMatrix(d: ArcSpec, r: number, dir: number, g: number, art: ArtArc): M2 {
  const R = Math.PI / 180, A0 = art[0] * R, A1 = art[1] * R, a0 = d.a0 ?? A0, a1 = d.a1 ?? A1, S = Math.sign(A1 - A0) || 1, s = Math.sign(a1 - a0) || 1, sp = Math.min(Math.abs(a1 - a0), 6.1), SP = Math.min(Math.abs(A1 - A0), 6.1);
  // 弧長：沿弦方向縮放。兩者都小於 170° 時端點角度可精確吻合，更長的弧以比例近似
  const lim = 2.96, q = sp < lim && SP < lim ? Math.tan(sp / 2) / Math.tan(SP / 2) : sp / SP, k = Math.max(0.24, Math.min(1.7, q));
  return mul(sc(dir, g), mul(rot(r), mul(sc(1, d.ry ?? 1), mul(rot((a0 + a1) / 2), mul(sc(1, k * s * S), mul(rot(-(A0 + A1) / 2), sc(1, 1 / art[2])))))));
}
/** 任意 2×2 矩陣拆成「外層旋轉 → 縮放 → 內層旋轉」，讓容器＋圖片兩層就能呈現 */
export function decompose(m: M2): { outer: number; sx: number; sy: number; inner: number } {
  const [a, b, c, d] = m, e = (a + d) / 2, f = (a - d) / 2, g = (c + b) / 2, h = (c - b) / 2, q = Math.hypot(e, h), r = Math.hypot(f, g), a1 = Math.atan2(g, f), a2 = Math.atan2(h, e); return { outer: (a2 + a1) / 2, sx: q + r, sy: q - r, inner: (a2 - a1) / 2 };
}
export const apply = (m: M2, x: number, y: number): [number, number] => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];

// ---------- 拖尾帶 ----------
export interface Ribbon { /** 每點左右兩側座標 x0,y0,x1,y1 */ v: number[]; /** 每點的貼圖位置（0 尾端、1 頭端） */ u: number[]; /** 每點的透明度 */ a: number[]; n: number }
/** 沿實際軌跡展開的帶狀網格。依長度配置 UV；轉折處以平均法線銜接；過長的跳躍（瞬移、穿牆）會截斷 */
export function ribbon(xs: ArrayLike<number>, ys: ArrayLike<number>, from: number, to: number, w: number, o: { jump?: number; out?: Ribbon } = {}): Ribbon {
  const R = o.out ?? { v: [], u: [], a: [], n: 0 }; R.n = 0; const jump = o.jump ?? 170; let s = to - 1; while (s > from && Math.hypot(xs[s] - xs[s - 1], ys[s] - ys[s - 1]) <= jump) s--;
  const P: number[] = []; for (let i = s; i < to; i++) if (!P.length || Math.hypot(xs[i] - xs[P[P.length - 1]], ys[i] - ys[P[P.length - 1]]) > 1.5) P.push(i); else if (i === to - 1) P[P.length - 1] = i; const n = P.length; if (n < 2) return R; let L = 0; const D = [0]; for (let j = 1; j < n; j++) { L += Math.hypot(xs[P[j]] - xs[P[j - 1]], ys[P[j]] - ys[P[j - 1]]); D.push(L); }
  for (let j = 0; j < n; j++) { const i = P[j], p = P[Math.max(0, j - 1)], q = P[Math.min(n - 1, j + 1)]; let tx = xs[q] - xs[p], ty = ys[q] - ys[p], l = Math.hypot(tx, ty); if (l < 0.01) { tx = xs[i] - xs[p] || 1; ty = ys[i] - ys[p]; l = Math.hypot(tx, ty) || 1; } const u = D[j] / L;
    /* 急轉彎處縮窄，避免外側拉出大三角形 */ let bend = 1; if (j > 0 && j < n - 1) { const ax = xs[i] - xs[p], ay = ys[i] - ys[p], bx = xs[q] - xs[i], by = ys[q] - ys[i], c = (ax * bx + ay * by) / ((Math.hypot(ax, ay) || 1) * (Math.hypot(bx, by) || 1)); bend = Math.max(0.25, (1 + c) / 2); }
    const h = (w / 2) * (0.12 + 0.88 * Math.pow(u, 0.8)) * bend, nx = (-ty / l) * h, ny = (tx / l) * h; R.v[j * 4] = xs[i] + nx; R.v[j * 4 + 1] = ys[i] + ny; R.v[j * 4 + 2] = xs[i] - nx; R.v[j * 4 + 3] = ys[i] - ny; R.u[j] = u; R.a[j] = Math.pow(u, 1.15); }
  R.n = n; return R;
}
