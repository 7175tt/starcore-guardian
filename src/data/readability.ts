import type { CharId } from './characters';
/** 戰鬥畫面的辨識度設定 */
export const RIM = { /** 輪廓光寬度（世界像素） */ width: 1.2, /** 被特效遮蔽時，本體疊回特效上方的最高不透明度 */ guard: 0.55 };
/** 各關主色與角色主色相近時加強輪廓光，並改用與場景相反的冷暖 */
const WARM = 0xffe2c0, COOL = 0xc8e6ff, PALE = 0xf4ecff;
const BASE: Record<string, { c: number; a: number }> = { landing: { c: COOL, a: 0.24 }, corridor: { c: WARM, a: 0.2 }, biolab: { c: PALE, a: 0.22 }, reactor: { c: WARM, a: 0.25 }, armory: { c: COOL, a: 0.25 }, dimension: { c: WARM, a: 0.24 }, temple: { c: COOL, a: 0.22 }, sanctum: { c: PALE, a: 0.24 } };
/** 顏色容易融入背景的組合 */
const CLASH: Record<CharId, string[]> = { rayne: ['landing', 'armory', 'temple'], aria: ['dimension', 'sanctum'], kairo: ['corridor', 'reactor'], nova: ['biolab', 'reactor'] };
export const rimOf = (theme: string, c: CharId) => { const b = BASE[theme] ?? { c: PALE, a: 0.22 }; return { c: b.c, a: b.a + (CLASH[c].includes(theme) ? 0.1 : 0) }; };
/** 浮動文字：size 為傷害數字相對 FEEL.text 的倍率；pop 為出現時放大的幅度；drift／rise 為往側上方移動的距離 */
export const TEXT = { size: 0.8, stroke: 4, pop: 0.18, popT: 0.06, drift: 26, rise: 22 };
