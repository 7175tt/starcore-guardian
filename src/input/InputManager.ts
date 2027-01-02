import { noInput, type InputState } from '../core/types';
import { settings, type Action } from '../systems/settings';
/** 鍵盤、滑鼠與觸控的統一輸入。觸控按鈕以 pointerId 追蹤，支援同時多指 */
export class InputManager {
  private keys = new Set<string>(); private mouse = new Set<number>(); touch = new Map<number, Action | 'stick'>(); stick = { x: 0, y: 0 }; private taps = new Set<Action>(); enabled = false; onAction: (a: Action) => boolean = () => false; usedTouch = false; sel = -1; private selT = 0; /** 上一步按住的技能鍵：按住不放只施放一次 */ private held = [false, false, false, false];
  constructor() {
    addEventListener('keydown', (e) => { if (e.repeat) { if (this.enabled && this.actionOf(e.code)) e.preventDefault(); return; } const a = this.actionOf(e.code); if (a && this.onAction(a)) { e.preventDefault(); return; } if (!this.enabled) return; if (a) e.preventDefault(); this.keys.add(e.code); if (a) this.taps.add(a); });
    addEventListener('keyup', (e) => this.keys.delete(e.code)); addEventListener('blur', () => this.clear());
    addEventListener('contextmenu', (e) => { if (this.enabled) e.preventDefault(); });
  }
  bindMouse(el: HTMLElement) { el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || !this.enabled || !settings.mouse) return; this.mouse.add(e.button); this.taps.add(e.button === 2 ? 'heavy' : e.button === 1 ? 'skill' : 'attack'); e.preventDefault(); }); addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') this.mouse.delete(e.button); }); }
  actionOf(code: string): Action | null { for (const a in settings.keys) if (settings.keys[a as Action].includes(code)) return a as Action; return null; }
  tap(a: Action) { this.taps.add(a); }
  /** 點擊技能圖示：切換並施放第 n 個技能（0–3） */
  tapSkill(n: number) { if (!this.enabled) return; this.tap(('s' + (n + 1)) as Action); this.tap('skill'); }
  clear() { this.keys.clear(); this.mouse.clear(); this.touch.clear(); this.taps.clear(); this.held.fill(false); this.stick = { x: 0, y: 0 }; }
  private down(a: Action) { if (settings.keys[a].some((k) => this.keys.has(k))) return true; for (const v of this.touch.values()) if (v === a) return true; return this.taps.has(a); }
  /** 每個模擬步讀取一次；短於一步的點按也會保留 */
  read(): InputState {
    const i = noInput(); if (!this.enabled) return i; const d = (a: Action) => this.down(a), sx = this.stick.x, sy = this.stick.y;
    i.left = d('left') || sx < -0.32; i.right = d('right') || sx > 0.32; i.up = d('up') || sy < -0.6; i.down = d('down') || sy > 0.62; i.jump = d('jump'); i.dash = d('dash'); i.attack = d('attack') || this.mouse.has(0); i.heavy = d('heavy') || this.mouse.has(2); i.skill = d('skill') || this.mouse.has(1); i.guard = d('guard'); i.interact = d('interact'); i.heal = d('heal');
    (['s1', 's2', 's3', 's4'] as Action[]).forEach((a, n) => { const on = d(a); if (on) { this.sel = n; this.selT = 2; if (settings.quickCast && !this.held[n]) i.skill = true; } this.held[n] = on; }); if (this.selT > 0) { this.selT--; i.sel = this.sel; } this.taps.clear(); return i;
  }
}
