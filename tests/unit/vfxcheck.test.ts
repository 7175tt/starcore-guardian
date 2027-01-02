import { describe, expect, it } from 'vitest'; import { vfxIssues } from '../../scripts/vfx-check'; import { BY_KEY } from '../../src/art/catalog';
/** 每格畫一個實心色塊；x、y 為中心位置（佔單格比例） */
const sheet = (key: string, rgb: number[], at: (f: number) => [number, number] = () => [0.5, 0.5]) => { const a = BY_KEY.get(key)!, c = a.cols ?? a.frames, w = c * a.w, d = Buffer.alloc(w * a.h * Math.ceil(a.frames / c) * 4); for (let f = 0; f < a.frames; f++) { const [u, v] = at(f), X = Math.round(u * a.w), Y = Math.round(v * a.h); for (let y = Y - 8; y < Y + 8; y++) for (let x = X - 8; x < X + 8; x++) { const i = ((Math.floor(f / c) * a.h + y) * w + (f % c) * a.w + x) * 4; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255; } } return vfxIssues(a, d, w).join(); };
const PINK = [255, 60, 190], CYAN = [60, 190, 255], MINT = [60, 255, 180], VIOLET = [190, 70, 255];
describe('特效圖檢查', () => {
  it('艾莉亞必須是洋紅，諾瓦必須是薄荷綠', () => { expect(sheet('fx_slash_aria', PINK)).toBe(''); expect(sheet('fx_slash_aria', CYAN)).toContain('配色不符'); expect(sheet('fx_nova_wave', MINT)).toBe(''); expect(sheet('fx_nova_wave', VIOLET)).toContain('配色不符'); });
  it('尾跡必須朝右且各格垂直置中', () => { expect(sheet('fx_nova_pulse_trail', MINT, () => [0.75, 0.5])).toBe(''); expect(sheet('fx_nova_pulse_trail', MINT, () => [0.25, 0.5])).toContain('右側'); expect(sheet('fx_nova_pulse_trail', MINT, (f) => [0.75, f ? 0.5 : 0.2])).toContain('垂直置中'); });
  it('其他角色與共用特效不受配色限制', () => { expect(sheet('fx_slash_rayne', CYAN)).toBe(''); expect(sheet('fx_impact', VIOLET)).toBe(''); });
});
