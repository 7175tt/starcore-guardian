import type { CharId, Move } from '../characters';
import type { MoveVfx } from '../../vfx/VfxTypes';
import { ARIA } from './aria'; import { KAIRO } from './kairo'; import { NOVA } from './nova'; import { RAYNE } from './rayne';
export const CHAR_VFX: Record<CharId, Record<string, MoveVfx>> = { rayne: RAYNE, aria: ARIA, kairo: KAIRO, nova: NOVA };
/** 招式的行為分類：決定音效與演出，輔助技能不會套用揮砍 */
export type MoveClass = 'melee' | 'projectile' | 'guard' | 'buff' | 'summon' | 'teleport' | 'deploy' | 'area' | 'channel';
const CALL: Record<string, MoveClass> = { shield: 'guard', barrier: 'guard', echo: 'buff', drone: 'summon', trap: 'deploy', blink: 'teleport' };
export function moveClass(m: Move): MoveClass { const h = m.hits[0]; if (h?.type === 'call') return CALL[h.fn] ?? 'buff'; if (m.fx === 'emp' || m.fx === 'quake') return 'area'; if (m.fx === 'spin') return 'channel'; return h?.type === 'shot' ? 'projectile' : 'melee'; }
