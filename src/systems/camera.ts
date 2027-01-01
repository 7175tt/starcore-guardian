import { TILE } from '../config/constants';
import { CAM } from '../data/camera';
import type { World } from '../core/World';
import { clamp, lerp } from '../utils/math';
export interface CamOpt { zoom: keyof typeof CAM.view; /** 動態鏡頭：關閉時不做推拉、偷看與事件引導 */ motion: boolean }
/** 只讀取世界狀態的攝影機。輸出畫面中心與可見高度，不影響模擬 */
export class CameraRig {
  x = 0; y = 0; h = 720; private lead = 0; /** 預讀方向：短暫回身不立刻甩鏡頭 */ private face: 1 | -1 = 1; private turnT = 0; private anchor = 0; private peekT = 0; private peek = 0; private bossT = 0; private ev: { x: number; y: number; t: number; px: number } | null = null;
  base(aspect: number, o: CamOpt) { return Math.min(CAM.max, Math.max(CAM.view[o.zoom], CAM.minWidth / aspect)); }
  reset(w: World, aspect: number, o: CamOpt, intro = false) { const p = w.player; this.h = this.base(aspect, o) * (intro && o.motion ? CAM.intro : 1); this.face = p.dir; this.turnT = 0; this.lead = p.dir * CAM.face; this.anchor = p.b.y; this.peek = this.peekT = this.bossT = 0; this.ev = null; this.x = p.b.x + this.lead; this.y = p.b.y - this.h * CAM.foot; this.bound(w, aspect); }
  /** 登場、換階段與擊敗時注視魔王 */
  watchBoss(t: number) { this.bossT = t; this.ev = null; }
  /** 引導玩家看見剛發生變化的地方；已在畫面內、太遠或附近有敵人時略過 */
  show(w: World, aspect: number, x: number, y: number) { const p = w.player; const seen = Math.abs(x - this.x) < (this.h * aspect) / 2 - 90 && Math.abs(y - this.y) < this.h / 2 - 60; if (seen || Math.hypot(x - p.b.x, y - p.cy) > CAM.event.maxDist || w.boss || w.arena || this.threat(w)) return; this.ev = { x, y, t: CAM.event.time, px: p.b.x }; }
  get showing() { return !!this.ev; }
  /** 最遠的警戒中敵人水平距離；沒有則為 0 */
  private threat(w: World) { let d = 0; for (const e of w.enemies) if (!e.dead && e.alerted && !e.isBoss) { const q = Math.abs(e.b.x - w.player.b.x); if (q < CAM.threatRange && Math.abs(e.cy - w.player.cy) < 420) d = Math.max(d, q); } return d; }
  update(w: World, dt: number, aspect: number, o: CamOpt) {
    const p = w.player, b = p.b, base = this.base(aspect, o), boss = w.boss && !w.boss.dead ? w.boss : null, frozen = !!w.modal; let h = base;
    // 水平預讀
    if (p.dir === this.face) this.turnT = 0; else if ((this.turnT += dt) > CAM.turnDelay || b.vx * p.dir > p.d.speed * 0.9) { this.face = p.dir; this.turnT = 0; } const lead = o.motion ? this.face * CAM.face + clamp(b.vx * CAM.lead, -CAM.leadMax, CAM.leadMax) : this.face * CAM.face * 0.6; this.lead = lerp(this.lead, lead, 1 - Math.exp(-dt * CAM.leadRate)); let tx = b.x + this.lead;
    // 垂直：站上平台才移動基準，小跳躍不晃動，下落立即跟上
    if (b.g !== 1) this.anchor = b.y; else if (b.ground) this.anchor = b.y; else this.anchor = clamp(this.anchor, b.y, b.y + CAM.jumpBand);
    const wantPeek = o.motion && !boss && !frozen && b.ground && Math.abs(b.vx) < 12 ? p.look : 0; this.peekT = wantPeek ? this.peekT + dt : 0; this.peek = lerp(this.peek, this.peekT > CAM.peekDelay ? wantPeek * CAM.peek : 0, 1 - Math.exp(-dt * 5));
    // 視野：不讓戰鬥資訊少於原本的範圍
    const far = this.threat(w), fight = Math.max(base, CAM.fight[o.zoom]);
    if (boss) { const need = Math.max(fight, (Math.abs(boss.b.x - b.x) + boss.b.w / 2 + CAM.bossPad * 2) / aspect, boss.b.h + 380); h = Math.min(CAM.max, need); }
    else if (w.arena) h = fight;
    else if (far > CAM.closeRange) h = clamp((2 * (far + 90)) / aspect, base, fight);
    else if (o.motion && far > 0) h = base * CAM.close;
    else if (o.motion && (p.dodgeT > 0 || Math.abs(b.vx) > p.d.speed * 1.35)) h = base * CAM.fast;
    let rate = CAM.follow, ty = this.anchor - h * CAM.foot * b.g + this.peek;
    if (b.g !== 1) ty = p.cy + h * CAM.foot * 0.7;
    if (boss) { const W = this.h * aspect; tx = clamp(lerp(b.x, boss.b.x, 0.45), b.x - W * 0.42, b.x + W * 0.42); }
    if (w.arena) ty = Math.min(w.arena.y * TILE - h * CAM.foot, p.cy + 150);
    if (this.ev) { const e = this.ev; if (!frozen) e.t -= dt; if (e.t <= 0 || (!frozen && Math.abs(b.x - e.px) > CAM.event.cancelMove) || p.hurtT > 0 || boss || !o.motion) this.ev = null; else { tx = e.x; ty = e.y; rate = 4; } }
    if (this.bossT > 0 && w.boss) { if (!frozen) this.bossT -= dt; tx = w.boss.b.x; ty = w.boss.cy - 20; rate = 3; h = Math.max(fight * (o.motion ? 0.9 : 1), Math.min(CAM.max, w.boss.b.h + 300)); }
    this.h = lerp(this.h, h, 1 - Math.exp(-dt * CAM.zoomRate)); this.x = lerp(this.x, tx, 1 - Math.exp(-dt * rate)); this.y = lerp(this.y, ty, 1 - Math.exp(-dt * Math.min(rate, b.vy * b.g > 600 ? 9 : CAM.vertical)));
    // 無論如何都不讓玩家離開畫面（觀看魔王與事件時除外）
    if (!this.ev && this.bossT <= 0) { const mx = (this.h * aspect) / 2 - 70, my = this.h / 2 - 100; this.x = clamp(this.x, b.x - mx, b.x + mx); this.y = clamp(this.y, p.cy - my, p.cy + my); }
    this.bound(w, aspect);
  }
  private bound(w: World, aspect: number) { const mx = w.def.w * TILE, my = w.def.h * TILE, W = this.h * aspect; this.x = W >= mx ? mx / 2 : clamp(this.x, W / 2, mx - W / 2); this.y = this.h >= my ? my / 2 : clamp(this.y, this.h / 2, my - this.h / 2); }
}
