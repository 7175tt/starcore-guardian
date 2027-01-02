import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { addItem, addXp, derive, equip, gearCost, mitigate, newProfile, refundPoints, spendPoint, upgradeGear, upgradeSkill, xpNeed } from '../../src/systems/profile';
import { Save, decode, encode, setStore, type KV } from '../../src/systems/save';
import { CHAR_IDS, CHARACTERS } from '../../src/data/characters';
import { DEFAULT_KEYS, rebind, sanitize, settings } from '../../src/systems/settings';
import { completion, fmtTime } from '../../src/systems/completion';
import { ITEMS } from '../../src/data/items';
import { Session } from '../../src/core/Session';
import { noInput } from '../../src/core/types';
import { InputManager } from '../../src/input/InputManager';
import { playReport } from '../../src/systems/report';

describe('傷害與成長', () => {
  it('防禦以遞減方式折減且永不為負', () => { expect(mitigate(100, 0)).toBe(100); expect(mitigate(100, 50)).toBe(50); expect(mitigate(100, 9999)).toBeGreaterThan(0); });
  it('升級所需經驗遞增，升級給 2 點，超過多級會連升，滿級停止', () => { const p = newProfile('rayne', 'adventure'); for (let i = 1; i < 19; i++) expect(xpNeed(i + 1)).toBeGreaterThan(xpNeed(i)); expect(addXp(p, xpNeed(1) + xpNeed(2) + 3)).toBe(2); expect([p.lvl, p.points, p.xp]).toEqual([3, 4, 3]); addXp(p, 1e9); expect(p.lvl).toBe(20); expect(addXp(p, 500)).toBe(0); });
  it('能力點：分配、上限、重置', () => { const p = newProfile('nova', 'story'); expect(spendPoint(p, 'hp')).toBe(false); p.points = 20; const a = derive(p).hp; for (let i = 0; i < 15; i++) expect(spendPoint(p, 'hp')).toBe(true); expect(spendPoint(p, 'hp')).toBe(false); expect(derive(p).hp).toBe(a + 180); refundPoints(p); expect(p.points).toBe(20); expect(derive(p).hp).toBe(a); });
  it('八項能力皆會影響衍生數值', () => { const map = { hp: 'hp', ep: 'ep', atk: 'atk', def: 'def', skill: 'skill', regen: 'regen', crit: 'crit', dodge: 'dodgeCd' } as const; for (const k of Object.keys(map) as (keyof typeof map)[]) { const p = newProfile('aria', 'adventure'), a = derive(p)[map[k]]; p.points = 1; spendPoint(p, k); expect(derive(p)[map[k]], k).not.toBe(a); } });
  it('四名角色數值定位不同', () => { expect(CHARACTERS.rayne.hp).toBeGreaterThan(CHARACTERS.aria.hp); expect(CHARACTERS.aria.speed).toBeGreaterThan(CHARACTERS.rayne.speed); for (const c of CHAR_IDS) expect(new Set(CHARACTERS[c].skills.map((s) => s.name)).size).toBe(4); });
});
describe('裝備', () => {
  it('五欄位、五稀有度，且多數為不同效果', () => { const all = Object.values(ITEMS); expect(new Set(all.map((i) => i.slot)).size).toBe(5); expect(new Set(all.map((i) => i.rarity)).size).toBe(5); expect(new Set(all.map((i) => i.fx).filter(Boolean)).size).toBeGreaterThanOrEqual(10); });
  it('取得、穿戴、重複分解', () => { const p = newProfile('kairo', 'adventure'); expect(equip(p, 'w4')).toBe(false); expect(addItem(p, 'w4')).toBe('new'); expect(equip(p, 'w4')).toBe(true); expect(derive(p).fx.has('wave')).toBe(true); const n = p.parts; expect(addItem(p, 'w4')).toBe('dup'); expect(p.parts).toBe(n + 2); });
  it('強化扣除材料、不足時不變、上限 +5', () => { const p = newProfile('rayne', 'adventure'); expect(upgradeGear(p, 'w0')).toBe(false); p.crystals = 9999; p.parts = 99; const a = derive(p).atk, c = gearCost(p.bag[0]); expect(upgradeGear(p, 'w0')).toBe(true); expect(p.crystals).toBe(9999 - c.crystals); expect(derive(p).atk).toBeGreaterThan(a); for (let i = 0; i < 9; i++) upgradeGear(p, 'w0'); expect(p.bag[0].plus).toBe(5); for (let i = 0; i < 5; i++) upgradeSkill(p, 1); expect(p.skillLv[1]).toBe(3); });
});
describe('存檔', () => {
  let m: Map<string, string>, fail = false; const kv: KV = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { if (fail) throw new Error('QuotaExceeded'); m.set(k, v); }, removeItem: (k) => void m.delete(k) }; beforeEach(() => { m = new Map(); fail = false; setStore(kv); });
  it('完整往返所有欄位', () => { const p = newProfile('aria', 'guardian'); Object.assign(p, { level: 4, unlocked: 5, lvl: 9, crystals: 77, checkpoint: 'L4.cp1', flags: ['a', 'b'], logs: ['L1.a'], skillLv: [1, 2, 0, 3] }); addItem(p, 'a3'); p.s.deaths = 4; expect(Save.write(p)).toBe(true); const r = Save.read(); expect(r.ok && r.profile).toEqual(p); });
  it('無存檔、毀損、竄改與較新版本皆可辨識', () => { expect(Save.read()).toEqual({ ok: false, reason: 'none' }); const e = encode(newProfile('rayne', 'story')); expect(decode('{bad')).toEqual({ ok: false, reason: 'corrupt' }); expect(decode(e.replace('rayne', 'aria1'))).toEqual({ ok: false, reason: 'corrupt' }); const o = JSON.parse(e); o.v = 99; expect(decode(JSON.stringify(o))).toEqual({ ok: false, reason: 'version' }); });
  it('主檔毀損時由備份復原', () => { const p = newProfile('nova', 'adventure'); Save.write(p); p.level = 2; p.unlocked = 2; Save.write(p); m.set('starcore.save', 'xx'); const r = Save.read(); expect(r.ok && r.recovered && r.profile.level).toBe(1); });
  it('寫入失敗回傳 false 而不拋出', () => { fail = true; expect(Save.write(newProfile('rayne', 'story'))).toBe(false); });
  it('匯出匯入', () => { const p = newProfile('kairo', 'story'); p.crystals = 5; const r = Save.import(Save.export(p)); expect(r.ok && r.profile.crystals).toBe(5); expect(Save.import('???').ok).toBe(false); });
});
describe('設定', () => {
  it('按鍵衝突時交換，任何動作都不會失去按鍵', () => { const k = structuredClone(DEFAULT_KEYS); expect(rebind(k, 'attack', 'KeyK')).toBe('heavy'); expect(k.attack[0]).toBe('KeyK'); expect(k.heavy[0]).toBe('KeyJ'); const all = Object.values(k).flat(); expect(new Set(all).size).toBe(all.length); });
  it('損壞設定回到安全範圍', () => { const s = sanitize({ music: 9, btn: 'x', quality: 'zzz', keys: { left: [] } }); expect([s.music, s.btn, s.quality]).toEqual([1, 1, 'auto']); expect(s.keys.left).toEqual(DEFAULT_KEYS.left); });
});
describe('完成度', () => { it('新檔 0%，時間格式正確', () => { expect(completion(newProfile('rayne', 'story')).pct).toBe(0); expect(fmtTime(3725)).toBe('1:02:05'); expect(fmtTime(65)).toBe('1:05'); }); });
describe('試玩統計', () => {
  it('舊存檔缺少新欄位時補預設值，且完美次數由舊欄位接續', () => {
    const p: any = newProfile('aria', 'adventure'); Object.assign(p.s, { time: 1234.5, deaths: 3, dodges: 7, parries: 4, kills: 55 }); for (const k of ['perLevel', 'skillCasts', 'perfectDodges', 'perfectParries']) delete p.s[k];
    const r = decode(encode(p)); expect(r.ok).toBe(true); if (!r.ok) return; const s = r.profile.s; expect([s.time, s.deaths, s.kills, s.dodges, s.parries]).toEqual([1234.5, 3, 55, 7, 4]); expect([s.perfectDodges, s.perfectParries]).toEqual([7, 4]); expect(s.skillCasts).toEqual([0, 0, 0, 0]); expect(Object.keys(s.perLevel)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8']); expect(s.perLevel[8]).toEqual({ time: 0, deaths: 0, healsUsed: 0 }); expect(playReport(r.profile)).toContain('舊版存檔紀錄');
  });
  it('新欄位可往返；損壞的內容回到預設值而不影響其他進度', () => {
    const p: any = newProfile('nova', 'story'); p.s.perLevel[2] = { time: 61, deaths: 2, healsUsed: 5 }; p.s.skillCasts = [1, 2, 3, 4]; p.s.perfectDodges = 9; const a = decode(encode(p)); expect(a.ok && a.profile.s).toEqual(p.s);
    p.s.perLevel = { 1: { time: 'x', deaths: -3 }, 2: null, 99: { time: 5 } }; p.s.skillCasts = 'bad'; const b = decode(encode(p)); expect(b.ok && b.profile.s.perLevel[1]).toEqual({ time: 0, deaths: 0, healsUsed: 0 }); expect(b.ok && b.profile.s.perLevel[99]).toBe(undefined); expect(b.ok && b.profile.s.skillCasts).toEqual([0, 0, 0, 0]); expect(b.ok && b.profile.s.perfectDodges).toBe(9);
  });
  it('遊玩時記錄時間、技能、治療、死亡與完美閃避，報告為易讀純文字', () => {
    const s = Session.start('rayne', 'adventure'), w = s.world, p = w.player, pr = s.profile; w.enemies.length = 0; w.def = { ...w.def, triggers: [] }; const run = (n: number, i = {}) => { for (let k = 0; k < n; k++) w.update({ ...noInput(), ...i }); }; run(60); w.update({ ...noInput(), sel: 1, skill: true }); run(80); pr.hp = 20; w.update({ ...noInput(), heal: true }); run(60); w.update({ ...noInput(), dash: true }); p.hit(5, p.b.x + 50); p.inv = p.dodgeT = 0; p.dodgeAge = 9; p.hit(99999, p.b.x + 50);
    expect(pr.s.perLevel[1].time).toBeCloseTo(pr.s.time, 6); expect(pr.s.perLevel[1]).toMatchObject({ deaths: 1, healsUsed: 1 }); expect(pr.s.skillCasts).toEqual([0, 1, 0, 0]); expect(pr.s.perfectDodges).toBe(1);
    const t = playReport(pr); for (const k of ['雷恩', '冒險模式', '1. ', '旋風斬　1 次（100%）', '完美閃避：1 次']) expect(t).toContain(k); expect(t).not.toMatch(/undefined|NaN|@/);
  });
});
describe('技能直放', () => {
  const g = globalThis as any; g.addEventListener ??= () => {}; const make = () => { const i = new InputManager(); i.enabled = true; return i; }; afterEach(() => { settings.quickCast = true; });
  it('預設開啟；舊設定缺值補 true，關閉可保留', () => { expect(sanitize({}).quickCast).toBe(true); expect(sanitize({ quickCast: 'x' }).quickCast).toBe(true); expect(sanitize({ quickCast: false }).quickCast).toBe(false); });
  it('按下數字鍵同一步選取並施放，按住不重複；關閉時只選取', () => {
    const i = make(); i.touch.set(1, 's2'); let r = i.read(); expect([r.sel, r.skill]).toEqual([1, true]); r = i.read(); expect([r.sel, r.skill]).toEqual([1, false]); i.touch.clear(); i.read(); i.tap('s2'); expect(i.read().skill).toBe(true); i.tap('skill'); expect(i.read().skill).toBe(true);
    settings.quickCast = false; i.read(); i.tap('s3'); r = i.read(); expect([r.sel, r.skill]).toEqual([2, false]);
  });
  it('點擊技能圖示一律施放；選單開啟時無效', () => { const i = make(); settings.quickCast = false; i.tapSkill(3); const r = i.read(); expect([r.sel, r.skill]).toEqual([3, true]); i.read(); i.enabled = false; i.tapSkill(0); i.enabled = true; expect(i.read().skill).toBe(false); });
  it('實際施放對應技能', () => { const s = Session.start('rayne', 'story'), w = s.world, i = make(); for (let k = 0; k < 30; k++) { if (w.modal) w.closeModal(); w.update(noInput()); } w.modal = null; i.tap('s3'); w.update(i.read()); for (let k = 0; k < 3; k++) w.update(i.read()); expect(w.player.cds[2]).toBeGreaterThan(0); expect(s.profile.s.skillCasts).toEqual([0, 0, 1, 0]); });
});
