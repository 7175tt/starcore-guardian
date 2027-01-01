import type { World } from '../core/World';
import type { Pal } from './VfxTypes';
import type { VfxManager } from './VfxManager';
import { PAL } from '../data/vfx/common';
import { VfxPool } from './VfxPool';
const N = 24, STEP = 1 / 60;
/** 拖尾：記錄投射物實際經過的位置與時間，因此追蹤彈的曲線、反彈與重力都會如實呈現 */
export interface Trail { id: number; n: number; xs: Float32Array; ys: Float32Array; /** 每點的模擬時間 */ ts: Float64Array; w: number; kind: string; pal: Pal; /** 消失後經過的時間與殘留長度 */ off: number; keep: number; /** 長度，以 1/60 秒為單位 */ len: number; seen: number; /** 出膛點與判定點的高度差，射出後迅速歸零；只影響畫面 */ dy: number; age: number }
const STYLE: Record<string, { w: number; len: number; keep: number }> = { rail: { w: 13, len: 22, keep: 0.34 }, orb: { w: 9, len: 14, keep: 0.16 }, pulse: { w: 6, len: 4, keep: 0.06 }, bolt: { w: 6, len: 5, keep: 0.07 }, slashwave: { w: 30, len: 3, keep: 0.08 }, pulsewave: { w: 46, len: 5, keep: 0.14 }, missile: { w: 11, len: 16, keep: 0.3 }, acid: { w: 10, len: 7, keep: 0.12 }, void: { w: 13, len: 11, keep: 0.18 }, glyph: { w: 11, len: 11, keep: 0.18 }, plasma: { w: 10, len: 7, keep: 0.1 } };
export class Trails {
  pool = new VfxPool<Trail>(64, () => ({ id: 0, n: 0, xs: new Float32Array(N), ys: new Float32Array(N), ts: new Float64Array(N), w: 6, kind: '', pal: PAL.metal, off: 0, keep: 0.1, len: 8, seen: 0, dy: 0, age: 0 })); private by = new Map<number, Trail>(); private tick = 0; private last = -1;
  clear() { this.pool.clear(); this.by.clear(); this.last = -1; }
  lift(id: number) { const t = this.by.get(id); return t ? t.dy * Math.max(0, 1 - t.age / 0.11) : 0; }
  /** 出膛後經過的時間；沒有拖尾資料時視為已飛行很久 */ age(id: number) { return this.by.get(id)?.age ?? 9; }
  /** 目前長度範圍內的第一個點 */
  from(t: Trail) { const end = t.ts[t.n - 1] - t.len * STEP; let i = 0; while (i < t.n - 2 && t.ts[i] < end - 1e-6) i++; return i; }
  /** 取樣：每個模擬步一次。慢動作時步長較短，仍以 1/60 秒的間隔定點，形狀與長度不變 */
  sample(m: VfxManager, w: World) {
    const now = w.time; if (now <= this.last) return; const dt = this.last < 0 ? STEP : Math.min(0.1, now - this.last); this.last = now; this.tick++;
    for (const s of w.shots) {
      if (s.wave) continue; let t = this.by.get(s.id);
      if (!t) { t = this.pool.take() ?? undefined; if (!t) continue; const q = STYLE[s.kind] ?? STYLE.bolt; t.id = s.id; t.n = 0; t.kind = s.kind; t.off = 0; t.keep = q.keep; t.len = q.len; t.w = q.w * Math.max(0.8, Math.min(1.9, s.r / 11)); t.pal = s.owner === 'p' ? (s.mv ? PAL[w.player.def.id] : PAL.metal) : s.kind === 'void' ? PAL.energy : s.kind === 'glyph' ? PAL.gold : PAL.danger; t.age = 0; t.dy = s.owner === 'p' && s.mv && s.mv !== 'drone' ? Math.max(-34, Math.min(34, m.anchor('tip').y - s.y)) : 0; this.by.set(s.id, t); push(t, s.px, s.py + t.dy, now - dt); }
      t.seen = this.tick; const k0 = Math.floor(t.age / STEP + 1e-6); t.age += dt; const k = Math.floor(t.age / STEP + 1e-6); push(t, s.x, s.y + this.lift(s.id), now); if (k === k0) continue;
      if (s.kind === 'missile' && k % 3 === 0) m.burst({ k: 'smoke', n: 1, v: 20, l: 0.6, r: 11, c: 0x8c98a8, minor: true }, s.x, s.y); if (s.owner === 'p' && s.kind === 'orb' && k % 4 === 0) m.burst({ k: 'ember', n: 1, v: 40, l: 0.3, r: 2, c: t.pal.edge, minor: true }, s.x, s.y);
    }
  }
  update(m: VfxManager, w: World, dt: number) { if (dt <= 0) return; this.sample(m, w); for (let i = this.pool.n - 1; i >= 0; i--) { const t = this.pool.all[i]; if (t.seen === this.tick) continue; t.off += dt; if (t.off >= t.keep) { this.by.delete(t.id); this.pool.free(i); } } }
}
/** 末端永遠跟著投射物；與前一個定點相隔滿 1/60 秒才新增一點 */
function push(t: Trail, x: number, y: number, at: number) {
  if (t.n > 1 && at - t.ts[t.n - 2] < STEP - 1e-6) { t.xs[t.n - 1] = x; t.ys[t.n - 1] = y; t.ts[t.n - 1] = at; return; }
  if (t.n === N) { t.xs.copyWithin(0, 1); t.ys.copyWithin(0, 1); t.ts.copyWithin(0, 1); t.n--; } t.xs[t.n] = x; t.ys[t.n] = y; t.ts[t.n++] = at;
}
