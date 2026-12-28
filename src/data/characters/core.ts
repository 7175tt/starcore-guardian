import type { CharId } from './index';
/** 角色核心機制：每人一種累積資源，獲得與消耗方式對應各自的打法 */
export interface CoreDef { name: string; max: number; desc: string; /** 沒有新增時開始流失前的秒數，與之後每層間隔 */ hold: number; drop: number }
export const CORE: Record<CharId, CoreDef> = {
  rayne: { name: '不屈', max: 5, desc: '防禦成功＋1、完美防禦＋3、攻擊中硬扛＋1；重攻擊消耗全部，每層傷害 +14%', hold: 9, drop: 1.5 },
  aria: { name: '殘影', max: 10, desc: '每次出招命中＋1、完美閃避＋3；每層傷害 +2.5%，受擊歸零', hold: 3, drop: 0.5 },
  kairo: { name: '專注', max: 5, desc: '遠距命中＋1、貼身命中－1；滿層時下一次重攻擊必定暴擊且傷害 +35%', hold: 8, drop: 1.2 },
  nova: { name: '超載', max: 4, desc: '施放技能＋1；滿層時下一個技能不耗能量，無人機延長並加速 6 秒', hold: 25, drop: 3 },
};
export const CORE_K = { rayneHeavy: 0.14, ariaHit: 0.025, kairoFar: 240, kairoNear: 110, kairoShot: 1.35, novaDrone: 6 };
