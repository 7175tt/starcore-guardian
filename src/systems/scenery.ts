import type { MoteCfg, LayerCfg, StreakCfg } from '../data/parallax';
import type { Tier } from '../data/quality';
const ORDER: Tier[] = ['low', 'mid', 'high'];
export const visible = (l: LayerCfg, tier: Tier) => l.on && l.alpha > 0 && ORDER.indexOf(tier) >= ORDER.indexOf(l.tier);
const frac = (n: number) => n - Math.floor(n), rnd = (i: number, k: number) => frac(Math.sin(i * 127.1 + k * 311.7) * 43758.5453), wrap = (v: number, m: number) => ((v % m) + m) % m;
export interface Mote { x: number; y: number; r: number; a: number; c: string }
/** 微粒位置是時間與鏡頭的純函數：不累積狀態，暫停時自然靜止，循環時由畫面另一側接上 */
export function motes(m: MoteCfg, f: number, fy: number, t: number, cam: { x: number; y: number }, w: number, h: number, k = 1): Mote[] {
  const W = w + 80, H = h + 80, out: Mote[] = []; for (let i = 0, n = Math.round(m.n * k); i < n; i++) { const s = 0.6 + rnd(i, 3) * 0.8; const x = wrap(rnd(i, 1) * W + m.vx * s * t - cam.x * f + Math.sin(t * (0.4 + rnd(i, 5)) + i) * m.sway, W), y = wrap(rnd(i, 2) * H + m.vy * s * t - cam.y * fy, H); const edge = Math.min(1, x / 40, (W - x) / 40, y / 40, (H - y) / 40); out.push({ x: x - 40, y: y - 40, r: m.size[0] + rnd(i, 4) * (m.size[1] - m.size[0]), a: Math.max(0, edge) * (0.65 + 0.35 * Math.sin(t * 1.7 + i * 2.1)), c: m.c[i % m.c.length] }); }
  return out;
}
/** 偶發光痕；回傳 null 代表目前沒有 */
export function streak(s: StreakCfg, t: number, w: number, h: number): { x: number; y: number; dx: number; dy: number; a: number } | null {
  const i = Math.floor(t / s.every), q = t - i * s.every; if (q > s.dur) return null; const l = Math.hypot(s.vx, s.vy) || 1, x0 = rnd(i, 7) * w * (s.vx ? 0.6 : 1) + (s.vx < 0 ? w * 0.4 : 0), y0 = s.vy < 0 ? h * (0.7 + rnd(i, 8) * 0.3) : rnd(i, 8) * h * 0.45;
  return { x: x0 + s.vx * q, y: y0 + s.vy * q, dx: (s.vx / l) * s.len, dy: (s.vy / l) * s.len, a: Math.sin((q / s.dur) * Math.PI) };
}
