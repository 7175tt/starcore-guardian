import { STORY_AT } from '../dialogue/story';
import { TILE } from '../../config/constants';
import type { EnemyKind } from '../enemies';
import type { LevelDef } from './schema';
/**
 * 可選內容：以既有物件為基準放置，不改動地形與主線。
 * view＝地標眺望（四名角色各有不同感想）；beacon＝失聯訊標（啟動後迎戰一組敵人，可得材料與軍團的最後通訊）。
 */
interface Extra { view: [near: string, dx: number]; beacon?: { near: string; dx: number; foes: EnemyKind[] } }
export const EXTRAS: Record<number, Extra> = {
  1: { view: ['L1.t1', -4], beacon: { near: 'L1.cp2', dx: 5, foes: ['crawler', 'crawler', 'flyer'] } },
  2: { view: ['L2.t1', -3], beacon: { near: 'L2.cp2', dx: 5, foes: ['lmech', 'scout'] } },
  3: { view: ['L3.cp1', 4], beacon: { near: 'L3.cp2', dx: 3, foes: ['parasite', 'bomber', 'jelly'] } },
  4: { view: ['L4.cp1', -2], beacon: { near: 'L4.sup1', dx: 3, foes: ['flyer', 'scout', 'jelly'] } },
  5: { view: ['L5.t1', -3], beacon: { near: 'L5.cp4', dx: 3, foes: ['elite', 'medic'] } },
  6: { view: ['L6.t1', 3], beacon: { near: 'L6.cp2', dx: 3, foes: ['stealth', 'warden'] } },
  7: { view: ['L7.t1', -4], beacon: { near: 'L7.cp2', dx: 2, foes: ['elite', 'hmech', 'medic'] } },
  8: { view: ['L8.s1', 2] },
};
export function addExtras(def: LevelDef): LevelDef {
  const x = EXTRAS[def.id], at = (id: string, dx: number) => { const p = def.props.find((q) => q.id === id)!; return { x: p.x + dx * TILE, y: p.y }; };
  def.props.push({ id: `L${def.id}.view`, kind: 'holo', ...at(...x.view), log: `view.${def.id}`, label: '駐足眺望', optional: true });
  if (x.beacon) def.props.push({ id: `L${def.id}.beacon`, kind: 'beacon', ...at(x.beacon.near, x.beacon.dx), log: `ev.${def.id}`, foes: x.beacon.foes, label: '啟動失聯訊標（會引來敵人）', optional: true });
  const [sid, near, dx] = STORY_AT[def.id]; def.triggers.push({ id: sid, x: at(near, dx).x, dialogue: sid });
  return def;
}
