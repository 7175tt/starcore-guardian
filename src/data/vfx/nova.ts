import type { MoveVfx, VfxDef } from '../../vfx/VfxTypes';
import { fx, PAL, spray } from './common';
/** 諾瓦：訊號與電路。分段、方格化、節點狀 */
const C = PAL.nova; const mz = (r: number, o: Partial<VfxDef> = {}) => fx('fx_nova_muzzle', 'glitch', C, 0.12, { anchor: 'tip', r, n: 5, stick: 0.05, light: r * 3.2, parts: [spray('bit', 3, 220, 0.24, 2.4, C.edge, { a: 0, spread: 0.8, minor: true })], ...o });
export const NOVA: Record<string, MoveVfx> = {
  combo0: { hit: [3], hits: [[mz(20)]] }, combo1: { hit: [3], hits: [[mz(20)]] }, combo2: { hit: [3], hits: [[mz(30, { n: 9, dur: 0.16 })]] }, air: { hit: [2], hits: [[mz(20)]] },
  heavy: { hit: [3], wind: [fx('fx_nova_charge', 'converge', C, 0.11, { anchor: 'tip', r: 28, n: 6 })], hits: [[mz(44, { n: 14, dur: 0.2 }), fx('fx_shockwave', 'ring', C, 0.2, { anchor: 'tip', r: 46, ry: 1.3, w: 6 })]] },
  charged: { hit: [3], wind: [fx('fx_nova_charge', 'glow', C, 0.09, { play: 'hold', anchor: 'tip', r: 46, light: 120 })], hits: [[mz(54, { n: 16, dur: 0.24, pri: 2 }), fx('fx_nova_emp_arc', 'bolts', C, 0.3, { anchor: 'tip', r: 52, n: 5, minor: true })]] },
  skill0: { hit: [4], hits: [[fx('fx_nova_wave', 'wave', C, 0.26, { anchor: 'tip', r: 64, light: 170, parts: [spray('bit', 12, 380, 0.34, 3, C.edge, { a: 0, spread: 1 })] })]] },
  skill1: { hit: [2], hits: [[fx('fx_nova_drone_deploy', 'glitch', C, 0.45, { anchor: 'chest', r: 40, n: 12, ox: -42, oy: -48, light: 90 }), fx('fx_nova_drone_deploy', 'ring', C, 0.35, { anchor: 'chest', r: 40, w: 5, ox: -42, oy: -48 })]] },
  skill2: { hit: [3], wind: [fx('fx_nova_charge', 'converge', C, 0.12, { anchor: 'chest', r: 60, n: 9, light: 90 })], hits: [[fx('fx_nova_emp', 'field', C, 0.6, { anchor: 'chest', len: 640, h: 420, light: 320, pri: 3, parts: [spray('bit', 18, 520, 0.5, 3, C.edge, { spread: 3.2 })] }), fx('fx_nova_emp_arc', 'bolts', C, 0.5, { anchor: 'chest', r: 190, n: 8, minor: true })]] },
  skill3: { hit: [3], hits: [[fx('fx_nova_barrier', 'glitch', C, 0.4, { anchor: 'chest', r: 60, n: 14, light: 150 })]] },
};
