/** 守衛挑戰的固定配置（依關卡），接近主線首次抵達該守衛時的成長 */
export const PRESET: { lvl: number; gear: string[]; plus: number; skill: number }[] = [
  { lvl: 3, gear: ['w1'], plus: 0, skill: 0 }, { lvl: 5, gear: ['w1', 'c1', 'a1'], plus: 1, skill: 1 }, { lvl: 7, gear: ['w2', 'c1', 'a1'], plus: 2, skill: 1 }, { lvl: 8, gear: ['w3', 'c2', 'a1', 'm1'], plus: 2, skill: 1 },
  { lvl: 10, gear: ['w4', 'c2', 'a2', 'm1', 's1'], plus: 2, skill: 2 }, { lvl: 11, gear: ['w4', 'c3', 'a2', 'm2', 's1'], plus: 3, skill: 2 }, { lvl: 13, gear: ['w5', 'c3', 'a3', 'm2', 's2'], plus: 3, skill: 2 }, { lvl: 14, gear: ['w5', 'c3', 'a3', 'm2', 's3'], plus: 4, skill: 3 },
];
