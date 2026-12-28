import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { Session } from '../../src/core/Session';
import { noInput, type InputState } from '../../src/core/types';
import { COMBO, FEEL, RANK_AT, RANKS, type FeelKind } from '../../src/data/feedback';
import { Combo } from '../../src/systems/combo';
import { decode, encode } from '../../src/systems/save';
import { sanitize } from '../../src/systems/settings';
import { newProfile } from '../../src/systems/profile';
import { CHARACTERS, CHAR_IDS } from '../../src/data/characters';
import { COYOTE, BUFFER, TILE, T } from '../../src/config/constants';
import fit from '../../src/art/fit.json';
import { BY_KEY } from '../../src/art/catalog';

const start = (c: any = 'rayne', d: any = 'adventure') => { const s = Session.start(c, d), w = s.world; w.enemies.length = 0; w.def = { ...w.def, triggers: [] }; for (let i = 0; i < 30; i++) w.update(noInput()); w.modal = null; w.events.length = 0; return { s, w, p: w.player }; };
const step = (w: any, i: Partial<InputState> = {}, n = 1) => { for (let k = 0; k < n; k++) w.update({ ...noInput(), ...i }); };
const dummy = (w: any, dx = 60) => { const e = w.spawn({ kind: 'hmech', x: w.player.b.x + dx, y: w.player.b.y }); e.hp = e.maxHp = 1e6; e.update = () => {}; return e; };
const ms = (k: FeelKind) => (FEEL[k].stop * 1000) / 60;

