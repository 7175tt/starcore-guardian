import type { World } from '../core/World';
import type { Pal } from './VfxTypes';
import type { VfxManager } from './VfxManager';
import { PAL } from '../data/vfx/common';
import { VfxPool } from './VfxPool';
const N = 22;
/** 拖尾：記錄投射物實際經過的位置，因此追蹤彈的曲線、反彈與重力都會如實呈現 */
export interface Trail { id: number; n: number; xs: Float32Array; ys: Float32Array; w: number; kind: string; pal: Pal; /** 消失後經過的時間與殘留長度 */ off: number; keep: number; len: number; seen: number; /** 出膛點與判定點的高度差，射出後迅速歸零；只影響畫面 */ dy: number; age: number }
const STYLE: Record<string, { w: number; len: number; keep: number }> = { rail: { w: 13, len: 22, keep: 0.34 }, orb: { w: 9, len: 13, keep: 0.16 }, pulse: { w: 6, len: 4, keep: 0.06 }, bolt: { w: 6, len: 5, keep: 0.07 }, slashwave: { w: 30, len: 3, keep: 0.08 }, pulsewave: { w: 46, len: 5, keep: 0.14 }, missile: { w: 11, len: 16, keep: 0.3 }, acid: { w: 10, len: 7, keep: 0.12 }, void: { w: 13, len: 11, keep: 0.18 }, glyph: { w: 11, len: 11, keep: 0.18 }, plasma: { w: 10, len: 7, keep: 0.1 } };
export class Trails {
  pool = new VfxPool<Trail>(64, () => ({ id: 0, n: 0, xs: new Float32Array(N), ys: new Float32Array(N), w: 6, kind: '', pal: PAL.metal, off: 0, keep: 0.1, len: 8, seen: 0, dy: 0, age: 0 })); private by = new Map<number, Trail>(); private tick = 0;
  clear() { this.pool.clear(); this.by.clear(); }
  lift(id: number) { const t = this.by.get(id); return t ? t.dy * Math.max(0, 1 - t.age / 0.11) : 0; }
  update(m: VfxManager, w: World, dt: number) {
    if (dt <= 0) return; this.tick++;
    for (const s of w.shots) { if (s.wave) continue; let t = this.by.get(s.id); if (!t) { t = this.pool.take() ?? undefined; if (!t) continue; const q = STYLE[s.kind] ?? STYLE.bolt; t.id = s.id; t.n = 0; t.kind = s.kind; t.off = 0; t.keep = q.keep; t.len = q.len; t.w = q.w * Math.max(0.8, Math.min(1.9, s.r / 11)); t.pal = s.owner === 'p' ? (s.mv ? PAL[w.player.def.id] : PAL.metal) : s.kind === 'void' ? PAL.energy : s.kind === 'glyph' ? PAL.gold : PAL.danger; t.age = 0; t.dy = s.owner === 'p' && s.mv && s.mv !== 'drone' ? Math.max(-34, Math.min(34, m.anchor('tip').y - s.y)) : 0; this.by.set(s.id, t); push(t, s.px, s.py + t.dy); }
      t.seen = this.tick; t.age += dt; push(t, s.x, s.y + this.lift(s.id)); if (s.kind === 'missile' && this.tick % 3 === 0) m.burst({ k: 'smoke', n: 1, v: 20, l: 0.6, r: 11, c: 0x8c98a8, minor: true }, s.x, s.y); if (s.owner === 'p' && s.kind === 'orb' && this.tick % 4 === 0) m.burst({ k: 'ember', n: 1, v: 40, l: 0.3, r: 2, c: t.pal.edge, minor: true }, s.x, s.y); }
    for (let i = this.pool.n - 1; i >= 0; i--) { const t = this.pool.all[i]; if (t.seen === this.tick) continue; t.off += dt; if (t.off >= t.keep) { this.by.delete(t.id); this.pool.free(i); } }
  }
}
function push(t: Trail, x: number, y: number) { if (t.n === N) { t.xs.copyWithin(0, 1); t.ys.copyWithin(0, 1); t.n--; } t.xs[t.n] = x; t.ys[t.n++] = y; }
