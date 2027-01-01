import type { GameScene } from '../scenes/GameScene';
import { LabSession } from '../core/Trial';
import type { CharId } from '../data/characters';
import type { charPreview } from './preview';
import { PreviewShow } from './previewStage';
type Pv = ReturnType<typeof charPreview>;
/** 選角實戰預覽：以正式的世界、角色與特效演出招式，再把畫面擷取到頁面。載入完成前與低畫質時沿用動作圖預覽 */
export class LivePreview {
  private token = 0; private pv: Pv | null = null; private show_: PreviewShow | null = null; private hooked = false; private last = 0;
  constructor(private scene: GameScene) {}
  get on() { return !!this.show_; }
  async show(id: CharId, pv: Pv) {
    this.stop(); const k = ++this.token; this.pv = pv; if (this.scene.tier === 'low') return; await new Promise((r) => setTimeout(r, 350)); const gone = () => k !== this.token || !pv.el.isConnected; if (gone()) return;
    const s = new LabSession(id, 'adventure', 1); s.opt = { ...s.opt, kind: 'lmech', n: 1, still: true }; s.spawn(); try { if (!(await this.scene.loadWorld(s, () => {}, true))) return; } catch { return; }
    /* 載入途中已離開或換人：若場景仍是這次載入的，立即釋放 */ if (this.scene.session !== s) return; if (gone()) { if (!this.pv?.el.isConnected) this.scene.unload(); return; }
    const w = s.world; w.modal = null; w.queue.length = 0; const q = (this.show_ = new PreviewShow(s, id)); this.scene.pilot = () => q.input(); pv.live = (a) => q.play(a); this.scene.paused = false; if (!this.hooked) { this.hooked = true; this.scene.game.events.on('postrender', this.copy); } q.play('skill1');
  }
  /** 停止演出；free 為離開選角畫面，連同貼圖一起釋放 */
  stop(free = false) {
    this.token++; if (this.pv) this.pv.live = null; this.pv = null; const q = this.show_; if (!q) return; this.show_ = null; this.scene.pilot = null; if (this.scene.session === q.s) { this.scene.paused = true; if (free) setTimeout(() => { if (this.scene.session === q.s) this.scene.unload(); }, 0); } if (this.hooked) { this.hooked = false; this.scene.game.events.off('postrender', this.copy); }
  }
  /** 在同一影格內擷取，WebGL 緩衝區此時仍有效 */
  private copy = () => {
    const pv = this.pv, q = this.show_; if (!pv || !q) return; if (!pv.el.isConnected || this.scene.session !== q.s) { this.stop(true); return; } const now = performance.now(); if (now - this.last < 15) return; this.last = now;
    const src = this.scene.game.canvas, v = this.scene.cameras.main.worldView, z = src.width / v.width, W = pv.el.width, H = pv.el.height, w = 480, h = (w * H) / W, c = pv.el.getContext('2d')!; const x = Math.max(v.x, Math.min(v.right - w, q.x0 + 115 - w / 2)), y = Math.max(v.y, Math.min(v.bottom - h, q.s.world.def.start.y - h + 44)); c.drawImage(src, (x - v.x) * z, (y - v.y) * z, w * z, h * z, 0, 0, W, H);
  };
}
