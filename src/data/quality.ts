/** 畫質分級：只影響畫面，不影響判定、預警與速度 */
export type Tier = 'high' | 'mid' | 'low';
export interface TierCfg { /** 粒子數倍率 */ parts: number; maxParts: number; /** 環境微粒數量倍率（顯示哪些景深層由 parallax.ts 的 tier 決定） */ ambient: number; ghosts: boolean; /** 同時顯示的局部光數量 */ lights: number; /** 備援特效的網格細緻度 */ detail: number; /** 最高渲染高度 */ height: number }
export const TIERS: Record<Tier, TierCfg> = {
  high: { parts: 1, maxParts: 420, ambient: 1, ghosts: true, lights: 26, detail: 1, height: 1080 },
  mid: { parts: 0.6, maxParts: 240, ambient: 0.6, ghosts: true, lights: 12, detail: 0.75, height: 720 },
  low: { parts: 0.35, maxParts: 120, ambient: 0.4, ghosts: false, lights: 4, detail: 0.5, height: 540 },
};
export const LOWER: Record<Tier, Tier | null> = { high: 'mid', mid: 'low', low: null };
/** 自動模式：平均低於此幀率且持續數秒時降一級 */
export const AUTO_FPS = 45; /** 累積這麼久（毫秒）才判斷，慢裝置也能及時反應 */ export const AUTO_WINDOW = 4000;
