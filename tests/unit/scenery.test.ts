import { describe, expect, it } from 'vitest';
import { SCENERY } from '../../src/data/parallax';
import { THEMES } from '../../src/art/catalog';
import { motes, streak, visible } from '../../src/systems/scenery';
describe('多層視差與環境動態', () => {
  const all = Object.entries(SCENERY);
  it('八個主題各有七層，由遠到近視差遞增', () => { expect(Object.keys(SCENERY).sort()).toEqual(Object.keys(THEMES).sort()); for (const [k, s] of all) { expect(s.layers.length, k).toBe(7); const f = s.layers.filter((l) => l.kind !== 'haze').map((l) => l.f); expect(f, k).toEqual([...f].sort((a, b) => a - b)); expect(s.layers.filter((l) => l.kind === 'art').map((l) => l.art)).toEqual([0, 1, 2]); } });
  it('各主題的動態互不相同', () => { expect(new Set(all.map(([, s]) => JSON.stringify(s.layers.map((l) => l.mote)))).size).toBe(8); });
  it('畫質越低顯示的層越少，但一定保留遠景與中景', () => { for (const [, s] of all) { const n = (['low', 'mid', 'high'] as const).map((t) => s.layers.filter((l) => visible(l, t)).length); expect(n[0]).toBeLessThan(n[1]); expect(n[1]).toBeLessThan(n[2]); expect(visible(s.layers[0], 'low') && visible(s.layers[2], 'low')).toBe(true); expect(visible({ ...s.layers[0], on: false }, 'high')).toBe(false); } });
  it('微粒為時間的純函數：同一時間結果相同、永遠在範圍內、邊緣淡出不跳動', () => { for (const [, s] of all) for (const l of s.layers) if (l.mote) { const a = motes(l.mote, l.f, l.fy, 12.3, { x: 5000, y: 600 }, 1280, 720); expect(motes(l.mote, l.f, l.fy, 12.3, { x: 5000, y: 600 }, 1280, 720)).toEqual(a); expect(motes(l.mote, l.f, l.fy, 1, { x: 0, y: 0 }, 1280, 720, 0.5).length).toBe(Math.round(l.mote.n * 0.5)); for (let t = 0; t < 40; t += 1.7) for (const q of motes(l.mote, l.f, l.fy, t, { x: t * 900, y: 500 }, 1280, 720)) { expect(q.x).toBeGreaterThanOrEqual(-40); expect(q.x).toBeLessThanOrEqual(1320); expect(q.a).toBeGreaterThanOrEqual(0); expect(q.a).toBeLessThanOrEqual(1); if (q.x < -39 || q.x > 1319) expect(q.a).toBeLessThan(0.05); } } });
  it('偶發光痕只占少數時間且淡入淡出', () => { for (const [, s] of all) if (s.streak) { let on = 0; for (let t = 0; t < s.streak.every * 3; t += 0.05) { const q = streak(s.streak, t, 1280, 720); if (q) { on++; expect(q.a).toBeLessThanOrEqual(1); } } expect(on / (s.streak.every * 60)).toBeLessThan(0.35); expect(streak(s.streak, 0.001, 1280, 720)!.a).toBeLessThan(0.05); } });
});
