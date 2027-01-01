import type { MoveVfx, VfxDef } from '../../vfx/VfxTypes';
import { fx, PAL, spray } from './common';
/** 凱洛：電漿與磁軌。短促、直線、帶電弧 */
const C = PAL.kairo; const mz = (r: number, o: Partial<VfxDef> = {}) => fx('fx_muzzle', 'muzzle', C, 0.09, { anchor: 'tip', r, stick: 0.05, light: r * 3, parts: [spray('spark', 3, 380, 0.14, 1.8, C.edge, { a: 0, spread: 0.5, minor: true }), spray('smoke', 1, 30, 0.4, 9, 0x7a8ca8, { up: -20, minor: true })], ...o });
export const KAIRO: Record<string, MoveVfx> = {
  combo0: { hit: [3], hits: [[mz(22)]] }, combo1: { hit: [3], hits: [[mz(22)]] }, combo2: { hit: [3, 3], hits: [[mz(20)], [mz(25)]] }, air: { hit: [2], hits: [[mz(22)]] },
  heavy: { hit: [3], wind: [fx('fx_kairo_charge', 'converge', C, 0.13, { anchor: 'tip', r: 26, n: 6, light: 50 })], hits: [[mz(38, { id: 'fx_kairo_muzzle_heavy', art: 'fx_kairo_muzzle_heavy', dur: 0.14 }), fx('fx_shockwave', 'ring', C, 0.2, { anchor: 'tip', r: 36, ry: 1.6, w: 6, minor: true })]] },
  charged: { hit: [3], hits: [[mz(50, { id: 'fx_kairo_rail_release', art: 'fx_kairo_rail_release', dur: 0.18, pri: 2 }), fx('fx_shockwave', 'ring', C, 0.26, { anchor: 'tip', r: 40, ry: 1.7, w: 7 }), fx('fx_kairo_trap_arc', 'bolts', C, 0.26, { anchor: 'tip', r: 46, n: 4, minor: true })]] },
  skill0: { hit: [1, 3, 4, 3, 4], rest: 2, hits: [[mz(24)], [mz(25)], [mz(26)], [mz(27)], [mz(34, { dur: 0.13 })]] },
  skill1: { hit: [3], wind: [fx('fx_kairo_charge', 'converge', C, 0.3, { anchor: 'tip', r: 62, n: 14, light: 120, pri: 2 }), fx('fx_kairo_trap_arc', 'bolts', C, 0.14, { anchor: 'tip', r: 34, n: 3 })], hits: [[mz(66, { id: 'fx_kairo_rail_release', art: 'fx_kairo_rail_release', dur: 0.24, pri: 3, parts: [spray('spark', 14, 620, 0.25, 2.4, C.edge, { a: 0, spread: 0.7 }), spray('smoke', 5, 90, 0.6, 16, 0x7a8ca8, { up: -20, minor: true })] }), fx('fx_shockwave', 'ring', C, 0.3, { anchor: 'tip', r: 52, ry: 1.7, w: 9 }), fx('fx_kairo_trap_arc', 'bolts', C, 0.34, { anchor: 'tip', r: 70, n: 6, minor: true })]] },
  skill2: { hit: [2], wind: [fx('fx_kairo_charge', 'converge', C, 0.1, { anchor: 'tip', r: 34, n: 8 })], hits: [[fx('fx_muzzle', 'star', C, 0.2, { anchor: 'tip', r: 46, n: 4, light: 120 })]] },
  skill3: { hit: [3], hits: [[fx('fx_kairo_trap_activate', 'ring', C, 0.3, { anchor: 'feet', r: 44, ry: 0.3, w: 6, ox: 40 })]] },
};
