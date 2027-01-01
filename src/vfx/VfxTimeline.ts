import type { Move } from '../data/characters';
import type { Cue, MoveVfx, VfxDef } from './VfxTypes';
/** 特效在某時刻的強度（0–1）：最亮點固定在 pk */
export const intensity = (d: Pick<VfxDef, 'dur' | 'pk'>, t: number) => (t < 0 || t >= d.dur ? 0 : t < d.pk ? Math.pow(t / d.pk, 0.7) : Math.pow(1 - (t - d.pk) / (d.dur - d.pk), 1.35));
/** 依招式的實際判定時間（Move.hits）排出時間軸：揮擊特效提早 pk 秒開始，使最亮點落在判定影格 */
export function planMove(m: Move, v: MoveVfx | undefined): Cue[] {
  if (!v) return []; const o: Cue[] = []; const first = m.hits[0]?.t ?? 0;
  for (const def of v.wind ?? []) o.push({ t: Math.max(0, first - def.dur), commit: first, def, stage: def.dur < first ? 'windup' : 'anticipation' });
  if (v.hits?.length) m.hits.forEach((h, i) => { for (const def of v.hits![Math.min(i, v.hits!.length - 1)]) o.push({ t: h.t - def.pk, commit: h.t, def, i, stage: def.pk > 0 ? 'release' : 'impact' }); });
  const last = m.hits[m.hits.length - 1]?.t ?? 0; for (const def of v.end ?? []) o.push({ t: last + 0.02, commit: last, def, stage: 'residual' });
  return o.sort((a, b) => a.t - b.t);
}
/** 動作播到第幾格：傷害發生時必定顯示命中影格 */
export function frameAt(n: number, t: number, dur: number, hits: number[], v: Pick<MoveVfx, 'hit' | 'rest' | 'spin'> | undefined, c = Math.floor(n / 2)): number {
  const cl = (f: number) => Math.max(0, Math.min(n - 1, f)); if (!hits.length) return cl(Math.floor((t / dur) * n));
  if (v?.spin) return (((Math.floor(((t - hits[0]) / v.spin) * n + 1e-6) + (v.hit?.[0] ?? c)) % n) + n) % n;
  const H = v?.hit ?? [c]; if (hits.length > 1 && H.length > 1) { const E = 0.02; let k = -1; while (k + 1 < hits.length && t >= hits[k + 1] - E) k++; if (k < 0) return cl(Math.floor((t / Math.max(0.01, hits[0] - E)) * H[0])); const f = H[Math.min(k, H.length - 1)], nx = hits[k + 1]; if (nx !== undefined) return v?.rest !== undefined && t > hits[k] + (nx - hits[k]) * 0.5 ? v.rest : f; const q = (t - hits[k]) / Math.max(0.01, dur - hits[k]); return q < 0.45 ? f : cl(f + Math.floor(((q - 0.45) / 0.55) * (n - f))); }
  /* 動畫時間可能比招式時間慢一個影格，預留容差 */ const h = hits[0] - 0.02, f = H[0]; return t < h ? cl(Math.floor((t / h) * f)) : cl(f + Math.floor(((t - h) / Math.max(0.01, dur - h)) * (n - f)));
}
