import type { AtkType, EnemyKind } from '../enemies';
import type { MoveVfx, Pal, VfxDef } from '../../vfx/VfxTypes';
import { arc, fx, PAL, spray } from './common';
export type Material = 'metal' | 'organic' | 'shield' | 'stone' | 'energy';
export type SwingKind = 'claw' | 'blade' | 'hammer' | 'spear' | 'energy';
export interface FoeVfx { mat: Material; swing: SwingKind; pal: Pal; /** 能量核心相對身體中心的位置（身高比例） */ core: [number, number] }
const p = (main: number, edge: number, dark: number): Pal => ({ core: 0xffffff, main, edge, dark });
const F = (mat: Material, swing: SwingKind, pal: Pal, core: [number, number] = [0, 0]): FoeVfx => ({ mat, swing, pal, core });
export const FOE_VFX: Record<EnemyKind, FoeVfx> = {
  crawler: F('organic', 'claw', p(0xa060ff, 0xd8b0ff, 0x481890), [0.3, 0.1]), behemoth: F('organic', 'hammer', p(0xb8c850, 0xf0f8a0, 0x485818), [0.2, 0]), flyer: F('organic', 'energy', p(0x38d8e8, 0xb0f8ff, 0x106080)), parasite: F('organic', 'claw', p(0xff4878, 0xffb0c0, 0x801030), [0.2, 0.2]), jelly: F('energy', 'energy', p(0x9a86ff, 0xd8d0ff, 0x4030a0)),
  scout: F('metal', 'energy', p(0xffb848, 0xffe8b0, 0x905810)), turret: F('metal', 'energy', p(0xff5848, 0xffb8a0, 0x801810), [0.4, 0.1]), lmech: F('metal', 'blade', p(0x58b0ff, 0xc8e8ff, 0x1848a0)), hmech: F('metal', 'hammer', p(0xff8040, 0xffd0a0, 0x903010)), sniper: F('metal', 'energy', p(0x48e0c0, 0xc0fff0, 0x106858), [0.5, 0.25]), stealth: F('metal', 'blade', p(0x9078ff, 0xd8d0ff, 0x402898)), elite: F('metal', 'spear', p(0xffd860, 0xfff4c0, 0x987018)),
  medic: F('metal', 'energy', p(0x60f0a0, 0xc0ffd8, 0x187848)), bomber: F('organic', 'energy', p(0xff9840, 0xffe0a0, 0xa04010)), warden: F('metal', 'energy', p(0x78b8ff, 0xd8ecff, 0x284898)),
};
/** 近戰揮擊：依武器種類決定造形；半徑由實際判定範圍帶入 */
export const SWING: Record<SwingKind, (c: Pal) => VfxDef> = {
  claw: (c) => fx('fx_enemy_claw', 'claw', c, 0.2, { pk: 0.02, n: 3, light: 60, parts: [spray('spark', 3, 240, 0.2, 2, c.edge, { a: 0, spread: 0.8, minor: true })] }),
  blade: (c) => arc('fx_enemy_slash', c, -115, 60, 90, 24, { anchor: 'world', dur: 0.2, pk: 0.02, ry: 0.72, light: 80 }), spear: (c) => fx('fx_enemy_charge', 'cut', c, 0.2, { pk: 0.02, w: 20, light: 80 }),
  hammer: (c) => arc('fx_enemy_slash', c, -130, 70, 100, 50, { anchor: 'world', dur: 0.3, pk: 0.02, jag: 0.5, light: 110, parts: [spray('debris', 5, 260, 0.5, 4, c.dark, { spread: 1.6, up: -160, minor: true })] }), energy: (c) => arc('fx_enemy_slash', c, -100, 80, 90, 34, { anchor: 'world', dur: 0.24, pk: 0.02, jag: 0.15, light: 100 }),
};
/** 招式釋放瞬間的演出（近戰另由 SWING 處理） */
export const RELEASE: Partial<Record<AtkType, (c: Pal) => VfxDef[]>> = {
  charge: (c) => [fx('fx_enemy_charge', 'cut', c, 0.3, { len: 130, w: 26, alpha: 0.7, parts: [spray('smoke', 6, 200, 0.5, 16, 0x8a8078, { a: Math.PI, spread: 0.7 })] })], leap: () => [fx('fx_dust_land', 'ring', PAL.smoke, 0.3, { r: 60, ry: 0.22, parts: [spray('smoke', 5, 130, 0.45, 14, 0x8a8078, { spread: 3 })] })],
  shock: (c) => [fx('fx_shockwave', 'ground', c, 0.5, { r: 130, h: 60, light: 180, pri: 2, parts: [spray('debris', 10, 380, 0.8, 5, 0x7c7068, { a: -Math.PI / 2, spread: 1.3, up: -200 }), spray('smoke', 6, 180, 0.7, 20, 0x8a8078, { spread: 3 })] })], burst: (c) => [fx('fx_enemy_explosion', 'ring', c, 0.36, { r: 140, w: 22, light: 200 }), fx('fx_kairo_trap_arc', 'bolts', c, 0.34, { r: 130, n: 8 })],
  shoot: (c) => [fx('fx_enemy_muzzle', 'muzzle', c, 0.14, { r: 30, light: 90 })], beam: (c) => [fx('fx_enemy_laser_start', 'star', c, 0.26, { r: 60, n: 7, light: 150 })], summon: (c) => [fx('fx_enemy_teleport', 'ring', c, 0.5, { r: 90, w: 8, ry: 0.3 })], invis: (c) => [fx('fx_enemy_cloak', 'glitch', c, 0.45, { r: 50, n: 14 })], dive: (c) => [fx('fx_enemy_charge', 'ring', c, 0.3, { r: 70, w: 12 })], rain: (c) => [fx('fx_enemy_column', 'star', c, 0.3, { r: 60, n: 6, light: 120 })], field: (c) => [fx('fx_enemy_shield', 'ring', c, 0.5, { r: 70, w: 8 })], mend: () => [fx('fx_heal', 'ring', PAL.heal, 0.5, { r: 60, w: 8 })],
};
export const WINDUP = (c: Pal): VfxDef => fx('fx_charge_common', 'converge', c, 0.5, { r: 46, n: 7, light: 60 });
export const IMPACT: Record<Material, { pal: Pal; parts: (n: number) => NonNullable<VfxDef['parts']> }> = {
  metal: { pal: PAL.metal, parts: (n) => [spray('spark', n, 520, 0.28, 2.2, 0xffe0a0, { a: 0, spread: 0.9 }), spray('debris', Math.ceil(n / 4), 260, 0.55, 3, 0x8a94a4, { a: 0, spread: 1.2, up: -140, minor: true })] },
  organic: { pal: PAL.organic, parts: (n) => [spray('ember', n, 300, 0.36, 3, 0xc88cff, { a: 0, spread: 1 }), spray('debris', Math.ceil(n / 3), 220, 0.5, 3.4, 0x6c3090, { a: 0, spread: 1.3, up: -120, minor: true })] },
  shield: { pal: PAL.shield, parts: (n) => [spray('spark', n, 260, 0.24, 1.8, 0xc8ecff, { a: Math.PI, spread: 1.1 })] },
  stone: { pal: PAL.stone, parts: (n) => [spray('debris', n, 300, 0.6, 4, 0xa89878, { a: 0, spread: 1.2, up: -140 }), spray('smoke', Math.ceil(n / 4), 90, 0.5, 14, 0xa09888, { spread: 2, minor: true })] },
  energy: { pal: PAL.energy, parts: (n) => [spray('bit', n, 340, 0.4, 2.6, 0xd0c0ff, { a: 0, spread: 1.4 })] },
};
export type { MoveVfx };
