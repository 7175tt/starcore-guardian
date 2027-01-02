import { PAD, STICK } from '../data/gamepad';
export interface PadState { /** 按住中（已排除換畫面前就按著的鍵） */ held: (b: number) => boolean; /** 這次輪詢才按下 */ edge: (b: number) => boolean; x: number; y: number; ry: number; any: boolean }
/** 手把輪詢：未連接、瀏覽器不支援或被權限政策擋下時回傳 null。只接受標準配置，避免誤讀其他裝置的軸 */
export class PadReader {
  private prev = new Set<number>(); /** 切換畫面時仍按著的鍵，放開前不生效 */ private mute = new Set<number>();
  private pads(): Gamepad[] { try { return [...(globalThis.navigator?.getGamepads?.() ?? [])].filter((g): g is Gamepad => !!g && g.connected && g.mapping === 'standard'); } catch { return []; } }
  poll(): PadState | null {
    const l = this.pads(); if (!l.length) { this.prev.clear(); this.mute.clear(); return null; }
    const now = new Set<number>(); let x = 0, y = 0, ry = 0; const ax = (v: number | undefined) => (v !== undefined && Math.abs(v) > PAD.dead ? v : 0), far = (a: number, b: number) => (Math.abs(b) > Math.abs(a) ? b : a);
    for (const g of l) { g.buttons.forEach((b, i) => { if (b.pressed || b.value > PAD.trigger) now.add(i); }); x = far(x, ax(g.axes[0])); y = far(y, ax(g.axes[1])); ry = far(ry, ax(g.axes[3])); }
    if (y < -PAD.vert) now.add(STICK.up); if (y > PAD.vert) now.add(STICK.down); if (x < -PAD.vert) now.add(STICK.left); if (x > PAD.vert) now.add(STICK.right);
    for (const b of this.mute) if (!now.has(b)) this.mute.delete(b); const old = this.prev, mute = new Set(this.mute); this.prev = now;
    const edge = (b: number) => now.has(b) && !old.has(b); return { held: (b) => now.has(b) && !mute.has(b), edge, x, y, ry, any: [...now].some(edge) };
  }
  /** 換畫面：目前按著的鍵須先放開 */
  hush() { for (const b of this.prev) this.mute.add(b); }
}
