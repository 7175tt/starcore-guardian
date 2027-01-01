import type { GameEvent } from '../core/types';
import { FEEL, type FeelKind } from '../data/feedback';
import { BOSS_VFX } from '../data/vfx/bosses';
import { fx, PAL, spray } from '../data/vfx/common';
import { FOE_VFX, IMPACT, type Material } from '../data/vfx/enemies';
import type { EnemyKind } from '../data/enemies';
import type { VfxManager } from './VfxManager';
import type { VfxDef } from './VfxTypes';
export const materialOf = (kind: string): Material => BOSS_VFX[kind]?.mat ?? FOE_VFX[kind as EnemyKind]?.mat ?? 'metal';
const M = {} as Record<Material, { star: VfxDef; ring: VfxDef }>; for (const k of Object.keys(IMPACT) as Material[]) M[k] = { star: fx(k === 'metal' || k === 'stone' ? 'fx_impact_metal' : k === 'organic' ? 'fx_impact_organic' : k === 'shield' ? 'fx_impact_shield' : 'fx_impact', 'star', IMPACT[k].pal, 0.16, { n: 6, light: 70 }), ring: fx('fx_impact_heavy', 'ring', IMPACT[k].pal, 0.22, { w: 10 }) };
const CRIT = fx('fx_impact_critical', 'star', PAL.gold, 0.2, { n: 8, light: 130, pri: 2 }), WEAK = fx('fx_impact_weakpoint', 'ring', PAL.gold, 0.26, { w: 7, ry: 1 }), CUT = fx('fx_aria_echo_hit', 'cut', PAL.aria, 0.16, { w: 9 }), PIERCE = fx('fx_kairo_rail_impact', 'cut', PAL.kairo, 0.2, { w: 12, light: 90 }), GLITCH = fx('fx_nova_glitch', 'glitch', PAL.nova, 0.24, { n: 8 }), ORB = fx('fx_kairo_orb_explosion', 'converge', PAL.kairo, 0.12, { n: 8 }), ORB2 = fx('fx_kairo_orb_explosion', 'ring', PAL.kairo, 0.24, { play: 'impact', w: 9, light: 120 }), HEAVY = fx('fx_impact_heavy', 'star', PAL.rayne, 0.2, { n: 8, light: 90, pri: 2, alpha: 0.42 }), BOOM = fx('fx_explosion_small', 'star', PAL.metal, 0.34, { n: 9, light: 170 }), POP = fx('fx_explosion_small', 'ring', PAL.metal, 0.3, { w: 14 });
const BOOM2 = fx('fx_explosion_large', 'star', PAL.metal, 0.42, { n: 12, light: 220, pri: 2 }), ACID = fx('fx_enemy_acid_impact', 'shards', { core: 0xf8ffd8, main: 0xa8d838, edge: 0xe0ff90, dark: 0x506818 }, 0.34, { r: 44, n: 8, light: 70 }), VOID = fx('fx_enemy_void_impact', 'converge', PAL.energy, 0.26, { play: 'release', r: 48, n: 9, light: 90 });
/** 命中：依材質決定火花，依力道決定大小，依角色加上各自的切痕。位置為模擬算出的接觸點 */
export function impact(m: VfxManager, e: GameEvent, x: number, y: number) {
  const k = e.k as FeelKind, f = FEEL[k], mat: Material = e.guard ? 'shield' : materialOf(e.kind), id = m.w!.player.def.id, big = k === 'heavy' || k === 'charged', light = k === 'light', R = Math.max(f.star, e.crit ? FEEL.crit.star : 0), multi = e.mv === 'skill1' && id === 'rayne' || e.mv === 'skill0' && id !== 'rayne' && id !== 'nova', r = R * (multi ? 0.72 : 1), dir = e.dir || 1;
  m.spawn(M[mat].star, x, y, { dir, r: k === 'charged' ? r * 0.55 : big ? r * 0.65 : r, pal: e.block ? PAL.shield : undefined }); for (const b of IMPACT[mat].parts(Math.round((e.crit ? Math.max(f.parts, FEEL.crit.parts) : f.parts) * (multi ? 0.6 : 1)))) m.burst(b, x, y, dir); if (light) return;
  if (big && !e.block) { m.spawn(M[mat].ring, x, y, { r: R * 1.15 }); if (id === 'rayne') { m.spawn(HEAVY, x, y, { dir, r: R * 1.15 }); m.burst(spray('ember', 10, 360, 0.5, 3.4, PAL.rayne.main, { a: 0, spread: 1.1 }), x, y, dir); } }
  if (e.crit) m.spawn(CRIT, x, y, { dir, r: R * 1.2 }); if (e.weak) m.spawn(WEAK, x, y, { r: R * 0.95 });
  if (id === 'aria') m.spawn(CUT, x, y, { dir, len: R * 2.6, rot: m.rnd() * 1.6 - 0.8 }); else if (id === 'kairo' && e.mv !== 'skill2') m.spawn(PIERCE, x, y, { dir, len: big ? R * 3.4 : R * 2 }); else if (id === 'kairo') { m.spawn(ORB, x, y, { r: 40 }); m.spawn(ORB2, x, y, { r: 58, delay: 0.1 }); } else if (id === 'nova') m.spawn(GLITCH, x, y, { dir, r: R * 0.7 });
}
export function wallHit(m: VfxManager, e: GameEvent, x: number, y: number) { const d = Math.cos(e.r ?? 0) >= 0 ? -1 : 1, pal = e.owner === 'p' ? PAL[m.w!.player.def.id] : PAL.danger; if (e.kind === 'acid') m.spawn(ACID, x, y); else if (e.kind === 'void') m.spawn(VOID, x, y); m.spawn(M.metal.star, x, y, { dir: d, r: e.kind === 'rail' ? 52 : 26, pal }); m.burst(spray('spark', e.kind === 'rail' ? 12 : 5, 300, 0.24, 2, pal.edge, { a: 0, spread: 1.1 }), x, y, d); m.burst(spray('smoke', 1, 30, 0.4, 10, 0x8a8f9a, { minor: true }), x, y); }
/** 擊殺：機械短路爆裂、生物散裂；只用碎片與煙，不以整圈圓環代替 */
export function kill(m: VfxManager, e: GameEvent, x: number, y: number) {
  const mat = materialOf(e.kind), R = e.big ? 92 : 62, c = BOSS_VFX[e.kind]?.pal ?? FOE_VFX[e.kind as EnemyKind]?.pal ?? PAL.metal; m.spawn(e.big ? BOOM2 : BOOM, x, y, { r: R, pal: mat === 'metal' ? PAL.danger : c }); m.spawn(POP, x, y, { r: R * 1.05, pal: c, delay: 0.03 });
  if (mat === 'metal') { m.burst(spray('debris', e.big ? 16 : 10, 420, 0.9, 5, 0x6e7a88, { a: -1.57, spread: 1.7, up: -160 }), x, y); m.burst(spray('spark', e.big ? 18 : 11, 560, 0.4, 2.4, 0xffd080), x, y); m.burst(spray('smoke', e.big ? 7 : 4, 120, 0.8, 22, 0x59616e, { up: -60 }), x, y); } else { m.burst(spray('debris', e.big ? 14 : 9, 340, 0.8, 5, c.dark, { a: -1.57, spread: 1.9, up: -140 }), x, y); m.burst(spray('ember', e.big ? 20 : 13, 280, 0.6, 3.6, c.main, { up: -60 }), x, y); m.burst(spray('smoke', 4, 90, 0.7, 18, c.dark, { up: -30 }), x, y); }
}
