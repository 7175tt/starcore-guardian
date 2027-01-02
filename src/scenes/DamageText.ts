import type Phaser from 'phaser';
import { settings } from '../systems/settings';
import { CAM } from '../data/camera';
import { STATE_TEXT, TEXT } from '../data/readability';
import type { GameEvent } from '../core/types';
import { lift, place, zoomScale, type Box } from './textLayout';
const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', BASE = 28;
type Zone = 'dmg' | 'state' | 'name' | 'sum';
interface Num { o: Phaser.GameObjects.Text; t: number; d: number; x: number; y: number; s: number; id: number; zone: Zone; side: 1 | -1; /** 目前偏移 */ dx: number; dy: number; sum: number; n: number; rank: number; box: Box }
/** 浮動文字。傷害數字、狀態、技能名各有自己的區域：傷害在目標上方往側上飄、狀態在主角頭上、技能名在主角腳下；
   新文字會避開畫面上所有文字（不分目標），字級隨鏡頭縮放補償 */
export class DamageText {
  private all: Num[] = []; /** 目前可見高度，由場景每幀提供 */ viewH = CAM.view.std; private live: Box[] = [];
  constructor(private s: Phaser.Scene) {}
  clear() { for (const n of this.all) n.o.destroy(); this.all = []; }
  private take(rank: number): Num | null {
    let n = this.all.find((q) => q.t >= q.d); if (!n && this.all.length < 30) { n = { o: this.s.add.text(0, 0, '', { fontFamily: FONT, fontSize: `${BASE}px`, fontStyle: 'bold', stroke: '#050a14', strokeThickness: TEXT.stroke }).setOrigin(0.5).setDepth(34), t: 9, d: 0, x: 0, y: 0, s: 1, id: -1, zone: 'dmg', side: 1, dx: 0, dy: 0, sum: 0, n: 0, rank: 0, box: { x: 0, y: 0, w: 0, h: 0 } }; this.all.push(n); }
    if (!n) n = this.all.filter((q) => q.rank < rank).sort((a, b) => b.t / b.d - a.t / a.d)[0]; return n ?? null;
  }
  private get k() { return zoomScale(this.viewH, CAM.view.std); }
  private put(zone: Zone, x: number, y: number, txt: string, c: string, size: number, d: number, rank: number, side: 1 | -1 = 1): Num | null {
    const n = this.take(rank); if (!n) return null; const k = this.k; n.s = size / BASE; n.o.setText(txt).setColor(c).setAlpha(1).setVisible(true).setScale(n.s * k); const b: Box = { x, y, w: n.o.width * n.s * k, h: (n.o.height - 6) * n.s * k }; this.live.length = 0; for (const q of this.all) if (q !== n && q.t < q.d * 0.85) this.live.push(q.box); if (zone === 'state') b.y = lift(this.live, x, y, { ...STATE_TEXT, dy: STATE_TEXT.dy * k }, b.w, b.h);
    const p = place(this.live, b, side, zone === 'name'); b.x = p.x; b.y = p.y; n.box = b; n.x = p.x; n.y = p.y; n.t = 0; n.d = d; n.id = -1; n.zone = zone; n.side = p.side; n.dx = n.dy = 0; n.rank = rank; n.sum = n.n = 0; n.o.setPosition(p.x, p.y); return n;
  }
  /** 狀態與提示（主角頭上、場景物件上） */
  say(x: number, y: number, txt: string, c: string, size = 22, d = 0.75) { this.put('state', x, y, txt, c, size * 0.88, d, 3); }
  /** 技能名：主角腳下，不與傷害數字同區 */
  name(x: number, y: number, txt: string, c: string, mini: boolean) { for (const q of this.all) if (q.zone === 'name' && q.t < q.d) { q.t = q.d; q.o.setVisible(false); } this.put('name', x, y, txt, c, mini ? 12 : 16, mini ? 0.5 : 0.85, 2); }
  hit(id: number, x: number, y: number, e: GameEvent, size: number) {
    if (settings.dmgText === 'off') return; const Z = size * TEXT.size, c = e.block ? '#94a6bc' : e.crit ? '#ffd23c' : e.weak ? '#8affc0' : e.echo ? '#ff9cc8' : '#f4f6fa', rank = e.block || e.echo ? 0 : e.crit || size > 26 ? 2 : 1, mark = e.block ? '▣ ' : e.weak ? '◎ ' : '';
    if (settings.dmgText === 'lite') { const n = this.all.find((q) => q.id === id && q.zone === 'dmg' && q.t < 0.55); if (n) { n.sum += e.n; n.o.setText(String(n.sum)).setColor(c).setAlpha(1).setVisible(true); n.s = Math.min(1, Math.max(n.s, Z / BASE)); n.box.w = n.o.width * n.s * this.k; n.t = 0.02; n.d = 0.9; return; } const q = this.put('dmg', x, y - 16, mark + e.n, c, Z, 0.9, rank); if (q) { q.id = id; q.sum = e.n; } return; }
    let last: Num | null = null; for (const q of this.all) if (q.id === id && q.zone === 'dmg' && q.t < q.d && (!last || q.t < last.t)) last = q; const side = (last ? -last.side : e.dir || 1) as 1 | -1, q = this.put('dmg', x + side * 12, y, mark + e.n + (e.crit ? '!' : ''), c, Z * (e.echo ? 0.85 : 1), e.crit ? 0.8 : 0.62, rank, side); if (q) q.id = id;
    if (settings.dmgText !== 'sum') return; let s = this.all.find((n) => n.zone === 'sum' && n.id === id && n.t < n.d); if (!s) { s = this.put('sum', x, y - 46, '', '#ffe9b0', 15, 1.1, 2) ?? undefined; if (!s) return; s.id = id; s.o.setVisible(false); } s.sum += e.n; s.n++; s.t = 0; if (s.n >= 3) { s.o.setText(`${s.n} 擊　${s.sum}`).setVisible(true).setAlpha(1); s.box.w = s.o.width * s.s * this.k; }
  }
  update(dt: number) {
    const k = this.k; for (const n of this.all) { if (n.t >= n.d) continue; n.t += dt; const u = Math.min(1, n.t / n.d), e = 1 - Math.pow(1 - u, 2.2), pop = n.zone !== 'name' && n.t < TEXT.popT ? 1 + TEXT.pop * (1 - n.t / TEXT.popT) : 1;
      if (n.zone === 'dmg') { n.dx = n.side * TEXT.drift * e; n.dy = -TEXT.rise * e; } else if (n.zone === 'state') n.dy = -30 * e; else n.dy = 0; n.box.x = n.x + n.dx * k; n.box.y = n.y + n.dy * k; n.o.setPosition(n.box.x, n.box.y).setScale(n.s * k * pop).setAlpha(u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1); if (n.t >= n.d) n.o.setVisible(false); }
  }
}
