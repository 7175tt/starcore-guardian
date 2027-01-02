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
/** 狀態文字的避讓：水平 dx、垂直 dy 內已有文字時往上錯開，最多 max 次；high 為重要狀態（完美閃避、升級、破綻）的起始高度 */
export const STATE_TEXT = { dx: 90, dy: 34, max: 8, high: { perfect: 148, levelup: 184, stunned: 44 } };
/** 各材質受擊時的反光：c 為疊加光色、a 為強度、t 為本體染色。金屬短促偏暖、生物組織泛紫紅且較暗、石材偏灰、能量體偏藍 */
export const HITLIGHT: Record<string, { c: number; a: number; t: number }> = { metal: { c: 0xffd8a8, a: 0.62, t: 0xffc8b0 }, organic: { c: 0xc050a0, a: 0.5, t: 0xff90a8 }, stone: { c: 0xb8a890, a: 0.45, t: 0xe8d0b8 }, energy: { c: 0x70d0ff, a: 0.7, t: 0xb0d8ff }, shield: { c: 0xa0c8ff, a: 0.6, t: 0xc0d8ff } };
/** 守衛待機圖第一格中頭部所在的正方形：左、上、邊長（以單格為 1） */
export const BOSS_FACE: Record<string, [number, number, number]> = { b1: [0.6, 0.5, 0.36], b2: [0.29, 0.05, 0.34], b3: [0.55, 0.38, 0.42], b4: [0.5, 0.28, 0.38], b5: [0.31, 0.07, 0.34], b6: [0.27, 0, 0.34], b7: [0.42, 0.19, 0.34], omega: [0.36, 0.05, 0.32] };
