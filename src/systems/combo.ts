import { COMBO, RANK_AT, RANKS, type FeelKind } from '../data/feedback';
import type { Difficulty } from '../config/constants';
export interface ComboEnd { n: number; rank: number; crystals: number }
/** 連擊與戰鬥評級。只給少量晶石，不影響傷害 */
export class Combo {
  n = 0; pts = 0; t = 0; idle = 0; best = 0; peak = 0; kills = 0; /** 額外維持時間（裝備詞條） */ extra = 0; /** 連續命中數：受擊或逾時即歸零，與保留部分的評級分開計 */ hits = 0; private hitT = 0; private recent: string[] = []; private seq = -1;
  get rank() { let r = 0; while (r + 1 < RANK_AT.length && this.pts >= RANK_AT[r + 1]) r++; return r; }
  get rankName() { return RANKS[this.rank]; }
  /** 距離下一評級的進度 0–1 */
  get progress() { const r = this.rank; return r >= RANK_AT.length - 1 ? 1 : (this.pts - RANK_AT[r]) / (RANK_AT[r + 1] - RANK_AT[r]); }
  /** mv 為招式名稱、seq 為出招序號：同一次出招的多段命中只計一次招式 */
  hit(mv: string, seq: number, kind: FeelKind, crit: boolean, weak: boolean) {
    const key = mv.startsWith('combo') ? 'combo' : mv, direct = kind !== 'light'; if (direct && seq !== this.seq) { this.seq = seq; this.recent.push(key); if (this.recent.length > COMBO.memory) this.recent.shift(); }
    const same = direct ? this.recent.filter((m) => m === key).length : 1; this.n++; this.hits++; this.hitT = COMBO.time + this.extra; this.add((COMBO.gain[kind] ?? 10) * COMBO.repeat[Math.min(same, COMBO.repeat.length) - 1] * (crit ? COMBO.crit : 1) * (weak ? COMBO.weak : 1));
  }
  /** 完美閃避／防禦：連擊進行中才加分並續時 */
  bonus(n: number) { if (this.n > 0) this.add(n); }
  private add(p: number) { this.pts = Math.min(RANK_AT[RANK_AT.length - 1] + 120, this.pts + p); this.t = COMBO.time + this.extra; this.idle = 0; this.peak = Math.max(this.peak, this.n); this.best = Math.max(this.best, this.rank); }
  hurt(d: Difficulty, min = 0): ComboEnd | null { this.hits = 0; if (!this.n) return null; const k = Math.max(min, COMBO.keep[d]); if (k <= 0) return this.finish(); this.pts *= k; this.n = Math.max(1, Math.floor(this.n * k)); return null; }
  tick(dt: number): ComboEnd | null { if (!this.n) return null; if (this.hits && (this.hitT -= dt) <= 0) this.hits = 0; this.idle += dt; if (this.idle > COMBO.decayAfter) this.pts = Math.max(0, this.pts - COMBO.decay[this.rank] * dt); return (this.t -= dt) <= 0 ? this.finish() : null; }
  private finish(): ComboEnd { const r = { n: this.peak, rank: this.best, crystals: this.kills > 0 && this.peak >= COMBO.minHits ? COMBO.reward[this.best] : 0 }; this.hits = this.n = this.pts = this.t = this.best = this.peak = this.kills = 0; this.recent = []; this.seq = -1; return r; }
}
