import { LEVEL_ROWS, T, TILE } from '../../config/constants';
import { getLevel } from './index';
import type { LevelDef } from './schema';
/** 訓練場：平坦場地加兩座平台。沿用該強度關卡的場景主題與敵人成長 */
export function trainingDef(tier: number): LevelDef {
  const w = 44, h = LEVEL_ROWS, gy = 18, tiles = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (y >= gy || y < 4 || !x || x === w - 1) tiles[y * w + x] = T.SOLID; for (const [a, b] of [[8, 13], [27, 32]]) for (let x = a; x < b; x++) tiles[(gy - 3) * w + x] = T.ONEWAY;
  const l = getLevel(tier); return { ...l, name: '訓練場', subtitle: '此處的一切都不會影響旅程進度', w, h, tiles, start: { x: 14.5 * TILE, y: gy * TILE }, props: [], doors: [], lasers: [], plats: [], spawns: [], arenas: [], zones: [], triggers: [], secrets: [], groups: [], objectives: [], syncs: [] };
}
