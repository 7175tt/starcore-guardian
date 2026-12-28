import { AFFIXES, SCHOOLS, type AffixId, type School } from '../data/items/affixes';
import type { Player } from '../entities/players/Player';
/** 裝備詞條的觸發。每個詞條各自計算冷卻；所有效果都有冷卻、層數或持續時間上限 */
export class Procs {
  cd: Partial<Record<AffixId, number>> = {}; speedT = 0; critT = 0; riposteT = 0; calm = 0; private step = 0;
  constructor(private p: Player) {}
  has(a: AffixId) { return this.p.d.affix.has(a); }
  /** 流派共鳴：2 件一倍、3 件以上兩倍 */ set(s: School) { const n = this.p.d.sets[s] ?? 0; return n >= 3 ? SCHOOLS[s].v * 2 : n >= 2 ? SCHOOLS[s].v : 0; }
  private ready(a: AffixId) { if (!this.has(a) || (this.cd[a] ?? 0) > 0) return false; this.cd[a] = AFFIXES[a].cd ?? 0; return true; }
  private ep(n: number) { const p = this.p; p.p.ep = Math.min(p.d.ep, p.p.ep + n); }
  tick(dt: number) {
    for (const k in this.cd) if (this.cd[k as AffixId]! > 0) this.cd[k as AffixId]! -= dt; for (const k of ['speedT', 'critT', 'riposteT'] as const) if (this[k] > 0) this[k] -= dt; this.calm += dt; const p = this.p;
    if (this.has('respite') && this.calm > AFFIXES.respite.dur! && p.p.hp < p.d.hp * 0.6 && !p.dead) p.p.hp = Math.min(p.d.hp * 0.6, p.p.hp + p.d.hp * AFFIXES.respite.v * dt);
    const n = p.w.combo.n; if (n < this.step * 8) this.step = Math.floor(n / 8); else if (n >= (this.step + 1) * 8) { this.step = Math.floor(n / 8); if (this.ready('resonance')) this.ep(AFFIXES.resonance.v); }
  }
  perfect() { if (this.ready('reflow')) this.ep(AFFIXES.reflow.v); if (this.ready('ambush')) this.critT = AFFIXES.ambush.dur!; }
  block() { if (this.ready('blockflow')) this.ep(AFFIXES.blockflow.v); if (this.ready('riposte')) this.riposteT = AFFIXES.riposte.dur!; }
  kill() { if (this.has('tailwind')) this.speedT = AFFIXES.tailwind.dur!; if (this.ready('siphon')) this.p.heal(this.p.d.hp * AFFIXES.siphon.v); }
  cast() { if (this.ready('spellguard')) this.p.addShield(this.p.d.hp * AFFIXES.spellguard.v, AFFIXES.spellguard.dur!); }
  skillHit(i: number) { if (this.ready('quickcast')) this.p.cds.forEach((c, k) => { if (k !== i && c > 0) this.p.cds[k] = Math.max(0, c - AFFIXES.quickcast.v); }); }
  hurt() { this.calm = 0; const p = this.p; if (!p.dead && p.p.hp < p.d.hp * 0.3 && this.ready('lastshield')) { p.addShield(p.d.hp * AFFIXES.lastshield.v, AFFIXES.lastshield.dur!); p.w.emit({ t: 'toast', text: '應急護盾已展開' }); } }
  /** 本次出招的傷害倍率 */
  power(kind: string) { let k = 1; if (kind === 'heavy' || kind === 'charged') k += (this.has('crush') ? AFFIXES.crush.v : 0) + this.set('break'); if (kind.startsWith('skill')) k += this.set('arcane'); const n = this.p.w.combo.n; if (this.has('stackblade')) k += AFFIXES.stackblade.v * Math.min(AFFIXES.stackblade.max!, Math.floor(n / 10)); if (n >= 20) k += this.set('chain'); if (this.riposteT > 0) k += AFFIXES.riposte.v; return k; }
}
