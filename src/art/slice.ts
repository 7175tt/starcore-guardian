import { BY_KEY, type AssetSpec } from './catalog';
import { neededArt } from './need';
import { CHARACTERS, type CharId } from '../data/characters';
import { ENEMIES } from '../data/enemies';
import { BOSSES } from '../data/enemies/bosses';
import { ITEMS } from '../data/items';
import { getLevel } from '../data/levels';
/** 美術垂直切片：以指定角色遊玩某一關時，畫面上會出現的最小資源子集 */
export const SLICES: Record<string, { name: string; level: number; char: CharId }> = { level1: { name: '第 1 關・雷恩', level: 1, char: 'rayne' } };
export function sliceArt(id: string): AssetSpec[] {
  const s = SLICES[id]; if (!s) throw new Error(`未知的切片：${id}（可用：${Object.keys(SLICES).join('、')}）`);
  const d = getLevel(s.level), k = new Set(neededArt(d, s.char, { has: () => true, base: (kind, alias) => (alias && !BY_KEY.has(kind + '_idle') ? alias : kind) }));
  // 介面：立繪、頭像、技能圖示、地圖與道具圖示；裝備為起始裝備與本關可取得者
  for (const q of ['portrait_' + s.char, 'avatar_' + s.char, ...CHARACTERS[s.char].skills.map((q) => 'icon_' + q.icon)]) k.add(q); for (const q of BY_KEY.keys()) if (q.startsWith('ui_')) k.add(q);
  const gear = ['w0', 'c0', 'a0', 'm0', 's0', ...d.props.flatMap((p) => (p.loot && ITEMS[p.loot] ? [p.loot] : [])), ...d.arenas.flatMap((a) => (a.boss ? [BOSSES[a.boss].reward] : []))]; for (const g of gear) k.add(`item_${ITEMS[g].slot}_${ITEMS[g].rarity}`);
  // 遊戲會預先載入、但只有其他角色使用的圖
  const only: Record<string, CharId> = { prop_trap: 'kairo', prop_drone: 'nova' }; for (const q in only) if (only[q] !== s.char) k.delete(q);
  // 投射物：只留下本角色、本關敵人與守衛、可取得裝備會射出的種類
  const c = CHARACTERS[s.char], shots = new Set<string>(); for (const m of [...c.combo, c.air, c.heavy, c.charged, ...c.skills.map((q) => q.move)]) for (const h of m.hits) if (h.type === 'shot') shots.add(h.kind ?? 'bolt'); if (gear.some((g) => ITEMS[g].fx === 'wave')) shots.add('slashwave');
  for (const [id, e] of Object.entries({ ...ENEMIES, ...BOSSES })) if (k.has(id + '_idle')) for (const a of e.attacks) { if (a.proj) shots.add(a.proj); if (a.type === 'shock') shots.add('wave'); } for (const q of [...k]) if (/^fx_[a-z]+$/.test(q) && BY_KEY.get(q)?.type !== 'vfx' && !shots.has(q.slice(3))) k.delete(q);
  return [...k].map((q) => BY_KEY.get(q)).filter((a): a is AssetSpec => !!a);
}
