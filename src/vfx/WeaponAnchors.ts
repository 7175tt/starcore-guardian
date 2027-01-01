import data from '../art/anchors.json';
import type { AnchorName } from './VfxTypes';
type A = { t: number[][]; b: number[][]; o?: number[][]; x?: number[] };
const DATA = data as Record<string, A | undefined>;
/** 精靈的實際擺放狀態；掛點由此換算，自動涵蓋縮放、左右翻轉、重力反轉與影格校正 */
export interface Pose { key: string; f: number; x: number; y: number; ox: number; oy: number; /** 單格顯示邊長 */ size: number; dir: 1 | -1; g: 1 | -1; h: number }
export const makePose = (): Pose => ({ key: '', f: 0, x: 0, y: 0, ox: 0.5, oy: 0.9, size: 128, dir: 1, g: 1, h: 84 });
export function anchorAt(p: Pose, n: AnchorName): { x: number; y: number } {
  const foot = p.g === 1 ? p.y : p.y + 0; if (n === 'feet') return { x: p.x, y: foot }; if (n === 'chest' || n === 'world') return { x: p.x, y: foot - p.h * 0.56 * p.g };
  const d = DATA[p.key], l = d && (n === 'tip' ? d.t : n === 'off' ? d.o ?? d.t : d.b), q = l?.[Math.min(p.f, l.length - 1)]; if (!q) return { x: p.x + p.dir * (n === 'tip' ? 44 : 14), y: foot - p.h * 0.56 * p.g };
  // ox／oy 為未翻轉座標中的原點；翻轉以原點為軸
  return { x: p.x + (q[0] - p.ox) * p.size * p.dir, y: p.y + (q[1] - p.oy) * p.size * p.g };
}
/** 該格原圖是否已畫有槍口火光 */
export const baked = (key: string, f: number) => !!DATA[key]?.x?.[f];
