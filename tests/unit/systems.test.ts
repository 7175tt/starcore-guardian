import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { GEAR_STATS, compareGear, addItem, addXp, derive, equip, gearCost, mitigate, newProfile, refundPoints, spendPoint, upgradeGear, upgradeSkill, xpNeed } from '../../src/systems/profile';
import { Save, decode, encode, setStore, type KV } from '../../src/systems/save';
import { CHAR_IDS, CHARACTERS } from '../../src/data/characters';
import { DEFAULT_KEYS, rebind, sanitize, settings } from '../../src/systems/settings';
import { completion, fmtTime } from '../../src/systems/completion';
import { ITEMS } from '../../src/data/items';
import { HEAVY_TIP } from '../../src/data/deathtips';
import { AudioManager } from '../../src/audio/AudioManager';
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
describe('多存檔槽', () => {
  let m: Map<string, string>; beforeEach(() => { m = new Map(); setStore({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }); });
  const mk = (c: any, lvl: number) => { const p = newProfile(c, 'adventure'); p.lvl = lvl; return p; }, lv = (s?: number) => { const r = Save.read(s); return r.ok ? r.profile.lvl : r.reason; };
  it('三槽各自讀寫、備份與刪除；未指定時使用最後遊玩的槽', () => {
    expect(Save.activeSlot).toBe(0); expect(Save.listSlots().map((q) => [q.slot, q.empty])).toEqual([[0, true], [1, true], [2, true]]); Save.write(mk('rayne', 3)); Save.write(mk('aria', 5), 1); Save.write(mk('aria', 6), 1); expect([lv(0), lv(1), lv(2)]).toEqual([3, 6, 'none']);
    Save.activeSlot = 2; Save.write(mk('nova', 9)); expect([lv(), lv(0), lv(1), lv(2)]).toEqual([9, 3, 6, 9]); expect(Save.listSlots().map((q) => q.active)).toEqual([false, false, true]);
    m.set('starcore.save2', 'x'); const r = Save.read(1); expect(r.ok && r.recovered && r.profile.lvl).toBe(5); expect([lv(0), lv(2)]).toEqual([3, 9]); Save.clear(1); expect([lv(0), lv(1), lv(2)]).toEqual([3, 'none', 9]); expect([...m.keys()].some((k) => k.startsWith('starcore.save2'))).toBe(false); Save.clear(); expect([lv(0), lv(2)]).toEqual([3, 'none']);
  });
  it('舊版單一存檔與備份自動成為槽 0，匯出代碼可匯入任一槽', () => {
    m.set('starcore.save', encode(mk('kairo', 7))); m.set('starcore.save.bak', encode(mk('kairo', 6))); expect(Save.activeSlot).toBe(0); expect(Save.pick()).toBe(0); expect(lv()).toBe(7); expect(Save.listSlots().map((q) => q.empty)).toEqual([false, true, true]);
    const r = Save.import(btoa(unescape(encodeURIComponent(m.get('starcore.save')!)))); expect(r.ok).toBe(true); if (r.ok) Save.write(r.profile, 2); expect([lv(0), lv(2)]).toEqual([7, 7]); m.set('starcore.save', '壞'); expect(lv(0)).toBe(6);
  });
  it('先前三槽版本的存檔與最後遊玩紀錄（1–3）維持對應', () => { m.set('starcore.save3', encode(mk('nova', 8))); m.set('starcore.slot', '3'); expect(Save.activeSlot).toBe(2); expect(lv()).toBe(8); Save.activeSlot = 1; expect(m.get('starcore.slot')).toBe('2'); m.set('starcore.slot', 'zz'); expect(Save.activeSlot).toBe(0); });
});
describe('裝備比較', () => {
  it('與實際換裝後的能力差完全一致，且不修改原資料', () => { const p = newProfile('rayne', 'adventure'); addItem(p, 'w4'); addItem(p, 'a3'); const snap = JSON.stringify(p); for (const id of ['w4', 'a3']) { const c = compareGear(p, id), q = structuredClone(p), a = derive(p); equip(q, id); const b = derive(q); for (const k of GEAR_STATS) expect(c.stats[k].diff, id + k).toBeCloseTo(b[k] - a[k], 8); } expect(JSON.stringify(p)).toBe(snap); });
  it('計入強化：強化後的舊裝可勝過未強化的新裝', () => { const p = newProfile('rayne', 'adventure'); addItem(p, 'w1'); const fresh = compareGear(p, 'w1').stats.atk.diff; expect(fresh).toBeGreaterThan(0); p.bag.find((g) => g.id === 'w0')!.plus = 5; const old = compareGear(p, 'w1').stats.atk.diff; expect(old).toBeLessThan(0); p.bag.find((g) => g.id === 'w1')!.plus = 5; expect(compareGear(p, 'w1').stats.atk.diff).toBeGreaterThan(old); });
  it('列出特殊效果的得失；未持有的裝備以未強化計算；同一件無差異', () => {
    const p = newProfile('nova', 'adventure'), F = Object.values(ITEMS).filter((i) => i.fx), a = F[0], b = F.find((i) => i.slot === a.slot && i.fx !== a.fx)!; expect(compareGear(p, a.id)).toMatchObject({ from: p.equip[a.slot], gain: [a.fx], lose: [] }); addItem(p, a.id); equip(p, a.id); expect(compareGear(p, b.id)).toMatchObject({ from: a.id, gain: [b.fx], lose: [a.fx] }); const same = compareGear(p, a.id); expect([...same.gain, ...same.lose]).toEqual([]); expect(GEAR_STATS.every((k) => same.stats[k].diff === 0)).toBe(true); expect(p.bag.some((g) => g.id === b.id)).toBe(false);
  });
});
describe('手把', () => {
  const g = globalThis as any; g.addEventListener ??= () => {}; let b: number[], ax: number[], on: boolean, map: string; const acts: string[] = [];
  beforeEach(() => { b = []; ax = [0, 0, 0, 0]; on = true; map = 'standard'; acts.length = 0; vi.stubGlobal('navigator', { getGamepads: () => [null, on ? { connected: true, mapping: map, axes: ax, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: b.includes(i), value: b.includes(i) ? 1 : 0 })) } : null] }); }); afterEach(() => { vi.unstubAllGlobals(); settings.quickCast = true; });
  const make = () => { const i = new InputManager(); i.enabled = true; i.onAction = (a) => { acts.push(a); return true; }; return i; };
  it('搖桿死區、十字鍵與動作鍵；按住持續有效', () => { const i = make(); ax = [0.29, 0.29, 0, 0]; let r = i.read(); expect([r.left, r.right, r.down]).toEqual([false, false, false]); ax = [0.5, 0.4, 0, 0]; r = i.read(); expect([r.right, r.down]).toEqual([true, false]); ax = [0, 0.9, 0, 0]; expect(i.read().down).toBe(true); ax = [0, 0, 0, 0]; b = [0, 1, 2, 3, 4, 14]; for (let n = 0; n < 3; n++) { r = i.read(); expect([r.jump, r.dash, r.attack, r.heavy, r.guard, r.left]).toEqual([true, true, true, true, true, true]); } b = []; r = i.read(); expect([r.jump, r.heavy, r.guard]).toEqual([false, false, false]); });
  it('單按動作只觸發一次：技能、互動、治療、暫停、地圖', () => { const i = make(), n = { skill: 0, interact: 0, heal: 0 }; b = [5, 11, 10]; for (let k = 0; k < 20; k++) { const r = i.read(); for (const q of ['skill', 'interact', 'heal'] as const) n[q] += +r[q]; } expect(n).toEqual({ skill: 1, interact: 1, heal: 1 }); b = []; i.read(); b = [9]; for (let k = 0; k < 9; k++) i.read(); b = [8]; for (let k = 0; k < 9; k++) i.read(); expect(acts).toEqual(['pause', 'map']); });
  it('扳機依直放設定切換或施放技能，頭尾循環', () => { const i = make(); let sel = 3; i.current = () => sel; b = [6]; let r = i.read(); expect([r.sel, r.skill]).toEqual([0, false]); expect(i.read().skill).toBe(false); b = [7]; expect(i.read().skill).toBe(true); settings.quickCast = false; b = []; i.read(); sel = 0; b = [6]; expect(i.read().sel).toBe(3); i.read(); b = [7]; i.read(); b = []; i.read(); b = [7]; r = i.read(); expect([r.sel, r.skill]).toEqual([1, false]); });
  it('換畫面前按住的鍵須放開才生效；中斷或不支援時安全', () => { const i = make(); b = [0]; expect(i.read().jump).toBe(true); i.clear(); expect(i.read().jump).toBe(false); b = []; i.read(); b = [0]; expect(i.read().jump).toBe(true); on = false; expect(i.read().jump).toBe(false); on = true; map = ''; expect(i.read().jump).toBe(false); vi.stubGlobal('navigator', {}); expect(i.read().jump).toBe(false); vi.stubGlobal('navigator', { getGamepads: () => { throw new Error('SecurityError'); } }); expect(i.read().jump).toBe(false); });
});
describe('連敗支援', () => {
  const die = (s: Session) => { s.world.player.inv = 0; s.profile.secondWind = false; s.world.player.hit(99999, s.world.player.b.x + 40, { heavy: true, by: { who: '測試機甲', atk: '重錘', type: 'melee' } }); };
  it('連敗次數與追加補給預告，與實際重試結果一致；換檢查點重新計算', () => {
    const s = Session.start('rayne', 'adventure'), P = s.profile; expect(s.failStreak).toBe(0); const got: number[][] = []; for (let n = 1; n <= 5; n++) { P.heals = 0; P.shields = 0; die(s); expect(s.failStreak).toBe(n); const a = s.aid(); got.push([a.bonus.heals, a.bonus.shields]); s.retry(); expect([P.heals, P.shields]).toEqual([a.heals, a.shields]); expect(s.failStreak).toBe(n); } expect(got).toEqual([[0, 0], [0, 0], [1, 0], [2, 1], [3, 2]]);
    P.heals = 99; die(s); expect(s.aid().bonus.heals).toBe(0); s.retry(); P.checkpoint = 'L1.cp1'; expect(s.failStreak).toBe(0);
  });
  it('記錄致命來源，重擊時附上對應提示', () => { const s = Session.start('aria', 'story'); die(s); const d = s.world.death!; expect([d.last.who, d.last.atk, d.last.heavy]).toEqual(['測試機甲', '重錘', true]); expect(d.tips).toContain(HEAVY_TIP); const q = Session.start('aria', 'story'); q.profile.hp = 1; q.world.player.fallOut(); expect(q.world.death!.last.who).toBe('墜落'); expect(q.world.death!.tips).not.toContain(HEAVY_TIP); });
});
describe('配樂濾波與壓低', () => {
  const P = () => ({ value: 0, log: [] as [number, number, number][], setTargetAtTime(v: number, t: number, c: number) { this.log.push([v, t, c]); }, cancelScheduledValues() {} });
  it('悶音降頻並降音量 20%，關閉後回復；壓低後回到當下應有的音量', () => {
    const a: any = new AudioManager(); a.setMuffled(true); a.setMuffled(false); a.duck(); a.ctx = { currentTime: 1 }; a.mus = { gain: P() }; a.sfxBus = { gain: P() }; a.amb = { gain: P() }; a.lp = { frequency: P() }; a.setVol(1, 1); a.setMuffled(true); a.setMuffled(true); expect(a.lp.frequency.log.map((q: number[]) => q[0])).toEqual([680]); const v = a.mus.gain.log; expect(v[v.length - 1][0]).toBeCloseTo(0.55 * 0.8); a.duck(0.35); expect(v[v.length - 2][0]).toBeCloseTo(0.55 * 0.8 * 0.35); expect(v[v.length - 1][1]).toBeCloseTo(1.35); a.setMuffled(false); expect(a.lp.frequency.log[1][0]).toBe(18000); expect(v[v.length - 1][0]).toBeCloseTo(0.55); for (const q of [...v, ...a.lp.frequency.log]) expect(q[2]).toBeGreaterThan(0);
  });
});
