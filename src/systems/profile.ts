import { CHARACTERS, type CharId } from '../data/characters';
import { ITEMS, type Fx, type Slot } from '../data/items';
import { AFFIXES, SCHOOLS, type AffixId, type School } from '../data/items/affixes';
import type { ChalId } from '../data/ngplus';
import { LEVELS, MAX_LEVEL, SAVE_VERSION, type Difficulty } from '../config/constants';

export type StatKey = 'hp' | 'ep' | 'atk' | 'def' | 'skill' | 'regen' | 'crit' | 'dodge';
export const STAT_INFO: Record<StatKey, { name: string; per: string }> = {
  hp: { name: '最大生命值', per: '+12' }, ep: { name: '最大能量值', per: '+8' }, atk: { name: '攻擊力', per: '+2' }, def: { name: '防禦力', per: '+2' },
  skill: { name: '技能傷害', per: '+6%' }, regen: { name: '能量恢復速度', per: '+0.8/秒' }, crit: { name: '暴擊率', per: '+2%' }, dodge: { name: '閃避效率', per: '冷卻 −6%' },
};
export interface GearInst { id: string; plus: number; /** 刻印的詞條 */ affix?: AffixId[]; /** 鎖定後不可分解 */ lock?: boolean }
/** 每關試玩統計 */
export interface LevelStat { time: number; deaths: number; healsUsed: number }
export const newPerLevel = (): Record<number, LevelStat> => Object.fromEntries(Array.from({ length: LEVELS }, (_, i) => [i + 1, { time: 0, deaths: 0, healsUsed: 0 }]));
export interface Profile {
  version: number; char: CharId; difficulty: Difficulty; /** 本輪用過的最低難度 */ lowDiff: Difficulty; level: number; checkpoint: string | null; hp: number; ep: number; xp: number; lvl: number; points: number;
  stats: Record<StatKey, number>; equip: Record<Slot, string>; bag: GearInst[]; crystals: number; parts: number; heals: number; cells: number; shields: number;
  skillLv: number[]; flags: string[]; logs: string[]; seen: string[]; skins: string[]; skin: string; secondWind: boolean; cleared: boolean; unlocked: number;
  s: { time: number; kills: number; puzzles: number; secrets: number; items: number; deaths: number; bestCombo: number; bestRank: number; /** 完美閃避 */ dodges: number; /** 完美防禦 */ parries: number; /** 各關（1–8）耗時、死亡與治療次數 */ perLevel: Record<number, LevelStat>; /** 四個技能的施放次數 */ skillCasts: number[]; /** 完美閃避與完美防禦次數（試玩報告用） */ perfectDodges: number; perfectParries: number };
  /** 各關已探索區段（0／1 字串）與自訂地圖標記 */ map: Record<number, string>; marks: { l: number; x: number; y: number; k: number }[]; /** 曾取得的裝備（分解後仍計入收集） */ codex: string[]; /** 周目：0 為一周目 */ ng: number; /** 啟用中的周目挑戰 */ chal: ChalId[];
}
export function newProfile(char: CharId, difficulty: Difficulty): Profile {
  const p: Profile = {
    version: SAVE_VERSION, char, difficulty, lowDiff: difficulty, level: 1, checkpoint: null, hp: 1, ep: 1, xp: 0, lvl: 1, points: 0,
    stats: { hp: 0, ep: 0, atk: 0, def: 0, skill: 0, regen: 0, crit: 0, dodge: 0 },
    equip: { weapon: 'w0', core: 'c0', armor: 'a0', mobility: 'm0', skill: 's0' }, bag: ['w0', 'c0', 'a0', 'm0', 's0'].map((id) => ({ id, plus: 0 })),
    crystals: 0, parts: 0, heals: 3, cells: 1, shields: 0, skillLv: [0, 0, 0, 0], flags: [], logs: [], seen: [], skins: ['default'], skin: 'default', secondWind: true, cleared: false, unlocked: 1,
    s: { time: 0, kills: 0, puzzles: 0, secrets: 0, items: 0, deaths: 0, bestCombo: 0, bestRank: 0, dodges: 0, parries: 0, perLevel: newPerLevel(), skillCasts: [0, 0, 0, 0], perfectDodges: 0, perfectParries: 0 }, map: {}, marks: [], codex: ['w0', 'c0', 'a0', 'm0', 's0'], ng: 0, chal: [],
  };
  const d = derive(p); p.hp = d.hp; p.ep = d.ep; return p;
}
export interface Derived { hp: number; ep: number; atk: number; def: number; speed: number; crit: number; regen: number; skill: number; dodgeCd: number; mech: number; bio: number; fx: Set<Fx>; affix: Set<AffixId>; sets: Partial<Record<School, number>> }
export function derive(p: Profile): Derived {
  const c = CHARACTERS[p.char], L = p.lvl - 1, st = p.stats;
  const d: Derived = { hp: c.hp + L * 9 + st.hp * 12, ep: c.ep + L * 2 + st.ep * 8, atk: c.atk + L * 1.5 + st.atk * 2, def: c.def + L * 0.8 + st.def * 2, speed: c.speed, crit: c.crit + st.crit * 0.02,
    regen: 6 + st.regen * 0.8, skill: 1 + st.skill * 0.06, dodgeCd: c.dodgeCd * Math.pow(0.94, st.dodge), mech: 0, bio: 0, fx: new Set(), affix: new Set(), sets: {} };
  let spd = 0, dg = 0;
  for (const id of Object.values(p.equip)) {
    const it = ITEMS[id]; if (!it) continue; const inst = p.bag.find((b) => b.id === id); for (const a of inst?.affix ?? []) if (AFFIXES[a] && !d.affix.has(a)) { d.affix.add(a); const s = AFFIXES[a].school; d.sets[s] = (d.sets[s] ?? 0) + 1; } const k = 1 + (inst?.plus ?? 0) * 0.15, m = it.mods, plus = k - 1;
    // 基礎裝備也能透過強化獲得少量數值
    d.atk += (m.atk ?? 0) * k + (it.slot === 'weapon' ? plus * 14 : 0); d.def += (m.def ?? 0) * k + (it.slot === 'armor' ? plus * 10 : 0); d.hp += (m.hp ?? 0) * k + (it.slot === 'armor' ? plus * 40 : 0);
    d.ep += (m.ep ?? 0) * k + (it.slot === 'core' ? plus * 30 : 0); d.regen += (m.regen ?? 0) * k; d.crit += (m.crit ?? 0) * k; d.skill += (m.skill ?? 0) * k + (it.slot === 'skill' ? plus * 0.15 : 0);
    d.mech += (m.mech ?? 0) * k; d.bio += (m.bio ?? 0) * k; spd += (m.speed ?? 0) * k; dg += (m.dodge ?? 0) * k; if (it.fx) d.fx.add(it.fx);
  }
  if (d.affix.has('tenacity')) d.hp *= 1 + AFFIXES.tenacity.v; const sw = d.sets.swift ?? 0; dg += sw >= 3 ? SCHOOLS.swift.v * 2 : sw >= 2 ? SCHOOLS.swift.v : 0;
  d.hp = Math.round(d.hp); d.ep = Math.round(d.ep); d.speed *= 1 + spd; d.dodgeCd *= Math.max(0.4, 1 - dg); d.crit = Math.min(0.6, d.crit);
  return d;
}
export const GEAR_STATS = ['hp', 'ep', 'atk', 'def', 'speed', 'crit', 'regen', 'skill', 'mech', 'bio', 'dodgeCd'] as const; export type GearStat = (typeof GEAR_STATS)[number];
export interface GearDiff { slot: Slot; /** 目前裝備 */ from: string; stats: Record<GearStat, { from: number; to: number; diff: number }>; /** 換上後新增與失去的特殊效果；兩件相同時皆為空 */ gain: Fx[]; lose: Fx[] }
/** 模擬換上 id 後的能力變化，含雙方強化等級與詞條；不修改 p。未持有的裝備以未強化計算 */
export function compareGear(p: Profile, id: string): GearDiff {
  const slot = ITEMS[id].slot, a = derive(p), b = derive({ ...p, bag: p.bag.some((g) => g.id === id) ? p.bag : [...p.bag, { id, plus: 0 }], equip: { ...p.equip, [slot]: id } }), stats = {} as GearDiff['stats'];
  for (const k of GEAR_STATS) { const d = b[k] - a[k]; stats[k] = { from: a[k], to: b[k], diff: Math.abs(d) < 1e-9 ? 0 : d }; } return { slot, from: p.equip[slot], stats, gain: [...b.fx].filter((f) => !a.fx.has(f)), lose: [...a.fx].filter((f) => !b.fx.has(f)) };
}
export const xpNeed = (lvl: number) => Math.round(70 * Math.pow(lvl, 1.32));
/** 加入經驗值，回傳升級次數 */
export function addXp(p: Profile, n: number): number {
  if (p.lvl >= MAX_LEVEL) return 0; p.xp += Math.round(n); let ups = 0;
  while (p.lvl < MAX_LEVEL && p.xp >= xpNeed(p.lvl)) { p.xp -= xpNeed(p.lvl); p.lvl++; p.points += 2; ups++; }
  if (p.lvl >= MAX_LEVEL) p.xp = 0; return ups;
}
export function spendPoint(p: Profile, k: StatKey): boolean { if (p.points < 1 || p.stats[k] >= 15) return false; p.points--; p.stats[k]++; return true; }
export function refundPoints(p: Profile) { for (const k of Object.keys(p.stats) as StatKey[]) { p.points += p.stats[k]; p.stats[k] = 0; } }
export const gearCost = (g: GearInst) => ({ crystals: 25 + g.plus * 25 + ITEMS[g.id].rarity * 10, parts: 1 + g.plus });
export const skillCost = (lv: number) => ({ crystals: 40 + lv * 40, parts: 2 + lv * 2 });
export function upgradeGear(p: Profile, id: string): boolean {
  const g = p.bag.find((b) => b.id === id); if (!g || g.plus >= (p.ng > 0 ? 8 : 5)) return false; const c = gearCost(g);
  if (p.crystals < c.crystals || p.parts < c.parts) return false; p.crystals -= c.crystals; p.parts -= c.parts; g.plus++; return true;
}
export function upgradeSkill(p: Profile, i: number): boolean {
  if (p.skillLv[i] >= 3) return false; const c = skillCost(p.skillLv[i]); if (p.crystals < c.crystals || p.parts < c.parts) return false;
  p.crystals -= c.crystals; p.parts -= c.parts; p.skillLv[i]++; return true;
}
/** 取得裝備；重複者分解為材料 */
export function addItem(p: Profile, id: string): 'new' | 'dup' {
  const old = p.bag.find((b) => b.id === id); if (old) { /* 新周目重複取得時直接強化 */ if (p.ng > 0 && old.plus < 8) old.plus++; p.parts += 2; p.crystals += 30; return 'dup'; } p.bag.push({ id, plus: 0 }); if (!p.codex.includes(id)) p.codex.push(id); p.s.items++; return 'new';
}
export function equip(p: Profile, id: string): boolean { if (!p.bag.some((b) => b.id === id)) return false; p.equip[ITEMS[id].slot] = id; return true; }
/** 傷害公式：防禦以遞減方式折減 */
export const mitigate = (raw: number, def: number) => raw * (100 / (100 + def * 2));
