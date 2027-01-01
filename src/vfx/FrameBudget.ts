/** 每幀的物件使用權與亮度預算。純資料，不含 Phaser，因此可直接測試 */

/** 逐幀借用的顯示物件池。begin 之後才能借用，end 才會隱藏沒有用到的物件；同一幀內先借到的物件不會被後面的繪製蓋掉 */
export class FramePool<T> {
  readonly all: T[] = []; used = 0; open = false; /** 在幀外要求繪製的次數：應永遠為 0 */ stray = 0;
  constructor(private make: () => T, private hide: (o: T) => void) {}
  begin() { this.open = true; this.used = 0; }
  take(): T | null { if (!this.open) { this.stray++; return null; } if (this.used === this.all.length) this.all.push(this.make()); return this.all[this.used++]; }
  end() { this.open = false; for (let i = this.used; i < this.all.length; i++) this.hide(this.all[i]); }
  /** 換關：全部隱藏；reset 用來解除對貼圖的參照 */
  clear(reset?: (o: T) => void) { this.used = 0; this.open = false; for (const o of this.all) { this.hide(o); reset?.(o); } }
}

export interface LightReq { x: number; y: number; r: number; c: number; a: number; /** 越大越優先保留 */ pri: number }
/** 單一光源與同一處疊加後的亮度上限 */
export const LIGHT_MAX = 0.5, LIGHT_SPOT = 0.62;
/** 局部光整理：相近的光合併為較亮的一個而不是相加；同一處總亮度有上限；數量超過時保留重要的 */
export function resolveLights(q: LightReq[], n: number): LightReq[] {
  const o: LightReq[] = []; for (const l of [...q].sort((a, b) => b.pri - a.pri || b.a * b.r - a.a * a.r)) {
    if (l.a < 0.01) continue; let near = 0, same: LightReq | null = null; for (const k of o) { const d = Math.hypot(k.x - l.x, k.y - l.y); if (d < Math.max(14, Math.min(k.r, l.r) * 0.28)) same = k; else if (d < (k.r + l.r) * 0.4) near += k.a * (1 - d / ((k.r + l.r) * 0.4)); }
    if (same) { same.a = Math.min(LIGHT_MAX, Math.max(same.a, l.a) + Math.min(same.a, l.a) * 0.15); same.r = Math.max(same.r, l.r); continue; }
    const a = Math.min(LIGHT_MAX, l.a, Math.max(0, LIGHT_SPOT - near)); if (a < 0.02 || o.length >= n) continue; o.push({ ...l, a });
  } return o;
}

export interface GlowReq { x: number; y: number; /** 亮核半徑 */ r: number; /** 這一幀的亮度貢獻 0–1 */ w: number; pri: number }
/** 同一處亮核的總量上限。超過時依優先順序壓低，最低保留 keep */
export const GLOW_CAP = 1.35;
export function exposure(q: GlowReq[], cap = GLOW_CAP, keep = 0.28): Float32Array {
  const k = new Float32Array(q.length).fill(1), idx = q.map((_, i) => i).sort((a, b) => q[b].pri - q[a].pri || q[b].w - q[a].w); const done: number[] = [];
  for (const i of idx) { const g = q[i]; if (g.w <= 0) continue; let sum = 0; for (const j of done) { const h = q[j], R = g.r + h.r, d = Math.hypot(g.x - h.x, g.y - h.y); if (d < R) sum += h.w * k[j] * (1 - d / R); } if (sum + g.w > cap) k[i] = Math.max(keep, Math.min(1, (cap - sum) / g.w)); done.push(i); }
  return k;
}
/** 特效在某點的總遮蔽量（0 以上），用於主角輪廓保護 */
export const coverAt = (q: GlowReq[], k: Float32Array, x: number, y: number) => { let s = 0; for (let i = 0; i < q.length; i++) { const d = Math.hypot(q[i].x - x, q[i].y - y), R = q[i].r + 26; if (d < R) s += q[i].w * k[i] * (1 - d / R); } return s; };
