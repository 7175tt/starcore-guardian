import { Save } from './save';
import { cleanTouch, DEF_TOUCH, type TouchLayout } from './touch';
export type Action = 'left' | 'right' | 'up' | 'down' | 'jump' | 'dash' | 'attack' | 'heavy' | 'skill' | 'guard' | 'interact' | 'heal' | 's1' | 's2' | 's3' | 's4' | 'map' | 'pause' | 'cell' | 'shield';
export const ACTION_NAME: Record<Action, string> = { left: '向左移動', right: '向右移動', up: '向上', down: '蹲下／落下', jump: '跳躍', dash: '閃避／衝刺', attack: '普通攻擊', heavy: '重攻擊（按住蓄力）', skill: '施放特殊技能', guard: '防禦', interact: '互動', heal: '生命恢復裝置', s1: '選擇技能一', s2: '選擇技能二', s3: '選擇技能三', s4: '選擇技能四', map: '地圖／背包', pause: '暫停選單', cell: '能量恢復裝置', shield: '緊急護盾' };
export const DEFAULT_KEYS: Record<Action, string[]> = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['ArrowUp'], down: ['KeyS', 'ArrowDown'], jump: ['Space', 'KeyW'], dash: ['ShiftLeft', 'ShiftRight'], attack: ['KeyJ'], heavy: ['KeyK'], skill: ['KeyL'], guard: ['KeyQ'], interact: ['KeyE'], heal: ['KeyR'], s1: ['Digit1'], s2: ['Digit2'], s3: ['Digit3'], s4: ['Digit4'], map: ['Tab'], pause: ['Escape'], cell: ['KeyF'], shield: ['KeyG'] };
export interface Settings { music: number; sfx: number; shake: number; /** 閃光：0 關閉、1 減弱、2 完整 */ flash: 0 | 1 | 2; /** 鏡頭推近等動態效果 */ motion: boolean; /** 鏡頭距離 */ zoom: 'near' | 'std' | 'far'; /** 介面尺寸 */ hud: number; /** 戰鬥中淡化次要資訊 */ hudFade: boolean; /** 介面高對比 */ contrast: boolean; /** 生命過低提醒 */ lowHp: boolean; /** 攻擊預警文字 */ warn: 'full' | 'icon'; /** 第一關教學提示 */ tutorial: boolean; textSpeed: number; btn: number; touch: 'auto' | 'on' | 'off'; quality: 'auto' | 'high' | 'mid' | 'low'; mouse: boolean; /** 觸控按鈕布局 */ layout: TouchLayout; keys: Record<Action, string[]> }
const DEF: Settings = { music: 0.7, sfx: 0.8, shake: 0.8, flash: 2, motion: true, zoom: 'std', hud: 1, hudFade: true, contrast: false, lowHp: true, warn: 'full', tutorial: true, textSpeed: 1, btn: 1, touch: 'auto', quality: 'auto', mouse: true, layout: DEF_TOUCH, keys: DEFAULT_KEYS };
const num = (v: unknown, lo: number, hi: number, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
export function sanitize(s: any): Settings {
  const keys = structuredClone(DEFAULT_KEYS); if (s?.keys && typeof s.keys === 'object') for (const a of Object.keys(keys) as Action[]) if (Array.isArray(s.keys[a]) && s.keys[a].length && s.keys[a].every((k: unknown) => typeof k === 'string')) keys[a] = s.keys[a];
  return { music: num(s?.music, 0, 1, DEF.music), sfx: num(s?.sfx, 0, 1, DEF.sfx), shake: num(s?.shake, 0, 1, DEF.shake), /* 舊版為布林「減弱閃光」 */ flash: s?.flash === true ? 1 : [0, 1, 2].includes(s?.flash) ? s.flash : 2, motion: s?.motion !== false, zoom: ['near', 'std', 'far'].includes(s?.zoom) ? s.zoom : 'std', hud: num(s?.hud, 0.8, 1.4, 1), hudFade: s?.hudFade !== false, contrast: s?.contrast === true, lowHp: s?.lowHp !== false, warn: s?.warn === 'icon' ? 'icon' : 'full', tutorial: s?.tutorial !== false, textSpeed: num(s?.textSpeed, 0.5, 99, 1), btn: num(s?.btn, 0.7, 1.6, 1), touch: ['auto', 'on', 'off'].includes(s?.touch) ? s.touch : 'auto', quality: ['auto', 'high', 'mid', 'low'].includes(s?.quality) ? s.quality : 'auto', mouse: s?.mouse !== false, layout: cleanTouch(s?.layout), keys };
}
export const settings: Settings = sanitize(Save.readSettings(DEF));
export const saveSettings = () => Save.writeSettings(settings);
/** 重新綁定主要按鍵；若與其他動作衝突則交換，確保任何動作都不會失去按鍵。回傳被交換的動作 */
export function rebind(keys: Record<Action, string[]>, a: Action, code: string): Action | null {
  const old = keys[a][0]; if (keys[a].includes(code)) { keys[a] = [code, ...keys[a].filter((k) => k !== code)]; return null; }
  let hit: Action | null = null; for (const b of Object.keys(keys) as Action[]) if (b !== a && keys[b].includes(code)) { hit = b; keys[b] = keys[b].map((k) => (k === code ? old : k)); }
  keys[a] = hit ? [code, ...keys[a].slice(1)] : [code, ...keys[a].slice(1)]; return hit;
}
const KN: Record<string, string> = { Space: '空白鍵', ShiftLeft: '左 Shift', ShiftRight: '右 Shift', ControlLeft: '左 Ctrl', ControlRight: '右 Ctrl', AltLeft: '左 Alt', AltRight: '右 Alt', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Esc', Tab: 'Tab', Enter: 'Enter', Backspace: '退格', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`' };
export const keyName = (c: string) => KN[c] ?? c.replace(/^Key|^Digit/, '').replace('Numpad', '數字鍵 ');
export const mainKey = (a: Action) => keyName(settings.keys[a][0]);
