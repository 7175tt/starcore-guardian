import type { Tier } from './quality';
/**
 * 七層景深（0 最遠、6 最近），每關主題各自設定。
 * art：使用該主題的背景圖（0 遠、1 中、2 近、3 前景）；haze：大氣染色與脈動光；motes：漂浮微粒。
 * 微粒只是引擎粒子，不取代任何正式美術。
 */
export interface LayerCfg {
  kind: 'art' | 'haze' | 'motes' | 'fore'; on: boolean; /** 背景圖編號 */ art?: 0 | 1 | 2 | 3; /** 水平視差：0 固定於畫面、1 與地形同步、>1 比地形更近 */ f: number; /** 垂直視差 */ fy: number;
  /** 自動橫移（像素／秒） */ drift: number; alpha: number; tint: string; /** 是否水平循環 */ loop: boolean; /** 顯示此層的最低畫質 */ tier: Tier;
  mote?: MoteCfg; /** 大氣脈動：振幅與頻率 */ pulse?: { a: number; hz: number };
}
export interface MoteCfg { shape: 'dot' | 'ember' | 'bit' | 'line' | 'ring'; n: number; /** 每秒位移 */ vx: number; vy: number; sway: number; size: [number, number]; c: string[] }
/** 主題特有的偶發動態：流星、警示光、熔爐閃爍、能量脈衝 */
export interface StreakCfg { every: number; dur: number; vx: number; vy: number; len: number; c: string; w: number }
export interface Scenery { layers: LayerCfg[]; streak?: StreakCfg }
const M = (shape: MoteCfg['shape'], n: number, vx: number, vy: number, sway: number, size: [number, number], ...c: string[]): MoteCfg => ({ shape, n, vx, vy, sway, size, c });
interface Spec { drift?: number; haze: [string, number]; pulse?: [number, number]; far: MoteCfg; near: MoteCfg; fore?: number; streak?: StreakCfg }
const make = (s: Spec): Scenery => ({ streak: s.streak, layers: [
  { kind: 'art', on: true, art: 0, f: 0.06, fy: 0.006, drift: s.drift ?? 0.7, alpha: 1, tint: '#ffffff', loop: true, tier: 'low' },
  { kind: 'haze', on: true, f: 0, fy: 0, drift: 0, alpha: s.haze[1], tint: s.haze[0], loop: false, tier: 'mid', pulse: s.pulse && { a: s.pulse[0], hz: s.pulse[1] } },
  { kind: 'art', on: true, art: 1, f: 0.28, fy: 0.028, drift: 0, alpha: 1, tint: '#ffffff', loop: true, tier: 'low' },
  { kind: 'motes', on: true, f: 0.4, fy: 0.1, drift: 0, alpha: 0.4, tint: '#ffffff', loop: true, tier: 'mid', mote: s.far },
  { kind: 'art', on: true, art: 2, f: 0.55, fy: 0.055, drift: 0, alpha: 1, tint: '#ffffff', loop: true, tier: 'mid' },
  { kind: 'motes', on: true, f: 0.92, fy: 0.9, drift: 0, alpha: 0.6, tint: '#ffffff', loop: true, tier: 'low', mote: s.near },
  /* 前景剪影：使用專用的 bg_*_3；尚未產製時畫面端會略過此層（近景圖不透明，不能代用） */
  { kind: 'fore', on: (s.fore ?? 0) > 0, art: 3, f: 1.35, fy: 0.5, drift: 0, alpha: s.fore ?? 0, tint: '#05070c', loop: true, tier: 'high' },
] });
export const SCENERY: Record<string, Scenery> = {
  // 餘火升騰、隕石劃過
  landing: make({ haze: ['#ff6a30', 0.1], pulse: [0.4, 0.23], far: M('dot', 14, -8, 2, 6, [1, 2], '#9fb4d0'), near: M('ember', 18, 14, -34, 18, [1.5, 3], '#ff9a4a', '#ffcf80'), fore: 0.5, streak: { every: 7, dur: 0.9, vx: -900, vy: 420, len: 120, c: '#ffd0a0', w: 2 } }),
  // 通風氣流與巡邏警示光
  corridor: make({ drift: 0, haze: ['#27a8d8', 0.07], pulse: [0.5, 0.35], far: M('dot', 12, -22, 0, 3, [1, 2], '#8fd8f0'), near: M('dot', 14, -46, 4, 5, [1, 2.2], '#a8c4d8'), fore: 0.45, streak: { every: 4.5, dur: 1.3, vx: 1300, vy: 0, len: 220, c: '#ff5a50', w: 3 } }),
  // 飄散孢子，緩慢呼吸的光
  biolab: make({ drift: 0, haze: ['#7a48c8', 0.12], pulse: [0.5, 0.16], far: M('ring', 10, 3, -10, 14, [3, 6], '#8fdca8'), near: M('dot', 26, 5, -14, 26, [1.5, 4], '#c08cff', '#8ff0b0'), fore: 0.5 }),
  // 失重碎片朝各方向漂浮，反應爐脈衝
  reactor: make({ drift: 1.4, haze: ['#58d8ff', 0.09], pulse: [0.7, 0.5], far: M('bit', 12, 9, 3, 10, [2, 4], '#7fa8c0'), near: M('bit', 16, -7, -5, 20, [2, 5], '#a8d8ee', '#6f94aa'), fore: 0.35 }),
  // 熔爐火光與落下的焊接火花
  armory: make({ drift: 0, haze: ['#ff5a1e', 0.12], pulse: [0.6, 0.7], far: M('dot', 12, 6, -12, 6, [1, 2.4], '#a07860'), near: M('ember', 24, 8, 92, 5, [1.2, 2.6], '#ffb050', '#ff7a30'), fore: 0.55 }),
  // 線框碎片向上飄，空間脈動
  dimension: make({ drift: 3, haze: ['#6a4cff', 0.13], pulse: [0.6, 0.2], far: M('ring', 12, -6, -16, 22, [3, 9], '#a48cff'), near: M('bit', 20, 4, -24, 30, [2, 5], '#ffc95c', '#8f7bff'), fore: 0.35, streak: { every: 5, dur: 1.1, vx: 500, vy: -700, len: 160, c: '#c8b8ff', w: 2 } }),
  // 金色微塵緩降
  temple: make({ drift: 0.3, haze: ['#f0c050', 0.07], pulse: [0.4, 0.12], far: M('dot', 16, 2, 7, 8, [1, 2], '#e8cc80'), near: M('ember', 18, -3, 11, 12, [1.2, 2.6], '#ffe09a', '#d8a848'), fore: 0.5 }),
  // 星核引力：微粒向上匯聚
  sanctum: make({ drift: 1, haze: ['#8a4cff', 0.12], pulse: [0.6, 0.28], far: M('dot', 16, 0, -30, 6, [1, 2.4], '#c0a8ff'), near: M('ember', 22, 0, -52, 14, [1.4, 3], '#c89cff', '#ffffff'), fore: 0.4, streak: { every: 6, dur: 0.8, vx: 0, vy: -1100, len: 190, c: '#d8c0ff', w: 2 } }),
};
