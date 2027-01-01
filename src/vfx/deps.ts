import { CATALOG, BY_KEY, type AssetSpec } from '../art/catalog';
import { CHAR_VFX } from '../data/vfx';
import type { CharId } from '../data/characters';
import { BOSS_VFX } from '../data/vfx/bosses';
import { FOE_VFX, RELEASE, SWING } from '../data/vfx/enemies';
import { PAL } from '../data/vfx/common';
import { BOSSES } from '../data/enemies/bosses';
import { ENEMIES, type AttackDef, type EnemyKind } from '../data/enemies';
import { ENV_ART } from './EnvironmentEffects';
import type { VfxDef } from './VfxTypes';
export interface VfxContext { char: CharId; kinds: Iterable<string>; theme: string; /** 場景雷射或能量柱 */ lasers?: boolean }
/** 每個角色除了招式資料以外，由事件與狀態引用的圖 */
const HERO_EXTRA: Record<CharId, string[]> = {
  rayne: ['fx_rayne_shield', 'fx_rayne_shield_break', 'fx_rayne_charge', 'fx_rayne_spin_back'],
  // 其他角色使用「緊急護盾」道具時，顯示的是通用的裝甲護盾
  aria: ['fx_rayne_shield', 'fx_rayne_shield_break', 'fx_aria_blink_start', 'fx_aria_blink_trail', 'fx_aria_blink_end', 'fx_aria_echo_hit', 'fx_aria_charge'],
  kairo: ['fx_rayne_shield', 'fx_rayne_shield_break', 'fx_kairo_tracer', 'fx_kairo_rail_trail', 'fx_kairo_rail_impact', 'fx_kairo_orb_trail', 'fx_kairo_orb_explosion', 'fx_kairo_trap_arc', 'fx_kairo_trap_activate', 'fx_kairo_charge'],
  nova: ['fx_nova_orb', 'fx_nova_pulse_trail', 'fx_nova_drone_fire', 'fx_nova_barrier', 'fx_nova_barrier_break', 'fx_nova_glitch', 'fx_nova_charge'],
};
/** 守衛瓦解方式（BossEffects.bossDeath）額外借用的圖 */
const DEATH_EXTRA: Record<string, string[]> = { burn: ['fx_env_fire'], short: ['fx_enemy_stun', 'fx_nova_glitch'], wither: ['fx_b3_spore'], fall: ['fx_enemy_stun'], cores: [], unfold: ['fx_b6_rift', 'fx_b6_collapse'], crumble: [], light: ['fx_enemy_stun'] };
/** 所有場合都可能出現的敵方圖：傳送與重生、隱形現身、擊破 */
const ALWAYS = ['fx_enemy_teleport', 'fx_enemy_shield', 'fx_enemy_reveal'];
const arts = (l: VfxDef[]) => l.flatMap((d) => [d.art, d.pair].filter((k): k is string => !!k));
/** 這個場景會用到的全部特效圖，以及第一個使用者（供檢查報告）。跨角色、跨守衛的引用都在此解析 */
export function requiredVfx(c: VfxContext): Map<string, string> {
  const o = new Map<string, string>(), add = (why: string, ...k: (string | undefined)[]) => { for (const q of k) if (q && BY_KEY.get(q)?.type === 'vfx' && !o.has(q)) o.set(q, why); };
  for (const a of CATALOG) if (a.type === 'vfx' && a.group === 11) add('共用', a.key); add('共用', 'fx_contact_shadow', ...ALWAYS);
  for (const [k, m] of Object.entries(CHAR_VFX[c.char])) for (const l of [m.wind ?? [], ...(m.hits ?? []), m.end ?? []]) add(`${c.char}.${k}`, ...arts(l)); add(`${c.char} 狀態`, ...HERO_EXTRA[c.char]);
  const attack = (who: string, a: AttackDef) => { add(`${who}.${a.id}`, ...arts(RELEASE[a.type]?.(PAL.danger) ?? [])); if (a.type === 'beam' || a.type === 'rain') add(`${who}.${a.id}`, 'fx_enemy_laser_body', 'fx_enemy_laser_end', 'fx_enemy_column'); if (a.type === 'invis') add(`${who}.${a.id}`, 'fx_enemy_cloak', 'fx_enemy_reveal'); if (a.proj === 'missile') add(who, 'fx_enemy_missile_smoke'); if (a.proj === 'acid') add(who, 'fx_enemy_acid_impact'); if (a.proj === 'void') add(who, 'fx_enemy_void_impact'); };
  for (const k of c.kinds) { const b = BOSS_VFX[k]; if (b) { for (const a of CATALOG) if (a.type === 'vfx' && a.who === k) add(k, a.key); add(k, ...arts(Object.values(b.sig).flat()), ...arts([SWING[b.swing](b.pal)]), 'fx_boss_phase', 'fx_boss_death', 'fx_boss_core_break', ...DEATH_EXTRA[b.death]); for (const a of BOSSES[k].attacks) attack(k, a); if (k === 'omega') add(k, 'fx_omega_slash'); } else { const f = FOE_VFX[k as EnemyKind]; if (!f) continue; add(k, ...arts([SWING[f.swing](f.pal)])); for (const a of ENEMIES[k as EnemyKind].attacks) attack(k, a); } }
  if (c.lasers) add('關卡雷射', 'fx_enemy_laser_body', 'fx_enemy_laser_end'); add('環境', ...ENV_ART(c.theme)); return o;
}
/** 守衛專用：可延後到接近守衛房時才載入，未到位前以備援呈現 */
export const bossOnly = (a: AssetSpec) => a.type === 'vfx' && a.group === 17;
