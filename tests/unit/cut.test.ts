import { describe, expect, it } from 'vitest'; import { cut, lay, type Raw } from '../../scripts/cut'; import hold from '../../src/art/hold.json'; import { BY_KEY } from '../../src/art/catalog';
/** 每格一個實心主體，紅色值記錄格號 */
const raw = (c: number, r: number, n: number, wide = 0.8): Raw => { const w = c > r ? 768 : 512, h = 512, data = Buffer.alloc(w * h * 4), cw = w / c, ch = h / r; for (let i = 0; i < n; i++) { const x0 = (i % c) * cw + (cw * (1 - wide)) / 2, y0 = Math.floor(i / c) * ch + ch * 0.3; for (let y = Math.ceil(y0); y < y0 + ch * 0.6; y++) for (let x = Math.max(2, Math.ceil(x0)); x < Math.min(w - 2, x0 + cw * wide); x++) { const q = (y * w + x) * 4; data[q] = 10 + i * 20; data[q + 3] = 255; } } return { data, w, h }; };
const only = (f: { data: Buffer }) => { const s = new Set<number>(); for (let i = 0; i < f.data.length; i += 4) if (f.data[i + 3]) s.add((f.data[i] - 10) / 20); return [...s]; };
describe('動畫切格', () => {
  it.each([[3, 2, 6], [2, 3, 6], [2, 3, 5], [3, 2, 5], [4, 2, 8], [2, 2, 4]])('實際排列 %i×%i、%i 格：每格只含自己的圖案', (c, r, n) => { const c0 = n <= 4 ? 2 : n <= 6 ? 3 : 4, p = raw(c, r, n), k = cut(p, n, c0, 2); expect(k.bad).toEqual([]); expect([k.c, k.r]).toEqual([c, r]); lay(p, k, 256, 256, 0.5, 0.906).frames.forEach((f, i) => { expect(only(f)).toEqual([i]); expect(f.x).toBeGreaterThanOrEqual(i * 256); expect(f.x + f.W).toBeLessThanOrEqual((i + 1) * 256); expect(f.y).toBeGreaterThanOrEqual(0); expect(f.y + f.H).toBeLessThanOrEqual(256); }); });
  it('圖案彼此相連時拒絕，不硬切', () => { expect(cut(raw(3, 2, 6, 1.2), 6, 3, 2).bad.length).toBeGreaterThan(0); });
  it('缺少影格時回報', () => { expect(cut(raw(3, 2, 4), 6, 3, 2).bad.join()).toContain('空的'); });
  it('暫停使用的動作都有待機圖可代替', () => { for (const k of hold as string[]) { expect(BY_KEY.has(k), k).toBe(true); expect((hold as string[]).includes(k.replace(/_[^_]+$/, '_idle'))).toBe(false); } });
});
