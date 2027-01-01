import type Phaser from 'phaser';
import { settings } from '../systems/settings';
import type { GameEvent } from '../core/types';
const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
interface Num { o: Phaser.GameObjects.Text; t: number; d: number; x: number; y: number; s: number; id: number; /** 被新數字往上推的距離 */ up: number; off: number; side: number; sum: number; rank: number }
/** 浮動文字。同一目標的傷害數字依欄位錯開，不互相重疊；精簡模式合併為總傷害 */
export class DamageText {
  private all: Num[] = []; constructor(private s: Phaser.Scene) {}
  clear() { for (const n of this.all) n.o.destroy(); this.all = []; }
  private take(rank: number): Num | null { let n = this.all.find((q) => q.t >= q.d); if (!n && this.all.length < 30) { n = { o: this.s.add.text(0, 0, '', { fontFamily: FONT, fontSize: '28px', fontStyle: 'bold', stroke: '#050a14', strokeThickness: 6 }).setOrigin(0.5).setDepth(34), t: 9, d: 0, x: 0, y: 0, s: 1, id: -1, up: 0, off: 0, side: 1, sum: 0, rank: 0 }; this.all.push(n); } if (!n) n = this.all.filter((q) => q.rank < rank).sort((a, b) => b.t / b.d - a.t / a.d)[0]; return n ?? null; }
  private put(x: number, y: number, txt: string, c: string, size: number, d: number, rank: number) { const n = this.take(rank); if (!n) return null; n.o.setText(txt).setColor(c).setPosition(x, y).setAlpha(1).setVisible(true); n.x = x; n.y = y; n.t = 0; n.d = d; n.s = size / 28; n.id = -1; n.up = n.off = 0; n.rank = rank; n.sum = 0; n.o.setScale(n.s); return n; }
  say(x: number, y: number, txt: string, c: string, size = 22, d = 0.75) { let k = 0; for (const n of this.all) if (n.t < 0.5 && n.id === -1 && Math.abs(n.x - x) < 90 && Math.abs(n.y - (y - k * 24)) < 20) k++; this.put(x, y - k * 24, txt, c, size, d, 3); }
  hit(id: number, x: number, y: number, e: GameEvent, size: number) {
    if (settings.dmgText === 'off') return; const c = e.block ? '#94a6bc' : e.crit ? '#ffd23c' : e.weak ? '#8affc0' : e.echo ? '#ff8ac0' : '#ffffff', rank = e.block || e.echo ? 0 : e.crit || size > 26 ? 2 : 1, mark = e.block ? '▣ ' : e.weak ? '◎ ' : '';
    if (settings.dmgText === 'lite') { const n = this.all.find((q) => q.id === id && q.t < 0.55); if (n) { n.sum += e.n; n.o.setText(String(n.sum)).setColor(c).setAlpha(1).setVisible(true); n.s = Math.min(1.25, Math.max(n.s, size / 28)); n.t = 0.02; n.d = 0.9; return; } const q = this.put(x, y - 16, mark + e.n, c, size, 0.9, rank); if (q) { q.id = id; q.sum = e.n; } return; }
    // 新數字出現時，同一目標的舊數字往上讓位，因此不會重疊
    let row = 0; const mine = this.all.filter((q) => q.id === id && q.t < q.d).sort((a, b) => a.t - b.t); for (const q of mine) { row++; q.up = row * 21; if (row > 4) q.t = Math.max(q.t, q.d * 0.8); } const q = this.put(x + (mine.length ? (mine[0].side > 0 ? -15 : 15) : 0), y, mark + e.n + (e.crit ? '!' : ''), c, size * (e.echo ? 0.85 : 1), e.crit ? 0.85 : 0.66, rank); if (q) { q.id = id; q.side = mine.length ? -mine[0].side : 1; }
  }
  update(dt: number) { for (const n of this.all) { if (n.t >= n.d) continue; n.t += dt; n.off += (n.up - n.off) * Math.min(1, dt * 22); const u = Math.min(1, n.t / n.d), pop = n.t < 0.07 ? 1 + 0.45 * (1 - n.t / 0.07) : 1; n.o.setPosition(n.x, n.y - n.off - (n.id === -1 ? 46 : 20) * (1 - Math.pow(1 - u, 2.4))).setScale(n.s * pop).setAlpha(u > 0.62 ? 1 - (u - 0.62) / 0.38 : 1); if (n.t >= n.d) n.o.setVisible(false); } }
}
