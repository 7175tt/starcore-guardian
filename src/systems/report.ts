import { DIFFICULTY } from '../config/constants';
import { CHARACTERS } from '../data/characters';
import { LEVEL_NAMES } from '../data/levels';
import { fmtTime } from './completion';
import type { Profile } from './profile';
/** 試玩回饋報告：只含遊玩數據，不含任何個人資料；由玩家自行複製，不會傳送 */
export function playReport(p: Profile): string {
  const s = p.s, c = CHARACTERS[p.char], L = LEVEL_NAMES.map((name, i) => ({ id: i + 1, name, ...s.perLevel[i + 1] })), sum = (k: 'time' | 'deaths' | 'healsUsed') => L.reduce((a, q) => a + q[k], 0), casts = s.skillCasts.reduce((a, b) => a + b, 0), o: string[] = [];
  o.push('【星核孤衛　試玩回饋數據】', `角色：${c.name}　難度：${DIFFICULTY[p.difficulty].name}${p.lowDiff !== p.difficulty ? `（曾降至${DIFFICULTY[p.lowDiff].name}）` : ''}${p.ng ? `　第 ${p.ng + 1} 周目` : ''}`, `進度：${p.cleared ? '已通關' : `第 ${p.level} 關`}　等級：Lv.${p.lvl}　總時間：${fmtTime(s.time)}`, `死亡：${s.deaths} 次　使用治療：${sum('healsUsed')} 次　擊敗敵人：${s.kills}`, '', '各關數據（時間／死亡／治療）');
  for (const q of L) if (q.time > 0 || q.deaths || q.healsUsed) o.push(`${q.id}. ${q.name}　${fmtTime(q.time)}／${q.deaths}／${q.healsUsed}`); if (o[o.length - 1].startsWith('各關')) o.push('尚無資料');
  if (s.time - sum('time') > 30 || s.deaths > sum('deaths')) o.push(`（另有 ${fmtTime(Math.max(0, s.time - sum('time')))}、死亡 ${Math.max(0, s.deaths - sum('deaths'))} 次為舊版存檔紀錄，未分關）`);
  o.push('', `技能使用（共 ${casts} 次）`, ...c.skills.map((k, i) => `${i + 1}. ${k.name}　${s.skillCasts[i]} 次（${casts ? Math.round((s.skillCasts[i] / casts) * 100) : 0}%）`), '', `完美閃避：${s.perfectDodges} 次　完美防禦：${s.perfectParries} 次　最高連擊：${s.bestCombo}`); return o.join('\n');
}
