export const TILE = 48;
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const DT = 1 / 60;
export const GRAVITY = 2400;
export const JUMP_V = 920;
export const MAX_FALL = 980;
export const LEVEL_ROWS = 26;
export const COYOTE = 0.1;
export const BUFFER = 0.14;
export const PERFECT_WINDOW = 0.17;
export const MAX_LEVEL = 20;
export const SAVE_VERSION = 2;

/** 地形圖塊代碼 */
export const T = {
  EMPTY: 0, SOLID: 1, ONEWAY: 2, BREAK: 3, PHASE_A: 4, PHASE_B: 5, HAZARD: 6, CONV_L: 7, CONV_R: 8, DOOR: 9,
} as const;

export type Difficulty = 'story' | 'adventure' | 'guardian';
export interface DiffCfg {
  name: string; desc: string; enemyHp: number; enemyDmg: number; windup: number; cooldown: number;
  dodge: number; combo: number; recover: number; heals: number; drop: number; slots: number;
}
/** 高難度主要改變反應速度、攻擊組合與同時進攻數，生命值僅小幅變動 */
export const DIFFICULTY: Record<Difficulty, DiffCfg> = {
  story: { name: '故事模式', desc: '戰鬥較容易，著重劇情、探索與解謎。', enemyHp: 0.75, enemyDmg: 0.55, windup: 1.3, cooldown: 1.4, dodge: 0.3, combo: 0, recover: 1.15, heals: 5, drop: 1.5, slots: 1 },
  adventure: { name: '冒險模式', desc: '標準戰鬥難度，兼顧操作與策略。', enemyHp: 1, enemyDmg: 0.85, windup: 1, cooldown: 1, dodge: 1, combo: 0.25, recover: 0.9, heals: 4, drop: 1, slots: 2 },
  guardian: { name: '守護者模式', desc: '敵人更靈活、組合攻擊更多，補給有限。', enemyHp: 1.12, enemyDmg: 1.1, windup: 0.82, cooldown: 0.72, dodge: 1.8, combo: 0.5, recover: 0.75, heals: 3, drop: 0.65, slots: 3 },
};
