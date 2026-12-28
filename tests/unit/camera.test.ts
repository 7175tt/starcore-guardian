import { describe, expect, it } from 'vitest';
import { Session } from '../../src/core/Session';
import { noInput, type InputState } from '../../src/core/types';
import { newProfile } from '../../src/systems/profile';
import { CameraRig, type CamOpt } from '../../src/systems/camera';
import { CAM } from '../../src/data/camera';
import { TILE } from '../../src/config/constants';
import { sanitize } from '../../src/systems/settings';
import { Bot } from '../bot';
const O: CamOpt = { zoom: 'std', motion: true }, A = 16 / 9, DT = 1 / 60;
const at = (lv: number, c: any = 'rayne') => { const q = newProfile(c, 'story'); q.level = q.unlocked = lv; q.lvl = lv * 2; const s = new Session(q); return { s, w: s.world, p: s.world.player }; };
const quiet = () => { const o = at(1); o.w.enemies.length = 0; o.w.def = { ...o.w.def, triggers: [] }; /* 移到關卡中段，避免鏡頭被邊界擋住 */ const g = o.w.def.props.find((q) => q.id === 'L1.cp1')!; o.p.b.x = g.x; o.p.b.y = g.y; for (let i = 0; i < 30; i++) o.w.update(noInput()); const r = new CameraRig(); r.reset(o.w, A, O); const step = (i: Partial<InputState> = {}, n = 1, opt = O) => { for (let k = 0; k < n; k++) { o.w.update({ ...noInput(), ...i }); r.update(o.w, DT, A, opt); } }; return { ...o, r, step }; };

describe('攝影機', () => {
  it('標準距離下角色比舊版大一成以上，且可調整遠近', () => { const r = new CameraRig(); expect(720 / r.base(A, O)).toBeGreaterThan(1.1); expect(r.base(A, { ...O, zoom: 'far' })).toBe(720); expect(r.base(A, { ...O, zoom: 'near' })).toBeLessThan(r.base(A, O)); });
  it('直向螢幕仍看得到足夠寬度', () => { const r = new CameraRig(); expect(r.base(0.75, O) * 0.75).toBeGreaterThanOrEqual(CAM.minWidth - 1); });
  it('移動時往前預讀，轉身後改看另一側', () => { const { p, r, step } = quiet(); step({ right: true }, 150); expect(r.x - p.b.x).toBeGreaterThan(90); step({ left: true }, 90); expect(r.x - p.b.x).toBeLessThan(0); });
  it('原地跳躍時鏡頭幾乎不上下晃動', () => { const { r, step } = quiet(); step({}, 120); const y0 = r.y; let d = 0; for (let i = 0; i < 60; i++) { step({ jump: i < 20 }); d = Math.max(d, Math.abs(r.y - y0)); } expect(d).toBeLessThan(12); });
  it('按住下才會往下看，放開恢復；關閉動態鏡頭則不動', () => { const { r, step } = quiet(); step({}, 120); const y0 = r.y; step({ down: true }, 15); expect(Math.abs(r.y - y0)).toBeLessThan(4); step({ down: true }, 100); expect(r.y - y0).toBeGreaterThan(80); step({}, 120); expect(Math.abs(r.y - y0)).toBeLessThan(8); step({ down: true }, 100, { ...O, motion: false }); expect(Math.abs(r.y - y0)).toBeLessThan(8); });
  it('事件引導：看向遠處變化後回到玩家，移動或受擊立即取消', () => { const { w, p, r, step } = quiet(); r.show(w, A, p.b.x + 1200, p.cy); expect(r.showing).toBe(true); step({}, 60); expect(r.x - p.b.x).toBeGreaterThan(500); step({}, 120); expect(r.showing).toBe(false); expect(Math.abs(r.x - p.b.x)).toBeLessThan(120); r.show(w, A, p.b.x + 1200, p.cy); step({ right: true }, 60); expect(r.showing).toBe(false); });
  it('畫面內、太遠或有敵人警戒時不引導', () => { const { w, p, r } = quiet(); r.show(w, A, p.b.x + 100, p.cy); expect(r.showing).toBe(false); r.show(w, A, p.b.x + 9000, p.cy); expect(r.showing).toBe(false); const e = w.spawn({ kind: 'crawler', x: p.b.x + 300, y: p.b.y }); e.alerted = true; r.show(w, A, p.b.x + 1200, p.cy); expect(r.showing).toBe(false); });
  it('遠處有警戒敵人時拉遠，視野不低於舊版範圍', () => { const { w, p, r, step } = quiet(); const e = w.spawn({ kind: 'sniper', x: p.b.x + 620, y: p.b.y }); e.update = () => {}; e.alerted = true; step({}, 240); expect(r.h).toBeGreaterThan(700); });
  it('舊設定補上預設值', () => { expect(sanitize({})).toMatchObject({ zoom: 'std', tutorial: true }); expect(sanitize({ zoom: 'x', tutorial: false })).toMatchObject({ zoom: 'std', tutorial: false }); });
  it.each([1, 4, 5, 6, 8])('第 %i 關由機器人實玩：玩家不出畫面、鏡頭不越界不暴衝、魔王戰看得到雙方', (lv) => {
    const { s, w } = at(lv, 'nova'); const b = new Bot(s, { skill: 0.85, collect: false }), r = new CameraRig(); r.reset(w, A, O, true); let bad = 0, maxV = 0, boss = 0, both = 0, out = 0, lx = r.x, ly = r.y, n = 0, deaths = 0;
    for (; n < 60 * 420; n++) { const q = b.step(); if (q === 'level' || q === 'end') break; const W = s.world; if (W !== b.world || W.def.id !== lv) break; if (s.profile.s.deaths > deaths) { deaths = s.profile.s.deaths; } if ((r as any).w !== W) { (r as any).w = W; r.reset(W, A, O); lx = r.x; ly = r.y; } const tp = Math.hypot(W.player.b.x - W.player.b.px, W.player.b.y - W.player.b.py) > 60; const near = Math.abs(W.player.b.x - r.x) < 1500; r.update(W, DT, A, O); const hw = (r.h * A) / 2, P = W.player; if (!Number.isFinite(r.x + r.y + r.h)) bad++; if (r.x - hw < -1 || r.x + hw > W.def.w * TILE + 1 || r.y - r.h / 2 < -1 || r.y + r.h / 2 > W.def.h * TILE + 1) bad++; if (!r.showing && !(r as any).bossT && (Math.abs(P.b.x - r.x) > hw || Math.abs(P.cy - r.y) > r.h / 2)) out++; if (!tp && near && !r.showing) maxV = Math.max(maxV, Math.hypot(r.x - lx, r.y - ly)); lx = r.x; ly = r.y; if (W.boss && !W.boss.dead && !(r as any).bossT) { boss++; if (Math.abs(W.boss.b.x - r.x) < hw + W.boss.b.w / 2) both++; } }
    expect({ bad, out }).toEqual({ bad: 0, out: 0 }); expect(n).toBeGreaterThan(600); expect(maxV).toBeLessThan(140); if (boss) expect(both / boss).toBeGreaterThan(0.97); console.log(`L${lv} 幀 ${n} 最大位移 ${maxV.toFixed(0)}px/幀 魔王可見 ${boss ? ((both / boss) * 100).toFixed(1) : '-'}%`);
  }, 60000);
});
