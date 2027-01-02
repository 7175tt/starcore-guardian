import { HEAVY_TIP, TIP, type HurtType } from '../data/deathtips';
import type { World } from '../core/World';
/** 傷害來源；由造成傷害的一方在當下提供，不事後猜測 */
export interface HurtBy { who: string; atk: string; type: HurtType; weak?: string; boss?: boolean; /** 重擊 */ heavy?: boolean }
export interface HurtRec extends HurtBy { t: number; n: number; blocked: boolean }
export interface DeathInfo {
  last: HurtRec; level: number; levelName: string; /** 0＝關卡起點 */ cp: number; cps: number; /** 本次交戰持續秒數；0 代表並非戰鬥中 */ fight: number;
  boss: { name: string; left: number; phase: number; phases: number } | null; /** 最後 RECENT 秒 */ recent: { n: number; hits: number; from: string[] }; tips: string[];
}
export const RECENT = 6;
export const ENV = { pit: { who: '墜落', atk: '跌入深坑', type: 'pit' }, laser: { who: '堡壘防禦系統', atk: '雷射', type: 'laser' } } satisfies Record<string, HurtBy>;
export function explain(w: World): DeathInfo {
  const last = w.hurts[w.hurts.length - 1] ?? { ...ENV.pit, t: w.time, n: 0, blocked: false }, cps = w.def.props.filter((p) => p.kind === 'checkpoint'), rec = w.hurts.filter((h) => w.time - h.t <= RECENT), p = w.profile, b = w.boss && !w.boss.dead ? w.boss : null;
  const tips = [TIP[last.type]]; if (last.heavy) tips.push(HEAVY_TIP); const from = [...new Set(rec.map((h) => h.who))];
  if (b) tips.push(b.bd.hint); else if (last.weak) tips.push(`${last.who}的弱點：${last.weak}`);
  if (rec.filter((h) => h.blocked).length >= 2) tips.push('能量耗盡時防禦會被擊破，傷害反而提高。別連續硬擋。');
  if (from.length > 1) tips.push('你同時受到多名敵人攻擊。先退到一側，或優先解決遠程敵人。');
  if (p.heals > 0) tips.push(`你還有 ${p.heals} 個生命恢復裝置沒有使用。`);
  if (p.points >= 2) tips.push(`你有 ${p.points} 點能力點尚未分配（暫停選單的「能力」頁）。`);
  if (p.shields > 0 && b) tips.push(`你還有 ${p.shields} 個緊急護盾，可在魔王換階段時使用。`);
  return { last, level: w.def.id, levelName: w.def.name, cp: cps.findIndex((q) => q.id === p.checkpoint) + 1, cps: cps.length, fight: w.fightT, boss: b && { name: b.bd.name, left: Math.max(0, b.hp / b.maxHp), phase: b.phase + 1, phases: b.bd.phases.length }, recent: { n: rec.reduce((a, h) => a + h.n, 0), hits: rec.length, from }, tips: tips.slice(0, 4) };
}
