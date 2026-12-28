import { EDGE, SIGN, type Sign } from '../data/threats';
import type { World } from '../core/World';
export interface EdgeThreat { id: string; x: number; y: number; sign: Sign; heavy: boolean; /** 秒：越小越急迫 */ t: number; /** 與玩家的距離（像素） */ dist: number }
export interface View { x: number; y: number; right: number; bottom: number }
/** 畫面外、即將命中玩家的威脅：正在預備出招的敵人，以及朝玩家飛來的投射物 */
export function edgeThreats(w: World, v: View): EdgeThreat[] {
  const p = w.player, out: EdgeThreat[] = [], hid = (x: number, y: number) => x < v.x || x > v.right || y < v.y || y > v.bottom; if (p.dead) return out;
  for (const e of w.enemies) if (!e.dead && e.state === 'windup' && e.cur && hid(e.b.x, e.cy)) out.push({ id: 'e' + e.id, x: e.b.x, y: e.cy, sign: SIGN[e.cur.type], heavy: !!e.cur.heavy, t: Math.max(0, e.t), dist: Math.hypot(e.b.x - p.b.x, e.cy - p.cy) });
  for (const s of w.shots) if (s.owner === 'e' && s.life > 0 && hid(s.x, s.y)) { const dx = p.b.x - s.x, dy = p.cy - s.y, d = Math.hypot(dx, dy) || 1, near = (s.vx * dx + s.vy * dy) / d; if (near <= 0) continue; const t = d / near; if (t < EDGE.eta) out.push({ id: 's' + s.id, x: s.x, y: s.y, sign: SIGN[s.wave ? 'shock' : 'shoot'], heavy: false, t, dist: d }); }
  return out.sort((a, b) => a.t - b.t).slice(0, EDGE.max);
}
/** 指示器在畫面邊緣的位置與指向角度 */
export function edgePoint(v: View, x: number, y: number, pad = 46) { const cx = (v.x + v.right) / 2, cy = (v.y + v.bottom) / 2, a = Math.atan2(y - cy, x - cx), hw = (v.right - v.x) / 2 - pad, hh = (v.bottom - v.y) / 2 - pad, k = Math.min(hw / Math.max(1e-6, Math.abs(Math.cos(a))), hh / Math.max(1e-6, Math.abs(Math.sin(a)))); return { x: cx + Math.cos(a) * k, y: cy + Math.sin(a) * k, a }; }
