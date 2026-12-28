import type { AtkType } from './enemies';
/** 攻擊預警的呈現：字、形狀與應對方式，顏色只是輔助。shape 同時代表威脅類別 */
export interface Sign { /** 單字圖示 */ icon: string; /** 建議應對 */ act: string; /** 圓＝近身、三角＝位移衝撞、菱形＝遠程、方＝範圍 */ shape: 'circle' | 'tri' | 'diamond' | 'square' }
export const SIGN: Record<AtkType, Sign> = {
  melee: { icon: '斬', act: '防禦', shape: 'circle' }, combo: { icon: '連', act: '防禦', shape: 'circle' }, charge: { icon: '衝', act: '跳過', shape: 'tri' }, leap: { icon: '撲', act: '走開', shape: 'tri' },
  shock: { icon: '震', act: '跳躍', shape: 'square' }, shoot: { icon: '射', act: '閃避', shape: 'diamond' }, beam: { icon: '光', act: '閃避', shape: 'diamond' }, rain: { icon: '落', act: '離開圈', shape: 'square' },
  summon: { icon: '召', act: '打斷', shape: 'circle' }, teleport: { icon: '瞬', act: '注意背後', shape: 'circle' }, dive: { icon: '俯', act: '閃避', shape: 'tri' }, burst: { icon: '爆', act: '拉開', shape: 'square' },
  invis: { icon: '隱', act: '注意背後', shape: 'circle' }, shieldup: { icon: '盾', act: '重擊', shape: 'square' },
  mend: { icon: '療', act: '打斷', shape: 'circle' }, blast: { icon: '炸', act: '拉開', shape: 'square' }, field: { icon: '緩', act: '離開圈', shape: 'square' },
};
/** 最後這段時間（秒）預警框轉為實心，提示完美防禦與完美閃避的時機 */
export const NOW = 0.2;
/** 畫面外威脅：最多同時顯示數量、投射物提前警告的秒數 */
export const EDGE = { max: 4, eta: 1.1 };
