import { describe, expect, it } from 'vitest';
import { Session } from '../../src/core/Session';
import { noInput, type InputState } from '../../src/core/types';
import { TUTORIAL } from '../../src/data/tutorial';
import { DEFAULT_KEYS } from '../../src/systems/settings';
import { newProfile } from '../../src/systems/profile';
import { decode, encode } from '../../src/systems/save';
import { CHAR_IDS } from '../../src/data/characters';
import { clearTutorial, Tutorial } from '../../src/systems/tutorial';
import { Bot } from '../bot';
const mk = (c: any = 'rayne') => { const s = Session.start(c, 'story'), w = s.world, t = new Tutorial(w); const step = (i: Partial<InputState> = {}, n = 1) => { for (let k = 0; k < n; k++) { if (w.modal) w.closeModal(); w.update({ ...noInput(), ...i }); t.update(1 / 60); } }; return { s, w, p: w.player, t, step, id: () => t.step?.id }; };
const go = (o: ReturnType<typeof mk>, id: string, dx = 0) => { const q = o.w.def.props.find((p) => p.id === id)!; o.p.b.x = q.x + dx; o.p.b.y = q.y; o.p.b.vx = o.p.b.vy = 0; };

describe('第一關教學', () => {
  it('共十二步，文字只使用存在的按鍵動作', () => { expect(TUTORIAL.map((s) => s.id)).toEqual(['wake', 'move', 'use', 'jump', 'attack', 'heavy', 'dodge', 'guard', 'skill', 'gear', 'cp', 'fight']); const ok = new Set([...Object.keys(DEFAULT_KEYS), 'move', 'skillname', 'sel']); for (const s of TUTORIAL) for (const m of (s.text + s.again).matchAll(/\{(\w+)\}/g)) expect(ok.has(m[1]), m[1]).toBe(true); });
  it.each(CHAR_IDS)('%s 依序做出每個動作即逐步完成', (c) => {
    const o = mk(c); expect(o.id()).toBe('wake'); o.step({}, 110); expect(o.id()).toBe('move'); o.step({ right: true }, 60); expect(o.id()).toBe('use'); go(o, 'L1.t1'); o.step({}, 3); o.step({ interact: true }); o.step({}, 3); expect(o.id()).toBe('jump'); o.step({ jump: true }, 8); o.step({}, 70); expect(o.id()).toBe('attack');
    go(o, 'L1.tsw', -200); o.step({}, 5); o.step({ attack: true }); o.step({}, 60); expect(o.id()).toBe('heavy'); o.step({ heavy: true }); o.step({}, 70); expect(o.id()).toBe('dodge'); o.step({ dash: true }); o.step({}, 60); expect(o.id()).toBe('guard'); o.step({ guard: true }, 5); expect(o.id()).toBe('guard'); o.step({ guard: true }, 30); o.step({}, 5); expect(o.id()).toBe('skill'); o.step({ skill: true }); o.step({}, 90); expect(o.id()).toBe('gear');
    go(o, 'L1.tsw'); o.step({}, 3); o.step({ interact: true }); o.step({}, 5); expect(o.id()).toBe('cp'); go(o, 'L1.tcp'); o.step({}, 10); expect(o.id()).toBe('fight'); const e = o.w.nearest(o.p.b.x, o.p.cy, 2000)!; o.w.hurtEnemy(e, 1e6, { x: o.p.b.x, kb: 0, stun: 0 }); o.step({}, 30); expect(o.t.finished).toBe(true);
  });
  it('提早做到的動作不再要求', () => { const o = mk(); o.step({}, 30); o.step({ attack: true }); o.step({}, 40); o.step({ dash: true }); o.step({}, 30); expect(o.w.profile.seen).toEqual(expect.arrayContaining(['tut.attack', 'tut.dodge'])); expect(o.w.profile.seen).not.toContain('tut.heavy'); });
  it('走過範圍會自動略過，不會一直停在舊提示', () => { const o = mk(); go(o, 'L1.crew', 60); o.step({}, 2); expect(o.t.finished).toBe(true); });
  it('久未完成會提醒；對話中不計時', () => { const o = mk(); o.step({}, 110); expect(o.t.stale).toBe(false); o.step({}, 60 * 15); expect(o.t.stale).toBe(true); const t = o.t.t; o.w.modal = { type: 'log', log: 'L1.a' }; o.t.update(5); expect(o.t.t).toBe(t); });
  it('可全部跳過、可重新啟動；進度隨存檔保存', () => { const o = mk(); o.t.skipAll(); expect(o.t.finished).toBe(true); const r = decode(encode(o.w.profile)); expect(r.ok && new Tutorial(new Session(r.profile).world).finished).toBe(true); clearTutorial(o.w.profile); expect(new Tutorial(o.w).step?.id).toBe('wake'); });
  it('其他關卡沒有教學', () => { const q = newProfile('nova', 'story'); q.level = q.unlocked = 2; expect(new Tutorial(new Session(q).world).finished).toBe(true); });
  it('舊存檔：已過練習區者閘門視為開啟，剛開始者不變', () => { const f = (o: any) => { const p: any = Object.assign(newProfile('aria', 'story'), o); const r = decode(encode(p)); return r.ok && r.profile.flags.includes('L1.tsw'); }; expect(f({ checkpoint: 'L1.cp1' })).toBe(true); expect(f({ flags: ['L1.batt'] })).toBe(true); expect(f({ level: 3, unlocked: 3 })).toBe(false); expect(f({ checkpoint: 'L1.tcp' })).toBe(false); expect(f({})).toBe(false); });
  it('教學不影響模擬：有無教學，機器人結果相同', () => { const run = (tut: boolean) => { const s = Session.start('kairo', 'adventure'), b = new Bot(s, { skill: 0.85 }), t = new Tutorial(s.world); /* 每秒取樣一次，中途曾經分歧也會被抓到 */ const o: number[][] = []; for (let i = 0; i < 60 * 50; i++) { b.step(); if (tut) t.update(1 / 60); if (i % 60 === 59) o.push([s.world.player.b.x, s.world.player.b.y, s.profile.hp, s.world.flags.size]); } return o; }; expect(run(true)).toEqual(run(false)); /* 兩次 50 秒的完整模擬加上機器人尋路，單獨執行約 0.5 秒；與全程通關測試同時搶 CPU 時曾量到約 7 秒，超過預設的 5 秒，因此給獨立的時限 */ }, 60_000);
});
