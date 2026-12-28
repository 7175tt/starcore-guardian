/** 觸控布局：純計算，輸入可用範圍與設定，輸出每顆按鈕的位置。x、y 為中心、佔可用範圍的比例 */
import { clamp } from '../utils/math';
export type TouchId = 'stick' | 'atk' | 'jump' | 'dash' | 'heavy' | 'guard' | 'heal' | 'inter' | 'sk';
export interface Spot { x: number; y: number; s: number }
export interface TouchLayout { hand: 'right' | 'left'; stick: 'fixed' | 'float'; alpha: number; /** 防誤觸：忽略手掌大面積接觸與剛回到遊戲的瞬間 */ palm: boolean; pos: Partial<Record<TouchId, Spot>> }
export const TOUCH_NAME: Record<TouchId, string> = { stick: '搖桿', atk: '攻擊', jump: '跳躍', dash: '閃避', heavy: '重擊', guard: '防禦', heal: '治療', inter: '互動', sk: '技能列' };
/** 預設位置（像素，按鈕大小 100%）：side 為靠哪一側、x／y 為距側邊與底部、w／h 為尺寸 */
const BASE: Record<TouchId, { side: 0 | 1; x: number; y: number; w: number; h: number }> = {
  stick: { side: 0, x: 0, y: 0, w: 200, h: 190 }, inter: { side: 0, x: 200, y: 44, w: 62, h: 62 }, atk: { side: 1, x: 70, y: 58, w: 84, h: 84 }, jump: { side: 1, x: 6, y: 34, w: 62, h: 62 }, dash: { side: 1, x: 6, y: 104, w: 62, h: 62 },
  heavy: { side: 1, x: 160, y: 84, w: 62, h: 62 }, guard: { side: 1, x: 148, y: 12, w: 62, h: 62 }, heal: { side: 1, x: 78, y: 2, w: 52, h: 52 }, sk: { side: 1, x: 8, y: 176, w: 216, h: 48 },
};
export const TOUCH_IDS = Object.keys(BASE) as TouchId[];
export const DEF_TOUCH: TouchLayout = { hand: 'right', stick: 'fixed', alpha: 1, palm: true, pos: {} };
/** 手掌接觸面積門檻（像素） */ export const PALM = 90;
/** 回到遊戲後忽略按鈕的時間（毫秒） */ export const GRACE = 180;
export interface Rect2 { x: number; y: number; w: number; h: number; s: number }
export function placeTouch(l: TouchLayout, btn: number, vw: number, vh: number): Record<TouchId, Rect2> {
  const o = {} as Record<TouchId, Rect2>; for (const id of TOUCH_IDS) {
    const b = BASE[id], c = l.pos[id], k = btn * (c?.s ?? 1), w = b.w * k, h = b.h * k; let x: number, y: number; if (c) { x = c.x * vw - w / 2; y = c.y * vh - h / 2; } else { const right = (b.side === 1) === (l.hand === 'right'); x = right ? vw - b.x * btn - w : b.x * btn; y = vh - b.y * btn - h; }
    o[id] = { x: clamp(x, 0, Math.max(0, vw - w)), y: clamp(y, 0, Math.max(0, vh - h)), w, h, s: k };
  } return o;
}
/** 換手：已自訂的位置左右對調 */
export function mirror(l: TouchLayout) { l.hand = l.hand === 'right' ? 'left' : 'right'; for (const p of Object.values(l.pos)) p.x = 1 - p.x; }
/** 互相重疊的按鈕（浮動搖桿的感應區不計） */
export function overlaps(r: Record<TouchId, Rect2>): [TouchId, TouchId][] { const o: [TouchId, TouchId][] = []; TOUCH_IDS.forEach((a, i) => TOUCH_IDS.slice(i + 1).forEach((b) => { const p = r[a], q = r[b], ra = a === 'sk' ? 0 : p.w / 2, m = 0.5; if (a === 'sk' || b === 'sk' || a === 'stick' || b === 'stick') { if (Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x) > 6 && Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y) > 6) o.push([a, b]); } else if (Math.hypot(p.x + ra - q.x - q.w / 2, p.y + ra - q.y - q.h / 2) < (p.w + q.w) / 2 - 6 * m * 2) o.push([a, b]); })); return o; }
export function cleanTouch(v: any): TouchLayout {
  const n = (x: unknown, a: number, b: number) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b; const o: TouchLayout = { ...DEF_TOUCH, pos: {} }; if (!v || typeof v !== 'object') return o; if (v.hand === 'left') o.hand = 'left'; if (v.stick === 'float') o.stick = 'float'; if (n(v.alpha, 0.2, 1)) o.alpha = v.alpha; if (v.palm === false) o.palm = false;
  for (const id of TOUCH_IDS) { const p = v.pos?.[id]; if (p && n(p.x, 0, 1) && n(p.y, 0, 1) && n(p.s, 0.6, 1.8)) o.pos[id] = { x: p.x, y: p.y, s: p.s }; } return o;
}
