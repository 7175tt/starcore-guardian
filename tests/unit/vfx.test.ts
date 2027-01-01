import { describe, expect, it } from 'vitest';
import { World } from '../../src/core/World';
import { noInput, type GameEvent } from '../../src/core/types';
import { CHARACTERS, CHAR_IDS, type CharId } from '../../src/data/characters';
import { CHAR_VFX, moveClass } from '../../src/data/vfx';
import { BOSSES } from '../../src/data/enemies/bosses';
import { ENEMIES } from '../../src/data/enemies';
import { BOSS_VFX } from '../../src/data/vfx/bosses';
import { FOE_VFX } from '../../src/data/vfx/enemies';
import { VfxManager } from '../../src/vfx/VfxManager';
import { VfxPool } from '../../src/vfx/VfxPool';
import { anchorAt, makePose } from '../../src/vfx/WeaponAnchors';
import { frameAt, intensity, planMove } from '../../src/vfx/VfxTimeline';
import { DT } from '../../src/config/constants';
import { Session } from '../../src/core/Session';
import { newProfile } from '../../src/systems/profile';
import { BOSS_FACE } from '../../src/data/readability';

const makeWorld = (c: CharId) => { const w = Session.start(c, 'adventure').world; w.def = { ...w.def, triggers: [] }; for (let i = 0; i < 30; i++) w.update(noInput()); w.modal = null; w.events.length = 0; return w; };

