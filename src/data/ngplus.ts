import type { EnemyKind } from './enemies';
/** 新周目：保留部分成長，敵人更強且組合改變 */
export type ChalId = 'fragile' | 'swarm' | 'swift' | 'scarce';
export const CHALLENGES: Record<ChalId, { name: string; desc: string }> = {
  fragile: { name: '脆弱', desc: '受到的傷害 +30%。' }, swarm: { name: '圍攻', desc: '同時進攻的敵人增加一名。' }, swift: { name: '迅猛', desc: '敵人出招預備縮短 10%（仍保有最低反應時間）。' }, scarce: { name: '匱乏', desc: '治療裝置上限減半，敵人較少掉落補給。' },
};
export const NG = { hp: 0.35, dmg: 0.15, maxTier: 3, drop: 1.2, keepCrystals: 0.3, plusLoss: 2, chalReward: 0.25, bossCrystals: 120 };
/** 敵種替換：約三分之一的一般敵人換成較進階的種類。只在體型相近、移動方式相同者之間替換，地形仍適用 */
export const REMIX: Partial<Record<EnemyKind, EnemyKind>> = { crawler: 'bomber', flyer: 'scout', parasite: 'crawler', scout: 'medic', lmech: 'stealth', stealth: 'elite', jelly: 'flyer', bomber: 'parasite' };
