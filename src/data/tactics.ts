import type { Difficulty } from '../config/constants';
import type { AtkType, EnemyKind } from './enemies';
/** 敵人定位：決定等待、撤退、搜尋與彼此呼叫的方式 */
export type Role = 'rusher' | 'sniper' | 'heavy' | 'harasser' | 'support' | 'bomber' | 'controller' | 'sentry' | 'elite';
export interface Tactic { role: Role; /** 沒有輪到自己進攻時，與玩家保持的距離 */ hold: number; /** 生命低於此比例時撤退一次（0＝不撤退） */ retreat: number; /** 看不到玩家多久後改為搜尋（秒） */ memory: number; /** 發現玩家時呼叫此範圍內的同伴 */ call: number }
export const ROLE_NAME: Record<Role, string> = { rusher: '近戰突進', sniper: '遠程狙擊', heavy: '重裝推進', harasser: '空中騷擾', support: '支援治療', bomber: '自爆', controller: '控場', sentry: '固定防禦', elite: '精英' };
export const TACTICS: Record<EnemyKind, Tactic> = {
  crawler: { role: 'rusher', hold: 210, retreat: 0, memory: 2.5, call: 260 }, behemoth: { role: 'heavy', hold: 170, retreat: 0, memory: 4, call: 0 }, flyer: { role: 'harasser', hold: 300, retreat: 0.3, memory: 3, call: 300 },
  parasite: { role: 'rusher', hold: 190, retreat: 0, memory: 2, call: 0 }, jelly: { role: 'controller', hold: 170, retreat: 0, memory: 4, call: 0 }, scout: { role: 'harasser', hold: 340, retreat: 0.5, memory: 5, call: 460 },
  turret: { role: 'sentry', hold: 0, retreat: 0, memory: 3, call: 0 }, lmech: { role: 'rusher', hold: 230, retreat: 0, memory: 4, call: 380 }, hmech: { role: 'heavy', hold: 180, retreat: 0, memory: 5, call: 300 },
  sniper: { role: 'sniper', hold: 460, retreat: 0.45, memory: 5, call: 300 }, stealth: { role: 'rusher', hold: 260, retreat: 0.35, memory: 5, call: 0 }, elite: { role: 'elite', hold: 220, retreat: 0, memory: 6, call: 460 },
  medic: { role: 'support', hold: 420, retreat: 0.6, memory: 5, call: 380 }, bomber: { role: 'bomber', hold: 240, retreat: 0, memory: 3, call: 0 }, warden: { role: 'controller', hold: 380, retreat: 0.4, memory: 5, call: 300 },
};
/** 多敵協調：gap＝兩次進攻之間至少間隔（秒）、ranged＝同時進行的遠程攻擊上限、mercy＝玩家受擊後的緩衝（秒） */
export const COORD: Record<Difficulty, { gap: number; ranged: number; mercy: number }> = { story: { gap: 0.9, ranged: 1, mercy: 0.9 }, adventure: { gap: 0.4, ranged: 1, mercy: 0.45 }, guardian: { gap: 0.2, ranged: 2, mercy: 0.2 } };
export const RANGED: AtkType[] = ['shoot', 'beam', 'rain'];
/** 不占用進攻名額的支援動作 */
export const SUPPORT: AtkType[] = ['mend', 'summon', 'invis', 'field'];
/** 公平性下限（秒）：難度與階段加速後，預備動作也不得短於此；tp＝瞬移現身後到出手 */
export const FAIR = { windup: 0.38, follow: 0.32, tp: 0.34 };
/** 魔王登場演出秒數；quick＝重新挑戰、skip＝略過後保留的準備時間 */
export const INTRO = { boss: 2.6, omega: 3.6, quick: 0.9, skip: 0.4 };
/** 搜尋：前往最後看見的位置後，左右察看的時間 */
export const SEARCH = { look: 2.2, max: 7 };
/** 減速力場：半徑、持續時間、移動速度倍率 */
export const FIELD = { r: 120, life: 4.5, slow: 0.55, max: 3 };
/** 治療：每次回復目標最大生命的比例、每名單位可施放次數、距離 */
export const MEND = { k: 0.22, uses: 3, range: 460 };
