import { Omega, type Boss } from '../entities/bosses/Boss';
import type { AtkType } from '../data/enemies';
import type { GameEvent } from '../core/types';
import { BOSS_VFX, OMEGA_SLASH } from '../data/vfx/bosses';
import { fx, PAL, spray } from '../data/vfx/common';
import { RELEASE, SWING, WINDUP } from '../data/vfx/enemies';
import type { VfxDef } from './VfxTypes';
import type { VfxManager } from './VfxManager';
const C = PAL.danger, W0 = WINDUP(C), OS = OMEGA_SLASH(C); const SW = Object.fromEntries(Object.entries(SWING).map(([k, f]) => [k, f(C)])) as Record<string, VfxDef>, RL = Object.fromEntries(Object.entries(RELEASE).map(([k, f]) => [k, f!(C)])) as Partial<Record<AtkType, VfxDef[]>>;
const PH = [fx('fx_boss_phase', 'ring', C, 0.9, { r: 300, w: 46, light: 420, pri: 4, clock: 'real' }), fx('fx_boss_phase', 'bolts', C, 0.8, { r: 260, n: 14, pri: 4, clock: 'real' }), fx('fx_boss_phase', 'shards', C, 0.9, { r: 260, n: 14, pri: 3, clock: 'real' })], BRK = fx('fx_guardbreak', 'shards', PAL.gold, 0.6, { r: 130, n: 12, light: 220, pri: 3 }), CORE = fx('fx_boss_core_break', 'star', PAL.gold, 0.4, { r: 150, n: 11, light: 260, pri: 3 });
const D = { clock: 'real' as const, pri: 5 }, SPARK = fx('fx_enemy_stun', 'bolts', C, 0.3, { r: 60, n: 5, light: 120, ...D }), POP = fx('fx_explosion_small', 'star', C, 0.34, { r: 90, n: 8, light: 200, ...D }), IN = fx('fx_boss_core_break', 'converge', C, 0.75, { r: 260, n: 22, light: 260, ...D }), OUT = fx('fx_boss_death', 'star', C, 0.7, { r: 330, n: 15, light: 620, ...D }), OUTR = fx('fx_boss_death', 'ring', C, 0.9, { r: 380, w: 60, ...D }), SH = fx('fx_boss_death', 'shards', C, 1.3, { r: 300, n: 20, ...D }), DROP = fx('fx_enemy_column', 'ground', C, 0.7, { r: 260, h: 60, ...D });
/** 敵人與守衛：預警、釋放、階段。配色與造形取自各自的設定 */
export function enemyEvent(m: VfxManager, e: GameEvent, x: number, y: number) {
  const w = m.w!; if (e.t === 'phase' || e.t === 'bossGo' || e.t === 'bossIntro' || e.t.startsWith('omega')) {
    const b = w.boss as Boss | null; if (!b) return; const pal = m.foePal(b), c = m.coreOf(b), cf = BOSS_VFX[b.bd.kind];
    if (e.t === 'phase') { for (const d of PH) m.spawn(d, c.x, c.y, { pal, r: (d.r ?? 200) * (b.b.h > 200 ? 1.25 : 1) }); m.burst(spray('debris', 20, 520, 1.1, 7, cf.debris, { a: -1.57, spread: 1.8, up: -200 }), c.x, c.y); m.burst(spray('ember', 24, 460, 1, 5, pal.main), c.x, c.y); }
    else if (e.t === 'bossIntro') { if (!b.quick) { m.burst(spray('smoke', 12, 260, 1.2, 30, 0x8a8078, { spread: 3, up: -40 }), b.b.x, b.b.y - 6); m.burst(spray('debris', 14, 420, 1, 6, 0x7c7068, { a: -1.57, spread: 1.2, up: -160 }), b.b.x, b.b.y - 6); } } else if (e.t === 'bossGo') { m.spawn(PH[0], c.x, c.y, { pal, r: 220 }); m.spawn(PH[1], c.x, c.y, { pal, r: 180 }); }
    else if (e.t === 'omegaShield' && !e.up) { m.spawn(BRK, c.x, c.y, { r: 260, pal }); m.spawn(CORE, c.x, c.y, { r: 210 }); m.burst(spray('debris', 26, 620, 1.1, 6, pal.edge, { up: -120 }), c.x, c.y); } return;
  }
  if (e.t === 'stunned') { m.spawn(BRK, x, y + 40, { r: 92 }); m.burst(spray('spark', 14, 460, 0.45, 2.6, 0xffe8a0), x, y + 40); return; }
  const q = m.foe(e.e); if (!q) return; const pal = m.foePal(q), cf = m.foeCfg(q), c = m.coreOf(q);
  if (e.t === 'windup') { if (['summon', 'invis', 'mend', 'field'].includes(e.kind) && !q.isBoss) return; const f = m.spawn(W0, c.x, c.y, { foe: q, hold: true, pal: e.heavy ? PAL.danger : pal, r: q.isBoss ? Math.min(150, q.b.h * 0.62) : 42 }); if (f) { f.len = e.dur; f.t = 0; f.def = durOf(e.dur); } return; }
  if (e.t === 'eswing') { const big = q instanceof Omega, d = big ? OS : SW[cf.swing], odd = (e.n ?? 0) % 2 === 0 && (e.n ?? 0) > 0, r = Math.max(e.w * 0.62, e.h * 0.62); m.spawn(d, x + e.dir * (d.shape === 'cut' ? e.w * 0.42 : d.shape === 'claw' ? e.w * 0.4 : e.w * 0.14), y, { dir: e.dir, g: odd ? -1 : 1, r, len: e.w * 1.15, pal, late: d.pk }); return; }
  if (e.t === 'atk') { const s = q.isBoss ? BOSS_VFX[q.def.kind].sig[e.atk] : undefined, L = s ?? RL[e.kind as AtkType]; if (!L) return; for (const d of L) { const low = d.shape === 'ground' || (d.ry ?? 1) < 0.5, rear = d.shape === 'cut' && e.kind === 'charge'; m.spawn(d, rear ? q.b.x - q.dir * q.b.w * 0.5 : d.shape === 'muzzle' ? q.b.x + q.dir * q.b.w * 0.5 : low ? q.b.x : c.x, low ? q.b.y - 2 : d.shape === 'muzzle' ? q.cy - (q.isBoss ? q.b.h * 0.12 : 0) : c.y, { dir: q.dir, pal: d.pal === PAL.smoke || d.pal === PAL.heal ? undefined : pal, r: !s && e.kind === 'burst' && q.cur?.w ? q.cur.w / 2 : undefined }); } }
}
/** 依實際前搖長度建立蓄力演出；同長度重複使用 */
const WD = new Map<number, VfxDef>(); const durOf = (t: number) => { const k = Math.round(t * 60); let d = WD.get(k); if (!d) WD.set(k, (d = { ...W0, dur: k / 60 + 0.05 })); return d; };
/** 守衛瓦解：局部失效 → 連續爆裂 → 核心塌縮 → 崩解與餘燼。時間採真實時鐘，不受擊破慢動作拉長 */
export function bossDeath(m: VfxManager, b: Boss) {
  const cf = BOSS_VFX[b.bd.kind], pal = m.foePal(b), W = b.b.w, H = b.b.h, x = b.b.x, y = b.cy, c = m.coreOf(b), big = H > 200 ? 1.3 : 1, N = big > 1 ? 9 : 7; const at = (i: number) => ({ x: x + (m.rnd() - 0.5) * W * 1.1, y: y + (m.rnd() - 0.5) * H * 0.85, d: 0.05 + i * 0.13 });
  for (let i = 0; i < N; i++) { const q = at(i); m.spawn(SPARK, q.x, q.y, { pal, delay: q.d, r: 46 + i * 5 }); if (i % 2) m.spawn(POP, q.x, q.y, { pal: cf.mat === 'organic' ? pal : PAL.danger, delay: q.d + 0.05, r: 62 + i * 7 }); }
  m.spawn(IN, c.x, c.y, { pal, delay: 0.55, r: 240 * big }); m.spawn(OUT, c.x, c.y, { pal, delay: 1.3, r: 300 * big }); m.spawn(OUTR, c.x, c.y, { pal, delay: 1.3, r: 340 * big }); m.spawn(SH, c.x, c.y, { pal: cf.death === 'unfold' || cf.death === 'light' ? PAL.gold : pal, delay: 1.32, r: 260 * big }); if (cf.death === 'cores') m.spawn(OUT, c.x + 30, c.y, { pal: PAL.kairo, delay: 1.45, r: 220 }); if (cf.death === 'crumble' || cf.death === 'fall') m.spawn(DROP, x, b.b.y, { pal, delay: 1.5, r: 260 * big });
  m.burst(spray('debris', 18, 440, 1.3, 7, cf.debris, { a: -1.57, spread: 1.9, up: -240 }), c.x, c.y); m.burst(spray('smoke', 10, 180, 1.4, 34, cf.mat === 'organic' ? pal.dark : 0x59616e, { up: -70 }), x, y); m.burst(spray(cf.mat === 'metal' ? 'spark' : 'rise', 24, 420, 1.2, 4, pal.edge, { up: -80 }), c.x, c.y);
}
