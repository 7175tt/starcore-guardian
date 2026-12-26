export type AtkType = 'melee' | 'combo' | 'charge' | 'leap' | 'shock' | 'shoot' | 'beam' | 'rain' | 'summon' | 'teleport' | 'dive' | 'burst' | 'invis' | 'shieldup';
export interface AttackDef {
  id: string; name?: string; type: AtkType; min?: number; max: number; windup: number; active: number; recover: number; m: number; cd: number; weight?: number;
  w?: number; h?: number; n?: number; v?: number; spread?: number; homing?: number; gap?: number; waves?: boolean; kind?: string; cap?: number; aim?: boolean; sweep?: number;
  len?: number; width?: number; proj?: string; exposed?: boolean; follow?: string; anim?: string; ground?: boolean; grav?: number; life?: number; heavy?: boolean; r?: number;
}
export type EnemyKind = 'crawler' | 'behemoth' | 'flyer' | 'parasite' | 'jelly' | 'scout' | 'turret' | 'lmech' | 'hmech' | 'sniper' | 'stealth' | 'elite';
export interface EnemyDef {
  kind: string; name: string; desc: string; weak: string; w: number; h: number; hp: number; atk: number; def: number; speed: number; xp: number;
  mech: boolean; fly?: boolean; fixed?: boolean; detect: number; near: number; far: number; poise: number;
  frontArmor?: number; dodge?: number; guard?: number; ambush?: boolean; flank?: boolean; attacks: AttackDef[]; color: string; sprite?: number;
}
export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  crawler: { kind: 'crawler', name: '宇宙爬行獸', desc: '快速接近並撲擊獵物的外星生物。', weak: '撲擊落地後短暫失衡，傷害提高。', w: 58, h: 38, hp: 42, atk: 13, def: 2, speed: 170, xp: 12, mech: false, detect: 430, near: 60, far: 190, poise: 0, color: '#7a4bd0',
    attacks: [{ id: 'pounce', type: 'leap', min: 70, max: 260, windup: 0.5, active: 0.7, recover: 0.7, m: 1, cd: 1.6, exposed: true }, { id: 'bite', type: 'melee', max: 75, windup: 0.42, active: 0.12, recover: 0.5, m: 0.8, cd: 1.1, w: 55, h: 44 }] },
  behemoth: { kind: 'behemoth', name: '裝甲巨獸', desc: '生命值高、正面覆蓋厚重甲殼。', weak: '攻擊後會露出發光腹部；亦可繞背。', w: 116, h: 92, hp: 170, atk: 24, def: 12, speed: 80, xp: 40, mech: false, detect: 420, near: 80, far: 150, poise: 3, frontArmor: 0.35, color: '#5d7a3a',
    attacks: [{ id: 'slam', type: 'shock', max: 200, windup: 0.8, active: 0.2, recover: 1.2, m: 1, cd: 2.4, w: 120, v: 330, exposed: true, heavy: true }, { id: 'ram', type: 'charge', min: 150, max: 460, windup: 0.8, active: 0.9, recover: 1.1, m: 1.1, cd: 3, v: 460, exposed: true, heavy: true }] },
  flyer: { kind: 'flyer', name: '電漿飛行獸', desc: '在空中改變高度並發射能量彈。', weak: '蓄力攻擊期間護膜張開，傷害加倍。', w: 52, h: 42, hp: 46, atk: 14, def: 2, speed: 150, xp: 18, mech: false, fly: true, detect: 520, near: 190, far: 330, poise: 0, color: '#36c5d8',
    attacks: [{ id: 'spit', type: 'shoot', max: 460, windup: 0.75, active: 0.1, recover: 0.7, m: 0.9, cd: 1.8, v: 330, n: 1, aim: true, proj: 'plasma' }, { id: 'swoop', type: 'dive', min: 60, max: 300, windup: 0.6, active: 0.7, recover: 0.8, m: 1.1, cd: 3.5, exposed: true }] },
  parasite: { kind: 'parasite', name: '寄生異形', desc: '隱藏於暗處，待獵物靠近才突然竄出。', weak: '潛伏時頂端的眼睛會發光，可先發制人。', w: 48, h: 44, hp: 48, atk: 16, def: 1, speed: 210, xp: 16, mech: false, ambush: true, detect: 210, near: 40, far: 90, poise: 0, color: '#b2305e',
    attacks: [{ id: 'lunge', type: 'leap', min: 50, max: 230, windup: 0.38, active: 0.6, recover: 0.75, m: 1, cd: 1.4, exposed: true }, { id: 'claw', type: 'combo', max: 75, windup: 0.4, active: 0.4, recover: 0.6, m: 0.55, cd: 1.3, n: 2, w: 60, h: 48 }] },
  jelly: { kind: 'jelly', name: '能源水母', desc: '緩慢漂浮並週期性釋放環狀電流。', weak: '放電後能量耗盡，暫時失去防護。', w: 56, h: 66, hp: 64, atk: 15, def: 4, speed: 70, xp: 20, mech: false, fly: true, detect: 420, near: 30, far: 90, poise: 1, color: '#8f7bff',
    attacks: [{ id: 'discharge', type: 'burst', max: 170, windup: 0.95, active: 0.3, recover: 1.3, m: 1, cd: 2.4, w: 290, exposed: true }] },
  scout: { kind: 'scout', name: '偵察機器人', desc: '偵測入侵者後會鳴響警報召喚支援。', weak: '警報前極為脆弱，應優先擊落。', w: 42, h: 40, hp: 34, atk: 9, def: 2, speed: 190, xp: 14, mech: true, fly: true, detect: 560, near: 230, far: 380, poise: 0, color: '#d8a03a',
    attacks: [{ id: 'alarm', type: 'summon', max: 640, windup: 1.5, active: 0.1, recover: 0.8, m: 0, cd: 14, kind: 'lmech', n: 1, cap: 2 }, { id: 'zap', type: 'shoot', max: 460, windup: 0.6, active: 0.1, recover: 0.6, m: 0.8, cd: 2, v: 420, n: 1, aim: true, proj: 'bolt' }] },
  turret: { kind: 'turret', name: '自動防禦砲台', desc: '固定位置，三連發遠程射擊。', weak: '可蹲下或以地形遮擋；電磁干擾可癱瘓。', w: 48, h: 48, hp: 66, atk: 11, def: 8, speed: 0, xp: 16, mech: true, fixed: true, detect: 600, near: 0, far: 600, poise: 9, color: '#c04a3a',
    attacks: [{ id: 'burst3', type: 'shoot', max: 620, windup: 0.8, active: 0.45, recover: 1.1, m: 0.8, cd: 1.6, v: 480, n: 3, gap: 0.15, aim: true, proj: 'bolt', exposed: true }] },
  lmech: { kind: 'lmech', name: '輕型機甲武士', desc: '敏捷的近戰機甲，會繞到側面連續攻擊。', weak: '連段結束後的收刀硬直。', w: 44, h: 86, hp: 76, atk: 15, def: 6, speed: 230, xp: 24, mech: true, flank: true, detect: 480, near: 55, far: 85, poise: 1, dodge: 0.18, color: '#4a86c0',
    attacks: [{ id: 'slashes', type: 'combo', max: 110, windup: 0.42, active: 0.66, recover: 0.75, m: 0.7, cd: 1.5, n: 3, w: 95, h: 80, exposed: true }, { id: 'dash', type: 'charge', min: 140, max: 360, windup: 0.5, active: 0.35, recover: 0.6, m: 1, cd: 3, v: 760 }] },
  hmech: { kind: 'hmech', name: '重型機甲武士', desc: '持巨盾的重甲，正面近乎無法突破。', weak: '背部能源裝置外露，背擊傷害加倍。', w: 76, h: 106, hp: 165, atk: 26, def: 16, speed: 85, xp: 42, mech: true, detect: 450, near: 75, far: 120, poise: 4, frontArmor: 0.3, color: '#8a4a34',
    attacks: [{ id: 'hammer', type: 'melee', max: 140, windup: 0.85, active: 0.16, recover: 1.15, m: 1.2, cd: 2, w: 130, h: 110, exposed: true, heavy: true }, { id: 'quake', type: 'shock', min: 90, max: 330, windup: 0.9, active: 0.2, recover: 1, m: 0.8, cd: 3.5, w: 90, v: 380, exposed: true, heavy: true }] },
  sniper: { kind: 'sniper', name: '狙擊機甲', desc: '遠距離以紅色瞄準線鎖定目標。', weak: '射擊後重新裝填期間，傷害加倍。', w: 48, h: 90, hp: 68, atk: 28, def: 5, speed: 130, xp: 28, mech: true, detect: 760, near: 340, far: 620, poise: 0, color: '#3a9a8a',
    attacks: [{ id: 'snipe', type: 'beam', min: 0, max: 760, windup: 1.2, active: 0.12, recover: 1.7, m: 1, cd: 2.4, len: 900, width: 14, aim: true, exposed: true }] },
  stealth: { kind: 'stealth', name: '隱形機甲', desc: '短暫隱形並從背後突襲。', weak: '電磁干擾或任何命中都會使其現形；隱形時有微弱扭曲。', w: 44, h: 86, hp: 80, atk: 21, def: 4, speed: 240, xp: 30, mech: true, flank: true, detect: 480, near: 50, far: 90, poise: 0, dodge: 0.15, color: '#6a5ad0',
    attacks: [{ id: 'cloak', type: 'invis', max: 600, windup: 0.3, active: 1.1, recover: 0.05, m: 0, cd: 6, follow: 'backstab' }, { id: 'backstab', type: 'melee', max: 105, windup: 0.46, active: 0.12, recover: 0.85, m: 1.2, cd: 1.6, w: 100, h: 82, exposed: true }] },
  elite: { kind: 'elite', name: '精英星際守衛', desc: '結合防禦、近戰與遠程，並會根據玩家的攻擊習慣調整戰術。', weak: '重攻擊可破防；大招後冷卻較長。', w: 56, h: 98, hp: 190, atk: 23, def: 11, speed: 210, xp: 60, mech: true, detect: 560, near: 75, far: 130, poise: 3, dodge: 0.25, guard: 0.45, color: '#d0b04a',
    attacks: [{ id: 'spear', type: 'combo', max: 140, windup: 0.46, active: 0.6, recover: 0.8, m: 0.75, cd: 1.6, n: 2, w: 125, h: 84, exposed: true }, { id: 'volley', type: 'shoot', min: 130, max: 560, windup: 0.6, active: 0.3, recover: 0.7, m: 0.6, cd: 2.4, n: 3, spread: 0.35, v: 480, aim: true, proj: 'bolt' }, { id: 'rush', type: 'charge', min: 170, max: 460, windup: 0.6, active: 0.45, recover: 0.8, m: 1.1, cd: 3.6, v: 780, exposed: true }] },
};
