import type { Profile } from '../systems/profile';
import type { Meta } from '../systems/meta';
import { CHARACTERS, CHAR_IDS } from './characters';
import type { completion } from '../systems/completion';
export type AchCat = '劇情' | '探索' | '戰鬥' | '無傷' | '速度' | '收集' | '解謎' | '專精' | '高難度';
export interface AchCtx { p: Profile | null; m: Meta; c: ReturnType<typeof completion> | null }
export interface Ach { id: string; name: string; cat: AchCat; desc: string; /** 目前進度與目標；達標即解鎖 */ v: (x: AchCtx) => [number, number] }
const P = (f: (p: Profile) => number, n: number) => (x: AchCtx): [number, number] => [x.p ? f(x.p) : 0, n], C = (a: (c: NonNullable<AchCtx['c']>) => [number, number]) => (x: AchCtx): [number, number] => (x.c ? a(x.c) : [0, 1]), has = (b: boolean): [number, number] => [b ? 1 : 0, 1], n = (l: string[], s: string) => l.filter((f) => f.startsWith(s)).length;
const lv = (p: Profile, s: string) => p.logs.filter((l) => l.startsWith(s)).length;
export const ACHIEVEMENTS: Ach[] = [
  { id: 's1', name: '唯一的回報', cat: '劇情', desc: '突破第 1 關。', v: P((p) => (p.unlocked > 1 ? 1 : 0), 1) }, { id: 's2', name: '不存在的樓層', cat: '劇情', desc: '抵達異次元空間。', v: P((p) => (p.unlocked > 5 ? 1 : 0), 1) },
  { id: 's3', name: '第 713 任', cat: '劇情', desc: '完成主線故事。', v: ({ m }) => has(m.clears.length > 0) }, { id: 's4', name: '交班完成', cat: '劇情', desc: '看見完整結局。', v: ({ m }) => has(m.clears.some((c) => c.truth)) }, { id: 's5', name: '再一次點亮', cat: '劇情', desc: '完成新周目。', v: ({ m }) => has(m.clears.some((c) => c.ng > 0)) },
  { id: 'e1', name: '牆後有風', cat: '探索', desc: '在單一旅程中發現 5 處隱藏區域。', v: C((c) => [c.secrets, 5]) }, { id: 'e2', name: '無所遁形', cat: '探索', desc: '在單一旅程中發現所有隱藏區域。', v: C((c) => [c.secrets, c.secretsAll]) }, { id: 'e3', name: '駐足', cat: '探索', desc: '眺望全部八處地標。', v: P((p) => lv(p, 'view.'), 8) }, { id: 'e4', name: '安靜下來', cat: '探索', desc: '平息全部七座失聯訊標。', v: P((p) => lv(p, 'ev.'), 7) },
  { id: 'b1', name: '開路', cat: '戰鬥', desc: '單一旅程擊敗 200 名敵人。', v: P((p) => p.s.kills, 200) }, { id: 'b2', name: '毫釐之間', cat: '戰鬥', desc: '單一旅程完成 40 次完美閃避。', v: P((p) => p.s.dodges, 40) }, { id: 'b3', name: '銅牆', cat: '戰鬥', desc: '單一旅程完成 25 次完美防禦。', v: P((p) => p.s.parries, 25) }, { id: 'b4', name: '行雲', cat: '戰鬥', desc: '達成 50 連擊。', v: P((p) => p.s.bestCombo, 50) }, { id: 'b5', name: '無懈可擊', cat: '戰鬥', desc: '取得 S 級以上的連擊評級。', v: P((p) => p.s.bestRank, 4) },
  { id: 'n1', name: '沒有擦傷', cat: '無傷', desc: '無傷擊敗任一守衛。', v: ({ m }) => has(n(m.feats, 'nohit:') > 0) }, { id: 'n2', name: '未曾觸及', cat: '無傷', desc: '無傷擊敗四種不同的守衛。', v: ({ m }) => [n(m.feats, 'nohit:'), 4] }, { id: 'n3', name: '燈前無影', cat: '無傷', desc: '無傷擊敗奧米伽。', v: ({ m }) => has(m.feats.includes('nohit:omega')) },
  { id: 't1', name: '速戰', cat: '速度', desc: '60 秒內擊敗任一守衛。', v: ({ m }) => has(n(m.feats, 'fast:') > 0) }, { id: 't2', name: '趕在天亮前', cat: '速度', desc: '90 分鐘內完成主線故事。', v: ({ m }) => has(m.clears.some((c) => c.time <= 5400)) }, { id: 't3', name: '連續作戰', cat: '速度', desc: '完成守衛連戰。', v: ({ m }) => has(Object.keys(m.rush).some((k) => k.startsWith('all:'))) },
  { id: 'c1', name: '整備完成', cat: '收集', desc: '單一旅程取得 10 種裝備。', v: C((c) => [c.gear, 10]) }, { id: 'c2', name: '軍械博物館', cat: '收集', desc: '取得所有裝備。', v: C((c) => [c.gear, c.gearAll]) }, { id: 'c3', name: '千錘百鍊', cat: '收集', desc: '將一件裝備強化至 +5。', v: P((p) => Math.max(...p.bag.map((g) => g.plus)), 5) }, { id: 'c4', name: '自成一派', cat: '收集', desc: '刻印三件裝備的詞條。', v: P((p) => p.bag.filter((g) => g.affix?.length).length, 3) },
  { id: 'z1', name: '迎刃而解', cat: '解謎', desc: '單一旅程解除 10 座機關。', v: P((p) => p.s.puzzles, 10) }, { id: 'z2', name: '最後的讀者', cat: '解謎', desc: '讀完所有紀錄。', v: C((c) => [c.logs, c.logsAll]) },
  ...CHAR_IDS.map((id): Ach => ({ id: 'm_' + id, name: `${CHARACTERS[id].name}的誓言`, cat: '專精', desc: `以${CHARACTERS[id].name}完成主線故事。`, v: ({ m }) => has(m.clears.some((c) => c.char === id)) })),
  { id: 'h1', name: '守護者', cat: '高難度', desc: '全程以守護者模式完成主線故事。', v: ({ m }) => has(m.clears.some((c) => c.low === 'guardian')) }, { id: 'h2', name: '一次就好', cat: '高難度', desc: '在冒險以上的難度不曾倒下完成主線故事。', v: ({ m }) => has(m.clears.some((c) => c.low !== 'story' && c.deaths === 0)) }, { id: 'h3', name: '自找的麻煩', cat: '高難度', desc: '帶著兩項以上的挑戰完成新周目。', v: ({ m }) => has(m.clears.some((c) => c.ng > 0 && c.chal > 1)) }, { id: 'h4', name: '七百一十三', cat: '高難度', desc: '以守護者模式完成守衛連戰。', v: ({ m }) => has(!!m.rush['all:guardian']) },
];
/** 找出新達成的成就並寫入；回傳新解鎖者 */
export function checkAch(x: AchCtx, now = Date.now()): Ach[] { const o = ACHIEVEMENTS.filter((a) => { if (x.m.ach[a.id]) return false; const [v, t] = a.v(x); return v >= t; }); for (const a of o) x.m.ach[a.id] = now; return o; }
