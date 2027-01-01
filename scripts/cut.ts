/* 動畫原始圖切格：辨識實際排列（產圖工具未必照指定的欄列），並以整塊圖案歸格，不沿格線硬切。只搬移與等比縮放，不改畫內容 */
export interface Raw { data: Buffer; w: number; h: number }
export interface Cell { x: number; y: number; w: number; h: number }
export interface Cut { c: number; r: number; cells: Cell[]; /** 每個像素屬於第幾格，-1 為空白 */ own: Int16Array; box: { l: number; t: number; r: number; b: number; n: number }[]; bad: string[] }
const Q = 4;
/** 以 1/4 解析度找出相連的圖案 */
function blobs(p: Raw) {
  const w = Math.ceil(p.w / Q), h = Math.ceil(p.h / Q), on = new Uint8Array(w * h), id = new Int32Array(w * h).fill(-1), list: { n: number; x: number; y: number; px: number[] }[] = [];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.data[(y * p.w + x) * 4 + 3] > 40) on[Math.floor(y / Q) * w + Math.floor(x / Q)] = 1;
  for (let s = 0; s < on.length; s++) { if (!on[s] || id[s] >= 0) continue; const k = list.length, px = [s]; id[s] = k; let sx = 0, sy = 0; for (let i = 0; i < px.length; i++) { const q = px[i], x = q % w, y = (q - x) / w; sx += x; sy += y; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, v = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && on[v] && id[v] < 0) { id[v] = k; px.push(v); } } } list.push({ n: px.length, x: sx / px.length, y: sy / px.length, px }); }
  return { w, h, list };
}
export function cut(p: Raw, n: number, c0: number, r0: number): Cut {
  const g = blobs(p); let best: { c: number; r: number; cost: number; lab: Int16Array } | null = null; const main = [...g.list].sort((a, b) => b.n - a.n).slice(0, n), typical = main.length ? main[Math.floor(main.length / 2)].n : 1;
  const grids: [number, number][] = [[c0, r0]]; for (let r = 1; r <= 4; r++) { const c = Math.ceil(n / r); if (c * r - n < c && (c !== c0 || r !== r0)) grids.push([c, r]); }
  for (const [c, r] of grids) {
    const lab = new Int16Array(g.w * g.h).fill(-1), sum = new Array(n).fill(0); let cost = 0; const at = (x: number, y: number) => Math.min(r - 1, Math.floor((y / g.h) * r)) * c + Math.min(c - 1, Math.floor((x / g.w) * c));
    for (const b of g.list) { const cnt = new Map<number, number>(); for (const q of b.px) { const k = at(q % g.w, Math.floor(q / g.w)); cnt.set(k, (cnt.get(k) ?? 0) + 1); } const [top, m] = [...cnt].sort((a, d) => d[1] - a[1])[0], whole = m >= b.n * 0.62; if (!whole) cost += (b.n - m) / typical; else cost += ((b.n - m) / typical) * 0.25; for (const q of b.px) { const k = whole ? top : at(q % g.w, Math.floor(q / g.w)); if (k < n) { lab[q] = k; sum[k]++; } else cost += 1 / typical; } }
    cost += sum.filter((v) => v < typical * 0.02).length * 0.5; /* 一格裡有兩個主體：排列判斷錯誤 */ const seen = new Set<number>(); for (const b of main) { if (b.n < typical * 0.5) continue; const k = at(b.x, b.y); if (seen.has(k)) cost += 1; seen.add(k); }
    if (!best || cost < best.cost - 0.05) best = { c, r, cost, lab };
  }
  const { c, r, lab, cost } = best!, cw = p.w / c, ch = p.h / r, own = new Int16Array(p.w * p.h).fill(-1), box = Array.from({ length: n }, () => ({ l: p.w, t: p.h, r: -1, b: -1, n: 0 })), bad: string[] = [];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const i = y * p.w + x, a = p.data[i * 4 + 3]; if (!a) continue; let k = lab[Math.floor(y / Q) * g.w + Math.floor(x / Q)]; if (k < 0) { /* 半透明邊緣：歸給相鄰的圖案 */ const X = Math.floor(x / Q), Y = Math.floor(y / Q); for (let d = 0; d < 9 && k < 0; d++) { const u = X + (d % 3) - 1, v = Y + Math.floor(d / 3) - 1; if (u >= 0 && v >= 0 && u < g.w && v < g.h) k = lab[v * g.w + u]; } } if (k < 0) continue; own[i] = k; if (a > 40) { const b = box[k]; b.n++; b.l = Math.min(b.l, x); b.r = Math.max(b.r, x); b.t = Math.min(b.t, y); b.b = Math.max(b.b, y); } }
  const cells = Array.from({ length: n }, (_, i) => ({ x: (i % c) * cw, y: Math.floor(i / c) * ch, w: cw, h: ch }));
  if (cost > 0.6) bad.push('各格圖案相連或數量不符，無法可靠切格'); box.forEach((b, i) => { if (b.n < cw * ch * 0.001) bad.push(`第 ${i + 1} 格是空的`); else { if (b.n > cw * ch * 0.93) bad.push(`第 ${i + 1} 格沒有透明背景`); if (b.l < 1 || b.t < 1 || b.r > p.w - 2 || b.b > p.h - 2) bad.push(`第 ${i + 1} 格超出原始圖邊界`); } });
  return { c, r, cells, own, box, bad };
}
/** 排成單列。同一張各格共用縮放與地面線；裝不下時整張一起縮小，不裁切 */
export function lay(p: Raw, k: Cut, w: number, h: number, scale: number, foot: number) {
  const n = k.box.length, bs = k.box.map((b, i) => ({ l: b.l - k.cells[i].x, r: b.r + 1 - k.cells[i].x, t: b.t - k.cells[i].y, b: b.b + 1 - k.cells[i].y, ok: b.r >= 0 })), ok = bs.filter((b) => b.ok), cw = k.cells[0].w, ch = k.cells[0].h; const low = Math.max(...ok.map((b) => b.b)), top = Math.min(...ok.map((b) => b.t));
  const s = Math.min(scale, (w - 4) / Math.max(...ok.map((b) => b.r - b.l)), (h - 4) / (low - top)), mid = (h - ch * s) / 2; let dy = mid + Math.max(-0.2 * h, Math.min(0.2 * h, foot * h - low * s - mid)); dy = Math.min(Math.max(dy, 2 - top * s), h - 2 - low * s);
  return { s, frames: bs.map((b, i) => { let dx = w / 2 - (cw / 2) * s; if (b.ok) dx = Math.min(Math.max(dx, 2 - b.l * s), w - 2 - b.r * s); const B = k.box[i], W = Math.max(1, B.r - B.l + 1), H = Math.max(1, B.b - B.t + 1), data = Buffer.alloc(W * H * 4); if (b.ok) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = (B.t + y) * p.w + B.l + x; if (k.own[q] === i) p.data.copy(data, (y * W + x) * 4, q * 4, q * 4 + 4); } return { ok: b.ok, data, w: W, h: H, x: Math.round(i * w + dx + b.l * s), y: Math.round(dy + b.t * s), W: Math.max(1, Math.round(W * s)), H: Math.max(1, Math.round(H * s)) }; }) };
}
