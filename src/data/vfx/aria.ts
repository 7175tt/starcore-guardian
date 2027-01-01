import type { MoveVfx, VfxDef } from '../../vfx/VfxTypes';
import { arc, fx, PAL, spray } from './common';
/** 艾莉亞：細長銳利的光刃。弧線薄、尾端尖、消散快 */
const C = PAL.aria, bit = (n: number, minor = true) => spray('spark', n, 320, 0.22, 2, C.edge, { a: 0, spread: 1, minor });
const S = (id: string, a0: number, a1: number, r: number, w: number, o: Partial<VfxDef> = {}) => arc(id, C, a0, a1, r, w, { dur: 0.16, pk: 0.035, jag: 0.06, ry: 0.62, parts: [bit(3)], ...o });
const cross = (id: string, r: number, w: number, o: Partial<VfxDef> = {}) => [S(id, -118, 52, r, w, { dur: 0.24, light: 110, ...o }), S('fx_slash_aria', 112, -56, r * 0.94, w * 0.8, { dur: 0.24, ...o, parts: undefined, light: 0, inside: id })];
export const ARIA: Record<string, MoveVfx> = {
  combo0: { hit: [3], hits: [[S('fx_slash_aria', -70, 44, 88, 17, { rot: 0.1, light: 70 })]] }, combo1: { hit: [3], hits: [[S('fx_aria_slash_reverse', 78, -66, 92, 20, { rot: -0.12, light: 70 })]] }, combo2: { hit: [3], hits: [[S('fx_slash_aria', -44, 30, 100, 14, { ry: 0.3, light: 70 })]] },
  combo3: { hit: [2, 3], hits: [[S('fx_aria_slash_reverse', 84, -70, 94, 20, { light: 80 })], cross('fx_aria_cross', 112, 30, { dur: 0.26, light: 130, pri: 2 })] },
  air: { hit: [2], hits: [[S('fx_slash_aria', -120, 62, 92, 20, { ry: 0.85, light: 70 })]] },
  heavy: { hit: [3], wind: [fx('fx_aria_charge', 'converge', C, 0.14, { anchor: 'tip', r: 30, n: 6 })], hits: [cross('fx_aria_heavy', 118, 32, { dur: 0.28, light: 130 })] },
  charged: { hit: [3, 4], wind: [fx('fx_aria_charge', 'glow', C, 0.1, { play: 'hold', anchor: 'tip', r: 34, light: 70 })], hits: [[S('fx_aria_heavy', -30, 24, 138, 20, { ry: 0.26, dur: 0.22, light: 120 }), fx('fx_aria_blink_trail', 'cut', C, 0.24, { anchor: 'chest', len: 150, w: 10, rot: -0.1, ox: -20 })], cross('fx_aria_cross', 138, 42, { dur: 0.34, light: 190, pri: 2, parts: [bit(12, false)] })] },
  // 六刀：斜下、上挑、橫、反橫、交錯、終結交叉；力道逐刀增加
  skill0: { hit: [0, 1, 2, 3, 4, 5], hits: [[S('fx_aria_flurry', -64, 30, 92, 15, { rot: 0.1, light: 60 })], [S('fx_aria_flurry', -96, 70, 96, 18, { light: 65 })], [S('fx_aria_flurry', 96, -14, 104, 17, { ry: 0.36, rot: 0.22, light: 70 })], [S('fx_aria_flurry', 80, -84, 104, 21, { light: 80 })], [S('fx_aria_flurry', -140, 40, 108, 23, { light: 90 }), S('fx_slash_aria', 120, -30, 98, 16, {})], cross('fx_aria_cross', 130, 40, { dur: 0.32, light: 170, pri: 2, parts: [bit(10, false)] })] },
  skill1: {}, // 起訖位置由模擬回傳，見 CharacterEffects.blink
  skill2: { hit: [1, 2, 3, 2], hits: [[S('fx_aria_rise', 110, -60, 92, 22, { ry: 0.5, oy: 24, rot: -0.3, light: 90 }), fx('fx_dust_land', 'ring', PAL.smoke, 0.3, { anchor: 'world', r: 70, ry: 0.22, oy: 40, parts: [spray('smoke', 4, 120, 0.4, 14, 0x9a94a8, { spread: 3, minor: true })] })], [S('fx_aria_rise', -190, 20, 96, 22, { ry: 0.36, rot: -0.2, layer: 'back', light: 80 }), S('fx_aria_rise', 180, 10, 96, 20, { ry: 0.36, rot: -0.2 })], [S('fx_aria_rise', -180, 170, 104, 20, { ry: 0.3, rot: 0.14, light: 90 })], [S('fx_aria_cross', 130, -130, 118, 28, { ry: 0.7, dur: 0.28, light: 130, pri: 2, parts: [spray('ember', 12, 260, 0.6, 2.4, C.edge, { spread: 3.2 })] })]] },
  skill3: { hits: [[fx('fx_aria_echo', 'glitch', C, 0.4, { anchor: 'chest', r: 54, n: 7 }), fx('fx_aria_echo', 'ring', C, 0.3, { anchor: 'chest', r: 66, w: 5, light: 110 })]] },
};
