/** 戰鬥回饋表：所有打擊感數值集中於此。stop 以 1/60 秒的模擬影格計，屬於模擬的一部分；其餘欄位只影響畫面與聲音 */
export type FeelKind = 'light' | 'normal' | 'skill' | 'heavy' | 'charged' | 'crit' | 'block' | 'break' | 'perfect' | 'parry' | 'kill' | 'bossKill' | 'phase' | 'hurt' | 'hurtHeavy';
export interface Feel {
  /** 打擊停頓（影格） */ stop: number; /** 鏡頭震動 */ shake: number; /** 擊退倍率 */ kb: number;
  /** 全畫面閃光強度 0–1 */ flash: number; /** 命中粒子數 */ parts: number; /** 命中星芒半徑 */ star: number;
  /** 傷害數字字級 */ text: number; /** 鏡頭瞬間推近比例 */ zoom: number; /** 受擊者形變幅度 */ squash: number; sfx: string;
}
const F = (stop: number, shake: number, sfx: string, o: Partial<Feel> = {}): Feel => ({ stop, shake, sfx, kb: 1, flash: 0, parts: 6, star: 36, text: 22, zoom: 0, squash: 0.06, ...o });
export const FEEL: Record<FeelKind, Feel> = {
  light: F(0, 0, 'hit', { parts: 3, star: 24, text: 18, squash: 0.03 }), // 無人機、砲台、反傷等非直接攻擊
  normal: F(2, 2, 'hit'), // 33ms
  skill: F(2, 3, 'hit', { parts: 8, star: 42, text: 23, squash: 0.07 }),
  heavy: F(5, 6, 'hitHeavy', { parts: 14, star: 60, text: 27, zoom: 0.008, squash: 0.12 }), // 83ms
  charged: F(6, 9, 'hitHeavy', { kb: 1.1, parts: 20, star: 80, text: 30, zoom: 0.018, squash: 0.16 }), // 100ms
  crit: F(4, 4, 'crit', { kb: 1.12, parts: 12, star: 54, text: 30, zoom: 0.006, squash: 0.1 }), // 67ms，與原攻擊取較大值
  block: F(1, 1, 'clang', { kb: 0.6, parts: 5, star: 30, text: 17, squash: 0 }),
  break: F(8, 11, 'guardBreak', { flash: 0.25, parts: 26, star: 110, zoom: 0.03, squash: 0.18 }), // 133ms
  perfect: F(0, 0, 'perfect', { flash: 0.22, zoom: 0.02 }), // 以慢動作呈現
  parry: F(4, 5, 'parry', { flash: 0.22, parts: 14, star: 70, zoom: 0.025 }),
  kill: F(3, 3, '', { parts: 20, zoom: 0.006 }),
  bossKill: F(9, 22, 'bossDie', { flash: 0.8, zoom: 0.05 }),
  phase: F(8, 16, 'phase', { flash: 0.5, zoom: 0.035 }),
  hurt: F(3, 5, 'hurt', { parts: 9 }), hurtHeavy: F(5, 9, 'hurt', { parts: 14, flash: 0.15, zoom: 0.012 }),
};
/** 停頓後的冷卻倍數：冷卻期內同級或較輕的命中不再停頓，避免多段攻擊把畫面卡住（停頓最多佔約 1/4 時間） */
export const STOP_COOLDOWN = 3;

/** 反擊強化命中（每次出招只計第一下）：在原本的停頓上追加的影格數，與額外爆散的半徑、碎片數 */
export const COUNTER_HIT = { stop: 2, r: 78, parts: 16 };

/** 連擊評級 */
export const RANKS = ['D', 'C', 'B', 'A', 'S', 'SS'] as const;
export const RANK_AT = [0, 60, 140, 260, 420, 620];
export const COMBO = {
  time: 3, decayAfter: 1, decay: [10, 14, 20, 28, 38, 50],
  gain: { light: 2, normal: 10, skill: 14, heavy: 22, charged: 32, block: 2 } as Partial<Record<FeelKind, number>>,
  crit: 1.3, weak: 1.25, perfect: 30, parry: 36,
  /** 近六次出招中，同一招每多出現一次的得分倍率 */
  repeat: [1, 0.75, 0.5, 0.3, 0.2, 0.1], memory: 6,
  /** 連擊結束時依最高評級給予的晶石；需擊敗敵人且達五連擊 */
  reward: [0, 1, 2, 3, 5, 8], minHits: 5,
  /** 受擊後保留比例 */
  keep: { story: 0.75, adventure: 0.5, guardian: 0 },
};
