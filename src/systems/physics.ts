import { T, TILE } from '../config/constants';
import type { Body } from '../core/types';
import type { World } from '../core/World';
/** 統一的圖塊碰撞：X、Y 分軸處理；支援單向平台、相位方塊、移動平台與反向重力 */
export function solidTile(t: number, phase: 0 | 1) { return t === T.SOLID || t === T.BREAK || t === T.CONV_L || t === T.CONV_R || t === T.DOOR || (t === T.PHASE_A && phase === 0) || (t === T.PHASE_B && phase === 1); }
export function moveBody(w: World, b: Body, dt: number) {
  const eps = 0.01; b.wall = 0;
  if (b.drop > 0) b.drop -= dt;
  // ---- 隨平台移動 ----
  if (b.ride) { const r = b.ride; if (r.gone) b.ride = null; else { b.x += r.dx; b.y = r.y; if (collides(w, b)) b.x -= r.dx; } }
  // ---- X ----
  const dx = b.vx * dt; if (dx) {
    const steps = Math.ceil(Math.abs(dx) / 24);
    for (let i = 0; i < steps; i++) {
      b.x += dx / steps;
      const side = dx > 0 ? b.x + b.w / 2 : b.x - b.w / 2, tx = Math.floor(side / TILE);
      const y0 = Math.floor((b.y - b.h + 2) / TILE), y1 = Math.floor((b.y - 2) / TILE); let hit = false;
      for (let ty = y0; ty <= y1; ty++) if (w.solidAt(tx, ty)) { hit = true; break; }
      if (hit) { b.x = dx > 0 ? tx * TILE - b.w / 2 - eps : (tx + 1) * TILE + b.w / 2 + eps; b.wall = dx > 0 ? 1 : -1; b.vx = 0; break; }
    }
  }
  // ---- Y ----
  const wasGround = b.ground; b.ground = false; const prevFeet = b.y, prevHead = b.y - b.h;
  const dy = b.vy * dt, ySteps = Math.max(1, Math.ceil(Math.abs(dy) / 24)); b.ride = null;
  const x0 = Math.floor((b.x - b.w / 2 + 2) / TILE), x1 = Math.floor((b.x + b.w / 2 - 2) / TILE);
  for (let i = 0; i < ySteps; i++) {
    b.y += dy / ySteps;
    if (dy > 0 || (dy === 0 && b.g === 1)) {
      const ty = Math.floor(b.y / TILE);
      for (let tx = x0; tx <= x1; tx++) {
        const t = w.tileAt(tx, ty);
        if (w.solidAt(tx, ty) || (t === T.ONEWAY && b.g === 1 && b.drop <= 0 && prevFeet <= ty * TILE + 1)) { b.y = ty * TILE; b.vy = 0; if (b.g === 1) b.ground = true; break; }
      }
      if (b.g === 1 && !b.ground && b.drop <= 0) for (const m of w.plats) {
        if (m.gone || b.x + b.w / 2 < m.x || b.x - b.w / 2 > m.x + m.w) continue;
        if (prevFeet <= Math.max(m.y, m.y - m.dy) + 8 && b.y >= m.y - (wasGround ? 6 : 0)) { b.y = m.y; b.vy = 0; b.ground = true; b.ride = m; break; }
      }
    } else {
      const top = b.y - b.h, ty = Math.floor((top - (b.g === -1 ? 0.5 : 0)) / TILE);
      for (let tx = x0; tx <= x1; tx++) if (w.solidAt(tx, ty)) { b.y = (ty + 1) * TILE + b.h + (b.g === 1 ? eps : 0); b.vy = 0; if (b.g === -1) b.ground = true; break; }
    }
    if (b.vy === 0) break;
  }
  void prevHead;
}
export function collides(w: World, b: Body): boolean {
  const x0 = Math.floor((b.x - b.w / 2 + 2) / TILE), x1 = Math.floor((b.x + b.w / 2 - 2) / TILE), y0 = Math.floor((b.y - b.h + 2) / TILE), y1 = Math.floor((b.y - 2) / TILE);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (w.solidAt(x, y)) return true; return false;
}
/** 視線判定 */
export function sight(w: World, x0: number, y0: number, x1: number, y1: number): boolean {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 24); for (let i = 1; i < n; i++) if (w.solidAt(Math.floor((x0 + ((x1 - x0) * i) / n) / TILE), Math.floor((y0 + ((y1 - y0) * i) / n) / TILE))) return false; return true;
}
