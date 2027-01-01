import { Omega, type Boss } from '../entities/bosses/Boss';
import type { AtkType } from '../data/enemies';
import type { GameEvent } from '../core/types';
import { BOSS_VFX, OMEGA_SLASH, type Aura } from '../data/vfx/bosses';
import { fx, PAL, spray } from '../data/vfx/common';
import { RELEASE, SWING, WINDUP } from '../data/vfx/enemies';
import type { VfxDef } from './VfxTypes';
import type { VfxManager } from './VfxManager';
const C = PAL.danger, W0 = WINDUP(C), OS = OMEGA_SLASH(C); const SW = Object.fromEntries(Object.entries(SWING).map(([k, f]) => [k, f(C)])) as Record<string, VfxDef>, RL = Object.fromEntries(Object.entries(RELEASE).map(([k, f]) => [k, f!(C)])) as Partial<Record<AtkType, VfxDef[]>>;
const PZ = { clock: 'real' as const, pri: 4 }, pz = (shape: VfxDef['shape'], dur: number, o: Partial<VfxDef>) => fx('fx_boss_phase', shape, C, dur, { light: 260, even: true, alpha: shape === 'star' ? 0.5 : 0.85, ...PZ, ...o });
/** 轉階段：每個主題以不同的造形爆發，不共用同一顆光球 */
const PHASE: Record<Aura, VfxDef[]> = {
  heat: [pz('star', 0.5, { r: 200, n: 13 }), pz('ground', 0.9, { r: 260, h: 130, oy: 60 })], grid: [pz('glitch', 0.7, { r: 210, n: 34 }), pz('bolts', 0.6, { r: 200, n: 8 })], spore: [pz('star', 0.4, { r: 180, n: 9 }), pz('shards', 0.9, { r: 220, n: 18 })], orbit: [pz('ring', 0.7, { r: 260, ry: 0.3, w: 20, rot: 0.4 }), pz('ring', 0.8, { r: 230, ry: 0.5, w: 14, rot: -0.5 }), pz('bolts', 0.5, { r: 190, n: 9 })],
  dual: [pz('star', 0.45, { r: 190, n: 10, ox: -46, pal: PAL.danger }), pz('star', 0.55, { r: 190, n: 10, ox: 46, pal: PAL.kairo }), pz('bolts', 0.7, { r: 170, n: 7 })], prism: [0, 1, 2, 3, 4].map((i) => pz('cut', 0.4 + i * 0.12, { len: 420 - i * 40, w: 9, alpha: 0.7, light: 120, rot: (i * Math.PI) / 5 })), seal: [pz('ground', 1, { r: 320, h: 120, oy: 110 }), pz('star', 0.5, { r: 170, n: 8 })], core: [pz('bolts', 0.9, { r: 320, n: 16 }), pz('star', 0.6, { r: 260, n: 15 }), pz('ring', 0.7, { r: 330, ry: 0.4, w: 26 })],
};
const GO = [fx('fx_shockwave', 'ring', C, 0.5, { r: 220, ry: 0.4, w: 18, ...PZ }), fx('fx_boss_phase', 'bolts', C, 0.5, { r: 180, n: 9, light: 260, ...PZ })], BRK = fx('fx_guardbreak', 'shards', PAL.gold, 0.6, { r: 130, n: 12, light: 220, pri: 3 }), CORE = fx('fx_boss_core_break', 'star', PAL.gold, 0.4, { r: 150, n: 11, light: 260, pri: 3 });
const D = { clock: 'real' as const, pri: 5, even: true }, SPARK = fx('fx_enemy_stun', 'bolts', C, 0.3, { r: 60, n: 5, light: 120, ...D }), POP = fx('fx_explosion_large', 'star', C, 0.34, { r: 90, n: 8, light: 200, ...D }), IN = fx('fx_boss_core_break', 'converge', C, 0.75, { r: 260, n: 22, light: 260, ...D }), OUT = fx('fx_boss_death', 'star', C, 0.7, { r: 330, n: 15, light: 620, ...D }), OUTR = fx('fx_boss_death', 'ring', C, 0.9, { r: 380, w: 60, ...D }), SH = fx('fx_boss_death', 'shards', C, 1.3, { r: 300, n: 20, ...D }), DROP = fx('fx_dust_land', 'ground', C, 0.7, { r: 260, h: 60, ...D });
const FLAME = fx('fx_env_fire', 'ground', C, 1, { r: 70, h: 90, light: 120, ...D }), SCAN = fx('fx_nova_glitch', 'glitch', C, 0.4, { r: 120, n: 26, light: 160, ...D }), BLOOM = fx('fx_b3_spore', 'shards', C, 0.6, { r: 60, n: 9, light: 90, ...D }), ORBIT = fx('fx_boss_phase', 'ring', C, 0.6, { r: 200, w: 14, ry: 0.4, light: 160, ...D }), FACET = fx('fx_b6_rift', 'cut', C, 0.5, { len: 300, w: 14, light: 120, ...D }), FACETR = fx('fx_b6_collapse', 'shards', C, 0.9, { r: 300, n: 16, ...D });
/** 各守衛登場的落點演出 */
const ENTER = [fx('fx_dust_land', 'ground', C, 0.7, { r: 240, h: 70, light: 220, pri: 3, clock: 'real' }), fx('fx_charge_common', 'converge', C, 0.7, { r: 220, n: 18, light: 240, pri: 3, clock: 'real' })];
/** 敵人與守衛：預警、釋放、階段。配色與造形取自各自的設定 */
export function enemyEvent(m: VfxManager, e: GameEvent, x: number, y: number) {
  const w = m.w!; if (e.t === 'phase' || e.t === 'bossGo' || e.t === 'bossIntro' || e.t.startsWith('omega')) {
    const b = w.boss as Boss | null; if (!b) return; const pal = m.foePal(b), c = m.coreOf(b), cf = BOSS_VFX[b.bd.kind];
    if (e.t === 'phase') { for (const d0 of PHASE[cf.aura]) { const d = own(m, b.bd.kind, d0, 'phase'); m.spawn(d, c.x, c.y, { pal: cf.aura === 'dual' && d0.shape === 'star' ? d0.pal : pal, r: (d.r ?? 200) * (b.b.h > 200 ? 1.25 : 1) }); } m.burst(spray('debris', 20, 520, 1.1, 7, cf.debris, { a: -1.57, spread: 1.8, up: -200 }), c.x, c.y); m.burst(spray('ember', 24, 460, 1, 5, pal.main, { area: 50 }), c.x, c.y); }
    else if (e.t === 'bossIntro') { if (!b.quick) { if (b.bd.fly || cf.aura === 'prism' || cf.aura === 'core') m.spawn(ENTER[1], c.x, c.y, { pal, r: b.b.h }); else m.spawn(ENTER[0], b.b.x, b.b.y, { pal, r: b.b.w * 1.7 }); m.burst(spray('smoke', 12, 260, 1.2, 30, 0x8a8078, { spread: 3, up: -40 }), b.b.x, b.b.y - 6); m.burst(spray('debris', 14, 420, 1, 6, 0x7c7068, { a: -1.57, spread: 1.2, up: -160 }), b.b.x, b.b.y - 6); } } else if (e.t === 'bossGo') { for (const d of GO) m.spawn(d, c.x, c.y, { pal }); }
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
/** 依守衛取得專屬圖的版本；專屬圖未完成時沿用共用圖，共用圖也沒有就畫備援 */
const OWN = new Map<string, VfxDef>(); const own = (m: VfxManager, k: string, d: VfxDef, part: string) => { const id = `fx_${k}_${part}`; if (!m.hasArt(id)) return d; const q = k + part + d.shape + d.id; let o = OWN.get(q); if (!o) OWN.set(q, (o = { ...d, art: id })); return o; };
/** 守衛瓦解。共同骨架為「局部失效 → 核心塌縮 → 崩解 → 餘燼」，各主題的失效方式、節奏與收尾都不同。時間採真實時鐘，不受擊破慢動作拉長 */
export function bossDeath(m: VfxManager, b: Boss) {
  const cf = BOSS_VFX[b.bd.kind], K = b.bd.kind, pal = m.foePal(b), W = b.b.w, H = b.b.h, x = b.b.x, y = b.cy, fy = b.b.y, c = m.coreOf(b), big = H > 200 ? 1.3 : 1, R = () => m.rnd() - 0.5, O = (d: VfxDef) => own(m, K, d, 'death');
  const fail = (n: number, gap: number, d: VfxDef, r: number, q = pal) => { for (let i = 0; i < n; i++) m.spawn(d, x + R() * W * 1.1, y + R() * H * 0.85, { pal: q, delay: 0.05 + i * gap, r: r + i * 5, dir: i % 2 ? 1 : -1, rot: R() * 2 }); };
  const end = (t: number, q = pal, k = 1) => { m.spawn(IN, c.x, c.y, { pal: q, delay: Math.max(0, t - 0.75), r: 240 * big * k }); m.spawn(O(OUT), c.x, c.y, { pal: q, delay: t, r: 300 * big * k }); m.spawn(O(SH), c.x, c.y, { pal: q, delay: t + 0.02, r: 260 * big * k }); };
  const low = (t: number, q = pal, r = 260) => m.spawn(DROP, x, fy, { pal: q, delay: t, r: r * big });
  switch (cf.death) {
    case 'burn': fail(6, 0.12, POP, 64); end(1.1); for (let i = 0; i < 5; i++) m.spawn(FLAME, x + (i - 2) * W * 0.3, fy - 4, { pal, delay: 1.2 + i * 0.1, r: 62 + i * 6 }); low(1.15); break;
    case 'short': fail(11, 0.11, SPARK, 44); m.spawn(SCAN, x, y, { pal, delay: 0.5, r: H * 0.62 }); m.spawn(SCAN, x, y, { pal, delay: 0.95, r: H * 0.5 }); fail(4, 0.24, POP, 56, PAL.danger); end(1.45, pal, 0.8); break;
    case 'wither': fail(8, 0.16, BLOOM, 46, { ...pal, main: 0xb868ff, edge: 0xe8b8ff }); end(1.6, pal, 0.85); m.burst(spray('rise', 46, 190, 2.4, 4.4, 0xc080ff, { up: -160, area: H * 0.4 }), x, y); m.burst(spray('rise', 24, 150, 2.6, 3.4, pal.main, { up: -200, area: W * 0.5 }), x, fy - 20); break;
    case 'fall': for (let i = 0; i < 4; i++) m.spawn(ORBIT, x, y + i * 16, { pal, delay: i * 0.26, r: H * (0.8 - i * 0.12), rot: R() * 0.8 }); fail(5, 0.17, SPARK, 52); end(1.3, pal, 0.9); m.spawn(ORBIT, x, fy - 10, { pal, delay: 1.45, r: 220 * big }); low(1.45); break;
    case 'cores': fail(6, 0.14, POP, 66, PAL.danger); m.spawn(IN, c.x - 30, c.y, { pal: PAL.danger, delay: 0.2, r: 200 }); m.spawn(OUT, c.x - 30, c.y, { pal: PAL.danger, delay: 0.9, r: 250 }); end(1.7, PAL.kairo); low(1.75, pal, 300); break;
    case 'unfold': for (let i = 0; i < 6; i++) m.spawn(FACET, c.x, c.y, { pal: i % 2 ? PAL.gold : pal, delay: 0.1 + i * 0.16, rot: (i * Math.PI) / 6, len: H * (1 + i * 0.16) }); end(1.35, PAL.gold, 0.95); m.spawn(FACETR, c.x, c.y, { pal, delay: 1.4, r: 320 }); break;
    case 'crumble': for (let i = 0; i < 9; i++) m.burst(spray('debris', 5, 180, 1.5, 9, cf.debris, { spread: 3, up: -60 }), x + R() * W, y - H * 0.45 + i * H * 0.11); for (let i = 0; i < 4; i++) m.spawn(DROP, x + R() * W * 0.6, fy, { pal, delay: 0.3 + i * 0.3, r: 130 + i * 50 }); fail(4, 0.3, BRK, 60, pal); end(1.6, PAL.gold, 0.8); m.burst(spray('smoke', 20, 300, 2, 38, 0x8a8068, { spread: 3, up: -50 }), x, fy - 10); break;
    case 'light': fail(7, 0.15, SPARK, 60); for (let i = 0; i < 3; i++) m.spawn(ORBIT, c.x, c.y, { pal: i === 2 ? PAL.gold : pal, delay: 0.25 + i * 0.35, r: 300 - i * 70 }); end(1.6, PAL.gold, 1.1); m.spawn(OUTR, c.x, c.y, { pal: PAL.gold, delay: 1.65, r: 420 }); m.burst(spray('rise', 60, 220, 3, 4.4, 0xffeebb, { up: -260, area: H * 0.4 }), x, y); break;
  }
  m.burst(spray('debris', 18, 440, 1.3, 7, cf.debris, { a: -1.57, spread: 1.9, up: -240, area: W * 0.4 }), c.x, c.y); m.burst(spray('smoke', 10, 180, 1.4, 34, cf.mat === 'organic' ? pal.dark : 0x59616e, { up: -70, area: W * 0.4 }), x, y); m.burst(spray(cf.mat === 'metal' ? 'spark' : 'rise', 24, 420, 1.2, 4, pal.edge, { up: -80, area: W * 0.45 }), c.x, c.y);
}
