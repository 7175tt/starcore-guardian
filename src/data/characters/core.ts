import type { CharId } from './index';
/** 角色核心機制：每人一種累積資源，獲得與消耗方式對應各自的打法 */
export interface CoreDef { name: string; max: number; desc: string; /** 沒有新增時開始流失前的秒數，與之後每層間隔 */ hold: number; drop: number }
export const CORE: Record<CharId, CoreDef> = {
  rayne: { name: '不屈', max: 5, desc: '防禦成功＋1、完美防禦＋3、攻擊中硬扛＋1；重攻擊消耗全部，每層傷害 +14%', hold: 9, drop: 1.5 },
  aria: { name: '殘影', max: 10, desc: '每次出招命中＋1、完美閃避＋3；每層傷害 +2.5%，受擊歸零', hold: 3, drop: 0.5 },
  kairo: { name: '專注', max: 5, desc: '遠距命中＋1、貼身命中－1；滿層時下一次重攻擊必定暴擊且傷害 +35%', hold: 8, drop: 1.2 },
  nova: { name: '超載', max: 4, desc: '施放技能＋1；滿層時下一個技能不耗能量，無人機延長並加速 6 秒', hold: 25, drop: 3 },
};
export const CORE_K = { rayneHeavy: 0.14, ariaHit: 0.025, kairoFar: 240, kairoNear: 110, kairoShot: 1.35, novaDrone: 6, /** 完美反擊與閃避增益的傷害倍率 */ counter: 1.6 };
/** 專屬被動的數值；名稱與說明在 CHARACTERS[id].passive */
export const PASSIVE = { /** 霸體生效時的減傷 */ rayneCut: 0.15, /** 完美閃避縮短的技能冷卻（秒） */ ariaCd: 1.5, /** 遠距命中的水平距離、暴擊率與回復能量 */ kairoFar: 260, kairoCrit: 0.12, kairoEp: 3, /** 技能或無人機命中回復的能量與內建冷卻（秒） */ novaEp: 2, novaCd: 0.4 };
