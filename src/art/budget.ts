import type { AssetSpec } from './catalog';
import type { Tier } from '../data/quality';
/** 特效圖集在各畫質的解析度倍率：大型圖集在中、低畫質減半，顯示大小不變 */
export const vfxScale = (a: Pick<AssetSpec, 'type' | 'w' | 'h'>, t: Tier) => (a.type !== 'vfx' || t === 'high' ? 1 : t === 'mid' ? (a.w * a.h >= 384 * 256 ? 0.5 : 1) : a.w * a.h >= 128 * 128 ? 0.5 : 1);
/** 圖集整張的像素尺寸 */
export const sheetSize = (a: AssetSpec, t: Tier = 'high'): [number, number] => { const k = vfxScale(a, t), c = a.type === 'vfx' ? a.cols ?? a.frames : a.frames, r = a.type === 'vfx' ? Math.ceil(a.frames / c) : 1; return [Math.round(c * a.w * k), Math.round(r * a.h * k)]; };
/** 解碼後的 RGBA 記憶體（位元組）。WebP 只減少下載量，不減少此值 */
export const texBytes = (a: AssetSpec, t: Tier = 'high') => { const [w, h] = sheetSize(a, t); return w * h * 4; };
/** 換關後可保留重複使用的貼圖上限；超過時由最久未使用的開始釋放 */
export const KEEP_MB: Record<Tier, number> = { high: 320, mid: 200, low: 120 };
/** 同時下載與解碼的圖片數量：大型圖片同時解碼會造成記憶體尖峰 */
export const PARALLEL: Record<Tier, number> = { high: 6, mid: 4, low: 3 };
