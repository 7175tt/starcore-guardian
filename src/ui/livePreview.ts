import type { GameScene } from '../scenes/GameScene';
import { LabSession } from '../core/Trial';
import { noInput, type InputState } from '../core/types';
import type { CharId } from '../data/characters';
import type { charPreview } from './preview';
type Pv = ReturnType<typeof charPreview>;
/** 選角實戰預覽：以正式的世界、角色與特效演出招式，再把畫面擷取到頁面。載入完成前與低畫質時沿用動作圖預覽 */
export class LivePreview {
  private token = 0; private pv: Pv | null = null; private s: LabSession | null = null; private act = ''; private t = 0; private n = 0; private hooked = false; private last = 0;
  constructor(private scene: GameScene) {}
  get on() { return !!this.s; }
  async show(id: CharId, pv: Pv) {
    this.stop(); const k = ++this.token; this.pv = pv; if (this.scene.tier === 'low') return; await new Promise((r) => setTimeout(r, 350)); if (k !== this.token || !pv.el.isConnected) return;
    const s = new LabSession(id, 'adventure', 1); s.opt = { ...s.opt, kind: 'lmech', n: 1, still: true }; s.spawn(); try { await this.scene.loadWorld(s, () => {}, true); } catch { return; } if (k !== this.token || !pv.el.isConnected || this.scene.session !== s) return;
    const w = s.world; w.modal = null; w.queue.length = 0; this.s = s; this.scene.pilot = () => this.input(); pv.live = (a) => this.play(a); this.reset(); this.scene.paused = false; if (!this.hooked) { this.hooked = true; this.scene.game.events.on('postrender', this.copy); } this.play('skill1');
  }
  stop() { this.token++; if (this.pv) this.pv.live = null; this.pv = null; if (!this.s) return; if (this.scene.session === this.s) this.scene.paused = true; this.s = null; this.scene.pilot = null; if (this.hooked) { this.hooked = false; this.scene.game.events.off('postrender', this.copy); } }
  private get x0() { return this.s!.world.def.start.x + 90; }
  private reset() { const w = this.s!.world, p = w.player, e = w.enemies[0]; p.b.x = p.b.px = this.x0; p.b.vx = 0; p.dir = 1; if (e && !e.dead) { e.hp = e.maxHp; e.b.x = e.b.px = this.x0 + 190; e.b.vx = 0; } }
  play(a: string) { if (!this.s) return; const p = this.s.world.player; if (Math.abs(p.b.x - this.x0) > 40 || (this.s.world.enemies[0] && Math.abs(this.s.world.enemies[0].b.x - this.x0 - 190) > 30)) this.reset(); p.dir = 1; this.act = a; this.t = 0; this.n = 0; }
  /** 把預覽動作轉成一般按鍵輸入，招式一律走正式的出招流程 */
  private input(): InputState {
    const e = this.s!.world.enemies[0]; if (e && !e.dead) e.hp = e.maxHp; const i = noInput(), p = this.s!.world.player, t = this.t, a = this.act; this.t += 1 / 60; if (!a) { if (t > 2.4) this.reset(); return i; } const tap = (at: number) => t >= at && t < at + 0.03; let end = 1;
    if (a === 'run') { i.right = t < 0.6; i.left = t >= 0.6 && t < 1.2; end = 1.25; } else if (a === 'attack3') { for (let k = 0; k < 6; k++) if (tap(0.05 + k * 0.2)) i.attack = true; end = 1.6; } else if (a === 'heavy') { i.heavy = t > 0.05 && t < 0.1; end = 1; } else if (a === 'dodge') { i.dash = tap(0.05); end = 0.8; } else if (a === 'guard') { i.guard = t < 1.1; end = 1.3; } else if (a.startsWith('skill')) { p.sel = +a[5] - 1; i.skill = tap(0.05); end = 2; }
    if (t > end) { this.act = ''; this.t = 0; } return i;
  }
  /** 在同一影格內擷取，WebGL 緩衝區此時仍有效 */
  private copy = () => {
    const pv = this.pv, s = this.s; if (!pv || !s) return; if (!pv.el.isConnected || this.scene.session !== s) { this.stop(); return; } const now = performance.now(); if (now - this.last < 15) return; this.last = now;
    const src = this.scene.game.canvas, v = this.scene.cameras.main.worldView, z = src.width / v.width, W = pv.el.width, H = pv.el.height, w = 480, h = (w * H) / W, c = pv.el.getContext('2d')!; const x = Math.max(v.x, Math.min(v.right - w, this.x0 + 85 - w / 2)), y = Math.max(v.y, Math.min(v.bottom - h, s.world.def.start.y - h + 44)); c.drawImage(src, (x - v.x) * z, (y - v.y) * z, w * z, h * z, 0, 0, W, H);
  };
}
