import type { Difficulty } from '../config/constants';
import type { CharId } from '../data/characters';
import type { EnemyKind } from '../data/enemies';
import { BOSSES } from '../data/enemies/bosses';
import { getLevel } from '../data/levels';
import { trainingDef } from '../data/levels/training';
import { PRESET } from '../data/trial';
import { addItem, derive, equip, newProfile, type Profile } from '../systems/profile';
import { Session } from './Session';
import { World } from './World';
/** 挑戰用的固定配置：與主線存檔完全無關，成績才能互相比較 */
export function presetProfile(char: CharId, d: Difficulty, level: number): Profile {
  const p = newProfile(char, d), k = PRESET[level - 1]; p.level = p.unlocked = level; p.lvl = k.lvl; for (const [i, s] of (['atk', 'hp', 'def', 'skill'] as const).entries()) p.stats[s] = Math.floor(((k.lvl - 1) * 2 + 3 - i) / 4); for (const id of k.gear) { addItem(p, id); equip(p, id); } for (const g of p.bag) if (k.gear.includes(g.id)) g.plus = k.plus; p.skillLv = p.skillLv.map(() => k.skill); p.heals = 4; p.cells = 2; p.seen = Object.keys(BOSSES).map((b) => b + '.in'); const q = derive(p); p.hp = q.hp; p.ep = q.ep; return p;
}
/** 守衛挑戰：單場或連戰。只計守衛戰的時間與受擊次數，從不寫入存檔 */
export class RushSession extends Session {
  mode = 'rush' as const; i = 0; time = 0; hits = 0;
  constructor(public char: CharId, public diff: Difficulty, public order: number[]) { super(RushSession.setup(char, diff, order[0])); this.world.trial = true; }
  private static setup(c: CharId, d: Difficulty, n: number) { const p = presetProfile(c, d, n), l = getLevel(n); p.checkpoint = `L${n}.cpB`; p.flags = [...l.props.filter((q) => q.kind !== 'core' && q.kind !== 'chest').flatMap((q) => [q.id, ...(q.flag ? [q.flag] : [])]), ...l.syncs.map((s) => s.done), ...l.arenas.filter((a) => !a.boss).map((a) => a.id)]; p.seen.push(...l.triggers.map((t) => t.id)); return p; }
  protected make() { const w = super.make(); w.trial = true; w.enemies.length = 0; return w; }
  get key() { return (this.order.length > 1 ? 'all' : BOSSES[this.boss].kind) + ':' + this.diff; }
  get boss() { return getLevel(this.order[this.i]).arenas.find((a) => a.boss)!.boss!; }
  get last() { return this.i >= this.order.length - 1; }
  /** 結算剛擊敗的守衛 */
  settle() { this.time += this.world.fight.time; this.hits += this.world.fight.hits; this.world.fight = { time: 0, hits: 0 }; }
  /** 連戰的下一位守衛：生命回滿，治療裝置沿用剩餘數量 */
  advance() { const h = this.profile.heals; this.i++; this.profile = RushSession.setup(this.char, this.diff, this.order[this.i]); this.profile.heals = h; this.world = this.make(); }
  /** 重新開始：連戰由第一位重來 */
  restart() { return new RushSession(this.char, this.diff, this.order); }
  aid() { return { fails: 1, heals: 4, shields: 0, extra: 0, bonus: { heals: 0, shields: 0 } }; }
}
export interface LabOpt { kind: EnemyKind; n: number; still: boolean; hp: boolean; ep: boolean; cd: boolean }
/** 訓練場：獨立的角色資料，離開即丟棄 */
export class LabSession extends Session {
  mode = 'lab' as const; opt: LabOpt = { kind: 'lmech', n: 1, still: true, hp: true, ep: true, cd: true };
  constructor(public char: CharId, public diff: Difficulty, public tier: number, own?: Profile) { const p = own ? structuredClone(own) : presetProfile(char, diff, tier); p.checkpoint = null; p.level = tier; p.flags = []; p.marks = []; p.map = {}; super(p); this.spawn(); }
  protected make() { const w = new World(trainingDef(this.profile.level), this.profile, 1 + this.retries); w.trial = true; w.lab = this.opt; return w; }
  spawn() { const w = this.world; w.lab = this.opt; w.slots.clear(); w.enemies.length = 0; for (let i = 0; i < this.opt.n; i++) { const e = w.spawn({ kind: this.opt.kind, x: w.def.start.x + 420 + i * 130, y: w.def.start.y }); if (e.def.fly) e.b.y -= 110; e.alerted = !this.opt.still; e.passive = this.opt.still; } w.labStat = { dmg: 0, t: 0, best: 0 }; }
  aid() { return { fails: 1, heals: 4, shields: 0, extra: 0, bonus: { heals: 0, shields: 0 } }; }
}
