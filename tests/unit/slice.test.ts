import { describe, expect, it } from 'vitest';
import { lift } from '../../src/scenes/textLayout';
import { STATE_TEXT } from '../../src/data/readability';
import { sliceArt } from '../../src/art/slice';
import { BY_KEY, PLAYER_ANIMS } from '../../src/art/catalog';
describe('美術垂直切片', () => {
  const k = new Set(sliceArt('level1').map((a) => a.key));
  it('包含雷恩、第 1 關場景、守衛與介面所需', () => { for (const q of ['portrait_rayne', 'avatar_rayne', 'icon_rayne_s1', 'bg_landing_0', 'tiles_landing', 'b1_idle', 'prop_checkpoint', ...Object.keys(PLAYER_ANIMS).map((a) => 'rayne_' + a)]) if (BY_KEY.has(q)) expect(k, q).toContain(q); expect(k).toContain('rayne_idle'); });
  it('不含其他角色、其他關卡與其他守衛', () => { for (const q of k) expect(q).not.toMatch(/^(fx_|portrait_|avatar_|icon_)?(aria|kairo|nova)_|^(omega|b[2-8])_|^bg_(?!landing)|^tiles_(?!landing)|^fx_orb$|^prop_(drone|trap)$/); });
  it('未知切片會報錯', () => { expect(() => sliceArt('nope')).toThrow(/level1/); });
});
describe('狀態文字避讓', () => {
  const o = STATE_TEXT; it('附近有文字時往上錯開，夠遠時不動', () => { const b = (x: number, y: number) => ({ x, y, w: 40, h: 20 }); expect(lift([], 0, 0, o)).toBe(0); expect(lift([b(100, 0)], 0, 0, o)).toBe(0); expect(lift([b(0, 50)], 0, 0, o)).toBe(0); expect(lift([b(60, 10)], 0, 0, o)).toBe(-24); });
  it('同一位置連續產生時兩兩不重疊', () => { const l: { x: number; y: number; w: number; h: number }[] = []; for (let i = 0; i < 7; i++) l.push({ x: i * 7, y: lift(l, i * 7, 0, o, 120, 24), w: 120, h: 24 }); for (const a of l) for (const q of l) if (a !== q) expect(Math.abs(a.y - q.y)).toBeGreaterThanOrEqual(o.dy); });
});
