export type CharId = 'rayne' | 'aria' | 'kairo' | 'nova';
export type HitSpec =
  | { t: number; type: 'melee'; x: number; y: number; w: number; h: number; m: number; kb: number; stun: number; heavy?: boolean; life?: number; both?: boolean; emp?: boolean }
  | { t: number; type: 'shot'; m: number; v: number; n?: number; spread?: number; r?: number; life?: number; pierce?: boolean; homing?: number; kb: number; stun: number; heavy?: boolean; kind?: string }
  | { t: number; type: 'call'; fn: string };
export interface Move { dur: number; cancel: number; hits: HitSpec[]; lunge?: number; lift?: number; anim: string; iframe?: number; fx?: string }
export interface SkillDef { name: string; desc: string; ep: number; cd: number; move: Move; icon: string }
export interface CharDef {
  id: CharId; name: string; en: string; title: string; role: string; weapon: string; special: string; difficulty: string;
  hp: number; atk: number; def: number; speed: number; ep: number; crit: number; dodgeCd: number; dodgeV: number; guard: number; /** 地面加速度：越低越沉重 */ accel: number;
  bio: string; style: string; weakness: string; color: string; accent: string;
  /** 專屬被動特質；數值在 core.ts 的 PASSIVE */ passive: { name: string; desc: string };
  combo: Move[]; air: Move; heavy: Move; charged: Move; skills: SkillDef[]; combatRange: number;
}
const m = (t: number, x: number, w: number, mult: number, kb = 160, stun = 0.2, o: object = {}): HitSpec => ({ t, type: 'melee', x, y: 0, w, h: 90, m: mult, kb, stun, ...o });
const s = (t: number, mult: number, v: number, o: object = {}): HitSpec => ({ t, type: 'shot', m: mult, v, kb: 90, stun: 0.12, ...o });

