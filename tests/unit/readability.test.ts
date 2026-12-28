import { describe, expect, it } from 'vitest';
import { Session } from '../../src/core/Session';
import { noInput, type InputState } from '../../src/core/types';
import { TILE } from '../../src/config/constants';
import { ENEMIES } from '../../src/data/enemies';
import { BOSSES } from '../../src/data/enemies/bosses';
import { SIGN } from '../../src/data/threats';
import { TIP } from '../../src/data/deathtips';
import { Boss } from '../../src/entities/bosses/Boss';
import { edgePoint, edgeThreats } from '../../src/systems/threat';
import { sanitize } from '../../src/systems/settings';
import { decode, encode } from '../../src/systems/save';

const start = (c: any = 'rayne', d: any = 'adventure') => { const s = Session.start(c, d), w = s.world; w.enemies.length = 0; w.def = { ...w.def, triggers: [] }; for (let i = 0; i < 30; i++) w.update(noInput()); w.modal = null; w.events.length = 0; s.profile.secondWind = false; return { s, w, p: w.player }; };
const step = (w: any, i: Partial<InputState> = {}, n = 1) => { for (let k = 0; k < n; k++) w.update({ ...noInput(), ...i }); };
/** 讓敵人以指定招式真正打死玩家 */
const slain = (kind: any, atk: string, dx: number) => { const { s, w, p } = start(); const e = w.spawn({ kind, x: p.b.x + dx, y: p.b.y }); e.alerted = true; e.atk = 1e5; e.begin(e.def.attacks.find((a: any) => a.id === atk)!); for (let i = 0; i < 400 && !w.death; i++) step(w); return { s, w, p, d: w.death! }; };

