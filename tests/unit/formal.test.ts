import { describe, expect, it } from 'vitest';
import { BY_KEY, CATALOG } from '../../src/art/catalog';
import { sheetError } from '../../src/art/registry';
import { artScale, texBytes, vfxScale } from '../../src/art/budget';
import { noInput } from '../../src/core/types';
import { Session } from '../../src/core/Session';
import { CHAR_IDS, type CharId } from '../../src/data/characters';
import { DEFS, fx } from '../../src/data/vfx/common';
import { PAL } from '../../src/data/vfx/common';
import { coverAt, exposure, FramePool, resolveLights, LIGHT_MAX } from '../../src/vfx/FrameBudget';
import { apply, arcMatrix, chargeFrame, decompose, playMode, ribbon, sheetFrame } from '../../src/vfx/SheetAnim';
import { requiredVfx } from '../../src/vfx/deps';
import { VfxManager } from '../../src/vfx/VfxManager';
import { place, zoomScale, type Box } from '../../src/scenes/textLayout';
import { sanitize } from '../../src/systems/settings';
import { audit } from '../../scripts/vfx-audit';
import { budget, LIMIT } from '../../scripts/texture-budget';

describe('每幀物件池', () => {
  const mk = () => new FramePool(() => ({ v: false, k: '' }), (o) => { o.v = false; });
  it('先借用的物件不會被後面的繪製蓋掉；沒用到的才隱藏', () => { const p = mk(); p.begin(); const a = p.take()!; a.v = true; a.k = '雷射'; const b = p.take()!; b.v = true; b.k = '攻擊'; p.end(); expect([a.k, a.v, b.k, b.v]).toEqual(['雷射', true, '攻擊', true]); expect(a).not.toBe(b); p.begin(); p.take()!.k = '雷射'; p.end(); expect(a.v).toBe(true); expect(b.v).toBe(false); });
  it('幀外借用會被拒絕並計數', () => { const p = mk(); expect(p.take()).toBeNull(); p.begin(); p.take(); p.end(); expect(p.take()).toBeNull(); expect(p.stray).toBe(2); });
  it('長時間反覆使用不會增加物件', () => { const p = mk(); for (let i = 0; i < 500; i++) { p.begin(); for (let k = 0; k < (i % 7) + 1; k++) p.take(); p.end(); } expect(p.all.length).toBe(7); });
});
describe('亮度預算', () => {
  const l = (x: number, a: number, pri = 1, r = 60) => ({ x, y: 0, r, c: 1, a, pri });
  it('同一處的光取較亮者而非相加，且不超過上限', () => { const r = resolveLights([l(0, 0.4), l(3, 0.4), l(5, 0.4), l(2, 0.4)], 26); expect(r.length).toBe(1); expect(r[0].a).toBeLessThanOrEqual(LIGHT_MAX); expect(resolveLights([l(0, 3)], 5)[0].a).toBeLessThanOrEqual(LIGHT_MAX); });
  it('低畫質燈數不足時保留重要的光', () => { const q = [l(0, 0.5, 0), l(400, 0.5, 0), l(800, 0.2, 3), l(1200, 0.5, 0)]; expect(resolveLights(q, 2).some((k) => k.x === 800)).toBe(true); });
  it('多層亮核疊加會壓低次要特效，主要的不變', () => { const q = Array.from({ length: 8 }, (_, i) => ({ x: i * 2, y: 0, r: 40, w: 1, pri: i === 3 ? 5 : 1 })), k = exposure(q); expect(k[3]).toBe(1); expect(k.reduce((a, b) => a + b, 0)).toBeLessThan(4.5); expect(Math.min(...k)).toBeGreaterThan(0.2); const far = exposure([q[0], { ...q[0], x: 900 }]); expect([...far]).toEqual([1, 1]); });
  it('遮蔽量：蓋在主角身上才計入', () => { const q = [{ x: 0, y: 0, r: 60, w: 1, pri: 1 }], k = exposure(q); expect(coverAt(q, k, 0, 0)).toBeGreaterThan(0.5); expect(coverAt(q, k, 300, 0)).toBe(0); });
});
describe('正式圖集播放模式', () => {
  const a = { frames: 8, peak: 5 }, run = (d: any, s: any = a, n = 60) => Array.from({ length: n }, (_, i) => sheetFrame(d, s, (i / n) * d.dur)), up = (r: number[]) => r.every((f, i) => !i || f >= r[i - 1]);
  it('windup：由第一格逐步到最亮格，不會直接跳到最亮', () => { const r = run({ shape: 'converge', pk: 0, dur: 0.5 }); expect(r[0]).toBe(0); expect(r[r.length - 1]).toBe(5); expect(up(r)).toBe(true); expect(new Set(r).size).toBe(6); expect(r.indexOf(5)).toBeGreaterThan(40); });
  it('attack：判定當下正好是最亮格，之後才消散', () => { const d = { shape: 'arc' as const, pk: 0.05, dur: 0.3 }; expect(sheetFrame(d, a, 0)).toBe(0); expect(sheetFrame(d, a, 0.05)).toBe(5); expect(sheetFrame(d, a, 0.049)).toBeLessThan(5); expect(sheetFrame(d, a, 0.299)).toBe(7); });
  it('impact 由最亮格開始；release 先衝到最亮；hold 停住；decay 只播消散；loop 循環', () => { const d = { shape: 'ring' as const, pk: 0, dur: 0.4 }; expect(run({ ...d, play: 'impact' })[0]).toBe(5); const r = run({ ...d, play: 'release' }); expect(r[0]).toBe(0); expect(r.slice(0, 18)).toContain(5); expect(r.at(-1)).toBe(7); expect(new Set(run({ ...d, play: 'hold' }))).toEqual(new Set([5])); expect(Math.min(...run({ ...d, play: 'decay' }))).toBe(6); expect(new Set(run(d, { frames: 4, loop: true, fps: 20 })).size).toBe(4); expect(playMode(d, { frames: 4, loop: true })).toBe('loop'); });
  it('持續蓄力：依比例前進，蓄滿停在最亮', () => { const r = [0, 0.3, 0.6, 0.99].map((f) => chargeFrame(a, f, 0)); expect(r[0]).toBe(0); expect(up(r)).toBe(true); expect([4, 5]).toContain(chargeFrame(a, 1, 0.2)); });
  it('所有特效定義：最亮格一定會出現，判定誤差不超過一格（1/60 秒）', () => { expect(DEFS.length).toBeGreaterThan(150); const r = audit(); expect(r.warn).toEqual([]); expect(r.unused).toEqual([]); });
  it('角色蓄力圖都不會從最亮格開始', () => { for (const d of DEFS) { if (d.shape !== 'converge' || !d.art || d.play) continue; const s = BY_KEY.get(d.art)!; expect(sheetFrame(d, s, 0), d.id).toBe(0); } });
});
describe('正式刀光變形', () => {
  const R = Math.PI / 180, art = [-125, 42, 1] as const, at = (m: any, deg: number) => apply(m, Math.cos(deg * R), Math.sin(deg * R) * art[2]), ang = (p: [number, number]) => Math.atan2(p[1], p[0]) / R;
  it('圖的起點與終點落在該招式的起訖角', () => { for (const [a0, a1] of [[-125, 42], [60, -70], [-80, 60], [100, -40]]) { const m = arcMatrix({ a0: a0 * R, a1: a1 * R, ry: 1 }, 0, 1, 1, art); expect(Math.abs(ang(at(m, -125)) - a0)).toBeLessThan(1); expect(Math.abs(ang(at(m, 42)) - a1)).toBeLessThan(1); } });
  it('反向揮砍鏡射，不是把同一張圖原樣播放', () => { const f = arcMatrix({ a0: -100 * R, a1: 50 * R }, 0, 1, 1, art), b = arcMatrix({ a0: 50 * R, a1: -100 * R }, 0, 1, 1, art), det = (m: any) => m[0] * m[3] - m[1] * m[2]; expect(det(f)).toBeGreaterThan(0); expect(det(b)).toBeLessThan(0); });
  it('左右與重力翻轉互為鏡像；旋轉角生效', () => { const d = { a0: -100 * R, a1: 50 * R, ry: 0.7 }, r = arcMatrix(d, 0.3, 1, 1, art), l = arcMatrix(d, 0.3, -1, 1, art), u = arcMatrix(d, 0.3, 1, -1, art), p = at(r, 0); expect(at(l, 0)[0]).toBeCloseTo(-p[0]); expect(at(l, 0)[1]).toBeCloseTo(p[1]); expect(at(u, 0)[1]).toBeCloseTo(-p[1]); expect(at(arcMatrix(d, 0.9, 1, 1, art), 0)[1]).not.toBeCloseTo(p[1]); });
  it('兩層旋轉縮放可還原任意變形', () => { for (let i = 0; i < 40; i++) { const m = arcMatrix({ a0: (-170 + i * 7) * R, a1: (90 - i * 5) * R, ry: 0.3 + i * 0.02 }, i * 0.3, i % 2 ? 1 : -1, i % 3 ? 1 : -1, art), q = decompose(m), x = 0.7, y = -0.4, c1 = Math.cos(q.inner), s1 = Math.sin(q.inner), X = (x * c1 - y * s1) * q.sx, Y = (x * s1 + y * c1) * q.sy, c2 = Math.cos(q.outer), s2 = Math.sin(q.outer), p = apply(m, x, y); expect(X * c2 - Y * s2).toBeCloseTo(p[0], 5); expect(X * s2 + Y * c2).toBeCloseTo(p[1], 5); } });
  it('艾莉亞連擊與亂舞的正式刀光各自朝不同方向', () => { const dirs = new Set(DEFS.filter((d) => d.shape === 'arc' && d.art?.startsWith('fx_aria')).map((d) => { const m = arcMatrix(d, (d.rot as number) ?? 0, 1, 1, BY_KEY.get(d.art!)!.arc!); return Math.round(Math.atan2(m[2], m[0]) * 20) + ':' + Math.sign(m[0] * m[3] - m[1] * m[2]); })); expect(dirs.size).toBeGreaterThan(5); });
  it('每張劍弧圖都標示起訖角，並寫入目錄', () => { for (const d of DEFS) if (d.shape === 'arc' && d.art && BY_KEY.get(d.art)?.who) expect(BY_KEY.get(d.art)!.arc, d.art).toBeTruthy(); });
});
describe('拖尾', () => {
  it('曲線保留：中段不會被拉成直線；尾端收細且變淡', () => { const xs = Array.from({ length: 20 }, (_, i) => i * 12), ys = xs.map((x) => Math.sin(x / 70) * 60), r = ribbon(xs, ys, 0, 20, 30); expect(r.n).toBe(20); const mid = (r.v[10 * 4 + 1] + r.v[10 * 4 + 3]) / 2; expect(Math.abs(mid - ys[10])).toBeLessThan(0.01); const w = (i: number) => Math.hypot(r.v[i * 4] - r.v[i * 4 + 2], r.v[i * 4 + 1] - r.v[i * 4 + 3]); expect(w(0)).toBeLessThan(w(18) * 0.3); expect(r.a[0]).toBeLessThan(0.05); expect(r.u.slice(0, r.n).every((u, i) => !i || u > r.u[i - 1])).toBe(true); });
  it('瞬間跳躍會截斷；急轉不產生過大的三角形', () => { const r = ribbon([0, 10, 20, 600, 610, 620], [0, 0, 0, 0, 0, 0], 0, 6, 20); expect(r.n).toBe(3); expect(r.v[0]).toBeGreaterThan(590); const q = ribbon([0, 30, 60, 30, 0], [0, 0, 0, 1, 1], 0, 5, 20); for (let i = 0; i < q.n * 2; i++) expect(Math.hypot(q.v[i * 2] - 30, q.v[i * 2 + 1])).toBeLessThan(60); });
});
const fight = (c: CharId, act: (w: any) => void, per: number, n: number, after?: (m: VfxManager, w: any) => void) => {
  const w = Session.start(c, 'adventure').world; w.def = { ...w.def, triggers: [] }; for (let i = 0; i < 30; i++) w.update(noInput()); w.modal = null; w.events.length = 0; w.enemies.length = 0; w.profile.ep = 100; const m = new VfxManager(); m.bind(w); m.log = []; act(w);
  /* per：每次繪製推進的模擬步數（60/per FPS）；小於 1 代表畫面比模擬快 */ for (let k = 0; k < n / per; k++) { if (per >= 1 || k % Math.round(1 / per) === 0) for (let j = 0; j < Math.max(1, per); j++) { w.update(noInput()); m.simStep(); } for (const e of w.events) m.handle(e); w.events.length = 0; m.update(per / 60); after?.(m, w); } return { w, m };
};
describe('畫面更新率與時間同步', () => {
  const RATES = [[120, 0.5], [60, 1], [30, 2], [15, 4]] as const;
  for (const c of CHAR_IDS) it(`${c}：15／30／60／120 FPS 的特效時間軸一致`, () => { const ref = new Map<string, string>(); for (const [fps, per] of RATES) { for (const [k, go] of [['heavy', (w: any) => w.player.start(w.player.def.heavy, 'heavy')], ['combo0', (w: any) => w.player.start(w.player.def.combo[0], 'combo0')], ['skill0', (w: any) => w.player.cast(0)]] as const) { const { m } = fight(c, go, per, 48), s = m.log!.map((q) => `${q.stage}:${q.id}`).sort().join(); if (!ref.has(k)) ref.set(k, s); else expect(s, `${fps} ${k}`).toBe(ref.get(k)); } } });
  it('一次推進多步時，特效已經過的時間等於實際落後的時間', () => { const lag: number[] = []; for (const [, per] of RATES) { const { m } = fight('rayne', (w) => w.player.start(w.player.def.heavy, 'heavy'), per, 24); const f = m.fx.all.slice(0, m.fx.n).find((q) => q.def.id === 'fx_rayne_heavy'); lag.push(f ? f.t : -1); } expect(lag.every((t) => t > 0)).toBe(true); for (const t of lag) expect(Math.abs(t - lag[1])).toBeLessThan(0.0005); });
  it('追蹤彈拖尾：長度與形狀不受更新率影響', () => { const o = RATES.map(([, per]) => { let best: number[] = []; fight('kairo', (w) => w.player.cast(1), per, 36, (m) => { const t = m.trails.pool.all.slice(0, m.trails.pool.n).find((q) => q.kind === 'orb' || q.kind === 'rail' || q.kind === 'bolt'); if (t && t.n > 3 && !best.length && Math.abs(t.age - 0.2) < 0.034) best = [t.age, t.n, Math.hypot(t.xs[t.n - 1] - t.xs[0], t.ys[t.n - 1] - t.ys[0])]; }); return best; }); for (const q of o) { expect(q.length).toBe(3); expect(Math.abs(q[1] - q[0] * 60)).toBeLessThan(2.6); } });
  it('慢動作：事件帶有當步實際推進的時間，時間軸不提前', () => { const w = Session.start('rayne', 'adventure').world; w.def = { ...w.def, triggers: [] }; for (let i = 0; i < 30; i++) w.update(noInput()); w.modal = null; w.events.length = 0; w.slowT = 1; w.slowK = 0.25; w.update(noInput()); expect(w.stepDt).toBeCloseTo(1 / 240, 4); w.emit({ t: 'test' } as any); expect(w.events.at(-1)!.dt).toBeCloseTo(1 / 240, 4); });
  it('暫停（不推進模擬）時，特效與粒子都不前進', () => { const { m, w } = fight('rayne', (w) => w.player.start(w.player.def.heavy, 'heavy'), 1, 20), s = () => JSON.stringify([m.fx.all.slice(0, m.fx.n).map((f) => f.t), m.parts.all.slice(0, m.parts.n).map((p) => [p.x, p.y, p.l])]), a = s(); void w; for (let i = 0; i < 30; i++) m.update(0); expect(s()).toBe(a); });
  it('粒子在不同更新率下落點一致', () => { const end = RATES.map(([, per]) => { const m = new VfxManager(), w = Session.start('rayne', 'adventure').world; m.bind(w); m.burst({ k: 'debris', n: 1, v: 200, l: 1, r: 3, c: 1, a: -1, spread: 0 } as any, 0, 0); const p = m.parts.all[0]; p.vx = 120; p.vy = -200; for (let i = 0; i < 24 / per; i++) { w.time += per / 60; m.update(per / 60); } return [p.x, p.y]; }); for (const q of end) { expect(Math.abs(q[0] - end[1][0])).toBeLessThan(3); expect(Math.abs(q[1] - end[1][1])).toBeLessThan(4); } });
  it('離開世界後不再持有敵人與世界的參照', () => { const { m } = fight('aria', (w) => w.player.start(w.player.def.heavy, 'heavy'), 1, 10); m.spawn(fx('fx_impact_slash', 'star', PAL.aria, 0.3, {}), 0, 0, { foe: {} as any }); m.clear(); expect(m.w).toBeNull(); expect(m.fx.all.every((f) => !f.foe)).toBe(true); expect(m.fx.n + m.parts.n).toBe(0); });
  it('連續命中同一目標時逐次降低亮度，停手後恢復', () => { const m = new VfxManager(), w = Session.start('kairo', 'adventure').world; m.bind(w); const r = Array.from({ length: 6 }, () => m.hotness(3)); expect(r[0]).toBe(1); expect(r[5]).toBeLessThan(0.6); w.time += 1; expect(m.hotness(3)).toBe(1); });
});
describe('資源依賴與載入檢查', () => {
  it('跨角色與跨守衛引用都會解析到', () => { const q = (c: CharId, kinds: string[]) => requiredVfx({ char: c, kinds, theme: 'landing' }); /* 諾瓦使用自己的能量屏障，其餘角色用道具時借用通用裝甲護盾 */ for (const c of CHAR_IDS) expect(q(c, []).has(c === 'nova' ? 'fx_nova_barrier' : 'fx_rayne_shield'), c).toBe(true); expect(q('rayne', ['b2']).has('fx_nova_glitch')).toBe(true); expect(q('rayne', ['b1']).has('fx_env_fire')).toBe(true); expect(q('kairo', ['b3']).has('fx_b3_spore')).toBe(true); expect(q('aria', ['b6']).has('fx_b6_rift')).toBe(true); expect(q('rayne', []).has('fx_nova_emp')).toBe(false); });
  it('每個招式定義引用的圖都在該角色的清單內，並附使用來源', () => { for (const c of CHAR_IDS) { const r = requiredVfx({ char: c, kinds: [], theme: 'landing' }); for (const a of CATALOG) if (a.type === 'vfx' && a.who === c) expect(r.has(a.key), a.key).toBe(true); expect([...r.values()].every((v) => v.length > 0)).toBe(true); } });
  it('尺寸或影格不符時回報原因', () => { const a = { w: 256, h: 256, frames: 8, cols: 4 }; expect(sheetError(a, 1024, 512)).toBeNull(); expect(sheetError(a, 512, 256)).toBeNull(); expect(sheetError(a, 1023, 512)).toContain('無法切成'); expect(sheetError(a, 2048, 512)).toContain('比例不符'); expect(sheetError(a, 0, 0)).toBeTruthy(); });
  it('低畫質的角色、背景也減半，介面圖與圖塊不縮；高、中畫質的角色維持原尺寸', () => { for (const a of CATALOG) { expect(artScale(a, 'high'), a.key).toBe(1); if (a.type === 'sheet' || a.type === 'bg') { expect(artScale(a, 'mid'), a.key).toBe(1); expect(artScale(a, 'low'), a.key).toBe(0.5); expect(a.w % 2 + a.h % 2, a.key).toBe(0); } if (a.type === 'tiles' || a.type === 'image') expect(artScale(a, 'low'), a.key).toBe(1); } });
  it('中低畫質縮小圖集；高畫質維持原尺寸', () => { const a = BY_KEY.get('fx_rayne_heavy')!; expect(vfxScale(a, 'high')).toBe(1); expect(texBytes(a, 'low')).toBe(texBytes(a) / 4); expect(vfxScale({ type: 'sheet', w: 999, h: 999 }, 'low')).toBe(1); });
});
describe('記憶體預算', () => { it('599 張全部完成後，每關、每角色、每種畫質都在上限內；單張不超過 4096', () => { for (const t of ['high', 'mid', 'low'] as const) for (let l = 1; l <= 8; l++) for (const c of CHAR_IDS) { const b = budget(l, c, t, true); expect(b.total, `${t} 第 ${l} 關 ${c}`).toBeLessThan(LIMIT[t]); expect(b.big).toBeLessThanOrEqual(4096); } }); });
describe('浮動文字', () => {
  it('不同目標同時受擊：數字互不重疊', () => { const live: Box[] = []; for (let i = 0; i < 9; i++) { const b = { x: (i % 3) * 14, y: 0, w: 34, h: 18 }, p = place(live, b, i % 2 ? 1 : -1); live.push({ ...b, x: p.x, y: p.y }); } for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) expect(Math.abs(live[i].x - live[j].x) * 2 >= 34 * 1.8 || Math.abs(live[i].y - live[j].y) * 2 >= 18 * 1.75).toBe(true); });
  it('鏡頭拉遠時放大、拉近時縮小，畫面上大小一致', () => { expect(zoomScale(720, 600) / 720).toBeCloseTo(zoomScale(540, 600) / 540); });
  it('設定：舊存檔沿用預設，新選項可保存', () => { expect(sanitize({}).castName).toBe('first'); expect(sanitize({ castName: 'x' }).castName).toBe('first'); expect(sanitize({ castName: 'off', dmgText: 'sum', zoom: 'closest' })).toMatchObject({ castName: 'off', dmgText: 'sum', zoom: 'closest' }); expect(sanitize({ dmgText: 'lite' }).dmgText).toBe('lite'); });
});
