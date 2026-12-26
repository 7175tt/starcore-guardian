import type { CharId } from '../characters';
export type Slot = 'weapon' | 'core' | 'armor' | 'mobility' | 'skill';
export type Rarity = 0 | 1 | 2 | 3 | 4;
export const RARITY = [
  { name: '普通', color: '#b8c4d0' }, { name: '進階', color: '#5fe08a' }, { name: '稀有', color: '#4fa8ff' }, { name: '史詩', color: '#c06bff' }, { name: '傳說', color: '#ffb83d' }];
export const SLOT_NAME: Record<Slot, string> = { weapon: '主要武器', core: '能量核心', armor: '防禦裝甲', mobility: '移動模組', skill: '技能模組' };
export interface Mods { hp?: number; ep?: number; atk?: number; def?: number; crit?: number; regen?: number; skill?: number; speed?: number; dodge?: number; mech?: number; bio?: number }
export type Fx = 'wave' | 'dodgeBuff' | 'parryEp' | 'cdr' | 'lifesteal' | 'doubleJump' | 'thorns' | 'execute' | 'overcharge' | 'secondWind' | 'dashStrike' | 'magnet';
export const FX_DESC: Record<Fx, string> = {
  wave: '普通攻擊終結段會額外釋放一道能量波。', dodgeBuff: '閃避後 2 秒內，下一次攻擊傷害 +60%。', parryEp: '完美防禦立即恢復 35 點能量。', cdr: '所有特殊技能冷卻時間縮短 25%。',
  lifesteal: '重攻擊命中回復 2% 最大生命。', doubleJump: '可在空中再跳躍一次。', thorns: '防禦成功時反彈能量震波。', execute: '對生命低於 30% 的敵人傷害 +40%。',
  overcharge: '蓄力攻擊速度加快 40%。', secondWind: '每次檢查點可在致命傷害下保留 30% 生命一次。', dashStrike: '閃避會對穿越的敵人造成傷害。', magnet: '資源吸取範圍大增，晶石獲得量 +25%。',
};
export interface ItemDef { id: string; name: string; slot: Slot; rarity: Rarity; mods: Mods; fx?: Fx; desc: string; icon: string }
const I = (id: string, name: string, slot: Slot, rarity: Rarity, mods: Mods, desc: string, fx?: Fx): ItemDef => ({ id, name, slot, rarity, mods, fx, desc, icon: `item_${slot}` });
export const ITEMS: Record<string, ItemDef> = Object.fromEntries([
  I('w0', '制式', 'weapon', 0, { atk: 0 }, '聯邦標準配發的可靠武器。'),
  I('w1', '淬火', 'weapon', 1, { atk: 5 }, '以墜落飛船的合金重新淬煉。'),
  I('w2', '斷機', 'weapon', 2, { atk: 7, mech: 0.25 }, '針對機甲關節調校，對機械敵人傷害提升。'),
  I('w3', '獵星', 'weapon', 2, { atk: 7, bio: 0.25 }, '研究中心用來處理失控樣本的配置。'),
  I('w4', '裂光', 'weapon', 3, { atk: 11, crit: 0.05 }, '刃面會撕開空氣中的光。', 'wave'),
  I('w5', '終末審判', 'weapon', 3, { atk: 13 }, '軍團要塞從未量產的原型。', 'execute'),
  I('w6', '晨星', 'weapon', 4, { atk: 18, crit: 0.08, skill: 0.1 }, '遠古文明留給「下一位守護者」的武器。', 'wave'),
  I('c0', '標準能量核心', 'core', 0, { ep: 0 }, '穩定但普通的能量來源。'),
  I('c1', '高容核心', 'core', 1, { ep: 20, regen: 1 }, '容量提升的戰地核心。'),
  I('c2', '共振核心', 'core', 2, { ep: 15, regen: 3 }, '與防禦動作共振的核心。', 'parryEp'),
  I('c3', '零點核心', 'core', 3, { ep: 35, regen: 4 }, '抽取零重力區真空能量的核心。', 'overcharge'),
  I('c4', '星核碎片', 'core', 4, { ep: 50, regen: 6, skill: 0.15 }, '永恆星核剝落的一粒光。', 'cdr'),
  I('a0', '制式護甲', 'armor', 0, { def: 0 }, '聯邦標準護甲。'),
  I('a1', '複合裝甲', 'armor', 1, { def: 5, hp: 15 }, '加厚的複合層裝甲。'),
  I('a2', '反應裝甲', 'armor', 2, { def: 8, hp: 20 }, '受到衝擊會主動釋放能量。', 'thorns'),
  I('a3', '再生裝甲', 'armor', 3, { def: 9, hp: 40 }, '由培養槽組織編織的活體裝甲。', 'lifesteal'),
  I('a4', '守望者之鎧', 'armor', 4, { def: 14, hp: 60 }, '遠古守衛的胸甲，仍記得如何守護。', 'secondWind'),
  I('m0', '制式推進靴', 'mobility', 0, { speed: 0 }, '基本的推進輔助。'),
  I('m1', '輕量推進器', 'mobility', 1, { speed: 0.06 }, '減輕負重，加快腳步。'),
  I('m2', '雙級推進器', 'mobility', 2, { speed: 0.05 }, '可進行二段噴射。', 'doubleJump'),
  I('m3', '殘光模組', 'mobility', 3, { speed: 0.08, dodge: 0.15 }, '閃避殘留的能量會灌注武器。', 'dodgeBuff'),
  I('m4', '相位步伐', 'mobility', 4, { speed: 0.12, dodge: 0.25 }, '以異次元科技切開距離。', 'dashStrike'),
  I('s0', '空白晶片', 'skill', 0, {}, '尚未寫入任何程式。'),
  I('s1', '增幅晶片', 'skill', 1, { skill: 0.12 }, '放大技能輸出。'),
  I('s2', '搜集者晶片', 'skill', 2, { skill: 0.08 }, '吸取周圍能源晶石。', 'magnet'),
  I('s3', '迅載晶片', 'skill', 3, { skill: 0.15 }, '大幅加速技能循環。', 'cdr'),
  I('s4', '先行者晶片', 'skill', 4, { skill: 0.3, ep: 20, crit: 0.05 }, '記錄著遠古戰技的晶片。', 'dodgeBuff'),
].map((i) => [i.id, i]));
const WEAPON_NAME: Record<CharId, string> = { rayne: '能量巨劍', aria: '雙能量刃', kairo: '電漿步槍', nova: '脈衝能量槍' };
export const itemName = (id: string, char: CharId) => { const i = ITEMS[id]; return i.slot === 'weapon' ? `「${i.name}」${WEAPON_NAME[char]}` : i.name; };
