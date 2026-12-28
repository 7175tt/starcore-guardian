import { TILE } from '../config/constants';
import { TUT, TUTORIAL } from '../data/tutorial';
import type { World } from '../core/World';
const KEY = 'tut.';
export const clearTutorial = (p: { seen: string[] }) => { p.seen = p.seen.filter((s) => !s.startsWith(KEY)); };
/**
 * 第一關教學進度。只觀察玩家做了什麼，從不阻擋：
 * 提早做到的動作直接算完成；玩家走過某一步的範圍就自動略過，因此不會卡關。
 */
export class Tutorial {
  /** 目前步驟；-1 表示沒有要顯示的 */ i = -1; /** 本步驟已顯示的秒數 */ t = 0; /** 剛完成的步驟，短暫顯示勾選 */ flash = -1; private flashT = 0; private x0: number; private kills: number; private guardT = 0; private awake = 0; readonly on: boolean; private until: Record<string, number>;
  constructor(private w: World) {
    const P = (id: string) => w.def.props.find((p) => p.id === id)?.x ?? 0; this.on = w.def.id === 1 && !w.trial; this.x0 = w.player.b.x; this.kills = w.profile.s.kills; const gate = P('L1.tsw') + 6 * TILE;
    this.until = this.on ? { wake: P('L1.t1'), move: P('L1.t1'), use: P('L1.t1') + 9 * TILE, jump: gate, attack: gate, heavy: gate, dodge: gate, guard: gate, skill: gate, gear: gate, cp: P('L1.tcp') + 8 * TILE, fight: P('L1.crew') } : {}; this.pick();
  }
  get step() { return this.i < 0 ? null : TUTORIAL[this.i]; }
  get stale() { return this.t > TUT.remind; }
  get finished() { return !this.on || this.i < 0; }
  private seen(id: string) { return this.w.profile.seen.includes(KEY + id); }
  private mark(id: string) { if (!this.seen(id)) this.w.profile.seen.push(KEY + id); }
  private pick() { const n = this.on ? TUTORIAL.findIndex((s) => !this.seen(s.id)) : -1; if (n !== this.i) { this.i = n; this.t = 0; } }
  skipAll() { for (const s of TUTORIAL) this.mark(s.id); this.flash = -1; this.pick(); }
  private did(id: string): boolean {
    const w = this.w, p = w.player, k = p.move ? p.moveKind : '';
    switch (id) {
      case 'wake': return this.awake > TUT.wake; case 'move': return Math.abs(p.b.x - this.x0) > 90; case 'use': return w.flags.has('L1.a'); case 'jump': return !p.b.ground && p.b.vy * p.b.g < -200;
      case 'attack': return k.startsWith('combo') || k === 'air'; case 'heavy': return k === 'heavy' || k === 'charged'; case 'dodge': return p.dodgeT > 0; case 'guard': return this.guardT > TUT.guardHold; case 'skill': return k.startsWith('skill') || p.cds.some((c) => c > 0);
      case 'gear': return w.flags.has('L1.tsw'); case 'cp': return !!w.profile.checkpoint; case 'fight': return w.profile.s.kills > this.kills;
    } return false;
  }
  update(dt: number) {
    if (!this.on || this.i < 0) { this.flashT -= dt; if (this.flashT <= 0) this.flash = -1; return; } const w = this.w, p = w.player; if (w.modal || p.dead) return;
    this.t += dt; this.awake += dt; this.guardT = p.guard ? this.guardT + dt : 0; if (this.flashT > 0 && (this.flashT -= dt) <= 0) this.flash = -1;
    TUTORIAL.forEach((s, n) => { if (this.seen(s.id)) return; if (this.did(s.id)) { this.mark(s.id); if (n === this.i) { this.flash = n; this.flashT = TUT.done; } } else if (p.b.x > this.until[s.id]) this.mark(s.id); }); this.pick();
  }
}
