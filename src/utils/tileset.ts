/** 圖塊組的載入處理：裁去各格四周的透明留邊並外擴邊緣像素，消除平台與地形間的細縫。只處理載入後的貼圖，不改動原始圖檔 */
export const TILE_PX = 96, MARGIN = 2, GAP = 4;
/** 找出一格的實際內容範圍；只裁掉 12 像素以內、幾乎全透明的邊，造形本身的留白不動 */
export function inset(d: ArrayLike<number>, w: number, h: number, max = 12): [l: number, t: number, r: number, b: number] {
  const al = (x: number, y: number) => d[(y * w + x) * 4 + 3] > 128, row = (y: number) => { let n = 0; for (let x = 0; x < w; x++) if (al(x, y)) n++; return n > w * 0.5; }, col = (x: number) => { let n = 0; for (let y = 0; y < h; y++) if (al(x, y)) n++; return n > h * 0.5; };
  const find = (f: (i: number) => boolean, n: number, rev: boolean) => { for (let i = 0; i <= max; i++) if (f(rev ? n - 1 - i : i)) return i; return 0; }; return [find(col, w, false), find(row, h, false), find(col, w, true), find(row, h, true)];
}
export function packTiles(src: CanvasImageSource, n: number): HTMLCanvasElement {
  const P = TILE_PX, S = P + GAP, c = document.createElement('canvas'); c.width = n * S; c.height = S; const g = c.getContext('2d')!, q = document.createElement('canvas'); q.width = q.height = P; const k = q.getContext('2d', { willReadFrequently: true })!;
  for (let i = 0; i < n; i++) { k.clearRect(0, 0, P, P); k.drawImage(src, i * P, 0, P, P, 0, 0, P, P); const [l, t, r, b] = inset(k.getImageData(0, 0, P, P).data, P, P), X = i * S + MARGIN, Y = MARGIN, w = P - l - r, h = P - t - b; g.drawImage(src, i * P + l, t, w, h, X, Y, P, P); const e = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number) => g.drawImage(c, X + sx, Y + sy, sw, sh, X + dx, Y + dy, dw, dh); e(0, 0, P, 1, 0, -MARGIN, P, MARGIN); e(0, P - 1, P, 1, 0, P, P, MARGIN); e(0, -MARGIN, 1, S, -MARGIN, -MARGIN, MARGIN, S); e(P - 1, -MARGIN, 1, S, P, -MARGIN, MARGIN, S); }
  return c;
}
/** 固定種子的地形變化：同一格永遠相同，重新載入不會改變 */
export const tileHash = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
