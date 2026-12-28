import type { CharId, SkillDef } from './index';
/** 角色選擇畫面的說明資料 */
export interface Guide { icon: string; type: string; stars: number; pros: string[]; cons: string[]; tips: string[]; quote: string; pick: string }
export const GUIDE: Record<CharId, Guide> = {
  rayne: { icon: '⛨', type: '正面壓制', stars: 1, quote: '「站到我後面。」', pick: 'hitHeavy', pros: ['生命與防禦最高，攻擊中不會被輕擊打斷', '重攻擊破防與硬直最強'], cons: ['移動與出招慢', '難以追擊飛行敵人'], tips: ['按住防禦擋下攻擊會累積「不屈」，下一次重攻擊消耗後傷害大增。', '在敵人命中前一刻才防禦，可觸發完美防禦並反擊。'] },
  aria: { icon: '➶', type: '高速連段', stars: 3, quote: '「眨眼就錯過了。」', pick: 'dodge', pros: ['移動最快、閃避冷卻最短', '連段越長傷害越高'], cons: ['生命與防禦最低', '受擊會失去累積的「殘影」'], tips: ['連續命中會累積「殘影」提高傷害，完美閃避一次補上三層。', '不要貪刀：打完一輪就閃到敵人背後。'] },
  kairo: { icon: '⌖', type: '遠程精準', stars: 2, quote: '「一發就好。」', pick: 'shotHeavy', pros: ['攻擊距離最遠', '保持距離可累積「專注」，打出高額一擊'], cons: ['貼身時傷害降低', '正面防禦較弱'], tips: ['與敵人保持距離命中可累積「專注」，滿層後的重攻擊必定暴擊。', '敵人靠近時用陷阱或閃避拉開距離。'] },
  nova: { icon: '✦', type: '科技控場', stars: 2, quote: '「數據不會騙人，走吧！」', pick: 'device', pros: ['無人機自動攻擊、屏障回復生命', '電磁干擾可癱瘓機甲與雷射'], cons: ['普通攻擊傷害最低', '依賴能量管理'], tips: ['施放技能會累積「超載」，滿層時下一個技能不耗能量並強化無人機。', '先部署無人機，再以干擾控制場面。'] },
};
/** 由招式資料推出技能性質，說明與實際數值不會脫節 */
export function skillTags(s: SkillDef): string[] {
  const h = s.move.hits, o: string[] = [], call = h.find((q) => q.type === 'call') as { fn: string } | undefined, sum = h.reduce((a, q) => a + (q.type === 'call' ? 0 : q.m * (q.type === 'shot' ? q.n ?? 1 : 1)), 0);
  if (h.some((q) => q.type === 'shot')) o.push('遠程'); else if (h.some((q) => q.type === 'melee')) o.push(h.some((q) => q.type === 'melee' && q.both) ? '周圍範圍' : '近身'); if (call) o.push(({ shield: '防護', barrier: '防護', echo: '強化', drone: '召喚', trap: '陷阱', blink: '突進' } as Record<string, string>)[call.fn] ?? '輔助');
  if (sum) o.push(`威力 ${sum.toFixed(1)}`); if (h.length > 1 && !call) o.push(`${h.length} 段`); if (h.some((q) => q.type !== 'call' && q.heavy)) o.push('破防'); if (h.some((q) => q.type === 'melee' && q.emp)) o.push('癱瘓機械'); if (s.move.iframe) o.push('途中無敵'); return o;
}
