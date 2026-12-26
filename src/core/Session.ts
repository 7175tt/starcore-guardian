import { getLevel, LEVEL_COUNT } from '../data/levels';
import { newProfile, type Profile } from '../systems/profile';
import type { CharId } from '../data/characters';
import type { Difficulty } from '../config/constants';
import { World } from './World';
/** 遊戲流程：關卡切換、死亡重試、存檔時機。UI 與自動化測試共用。 */
export class Session {
  world: World; onSave: (p: Profile, reason: string) => void = () => {}; retries = 0; private failAt = ''; private fails = 0;
  constructor(public profile: Profile) { this.world = this.make(); }
  static start(char: CharId, diff: Difficulty) { return new Session(newProfile(char, diff)); }
  private make() { const w = new World(getLevel(this.profile.level), this.profile, 1 + this.retries); w.onSave = (r) => this.onSave(this.profile, r); return w; }
  /** 由最近檢查點重生；補給回到難度基準，避免資源死局。同一處連續失敗會逐次追加補給 */
  retry() { this.retries++; const p = this.profile; const at = p.level + ':' + p.checkpoint; this.fails = at === this.failAt ? this.fails + 1 : 1; this.failAt = at; p.flags = [...this.world.flags]; this.world = this.make(); p.hp = this.world.player.d.hp; p.ep = this.world.player.d.ep; p.heals = Math.max(p.heals, this.world.diff.heals + Math.min(4, Math.max(0, this.fails - 2))); if (this.fails > 3) p.shields = Math.max(p.shields, Math.min(3, this.fails - 3)); p.secondWind = true; return this.world; }
  /** 前往下一關；若已是最後一關回傳 false */
  next(): boolean {
    const p = this.profile; p.flags = [...this.world.flags]; if (p.level >= LEVEL_COUNT) return false; return this.goto(p.level + 1);
  }
  /** 只允許前往已解鎖的關卡（重訪探索用） */
  goto(level: number): boolean { const p = this.profile; if (level > p.unlocked + 1 || level < 1 || level > LEVEL_COUNT) return false; p.flags = [...this.world.flags]; p.level = level; p.unlocked = Math.max(p.unlocked, level); p.checkpoint = null; this.world = this.make(); p.heals = Math.max(p.heals, this.world.diff.heals); p.hp = this.world.player.d.hp; p.ep = this.world.player.d.ep; this.onSave(p, 'level'); return true; }
}
