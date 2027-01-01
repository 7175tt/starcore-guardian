import { CHARACTERS, type CharId, type Move } from '../data/characters';
import { noInput, type InputState } from '../core/types';
import type { LabSession } from '../core/Trial';
/** 選角預覽的舞台安排：依技能的判定型態決定木樁距離、長度與示範方式。不含畫面 */
export interface Stage { /** 木樁與角色的距離 */ gap: number; /** 示範長度（秒） */ end: number; /** 木樁主動攻擊，示範防護效果 */ strike?: boolean; /** 施放後接著普通攻擊，示範強化效果 */ follow?: boolean }
/** 近戰：木樁站在所有段數都打得到、又不會貼在一起的位置 */
const melee = (m: Move) => { const r = m.hits.flatMap((h) => (h.type === 'melee' ? [h.x + h.w / 2] : [])); return Math.max(62, Math.min(...r) * 0.74); };
export function stageOf(id: CharId, a: string): Stage {
  const c = CHARACTERS[id], combo = Math.min(...c.combo.map((m) => (m.hits.some((h) => h.type === 'melee') ? melee(m) : 210)));
  if (a === 'run') return { gap: 330, end: 1.25 }; if (a === 'dodge') return { gap: 120, end: 0.95, strike: true }; if (a === 'guard') return { gap: 70, end: 1.7, strike: true }; if (a === 'attack3') return { gap: combo, end: 1.7 };
  const m = a === 'heavy' ? c.heavy : c.skills[+a[5] - 1]?.move; if (!m) return { gap: 190, end: 1 }; const call = m.hits.find((h) => h.type === 'call');
  if (call?.type === 'call') switch (call.fn) { case 'shield': case 'barrier': return { gap: 74, end: 2.4, strike: true }; case 'blink': return { gap: 130, end: 1.2 }; case 'echo': return { gap: combo, end: 2.6, follow: true }; case 'trap': return { gap: 72, end: 2 }; case 'drone': return { gap: 250, end: 3.6 }; }
  if (m.hits.some((h) => h.type === 'shot')) { const s = m.hits.find((h) => h.type === 'shot')!; return { gap: s.type === 'shot' && s.homing ? 300 : 270, end: m.dur + 1.1 }; } return { gap: melee(m), end: m.dur + 0.9 };
}
const SETTLE = 0.12;
/** 預覽演出：把動作轉成一般按鍵輸入，招式一律走正式的出招流程 */
export class PreviewShow {
  act = ''; private t = 0; private struck = false; private st: Stage = { gap: 190, end: 1 };
  constructor(readonly s: LabSession, readonly id: CharId) {}
  get x0() { return this.s.world.def.start.x + 90; }
  /** 角色與木樁回到起點；清掉上一段示範留下的投射物與場上裝置 */
  reset() { const w = this.s.world, p = w.player, e = w.enemies[0]; p.b.x = p.b.px = this.x0; p.b.vx = 0; p.dir = 1; w.shots.length = w.traps.length = 0; p.shield = 0; if (e && !e.dead) { e.hp = e.maxHp; e.b.x = e.b.px = this.x0 + this.st.gap; e.b.vx = 0; e.dir = -1; e.passive = true; if (e.cur) e.cancel(); } }
  play(a: string) { this.st = stageOf(this.id, a); this.act = a; this.t = -SETTLE; this.struck = false; this.reset(); }
  input(): InputState {
    const w = this.s.world, e = w.enemies[0], i = noInput(), p = w.player, t = (this.t += 1 / 60), a = this.act; if (e && !e.dead) e.hp = e.maxHp; if (!a) { if (e) e.passive = true; return i; } if (t < 0) return i; const tap = (at: number) => t >= at && t < at + 0.034;
    if (a === 'run') { i.right = t < 0.5; i.left = t >= 0.5 && t < 1; } else if (a === 'attack3') { for (let k = 0; k < 7; k++) if (tap(0.02 + k * 0.2)) i.attack = true; } else if (a === 'heavy') i.heavy = t > 0.02 && t < 0.08; else if (a === 'guard') i.guard = t < 1.5; else if (a.startsWith('skill')) { p.sel = +a[5] - 1; i.skill = tap(0.02); }
    if (this.st.follow) for (let k = 0; k < 7; k++) if (tap(0.45 + k * 0.2)) i.attack = true;
    /* 防護類示範：木樁使出一次正式的近身攻擊 */ if (this.st.strike && e && !e.dead && !this.struck && t > (a.startsWith('skill') ? 0.45 : 0.02)) { const q = e.def.attacks.find((k) => k.type === 'melee' || k.type === 'combo') ?? e.def.attacks[0]; this.struck = true; e.dir = -1; e.passive = false; e.begin(q); } if (this.st.strike && this.struck && e && !e.cur) e.passive = true; /* 看準對方出手的瞬間閃避 */ if (a === 'dodge' && e?.state === 'windup' && e.t < 0.1) i.dash = true;
    if (t > this.st.end) { this.act = ''; this.reset(); } return i;
  }
}
