import { ITEMS, type ItemDef, type Slot } from '../data/items';
import { AFFIXES, AFFIX_IDS, SCHOOLS, type AffixId, type School, type StatW } from '../data/items/affixes';
import { derive, type Derived, type GearInst, type Profile } from './profile';
/** 裝備管理：詞條刻印、比較、鎖定、分解、排序、篩選與推薦配置 */
export const slotAffixes = (s: Slot) => AFFIX_IDS.filter((a) => AFFIXES[a].slots.includes(s));
export const IMPRINT = { crystals: 80, parts: 4 };
/** 可刻印的詞條格數：普通裝備沒有；二周目起，史詩以上多一格 */
export const affixSlots = (p: Profile, g: GearInst) => (ITEMS[g.id].rarity < 1 ? 0 : p.ng > 0 && ITEMS[g.id].rarity >= 3 ? 2 : 1);
export function imprint(p: Profile, id: string, a: AffixId, slot = 0): boolean {
  const g = p.bag.find((b) => b.id === id); if (!g || slot >= affixSlots(p, g) || !slotAffixes(ITEMS[id].slot).includes(a)) return false; const l = [...(g.affix ?? [])]; if (l.includes(a) || slot > l.length || p.crystals < IMPRINT.crystals || p.parts < IMPRINT.parts) return false; p.crystals -= IMPRINT.crystals; p.parts -= IMPRINT.parts; l[slot] = a; g.affix = l; return true;
}
export const toggleLock = (p: Profile, id: string) => { const g = p.bag.find((b) => b.id === id); if (g) g.lock = !g.lock; return !!g?.lock; };
export const canDismantle = (p: Profile, g: GearInst) => ITEMS[g.id].rarity > 0 && !g.lock && !Object.values(p.equip).includes(g.id);
export const dismantleGain = (g: GearInst) => ({ crystals: 20 + ITEMS[g.id].rarity * 20 + g.plus * 15, parts: 1 + ITEMS[g.id].rarity + Math.floor(g.plus / 2) });
export function dismantle(p: Profile, id: string): boolean { const g = p.bag.find((b) => b.id === id); if (!g || !canDismantle(p, g)) return false; const r = dismantleGain(g); p.crystals += r.crystals; p.parts += r.parts; if (!p.codex.includes(id)) p.codex.push(id); p.bag = p.bag.filter((b) => b !== g); return true; }
type Num = Exclude<{ [K in keyof Derived]: Derived[K] extends number ? K : never }[keyof Derived], undefined>;
export const CMP: [Num, string, (v: number) => string][] = [['atk', '攻擊', (v) => v.toFixed(0)], ['def', '防禦', (v) => v.toFixed(0)], ['hp', '生命', (v) => v.toFixed(0)], ['ep', '能量', (v) => v.toFixed(0)], ['regen', '能量恢復', (v) => v.toFixed(1)], ['crit', '暴擊', (v) => Math.round(v * 100) + '%'], ['skill', '技能傷害', (v) => Math.round(v * 100) + '%'], ['speed', '速度', (v) => v.toFixed(0)], ['dodgeCd', '閃避冷卻', (v) => v.toFixed(2) + ' 秒'], ['mech', '對機械', (v) => Math.round(v * 100) + '%'], ['bio', '對生物', (v) => Math.round(v * 100) + '%']];
/** 換上某裝備後的能力變化；只列出有差異者。good 表示變好 */
export function compare(p: Profile, id: string) { const a = derive(p), b = derive({ ...p, equip: { ...p.equip, [ITEMS[id].slot]: id } }); return CMP.filter(([k]) => Math.abs(b[k] - a[k]) > 1e-3).map(([k, name, f]) => ({ name, from: f(a[k]), to: f(b[k]), good: k === 'dodgeCd' ? b[k] < a[k] : b[k] > a[k] })).filter((d) => d.from !== d.to); }
export type SortKey = 'rarity' | 'plus' | 'name';
export type FilterKey = 'all' | 'upgradable' | 'affix' | 'locked' | 'fx';
const SORT: Record<SortKey, (a: GearInst, b: GearInst) => number> = { rarity: (a, b) => ITEMS[b.id].rarity - ITEMS[a.id].rarity || b.plus - a.plus, plus: (a, b) => b.plus - a.plus || ITEMS[b.id].rarity - ITEMS[a.id].rarity, name: (a, b) => ITEMS[a.id].name.localeCompare(ITEMS[b.id].name, 'zh-Hant') };
const FILTER: Record<FilterKey, (g: GearInst, i: ItemDef, cap: number) => boolean> = { all: () => true, upgradable: (g, _i, cap) => g.plus < cap, affix: (g) => !!g.affix?.length, locked: (g) => !!g.lock, fx: (_g, i) => !!i.fx };
export const plusCap = (p: Profile) => (p.ng > 0 ? 8 : 5);
export const listGear = (p: Profile, slot: Slot, sort: SortKey, filter: FilterKey) => p.bag.filter((g) => ITEMS[g.id].slot === slot && (FILTER[filter](g, ITEMS[g.id], plusCap(p)) || p.equip[slot] === g.id)).sort((a, b) => +(p.equip[slot] === b.id) - +(p.equip[slot] === a.id) || SORT[sort](a, b));
const score = (g: GearInst, s: School) => { const i = ITEMS[g.id], w = SCHOOLS[s].w; let n = i.rarity * 2 + (i.fx ? 6 : 0) + g.plus * 2; for (const k in w) n += (w[k as keyof StatW] ?? 0) * (i.mods[k as keyof StatW] ?? 0) * (1 + g.plus * 0.15); for (const a of g.affix ?? []) n += AFFIXES[a].school === s ? 25 : 5; return n; };
/** 依流派挑出每格最合適的裝備 */
export function recommend(p: Profile, s: School): Record<Slot, string> { const o = { ...p.equip }; for (const sl of Object.keys(o) as Slot[]) { const l = p.bag.filter((g) => ITEMS[g.id].slot === sl).sort((a, b) => score(b, s) - score(a, s)); if (l[0]) o[sl] = l[0].id; } return o; }
