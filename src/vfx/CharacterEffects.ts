import type { GameEvent } from '../core/types';
import type { VfxManager } from './VfxManager';
import { fx, PAL, spray } from '../data/vfx/common';
const BL0 = fx('fx_aria_blink_start', 'converge', PAL.aria, 0.16, { play: 'release', r: 56, n: 10, light: 90 }), BLT = fx('fx_aria_blink_trail', 'cut', PAL.aria, 0.3, { w: 7 }), BL1 = fx('fx_aria_blink_end', 'star', PAL.aria, 0.22, { r: 56, n: 6, light: 120 });
const PERF = fx('fx_perfect_dodge', 'ring', PAL.gold, 0.34, { r: 96, w: 8, light: 130, clock: 'real', pri: 2 }), PERF2 = fx('fx_perfect_dodge', 'shards', PAL.gold, 0.4, { r: 84, n: 8, clock: 'real', pri: 2 }), PARRY = fx('fx_parry', 'star', PAL.gold, 0.3, { r: 84, n: 9, light: 200, pri: 3, clock: 'real' }), BLOCK = fx('fx_block', 'star', PAL.shield, 0.16, { r: 42, n: 5, light: 70 });
const SH = fx('fx_impact_shield', 'ring', PAL.shield, 0.24, { r: 30, w: 6 }), HEAL = fx('fx_heal', 'ring', PAL.heal, 0.5, { r: 52, ry: 0.28, w: 7, light: 110 }), LV = fx('fx_levelup', 'ring', PAL.gold, 0.8, { r: 130, ry: 0.28, w: 14, light: 200, clock: 'real', pri: 2 }), LV2 = fx('fx_levelup', 'glow', PAL.gold, 0.9, { r: 90, light: 190, clock: 'real' });
const TRAP = fx('fx_kairo_trap_arc', 'bolts', PAL.kairo, 0.5, { r: 118, n: 10, light: 220, pri: 2 }), TRAP2 = fx('fx_kairo_trap_activate', 'ring', PAL.kairo, 0.36, { r: 112, w: 18 }), DRONE = fx('fx_nova_drone_fire', 'glitch', PAL.nova, 0.1, { r: 15, n: 4, light: 46 }), HURT = fx('fx_impact', 'star', PAL.danger, 0.18, { r: 40, n: 6, light: 80 }), ECHOHIT = fx('fx_aria_echo_hit', 'cut', { ...PAL.aria, main: 0xc04cff }, 0.18, { w: 8 });
const SBK = { nova: fx('fx_nova_barrier_break', 'glitch', PAL.nova, 0.5, { r: 110, n: 20, light: 200, pri: 3 }), rayne: fx('fx_rayne_shield_break', 'shards', PAL.rayne, 0.55, { r: 120, n: 12, light: 200, pri: 3 }) };
/** 角色狀態類事件。回傳是否已處理 */
export function characterEvent(m: VfxManager, e: GameEvent, x: number, y: number): boolean {
  const w = m.w!, p = w.player, b = p.b;
  switch (e.t === 'fx' ? 'fx:' + e.id : e.t) {
    case 'fx:blink': { const x1 = e.x2 as number, L = Math.abs(x1 - x), d = Math.sign(x1 - x) || p.dir, mid = (x + x1) / 2; m.spawn(BL0, x, y, { dir: d }); for (let i = 0; i < 5; i++) { const s = [1, 0.72, 0.86, 0.55, 0.4][i], o = [0, -20, 17, -34, 31][i]; m.spawn(BLT, mid + d * (L * (1 - s) * 0.5) * (i % 2 ? -1 : 1) * 0.9, y + o, { dir: d, len: L * s, delay: i * 0.014 }); } m.spawn(BL1, x1, y, { dir: d, delay: 0.03 }); m.burst(spray('spark', 12, 380, 0.3, 2.2, PAL.aria.edge, { a: 0, spread: 0.7 }), x1, y, d); for (let i = 0; i < 4; i++) m.burst(spray('ember', 2, 60, 0.4, 2.2, PAL.aria.main, { minor: true }), x + (x1 - x) * (i / 4), y + (i % 2 ? 16 : -14)); return true; }
    case 'fx:trap': m.spawn(TRAP, x, y - 24); m.spawn(TRAP2, x, y - 10, { r: 112 }); m.burst(spray('spark', 16, 460, 0.4, 2.4, PAL.kairo.edge, { a: -1.57, spread: 1.5 }), x, y - 10); return true;
    case 'fx:drone': m.spawn(DRONE, x + p.dir * 14, y, { dir: p.dir }); return true;
    case 'fx:shieldHit': m.shieldHit.dir = e.dir; m.shieldHit.t = 0; m.spawn(SH, x + e.dir * 50, y - 8, { pal: PAL[p.def.id] }); m.burst(spray('spark', 6, 260, 0.24, 2, PAL[p.def.id].edge, { a: 0, spread: 1 }), x + e.dir * 50, y - 8, e.dir); return true;
    case 'fx:shieldBreak': m.spawn(SBK[p.def.id === 'nova' ? 'nova' : 'rayne'], x, y, { r: 96, pal: PAL[p.def.id] }); m.burst(spray(p.def.id === 'nova' ? 'bit' : 'debris', 16, 380, 0.7, 4, PAL[p.def.id].edge, { up: -120 }), x, y); return true;
    case 'fx:block': m.spawn(BLOCK, x, y, { dir: p.dir }); m.burst(spray('spark', 7, 340, 0.24, 2, 0xd8f0ff, { a: 0, spread: 1 }), x, y, p.dir); return true;
    case 'perfect': if (e.text === '完美防禦') { m.spawn(PARRY, b.x + p.dir * 34, p.cy - 6, { dir: p.dir }); m.spawn(PERF, b.x + p.dir * 34, p.cy - 6, { r: 78 }); m.burst(spray('spark', 16, 620, 0.35, 2.6, 0xfff0b0, { a: 0, spread: 1.3 }), b.x + p.dir * 34, p.cy - 6, p.dir); } else { m.spawn(PERF, b.x, p.cy); m.spawn(PERF2, b.x, p.cy); } return true;
    case 'pdmg': m.spawn(HURT, x, y - 6, { dir: -p.dir }); m.burst(spray('spark', 7, 300, 0.3, 2.2, 0xff8060), x, y); return true;
    case 'heal': m.spawn(HEAL, b.x, b.y - 2); m.burst(spray('rise', 9, 60, 0.9, 3.4, 0x8affb0, { up: -140 }), b.x, b.y - 24); return true;
    case 'levelup': m.spawn(LV, b.x, b.y - 2); m.spawn(LV2, b.x, p.cy); m.burst(spray('rise', 22, 130, 1.2, 4, 0xffe080, { up: -260 }), b.x, b.y - 10); return true;
    case 'dmg': if (e.echo) m.spawn(ECHOHIT, x - 20, y, { len: 90, rot: m.rnd() * 2 - 1, dir: p.dir, delay: 0.07 }); return true;
    case 'release': return true;
  } return false;
}