export const CHARACTERS: Record<CharId, CharDef> = {
  rayne: {
    id: 'rayne', name: '雷恩', en: 'Rayne', title: '重裝戰士', role: '近距離戰鬥・防禦型', weapon: '能量巨劍', special: '能量護盾', difficulty: '★☆☆ 容易',
    hp: 150, atk: 28, def: 25, speed: 255, ep: 90, crit: 0.05, dodgeCd: 0.85, dodgeV: 620, accel: 2600, guard: 0.88,
    bio: '曙光聯邦重裝部隊隊長。在鐵鏽原防線上，他獨自守住閘門四十分鐘，讓整座城市得以撤離。他相信盾牌的意義不在於自己不倒，而在於身後的人能站著。',
    style: '厚重的一擊與堅固防禦，正面承受並粉碎敵人。', weakness: '移動與出招緩慢，面對空中敵人須把握時機。', color: '#ff8a3c', accent: '#ffd08a', combatRange: 95,
    passive: { name: '重甲霸體', desc: '地面攻擊時不會被輕擊打斷，霸體生效時受到的傷害減少 15%。重擊仍會造成硬直。' },
    combo: [
      { dur: 0.42, cancel: 0.3, lunge: 150, anim: 'attack1', hits: [m(0.14, 55, 110, 1)] },
      { dur: 0.42, cancel: 0.3, lunge: 150, anim: 'attack2', hits: [m(0.14, 55, 110, 1.1)] },
      { dur: 0.6, cancel: 0.42, lunge: 240, anim: 'attack3', hits: [m(0.2, 65, 130, 1.7, 340, 0.4, { heavy: true })] }],
    air: { dur: 0.42, cancel: 0.3, anim: 'air', hits: [m(0.1, 40, 125, 1.1, 180, 0.25, { h: 130 })] },
    heavy: { dur: 0.7, cancel: 0.5, lunge: 180, anim: 'heavy', hits: [m(0.26, 65, 140, 2.1, 420, 0.5, { heavy: true, h: 120 })] },
    charged: { dur: 0.8, cancel: 0.55, lunge: 320, anim: 'heavy', fx: 'charged', hits: [m(0.24, 75, 175, 3.6, 560, 0.8, { heavy: true, h: 140 })] },
    skills: [
      { name: '重劍斬擊', desc: '突進並劈下灌注能量的巨劍，造成重創與強硬直。', ep: 20, cd: 4, icon: 'rayne_s1', move: { dur: 0.62, cancel: 0.45, lunge: 520, anim: 'skill1', fx: 'slashBig', hits: [m(0.22, 75, 165, 3.1, 480, 0.6, { heavy: true, h: 120 })] } },
      { name: '旋風斬', desc: '旋轉巨劍連續打擊周圍敵人，期間可緩慢移動。', ep: 30, cd: 7, icon: 'rayne_s2', move: { dur: 1, cancel: 0.9, anim: 'skill2', fx: 'spin', hits: [0.1, 0.28, 0.46, 0.64, 0.82].map((t) => m(t, 0, 230, 0.95, 120, 0.25, { h: 110, both: true })) } },
      { name: '能量護盾', desc: '展開吸收傷害的能量護盾（最大生命 40%），持續 7 秒。', ep: 30, cd: 14, icon: 'rayne_s3', move: { dur: 0.35, cancel: 0.2, anim: 'skill3', hits: [{ t: 0.1, type: 'call', fn: 'shield' }] } },
      { name: '地面震擊', desc: '重擊地面，震飛並長時間擊暈周圍地面敵人。', ep: 35, cd: 10, icon: 'rayne_s4', move: { dur: 0.75, cancel: 0.55, anim: 'skill4', fx: 'quake', hits: [m(0.28, 0, 440, 2.4, 380, 1.3, { h: 130, both: true, heavy: true })] } }],
  },
  aria: {
    id: 'aria', name: '艾莉亞', en: 'Aria', title: '高速特攻者', role: '靈活移動・快速攻擊', weapon: '雙能量刃', special: '高速瞬移', difficulty: '★★★ 困難',
    hp: 95, atk: 23, def: 10, speed: 365, ep: 100, crit: 0.15, dodgeCd: 0.42, dodgeV: 820, accel: 4300, guard: 0.6,
    bio: '聯邦特種部隊「夜燕」成員，擅長潛入與近距離突襲。她從不留下腳印，也從不提起代號之前的名字。出發前夜，她第一次在任務簿上簽下了本名。',
    style: '以連擊、瞬移與閃避撕開破綻，節奏極快。', weakness: '生命與防禦偏低，失誤的代價高昂。', color: '#ff4fa0', accent: '#ffb3dc', combatRange: 72,
    passive: { name: '影步連攜', desc: '觸發完美閃避時，所有技能的冷卻額外縮短 1.5 秒。' },
    combo: [
      { dur: 0.24, cancel: 0.16, lunge: 170, anim: 'attack1', hits: [m(0.07, 45, 88, 0.72, 90, 0.18)] },
      { dur: 0.24, cancel: 0.16, lunge: 170, anim: 'attack2', hits: [m(0.07, 45, 88, 0.72, 90, 0.18)] },
      { dur: 0.26, cancel: 0.18, lunge: 200, anim: 'attack1', hits: [m(0.07, 45, 92, 0.8, 90, 0.2)] },
      { dur: 0.42, cancel: 0.3, lunge: 280, anim: 'attack3', hits: [m(0.1, 50, 104, 0.8, 80, 0.2), m(0.2, 50, 104, 1.1, 260, 0.35)] }],
    air: { dur: 0.3, cancel: 0.2, anim: 'air', hits: [m(0.06, 35, 105, 0.95, 90, 0.2, { h: 115 })] },
    heavy: { dur: 0.48, cancel: 0.34, lunge: 300, anim: 'heavy', hits: [m(0.17, 55, 110, 1.9, 300, 0.4, { heavy: true })] },
    charged: { dur: 0.55, cancel: 0.4, lunge: 560, anim: 'heavy', fx: 'charged', iframe: 0.25, hits: [m(0.12, 45, 130, 1.5, 60, 0.4, { heavy: true }), m(0.26, 55, 130, 1.8, 320, 0.5, { heavy: true })] },
    skills: [
      { name: '雙刃連擊', desc: '以殘像般的速度連續斬出六刀。', ep: 22, cd: 5, icon: 'aria_s1', move: { dur: 0.66, cancel: 0.55, lunge: 120, anim: 'skill1', fx: 'flurry', hits: [0.06, 0.15, 0.24, 0.33, 0.42, 0.53].map((t) => m(t, 50, 112, 0.72, 40, 0.25)) } },
      { name: '瞬間突進', desc: '化為光影穿越敵人，途中無敵並切開路徑上的一切。', ep: 18, cd: 3.5, icon: 'aria_s2', move: { dur: 0.3, cancel: 0.24, anim: 'skill2', fx: 'blink', iframe: 0.32, hits: [{ t: 0.03, type: 'call', fn: 'blink' }] } },
      { name: '空中斬擊', desc: '高速升空並迴旋斬擊，對飛行敵人特別有效。', ep: 24, cd: 6, icon: 'aria_s3', move: { dur: 0.6, cancel: 0.45, lift: 760, anim: 'skill3', fx: 'rise', iframe: 0.15, hits: [0.05, 0.17, 0.29, 0.41].map((t) => m(t, 20, 145, 0.95, 60, 0.35, { h: 165, both: true })) } },
      { name: '殘影攻擊', desc: '7 秒內留下殘影，每次命中追加 50% 傷害並提高移速。', ep: 35, cd: 15, icon: 'aria_s4', move: { dur: 0.25, cancel: 0.15, anim: 'skill4', hits: [{ t: 0.05, type: 'call', fn: 'echo' }] } }],
  },
  kairo: {
    id: 'kairo', name: '凱洛', en: 'Kairo', title: '星際狙擊手', role: '遠距離戰鬥', weapon: '電漿步槍', special: '精準射擊', difficulty: '★★☆ 普通',
    hp: 105, atk: 30, def: 12, speed: 300, ep: 100, crit: 0.12, dodgeCd: 0.75, dodgeV: 660, accel: 3200, guard: 0.6,
    bio: '擁有豐富星際作戰經驗的精英射手，習慣在開口之前先數完房間裡所有的弱點。他隨身帶著一枚空彈殼——那是他唯一一次決定不扣下扳機的紀念。',
    style: '以距離與精準蓄力瓦解目標，命中弱點傷害更高。', weakness: '貼身時火力下降，需靠陷阱與閃避拉開距離。', color: '#3ca8ff', accent: '#a5dcff', combatRange: 430,
    passive: { name: '狙擊鎖定', desc: '遠距離射擊命中時，暴擊率額外 +12%，並回復 3 點能量。' },
    combo: [
      { dur: 0.34, cancel: 0.24, anim: 'attack1', hits: [s(0.05, 0.62, 1150, { life: 0.62 })] },
      { dur: 0.34, cancel: 0.24, anim: 'attack2', hits: [s(0.05, 0.62, 1150, { life: 0.62 })] },
      { dur: 0.44, cancel: 0.32, anim: 'attack3', hits: [s(0.05, 0.58, 1150, { life: 0.62 }), s(0.14, 0.58, 1150, { life: 0.62 })] }],
    air: { dur: 0.34, cancel: 0.24, anim: 'air', hits: [s(0.05, 0.62, 1150, { life: 0.6 })] },
    heavy: { dur: 0.55, cancel: 0.4, anim: 'heavy', hits: [s(0.14, 1.65, 1500, { heavy: true, r: 12, kb: 240, stun: 0.35, life: 0.6 })] },
    charged: { dur: 0.65, cancel: 0.45, anim: 'heavy', fx: 'charged', hits: [s(0.08, 3.1, 2000, { heavy: true, pierce: true, r: 16, kb: 340, stun: 0.6, life: 0.6, kind: 'rail' })] },
    skills: [
      { name: '電漿射擊', desc: '快速射出五連發高能電漿。', ep: 20, cd: 4, icon: 'kairo_s1', move: { dur: 0.55, cancel: 0.45, anim: 'skill1', hits: [0.04, 0.12, 0.2, 0.28, 0.36].map((t) => s(t, 0.68, 1300, { life: 0.6, r: 9 })) } },
      { name: '蓄力射擊', desc: '貫穿整條戰線的磁軌射擊。', ep: 32, cd: 8, icon: 'kairo_s2', move: { dur: 0.8, cancel: 0.6, anim: 'skill2', fx: 'charged', hits: [s(0.32, 4.4, 2300, { heavy: true, pierce: true, r: 20, kb: 460, stun: 0.8, life: 0.7, kind: 'rail' })] } },
      { name: '追蹤能源彈', desc: '釋放四枚自動追蹤敵人的能源彈。', ep: 28, cd: 7, icon: 'kairo_s3', move: { dur: 0.45, cancel: 0.3, anim: 'skill3', hits: [s(0.1, 0.95, 560, { n: 4, spread: 1.3, homing: 7, life: 2.2, r: 10, kind: 'orb' })] } },
      { name: '電磁陷阱', desc: '佈下陷阱，敵人踏入時引爆並癱瘓，使隱形機甲現形。', ep: 25, cd: 9, icon: 'kairo_s4', move: { dur: 0.35, cancel: 0.22, anim: 'skill4', hits: [{ t: 0.1, type: 'call', fn: 'trap' }] } }],
  },
  nova: {
    id: 'nova', name: '諾瓦', en: 'Nova', title: '科技工程師', role: '科技控制・機關破解', weapon: '脈衝能量槍', special: '駭入機械', difficulty: '★★☆ 普通',
    hp: 110, atk: 18, def: 15, speed: 325, ep: 125, crit: 0.08, dodgeCd: 0.65, dodgeV: 690, accel: 3400, guard: 0.7,
    bio: '聯邦最年輕的首席工程師，對遠古科技有近乎執著的好奇。諾瓦堅信每一台機器都在試著說話，只是多數人從來沒有停下來聽。',
    style: '以無人機、電磁干擾與屏障控制戰場，解謎時多一則提示。', weakness: '基礎攻擊力最低，依賴能量管理。', color: '#35e0a8', accent: '#b5ffe6', combatRange: 330,
    passive: { name: '戰術循環', desc: '技能或無人機命中敵人時回復 2 點能量（每 0.4 秒最多一次）。' },
    combo: [
      { dur: 0.24, cancel: 0.16, anim: 'attack1', hits: [s(0.04, 0.66, 900, { life: 0.52, kind: 'pulse' })] },
      { dur: 0.24, cancel: 0.16, anim: 'attack2', hits: [s(0.04, 0.66, 900, { life: 0.52, kind: 'pulse' })] },
      { dur: 0.36, cancel: 0.26, anim: 'attack3', hits: [s(0.05, 0.6, 900, { life: 0.5, n: 3, spread: 0.28, kind: 'pulse' })] }],
    air: { dur: 0.26, cancel: 0.18, anim: 'air', hits: [s(0.04, 0.66, 900, { life: 0.5, kind: 'pulse' })] },
    heavy: { dur: 0.5, cancel: 0.36, anim: 'heavy', hits: [s(0.12, 0.62, 850, { n: 5, spread: 0.6, life: 0.36, heavy: true, kb: 200, stun: 0.3, kind: 'pulse' })] },
    charged: { dur: 0.6, cancel: 0.42, anim: 'heavy', fx: 'charged', hits: [s(0.1, 4.2, 720, { heavy: true, r: 26, life: 0.8, kb: 320, stun: 0.7, pierce: true, kind: 'orb' })] },
    skills: [
      { name: '脈衝射擊', desc: '向前方釋放寬廣的貫穿脈衝波。', ep: 18, cd: 3.5, icon: 'nova_s1', move: { dur: 0.42, cancel: 0.3, anim: 'skill1', hits: [s(0.08, 3.3, 800, { r: 38, pierce: true, life: 0.5, kb: 320, stun: 0.45, heavy: true, kind: 'pulsewave' })] } },
      { name: '部署戰鬥無人機', desc: '無人機跟隨並自動射擊 14 秒。', ep: 35, cd: 16, icon: 'nova_s2', move: { dur: 0.35, cancel: 0.22, anim: 'skill2', hits: [{ t: 0.1, type: 'call', fn: 'drone' }] } },
      { name: '電磁干擾', desc: '癱瘓周圍機械 3 秒、暫停雷射與砲台，並使隱形機甲現形。', ep: 30, cd: 10, icon: 'nova_s3', move: { dur: 0.45, cancel: 0.3, anim: 'skill3', fx: 'emp', hits: [m(0.12, 0, 640, 1.2, 60, 0.6, { h: 420, both: true, emp: true })] } },
      { name: '緊急能量屏障', desc: '展開屏障吸收傷害並回復少量生命，持續 6 秒。', ep: 35, cd: 15, icon: 'nova_s4', move: { dur: 0.35, cancel: 0.2, anim: 'skill4', hits: [{ t: 0.1, type: 'call', fn: 'barrier' }] } }],
  },
};
export const CHAR_IDS = Object.keys(CHARACTERS) as CharId[];