describe('死因紀錄', () => {
  it('近戰、射擊、光束、震波、自身衝撞皆記下實際的敵人與招式', () => { for (const [k, a, dx, t] of [['hmech', 'hammer', 90, 'melee'], ['turret', 'burst3', 260, 'shoot'], ['sniper', 'snipe', 320, 'beam'], ['behemoth', 'slam', 260, 'shock'], ['elite', 'rush', 240, 'charge']] as const) { const { d } = slain(k, a, dx); expect(d, k).toBeTruthy(); expect(d.last.who).toBe(ENEMIES[k].name); expect(d.last.atk, k).toBe(ENEMIES[k].attacks.find((q) => q.id === a)!.name); expect(d.last.type).toBe(t); expect(d.tips[0]).toBe(TIP[t]); expect(d.fight).toBeGreaterThan(0); } });
  it('墜落與雷射記為環境傷害', () => { const a = start(); a.s.profile.hp = 1; a.p.fallOut(); expect(a.w.death!.last.type).toBe('pit'); const b = start(); b.s.profile.hp = 1; b.w.def = { ...b.w.def, lasers: [{ x: b.p.b.x, y0: b.p.b.y - 200, y1: b.p.b.y, on: 1, off: 0, phase: 0 }] }; step(b.w, {}, 3); expect(b.w.death!.last.type).toBe('laser'); expect(b.w.death!.fight).toBe(0); });
  it('魔王戰記錄剩餘血量與階段，並給該魔王的提示', () => { const { w, p } = start(); const b = new Boss(w, BOSSES.b2, p.b.x + 100, p.b.y, { hp: 1, atk: 1 }); w.boss = b; b.hp = b.maxHp * 0.4; b.phase = 1; p.hit(1e6, p.b.x + 20, { by: { who: b.def.name, atk: '突刺', type: 'charge', boss: true } }); expect(w.death!.boss).toEqual({ name: b.bd.name, left: 0.4, phase: 2, phases: 2 }); expect(w.death!.tips).toContain(b.bd.hint); });
  it('建議依實際狀況：未用的補給、未分配的能力點、多人圍攻', () => { const { s, w, p } = start(); s.profile.points = 4; s.profile.heals = 2; const by = (who: string) => ({ who, atk: 'x', type: 'melee' as const }); p.hit(5, p.b.x + 20, { by: by('甲') }); p.inv = 0; p.hit(1e6, p.b.x + 20, { by: by('乙') }); const t = w.death!.tips.join(); expect(t).toMatch(/2 個生命恢復/); expect(t).toMatch(/多名敵人/); expect(w.death!.recent).toMatchObject({ hits: 2, from: ['甲', '乙'] }); const c = start(); c.s.profile.heals = 0; c.p.hit(1e6, 0, { by: by('甲') }); expect(c.w.death!.tips.join()).not.toMatch(/恢復裝置/); });
  it('脫離戰鬥一段時間後交戰時間歸零', () => { const { w, p } = start(); const e = w.spawn({ kind: 'turret', x: p.b.x + 300, y: p.b.y }); e.alerted = true; e.update = () => {}; step(w, {}, 120); expect(w.fightT).toBeCloseTo(2, 0); w.enemies.length = 0; step(w, {}, 120); expect(w.fightT).toBeGreaterThan(0); step(w, {}, 150); expect(w.fightT).toBe(0); });
  it('補給預告與重試實際獲得的一致', () => { const { s } = start(); for (let i = 0; i < 6; i++) { s.profile.heals = 0; s.profile.shields = 0; const a = s.aid(); s.retry(); expect(s.profile.heals).toBe(a.heals); expect(s.profile.shields).toBe(a.shields); if (i === 5) expect(a.extra).toBe(4); } });
  it('調整難度於重試後生效，並記下用過的最低難度；舊存檔補上欄位', () => { const { s, w } = start('nova', 'guardian'); s.setDifficulty('story'); expect(w.diff.name).toBe('守護者模式'); expect(s.retry().diff.name).toBe('故事模式'); s.setDifficulty('guardian'); expect(s.profile.lowDiff).toBe('story'); const o: any = structuredClone(s.profile); delete o.lowDiff; const r = decode(encode(o)); expect(r.ok && r.profile.lowDiff).toBe('guardian'); });
});
describe('攻擊預警', () => {
  it('所有敵人與魔王的招式都有名稱、圖示、應對與死因建議', () => { for (const d of [...Object.values(ENEMIES), ...Object.values(BOSSES)]) for (const a of d.attacks) { expect(a.name, d.name + a.id).toBeTruthy(); expect(SIGN[a.type]?.act).toBeTruthy(); expect(TIP[a.type]).toBeTruthy(); } });
  it('不同類別形狀不同，圖示互不重複', () => { expect(new Set(Object.values(SIGN).map((s) => s.icon)).size).toBe(Object.keys(SIGN).length); expect(new Set([SIGN.melee, SIGN.charge, SIGN.shoot, SIGN.shock].map((s) => s.shape)).size).toBe(4); });
  it('只提示畫面外且構成威脅者，依急迫程度排序並限制數量', () => {
    const { w, p } = start(), v = { x: p.b.x - 640, right: p.b.x + 640, y: p.b.y - 500, bottom: p.b.y + 220 }; const E = (dx: number) => { const e = w.spawn({ kind: 'sniper', x: p.b.x + dx, y: p.b.y }); e.begin(e.def.attacks[0]); return e; }; E(300); const far = E(720); expect(edgeThreats(w, v).map((t) => t.id)).toEqual(['e' + far.id]);
    const shot = (x: number, vx: number) => w.shoot({ owner: 'e', src: far, kind: 'bolt', x, y: p.cy, vx, vy: 0, r: 8, dmg: 1, life: 2, kb: 0, stun: 0, heavy: false, pierce: false, homing: 0 }); shot(p.b.x - 700, 900); shot(p.b.x - 700, -900); const t = edgeThreats(w, v); expect(t.length).toBe(2); expect(t[0].id[0]).toBe('s'); for (let i = 0; i < 9; i++) shot(p.b.x + 700, -900); expect(edgeThreats(w, v).length).toBe(4);
    const q = edgePoint(v, p.b.x + 5000, p.cy); expect(q.x).toBeLessThan(v.right); expect(q.x).toBeGreaterThan(v.right - 60); void TILE; });
});
describe('介面設定', () => {
  it('新欄位有預設值、限制範圍，且不影響舊設定', () => { const a = sanitize({ music: 0.3 }); expect(a).toMatchObject({ music: 0.3, hud: 1, hudFade: true, contrast: false, lowHp: true, warn: 'full' }); expect(sanitize({ hud: 9, warn: 'x', lowHp: false })).toMatchObject({ hud: 1.4, warn: 'full', lowHp: false }); });
});