const moves = (id: CharId) => { const c = CHARACTERS[id]; return [...c.combo.map((m, i) => ['combo' + i, m] as const), ['heavy', c.heavy] as const, ['charged', c.charged] as const, ['air', c.air] as const, ...c.skills.map((s, i) => ['skill' + i, s.move] as const)]; };
/** 逐格推進模擬與特效，收集事件 */
function rig(id: CharId, foes = 0) {
  const w: World = makeWorld(id); const v = new VfxManager(); v.bind(w); v.log = []; const P = w.player; w.enemies.length = 0; const ev: GameEvent[] = [];
  for (let i = 0; i < foes; i++) { const e = w.spawn({ kind: 'lmech', x: P.b.x + 70 + i * 12, y: P.b.y }); e.hp = e.maxHp = 1e6; e.update = () => {}; }
  const step = (n = 1, each?: () => void) => { for (let i = 0; i < n; i++) { w.update(noInput()); for (const e of w.events.splice(0)) { ev.push(e); v.handle(e); } const q = v.pose; q.key = `${id}_idle`; q.x = P.b.x; q.y = P.b.y; q.dir = P.dir; q.g = P.b.g; v.update(DT); each?.(); } };
  step(3); v.log.length = 0; ev.length = 0; return { w, v, P, ev, step, act: (kind: string) => { const m = moves(id).find(([k]) => k === kind)![1]; (P as any).start(m, kind); /* 實際操作時出招發生在該格更新之內，計時已前進一格 */ for (const e of w.events) if (e.t === 'move') e.at = w.time + DT; return m; } };
}
describe('特效與傷害判定同步', () => {
  for (const id of CHAR_IDS) it(`${CHARACTERS[id].name}：每段攻擊最亮時刻與判定相差不超過一個模擬影格`, () => {
    for (const [kind, m] of moves(id)) { const cues = planMove(m, CHAR_VFX[id][kind]).filter((c) => c.i !== undefined); if (cues.length) m.hits.forEach((h, i) => { const q = cues.filter((c) => c.i === i); expect(q.length, `${kind} 第 ${i + 1} 段`).toBeGreaterThan(0); for (const c of q) { expect(Math.abs(c.t + c.def.pk - h.t)).toBeLessThanOrEqual(DT + 1e-9); expect(intensity(c.def, h.t - c.t)).toBeGreaterThan(0.95); } }); }
  });
  for (const id of CHAR_IDS) it(`${CHARACTERS[id].name}：實際執行時，判定當格的特效接近最亮`, () => {
    for (const [kind, m] of moves(id)) { if (!CHAR_VFX[id][kind].hits || kind === 'air') continue; const r = rig(id); r.act(kind); let n = 0; r.step(Math.ceil(m.dur * 60) + 4, () => { for (const e of r.ev.splice(0)) if (e.t === 'release') { n++; let best = 0; for (let i = 0; i < r.v.fx.n; i++) { const f = r.v.fx.all[i]; if (f.i === e.i && f.seq === e.seq) best = Math.max(best, intensity(f.def, f.t)); } expect(best, `${kind} 第 ${e.i + 1} 段`).toBeGreaterThan(0.75); } }); expect(n, kind).toBe(m.hits.length); }
  });
  it('傷害發生時，動作必定播到指定的命中影格', () => { for (const id of CHAR_IDS) for (const [kind, m] of moves(id)) { const v = CHAR_VFX[id][kind]; if (!v.hit || v.spin) continue; m.hits.forEach((h, i) => expect(frameAt(7, h.t, m.dur, m.hits.map((q) => q.t), v), `${id} ${kind}`).toBe(Math.min(6, v.hit![m.hits.length > 1 && v.hit!.length > 1 ? Math.min(i, v.hit!.length - 1) : 0]))); } });
});
describe('多段與多目標', () => {
  it('艾莉亞六連擊揮出六次不同的刀光', () => { const r = rig('aria'); const m = r.act('skill0'); r.step(Math.ceil(m.dur * 60) + 4); const l = r.v.log!.filter((c) => c.i !== undefined); expect(new Set(l.map((c) => c.i)).size).toBe(6); const H = CHAR_VFX.aria.skill0.hits!; expect(new Set(H.map((h) => `${h[0].a0}/${h[0].a1}`)).size).toBe(6); });
  it('凱洛五連射有五次槍口火光', () => { const r = rig('kairo'); const m = r.act('skill0'); r.step(Math.ceil(m.dur * 60) + 4); expect(r.v.log!.filter((c) => c.id.includes('muzzle')).length).toBe(5); });
  it('一次揮擊命中三名敵人：揮擊只發一次，每名敵人各有命中', () => { const r = rig('rayne', 3); r.act('heavy'); r.step(60); expect(r.ev.filter((e) => e.t === 'release').length).toBe(1); expect(new Set(r.ev.filter((e) => e.t === 'hit').map((e) => e.id)).size).toBe(3); expect(r.v.log!.filter((c) => c.stage === 'release' && c.i === 0 && c.id === 'fx_rayne_heavy').length).toBe(1); });
  it('落空時沒有命中事件與命中音效', () => { const r = rig('rayne'); r.act('heavy'); r.step(60); expect(r.ev.some((e) => e.t === 'hit')).toBe(false); expect(r.ev.some((e) => e.t === 'sfx' && /hit|crit|clang/.test(e.id))).toBe(false); });
  it('命中點落在敵人身上', () => { const r = rig('rayne', 1); const e = r.w.enemies[0]; r.act('combo0'); let n = 0; r.step(40, () => { for (const q of r.ev.splice(0)) if (q.t === 'hit') { n++; expect(Math.abs(q.x! - e.b.x)).toBeLessThanOrEqual(e.b.w / 2 + 12); expect(q.y).toBeGreaterThanOrEqual(e.b.y - e.b.h - 4); expect(q.y).toBeLessThanOrEqual(e.b.y + 4); } }); expect(n).toBe(1); });
});
describe('輔助技能', () => { it('護盾、殘影、無人機、陷阱、屏障、突進都不屬於揮擊，也沒有刀光', () => { for (const [id, k, cls] of [['rayne', 2, 'guard'], ['aria', 3, 'buff'], ['nova', 1, 'summon'], ['kairo', 3, 'deploy'], ['nova', 3, 'guard'], ['aria', 1, 'teleport']] as const) { expect(moveClass(CHARACTERS[id].skills[k].move)).toBe(cls); const v = CHAR_VFX[id]['skill' + k]; for (const d of [...(v.wind ?? []), ...(v.hits ?? []).flat(), ...(v.end ?? [])]) expect(['arc', 'cut', 'claw']).not.toContain(d.shape); } }); });
describe('中斷與生命週期', () => {
  it('判定前被打斷：未發生的刀光全部取消', () => { const r = rig('rayne'); r.act('heavy'); r.step(13); expect(r.v.fx.n).toBeGreaterThan(0); r.P.move = null; r.step(1); for (let i = 0; i < r.v.fx.n; i++) expect(r.v.fx.all[i].seq).toBe(-1); r.step(40); expect(r.v.log!.some((c) => c.id === 'fx_rayne_heavy' && c.stage === 'residual')).toBe(false); });
  it('停頓時特效凍結，慢動作時依比例推進', () => { const r = rig('rayne', 1); r.act('heavy'); while (r.w.stop === 0) r.step(1); const t = r.w.time, a = Array.from({ length: r.v.fx.n }, (_, i) => r.v.fx.all[i].t); expect(a.length).toBeGreaterThan(0); r.step(2); expect(r.w.time).toBe(t); expect(Array.from({ length: a.length }, (_, i) => r.v.fx.all[i].t)).toEqual(a); const q = rig('aria'); q.w.slowmo(1, 0.25); q.act('combo0'); const t0 = q.w.time; q.step(8); expect(q.w.time - t0).toBeCloseTo(8 * DT * 0.25, 5); });
  it('換關重生會清空特效、粒子與拖尾', () => { const r = rig('kairo'); r.act('skill1'); r.step(30); expect(r.v.trails.pool.n + r.v.parts.n + r.v.fx.n).toBeGreaterThan(0); r.v.bind(makeWorld('kairo')); expect([r.v.trails.pool.n, r.v.parts.n, r.v.fx.n]).toEqual([0, 0, 0]); });
  it('投射物消失後拖尾會收尾並歸還', () => { const r = rig('kairo'); r.act('combo0'); r.step(20); expect(r.v.trails.pool.n).toBeGreaterThan(0); r.w.shots.length = 0; r.step(40); expect(r.v.trails.pool.n).toBe(0); });
  it('物件池不會超過上限，滿載時優先保留重要特效', () => { const p = new VfxPool(3, () => ({})); for (let i = 0; i < 5; i++) p.take(); expect([p.n, p.all.length, p.dropped]).toEqual([3, 3, 2]); p.free(0); expect(p.take()).toBeTruthy(); const r = rig('rayne'); const d = CHAR_VFX.rayne.skill3.hits![0][0]; for (let i = 0; i < 400; i++) r.v.spawn(CHAR_VFX.rayne.combo0.hits![0][0], 0, 0); expect(r.v.fx.n).toBe(96); expect(r.v.spawn(d, 0, 0)).toBeTruthy(); expect(r.v.fx.n).toBe(96); });
  it('護盾受擊有漣漪，歸零時破碎', () => { const r = rig('rayne'); r.P.shield = r.P.shieldMax = 50; r.P.inv = 0; r.P.dodgeAge = 9; r.P.hit(20, r.P.b.x + 50); r.step(1); expect(r.ev.some((e) => e.t === 'fx' && e.id === 'shieldHit')).toBe(true); r.P.inv = 0; r.P.dodgeAge = 9; r.P.hit(400, r.P.b.x + 50); r.step(1); expect(r.ev.some((e) => e.t === 'fx' && e.id === 'shieldBreak')).toBe(true); });
  it('低畫質仍保留攻擊主體，只省略次要效果', () => { for (const id of CHAR_IDS) for (const [k] of moves(id)) for (const h of CHAR_VFX[id][k].hits ?? []) expect(h.some((d) => !d.minor), `${id} ${k}`).toBe(true); const r = rig('rayne'); r.v.tier = 'low'; r.act('heavy'); r.step(18); expect(r.v.fx.n).toBeGreaterThan(0); });
});
describe('掛點', () => { it('左右翻轉與重力反轉時對稱', () => { const p = makePose(); Object.assign(p, { key: 'rayne_attack1', f: 4, x: 100, y: 200 }); const a = anchorAt(p, 'tip'), c = anchorAt(p, 'chest'); p.dir = -1; const b = anchorAt(p, 'tip'); expect(b.x - 100).toBeCloseTo(100 - a.x); expect(b.y).toBeCloseTo(a.y); p.dir = 1; p.g = -1; const g = anchorAt(p, 'tip'); expect(g.x).toBeCloseTo(a.x); expect(g.y - 200).toBeCloseTo(200 - a.y); expect(anchorAt(p, 'chest').y - 200).toBeCloseTo(200 - c.y); }); });
describe('敵人與守衛設定', () => {
  it('每種敵人與守衛都有材質、配色與核心；守衛主題互不相同', () => { for (const k of Object.keys(ENEMIES)) expect(FOE_VFX[k as keyof typeof FOE_VFX], k).toBeTruthy(); for (const k of Object.keys(BOSSES)) expect(BOSS_VFX[k], k).toBeTruthy(); expect(new Set(Object.values(BOSS_VFX).map((b) => b.aura)).size).toBe(8); expect(new Set(Object.values(BOSS_VFX).map((b) => b.death)).size).toBe(8); });
  it('守衛的專屬演出都對應到實際存在的招式', () => { for (const [k, b] of Object.entries(BOSS_VFX)) { const ids = new Set(BOSSES[k].attacks.map((a) => a.id)); for (const s of Object.keys(b.sig)) expect(ids.has(s), `${k}.${s}（現有：${[...ids].join(',')}）`).toBe(true); } });
});
describe('命中亮度與守衛頭像', () => {
  it('連續命中同一目標逐次變暗且有下限，停手後恢復', () => { const r = new VfxManager(); const w = new Session(newProfile('aria', 'adventure')).world; r.w = w; const q = [0, 1, 2, 3, 4, 5, 6, 7].map(() => r.hotness(9)); expect(q[0]).toBe(1); for (let i = 1; i < q.length; i++) expect(q[i]).toBeLessThanOrEqual(q[i - 1]); expect(Math.min(...q)).toBeCloseTo(0.42); expect(r.hotness(10)).toBe(1); w.time += 0.6; expect(r.hotness(9)).toBe(1); });
  it('每位守衛都有頭像範圍且不超出單格', () => { for (const k of Object.keys(BOSSES)) { const [x, y, s] = BOSS_FACE[k]; expect(x + s).toBeLessThanOrEqual(1); expect(y + s).toBeLessThanOrEqual(1); } });
});