describe('打擊停頓', () => {
  it('各級停頓落在設計範圍內', () => { const r: [FeelKind, number, number][] = [['normal', 30, 50], ['heavy', 55, 85], ['charged', 80, 110], ['crit', 50, 80], ['break', 100, 150]]; for (const [k, a, b] of r) { expect(ms(k), k).toBeGreaterThanOrEqual(a); expect(ms(k), k).toBeLessThanOrEqual(b); } expect(FEEL.light.stop).toBe(0); });
  it('連續命中不會讓畫面卡死：停頓佔比不超過三成', () => { const { w, p } = start('aria'); const e = dummy(w); let frozen = 0; const N = 240; for (let i = 0; i < N; i++) { if (i % 3 === 0) w.hurtEnemy(e, 1, { x: p.b.x, kb: 0, stun: 0, mv: 'combo0', seq: i }); if (w.stop > 0) frozen++; step(w); } expect(frozen / N).toBeLessThan(0.3); expect(frozen).toBeGreaterThan(0); });
  it('冷卻期間較重的打擊仍可停頓，較輕的不行', () => { const { w } = start(); w.hitstop(2); step(w, {}, 3); expect(w.stop).toBe(0); w.hitstop(2); expect(w.stop).toBe(0); w.hitstop(5); expect(w.stop).toBe(5); });
  it('無人機射擊不停頓', () => { const { w, p } = start('nova'); const e = dummy(w); w.hurtEnemy(e, 5, { x: p.b.x, kb: 0, stun: 0, skill: true, mv: 'drone' }); expect(w.stop).toBe(0); });
  it('停頓期間的點按在恢復後生效（跳躍、攻擊、重擊、閃避、選技能）', () => {
    const press = (i: Partial<InputState>, hold: Partial<InputState> = {}) => { const { w, p } = start(); step(w, hold); w.hitstop(8); step(w); step(w, i); step(w, {}, 5); expect(w.stop).toBeGreaterThan(0); step(w, {}, 3); return p; };
    expect(press({ jump: true }).b.vy).toBeLessThan(0); expect(press({ attack: true }).moveKind).toBe('combo0'); expect(press({ heavy: true }).moveKind).toBe('heavy'); expect(press({ dash: true }).dodgeT).toBeGreaterThan(0); expect(press({ sel: 2 }).sel).toBe(2);
    expect(press({ jump: true }, { jump: false }).b.ground).toBe(false);
  });
});
describe('輸入容錯', () => {
  it('離開平台後 100ms 內仍可起跳，之後不行', () => { expect(COYOTE).toBeCloseTo(0.1); const f = (n: number) => { const { w, p } = start(); p.b.y -= 300; p.b.ground = false; p.b.vy = 60; p.coyote = COYOTE; step(w, {}, n); step(w, { jump: true }); return p.b.vy < 0; }; expect(f(4)).toBe(true); expect(f(8)).toBe(false); });
  it('落地前按跳躍會在落地時起跳', () => { expect(BUFFER).toBeGreaterThanOrEqual(0.12); const { w, p } = start(); const y = p.b.y; p.b.y -= 30; p.b.ground = false; p.coyote = 0; p.b.vy = 300; step(w, { jump: true }); let up = false; for (let i = 0; i < 12; i++) { step(w, { jump: true }); if (p.b.vy < 0) up = true; } expect(up).toBe(true); expect(p.b.y).toBeLessThan(y); });
  it('出招中按重擊會在可取消時接上，不會被吃掉', () => { const { w, p } = start(); step(w, { attack: true }); step(w, {}, 6); step(w, { heavy: true }); const seen = new Set<string>(); for (let i = 0; i < 40; i++) { step(w); if (p.move) seen.add(p.moveKind); } expect([...seen]).toContain('heavy'); });
  it('普攻命中判定送出前不能以技能取消，送出後可以', () => { const { w, p } = start(); step(w, { attack: true }); step(w, { skill: true, sel: 0 }); expect(p.moveKind).toBe('combo0'); step(w, {}, 30); const b = start(); step(b.w, { attack: true }); step(b.w, {}, 9); expect(b.p.fired).toBe(1); step(b.w, { skill: true, sel: 0 }); expect(b.p.moveKind).toBe('skill0'); void p; });
  it('頭頂擦到角落會被推開，正中撞擊則照常落下', () => { const f = (off: number) => { const { w, p } = start(); const tx = Math.floor(p.b.x / TILE) + 1, ty = Math.floor((p.b.y - p.b.h) / TILE) - 1; for (let x = tx - 3; x <= tx + 3; x++) for (let y = ty - 5; y <= ty + 1; y++) w.setTile(x, y, T.EMPTY); w.setTile(tx, ty, T.SOLID); p.b.x = tx * TILE - p.b.w / 2 + off; const y0 = p.b.y; let top = y0; for (let i = 0; i < 40; i++) { step(w, { jump: true }); top = Math.min(top, p.b.y); } return y0 - top; }; expect(f(8)).toBeGreaterThan(f(24) + 40); });
  it('四名角色加速手感不同：艾莉亞最輕快、雷恩最沉重', () => { const a = CHAR_IDS.map((c) => CHARACTERS[c].accel); expect(new Set(a).size).toBe(4); expect(Math.max(...a)).toBe(CHARACTERS.aria.accel); expect(Math.min(...a)).toBe(CHARACTERS.rayne.accel); });
});
describe('連擊評級', () => {
  const fight = (mv: (i: number) => string, n = 24) => { const c = new Combo(); for (let i = 0; i < n; i++) { c.hit(mv(i), i, 'normal', false, false); c.tick(0.25); } return c; };
  it('多樣招式的評級高於重複同一招', () => { const same = fight(() => 'skill0'), mix = fight((i) => ['combo0', 'heavy', 'skill0', 'air', 'skill1', 'charged'][i % 6]); expect(mix.best).toBeGreaterThan(same.best + 1); });
  it('逾時中斷並結算；沒有擊敗敵人不給晶石', () => { const c = fight((i) => ['combo0', 'heavy', 'skill0'][i % 3]); let r = null; for (let i = 0; i < 300 && !r; i++) r = c.tick(1 / 60); expect(r).toMatchObject({ n: 24, crystals: 0 }); expect(c.n).toBe(0); });
  it('受擊依難度降低或中斷', () => { const f = (d: any) => { const c = fight((i) => 'm' + (i % 5)); const n = c.n; c.hurt(d); return c.n / n; }; expect(f('story')).toBeGreaterThan(f('adventure')); expect(f('adventure')).toBeGreaterThan(0); expect(f('guardian')).toBe(0); });
  it('實戰：命中累積、受傷減半、最佳紀錄寫入進度；不改變傷害', () => { const { s, w, p } = start(); const e = dummy(w); const dmg = (n: number) => { w.combo.n = n; w.combo.pts = n * 10; const c = p.d.crit; p.d.crit = 0; const h = e.hp; w.hurtEnemy(e, 10, { x: p.b.x, kb: 0, stun: 0, mv: 'combo0', seq: n }); p.d.crit = c; return h - e.hp; }; expect(dmg(0)).toBeCloseTo(dmg(60)); const n = w.combo.n; p.hit(5, p.b.x + 40); expect(w.combo.n).toBe(Math.floor(n * COMBO.keep.adventure)); w.stop = 0; step(w, {}, 60 * 5); expect(w.combo.n).toBe(0); expect(s.profile.s.bestCombo).toBeGreaterThan(0); });
  it('評級門檻遞增且獎勵有限', () => { expect(RANK_AT).toHaveLength(RANKS.length); for (let i = 1; i < RANK_AT.length; i++) expect(RANK_AT[i]).toBeGreaterThan(RANK_AT[i - 1]); expect(Math.max(...COMBO.reward)).toBeLessThanOrEqual(10); });
});
describe('相容性', () => {
  it('沒有連擊紀錄的舊存檔可讀取並補預設值', () => { const p: any = newProfile('aria', 'story'); p.s.kills = 7; delete p.s.bestCombo; delete p.s.bestRank; const r = decode(encode(p)); expect(r.ok && r.profile.s).toMatchObject({ kills: 7, bestCombo: 0, bestRank: 0 }); });
  it('舊版「減弱閃光」設定會轉換；非法值回到預設', () => { expect(sanitize({ flash: true }).flash).toBe(1); expect(sanitize({ flash: false }).flash).toBe(2); expect(sanitize({ flash: 0 }).flash).toBe(0); expect(sanitize({ flash: 9 }).flash).toBe(2); expect(sanitize({}).motion).toBe(true); expect(sanitize({ quality: 'low' }).quality).toBe('low'); });
  it('回饋表引用的音效都存在', () => { const am = readFileSync('src/audio/AudioManager.ts', 'utf8'); for (const f of Object.values(FEEL)) if (f.sfx) expect(am.includes(`case '${f.sfx}'`), f.sfx).toBe(true); });
  it('精靈圖校正資料與目錄格數一致、數值合理', () => { for (const [k, v] of Object.entries(fit as Record<string, any>)) { const a = BY_KEY.get(k)!; expect(a, k).toBeTruthy(); expect(v.f, k).toHaveLength(a.frames); expect(v.x, k).toHaveLength(a.frames); for (const q of v.x) expect(Math.abs(q - 0.5), k).toBeLessThan(0.25); if (v.c !== undefined) { expect(v.c).toBeGreaterThan(0); expect(v.c).toBeLessThan(a.frames - 0); } } });
});
