import { describe, expect, it } from 'vitest'; import { ARC_COVER, FIELD_FIT, NUDGE, VEIL } from '../../src/data/vfx/fit'; import { BY_KEY } from '../../src/art/catalog';
describe('特效接入校正', () => {
  it('校正表只引用存在的資源', () => { for (const k of [ARC_COVER, FIELD_FIT, NUDGE, VEIL].flatMap(Object.keys)) expect(BY_KEY.has(k), k).toBe(true); });
  it('逐格對位涵蓋每一格，且幅度有限', () => { for (const [k, v] of Object.entries(NUDGE)) { expect(v.length, k).toBe(BY_KEY.get(k)!.frames); for (const q of v.flat()) expect(Math.abs(q), k).toBeLessThan(0.3); } });
});
