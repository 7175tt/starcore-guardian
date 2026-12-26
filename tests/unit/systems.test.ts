import { describe, expect, it, beforeEach } from 'vitest';
import { addItem, addXp, derive, equip, gearCost, mitigate, newProfile, refundPoints, spendPoint, upgradeGear, upgradeSkill, xpNeed } from '../../src/systems/profile';
import { Save, decode, encode, setStore, type KV } from '../../src/systems/save';
import { CHAR_IDS, CHARACTERS } from '../../src/data/characters';
import { DEFAULT_KEYS, rebind, sanitize } from '../../src/systems/settings';
import { completion, fmtTime } from '../../src/systems/completion';
import { ITEMS } from '../../src/data/items';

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
