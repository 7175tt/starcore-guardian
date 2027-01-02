import { getLevel, LEVEL_COUNT } from '../data/levels';
import { newProfile, type Profile } from '../systems/profile';
import type { CharId } from '../data/characters';
import { diffOf, remix } from '../systems/ngplus';
import { type Difficulty } from '../config/constants';
import { World } from './World';
/** 遊戲流程：關卡切換、死亡重試、存檔時機。UI 與自動化測試共用。 */
export class Session {
  world: World; onSave: (p: Profile, reason: string) => void = () => {}; retries = 0; private failAt = ''; private fails = 0;
  constructor(public profile: Profile) { this.world = this.make(); }
  static start(char: CharId, diff: Difficulty) { return new Session(newProfile(char, diff)); }
  protected make() { const w = new World(remix(getLevel(this.profile.level), this.profile.ng), this.profile, 1 + this.retries); w.onSave = (r) => this.onSave(this.profile, r); return w; }
  /** 重試時的補給：同一處連敗第 3 次起逐次增加治療裝置，第 4 次起加上緊急護盾 */
  /** 目前檢查點的連敗次數；倒下後尚未重試的這一次也計入 */
  get failStreak() { const p = this.profile, n = p.level + ':' + p.checkpoint === this.failAt ? this.fails : 0; return n + (this.world.player.dead ? 1 : 0); }
  aid(diff: Difficulty = this.profile.difficulty) { const p = this.profile, n = p.level + ':' + p.checkpoint === this.failAt ? this.fails + 1 : 1; return { fails: n, heals: Math.max(p.heals, diffOf(p, diff).heals + Math.min(4, Math.max(0, n - 2))), shields: Math.max(p.shields, n > 3 ? Math.min(3, n - 3) : 0), extra: Math.min(4, Math.max(0, n - 2)), /** 因連敗而比平常重試多出的數量 */ bonus: { heals: Math.max(0, diffOf(p, diff).heals + Math.min(4, Math.max(0, n - 2)) - Math.max(p.heals, diffOf(p, diff).heals)), shields: Math.max(0, (n > 3 ? Math.min(3, n - 3) : 0) - p.shields) } }; }
  /** 調整難度；由下一個世界（重試、換關）開始生效。同時記下本輪用過的最低難度 */
  setDifficulty(d: Difficulty) { const p = this.profile, o: Difficulty[] = ['story', 'adventure', 'guardian']; p.difficulty = d; if (o.indexOf(d) < o.indexOf(p.lowDiff)) p.lowDiff = d; }
  /** 由最近檢查點重生；補給回到難度基準，避免資源死局 */
  retry() { this.retries++; const p = this.profile, a = this.aid(); this.fails = a.fails; this.failAt = p.level + ':' + p.checkpoint; p.flags = [...this.world.flags]; this.world = this.make(); p.hp = this.world.player.d.hp; p.ep = this.world.player.d.ep; p.heals = a.heals; p.shields = a.shields; p.secondWind = true; return this.world; }
  /** 前往下一關；若已是最後一關回傳 false */
  next(): boolean {
    const p = this.profile; p.flags = [...this.world.flags]; if (p.level >= LEVEL_COUNT) return false; return this.goto(p.level + 1);
  }
  /** 只允許前往已解鎖的關卡（重訪探索用） */
  goto(level: number): boolean { const p = this.profile; if (level > p.unlocked + 1 || level < 1 || level > LEVEL_COUNT) return false; p.flags = [...this.world.flags]; p.level = level; p.unlocked = Math.max(p.unlocked, level); p.checkpoint = null; this.world = this.make(); p.heals = Math.max(p.heals, this.world.diff.heals); p.hp = this.world.player.d.hp; p.ep = this.world.player.d.ep; this.onSave(p, 'level'); return true; }
}
