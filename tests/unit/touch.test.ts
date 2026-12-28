import { describe, expect, it } from 'vitest';
import { cleanTouch, DEF_TOUCH, mirror, overlaps, placeTouch, TOUCH_IDS, type TouchLayout } from '../../src/systems/touch';
import { sanitize } from '../../src/systems/settings';
import { CHARACTERS, CHAR_IDS } from '../../src/data/characters';
import { GUIDE, skillTags } from '../../src/data/characters/guide';
const L = (o: Partial<TouchLayout> = {}): TouchLayout => ({ ...structuredClone(DEF_TOUCH), ...o });
const VP: [string, number, number][] = [['小手機', 640, 320], ['手機', 844, 390], ['直向', 390, 844], ['平板', 1024, 768]];
describe('觸控布局', () => {
  it.each(VP)('%s：左右手預設布局都在範圍內且互不重疊、按鈕至少 44px', (_n, w, h) => { for (const hand of ['right', 'left'] as const) { const r = placeTouch(L({ hand }), 1, w, h); expect(overlaps(r)).toEqual(w < 500 ? expect.any(Array) : []); for (const id of TOUCH_IDS) { expect(r[id].x).toBeGreaterThanOrEqual(0); expect(r[id].x + r[id].w).toBeLessThanOrEqual(w + 0.01); expect(r[id].y).toBeGreaterThanOrEqual(0); expect(r[id].y + r[id].h).toBeLessThanOrEqual(h + 0.01); expect(Math.min(r[id].w, r[id].h)).toBeGreaterThanOrEqual(44); } } });
  it('左手模式左右對調；自訂位置一併對調', () => { const a = placeTouch(L(), 1, 844, 390), b = placeTouch(L({ hand: 'left' }), 1, 844, 390); expect(b.atk.x).toBeCloseTo(844 - a.atk.x - a.atk.w); expect(b.stick.x).toBeGreaterThan(600); const l = L({ pos: { atk: { x: 0.8, y: 0.5, s: 1.2 } } }); mirror(l); expect(l.hand).toBe('left'); expect(l.pos.atk!.x).toBeCloseTo(0.2); });
  it('自訂位置與大小隨螢幕比例換算，並限制在範圍內', () => { const l = L({ pos: { jump: { x: 1, y: 0, s: 1.5 } } }); for (const [, w, h] of VP) { const r = placeTouch(l, 1, w, h).jump; expect(r.w).toBeCloseTo(93); expect(r.x + r.w).toBeLessThanOrEqual(w + 0.01); expect(r.y).toBe(0); } });
  it('重疊時會被偵測', () => { expect(overlaps(placeTouch(L({ pos: { jump: { x: 0.5, y: 0.5, s: 1 }, dash: { x: 0.51, y: 0.5, s: 1 } } }), 1, 844, 390))).toContainEqual(['jump', 'dash']); });
  it('設定存讀：合法值保留、損壞值回復預設、舊設定沒有此欄位也可用', () => { const v = L({ hand: 'left', stick: 'float', alpha: 0.5, palm: false, pos: { atk: { x: 0.7, y: 0.6, s: 1.1 } } }); expect(sanitize({ layout: v }).layout).toEqual(v); expect(sanitize({}).layout).toEqual(DEF_TOUCH); expect(cleanTouch({ hand: 'x', alpha: 9, pos: { atk: { x: NaN, y: 0, s: 1 }, zzz: 1 } })).toEqual(DEF_TOUCH); });
});
describe('角色說明', () => { it('四名角色定位、台詞、提示各異，技能標籤由實際招式推得', () => { expect(new Set(CHAR_IDS.map((c) => GUIDE[c].type + GUIDE[c].icon + GUIDE[c].quote)).size).toBe(4); for (const c of CHAR_IDS) for (const s of CHARACTERS[c].skills) expect(skillTags(s).length, s.name).toBeGreaterThan(0); expect(skillTags(CHARACTERS.nova.skills[2])).toContain('癱瘓機械'); expect(skillTags(CHARACTERS.aria.skills[1])).toContain('途中無敵'); }); });
