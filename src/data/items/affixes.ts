import type { Slot } from './index';
/** 裝備詞條：在強化站刻印。同名詞條不疊加；觸發型一律有冷卻或層數上限，避免無限循環 */
export type School = 'break' | 'swift' | 'chain' | 'arcane' | 'wall' | 'life';
export type AffixId = 'crush' | 'surge' | 'slayer' | 'reflow' | 'tailwind' | 'ambush' | 'stackblade' | 'resonance' | 'linger' | 'quickcast' | 'thrift' | 'spellguard' | 'blockflow' | 'riposte' | 'lastshield' | 'siphon' | 'respite' | 'tenacity';
export interface AffixDef { name: string; school: School; slots: Slot[]; desc: string; /** 觸發冷卻（秒） */ cd?: number; v: number; /** 最大疊加層數 */ max?: number; dur?: number }
export const AFFIXES: Record<AffixId, AffixDef> = {
  crush: { name: '破甲', school: 'break', slots: ['weapon', 'skill'], desc: '重攻擊傷害 +12%、硬直 +35%。', v: 0.12 },
  surge: { name: '蓄勢', school: 'break', slots: ['core', 'mobility'], desc: '蓄力速度 +25%。', v: 0.25 },
  slayer: { name: '弒巨', school: 'break', slots: ['armor', 'core', 'skill'], desc: '對守衛與精英機甲傷害 +8%。', v: 0.08 },
  reflow: { name: '回流', school: 'swift', slots: ['mobility', 'core'], desc: '完美閃避恢復 12 點能量（冷卻 3 秒）。', v: 12, cd: 3 },
  tailwind: { name: '追風', school: 'swift', slots: ['mobility', 'armor'], desc: '擊敗敵人後移動速度 +15%，持續 4 秒，不疊加。', v: 0.15, dur: 4 },
  ambush: { name: '影襲', school: 'swift', slots: ['weapon', 'skill'], desc: '完美閃避後 3 秒內暴擊率 +25%（冷卻 4 秒）。', v: 0.25, cd: 4, dur: 3 },
  stackblade: { name: '疊刃', school: 'chain', slots: ['weapon', 'mobility'], desc: '每 10 連擊傷害 +6%，最多 3 層，連擊中斷即消失。', v: 0.06, max: 3 },
  resonance: { name: '共鳴', school: 'chain', slots: ['core', 'armor'], desc: '每累積 8 連擊恢復 5 點能量（冷卻 2 秒）。', v: 5, cd: 2 },
  linger: { name: '延續', school: 'chain', slots: ['skill', 'armor'], desc: '連擊維持時間 +1 秒，受擊至少保留一半連擊。', v: 1 },
  quickcast: { name: '迅術', school: 'arcane', slots: ['skill', 'weapon'], desc: '技能命中時，其他技能冷卻縮短 0.6 秒（冷卻 1 秒）。', v: 0.6, cd: 1 },
  thrift: { name: '節能', school: 'arcane', slots: ['core', 'mobility'], desc: '技能能量消耗 −12%。', v: 0.12 },
  spellguard: { name: '術盾', school: 'arcane', slots: ['armor', 'core'], desc: '施放技能獲得最大生命 6% 的護盾，持續 4 秒（冷卻 8 秒）。', v: 0.06, cd: 8, dur: 4 },
  blockflow: { name: '卸勁', school: 'wall', slots: ['armor', 'core'], desc: '防禦成功恢復 8 點能量（冷卻 0.8 秒）。', v: 8, cd: 0.8 },
  riposte: { name: '借力', school: 'wall', slots: ['weapon', 'skill'], desc: '防禦成功後 2 秒內，下一次攻擊傷害 +30%（冷卻 3 秒）。', v: 0.3, cd: 3, dur: 2 },
  lastshield: { name: '應急護盾', school: 'wall', slots: ['armor', 'mobility'], desc: '生命低於 30% 時展開最大生命 25% 的護盾，持續 6 秒（冷卻 45 秒）。', v: 0.25, cd: 45, dur: 6 },
  siphon: { name: '汲取', school: 'life', slots: ['weapon', 'skill'], desc: '擊敗敵人恢復 3% 最大生命（冷卻 1 秒）。', v: 0.03, cd: 1 },
  respite: { name: '靜息', school: 'life', slots: ['core', 'mobility'], desc: '5 秒未受擊後每秒恢復 1% 生命，最多恢復至 60%。', v: 0.01, dur: 5 },
  tenacity: { name: '強韌', school: 'life', slots: ['armor', 'skill'], desc: '最大生命 +8%。', v: 0.08 },
};
export const AFFIX_IDS = Object.keys(AFFIXES) as AffixId[];
export type StatW = Partial<Record<'atk' | 'def' | 'hp' | 'ep' | 'crit' | 'regen' | 'skill' | 'speed' | 'dodge', number>>;
/** 流派：同流派詞條 2 件啟動共鳴、3 件加倍。w 為推薦裝備時的能力權重 */
export const SCHOOLS: Record<School, { name: string; icon: string; desc: string; bonus: string; v: number; w: StatW }> = {
  break: { name: '破軍', icon: '✸', desc: '以重攻擊粉碎盾勢與守衛。', bonus: '重攻擊傷害', v: 0.08, w: { atk: 5, crit: 40, hp: 0.15 } },
  swift: { name: '疾影', icon: '➶', desc: '以完美閃避創造破綻，再高速追擊。', bonus: '閃避冷卻縮短', v: 0.1, w: { speed: 90, dodge: 90, crit: 90, atk: 3 } },
  chain: { name: '連鎖', icon: '∞', desc: '維持長連擊，越打越強。', bonus: '20 連擊以上時傷害', v: 0.06, w: { atk: 4, crit: 70, regen: 2, speed: 40 } },
  arcane: { name: '術式', icon: '✦', desc: '以技能循環主導戰場。', bonus: '技能傷害', v: 0.08, w: { skill: 130, ep: 0.6, regen: 5, atk: 2 } },
  wall: { name: '壁壘', icon: '⛨', desc: '防禦反擊，後發制人。', bonus: '防禦時傷害減免', v: 0.2, w: { def: 4, hp: 0.4, ep: 0.4, regen: 3 } },
  life: { name: '求生', icon: '✚', desc: '持續恢復，穩紮穩打。', bonus: '治療效果', v: 0.2, w: { hp: 0.6, def: 3, atk: 2 } },
};
