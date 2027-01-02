/** 浮動文字的避讓計算。純函式，不含 Phaser */
export interface Box { /** 中心點 */ x: number; y: number; w: number; h: number }
const hit = (a: Box, b: Box) => Math.abs(a.x - b.x) * 2 < (a.w + b.w) * 0.92 && Math.abs(a.y - b.y) * 2 < (a.h + b.h) * 0.9;
/** 依序嘗試：原位、往外側、往上、另一側、更上方……找出不與現有文字重疊的位置；都不行時取重疊最少者 */
export function place(live: readonly Box[], b: Box, side: 1 | -1, /** 往下排（技能名等位於腳下的文字） */ down = false): { x: number; y: number; side: 1 | -1 } {
  const v = down ? 1 : -1, sx = b.w * 0.95, sy = b.h * 0.95; let best = { x: b.x, y: b.y, side }, n = Infinity;
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [-1, 0], [1, 1], [-1, 1], [0, 2], [1, 2], [-1, 2], [2, 0], [-2, 0], [0, 3], [2, 1], [-2, 1], [0, 4]]) { const q = { ...b, x: b.x + i * side * sx, y: b.y + j * v * sy }; let c = 0; for (const o of live) if (hit(q, o)) c++; if (c < n) { n = c; best = { x: q.x, y: q.y, side: (i < 0 ? -side : side) as 1 | -1 }; if (!c) break; } }
  return best;
}
/** 狀態文字往上錯開：與任一現有文字的水平距離小於 dx 且垂直距離小於 dy 時，移到它的上方再檢查一次 */
export function lift(live: readonly Box[], x: number, y: number, o: { dx: number; dy: number; max: number }, /** 文字本身的大小 */ w = 0, h = 0): number {
  for (let i = 0; i < o.max; i++) { const near = live.filter((b) => Math.abs(b.x - x) < Math.max(o.dx, (b.w + w) / 2) && Math.abs(b.y - y) < Math.max(o.dy, (b.h + h) / 2)); if (!near.length) break; y = Math.min(...near.map((b) => b.y - Math.max(o.dy, (b.h + h) / 2))); } return y;
}
/** 鏡頭縮放補償：畫面上的字級維持一致。h 為目前可見高度，ref 為標準距離 */
export const zoomScale = (h: number, ref: number) => Math.max(0.78, Math.min(1.35, h / ref));
