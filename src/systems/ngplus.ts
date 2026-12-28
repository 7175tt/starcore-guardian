import { DIFFICULTY, type DiffCfg, type Difficulty } from '../config/constants';
import { ITEMS } from '../data/items';
import type { LevelDef, SpawnDef } from '../data/levels/schema';
import { CHALLENGES, NG, REMIX, type ChalId } from '../data/ngplus';
import { derive, newProfile, type Profile } from './profile';
/** 實際難度：基準難度再疊上周目與挑戰 */
export function diffOf(p: Pick<Profile, 'ng' | 'chal'>, d: Difficulty): DiffCfg {
  const b = DIFFICULTY[d], t = Math.min(NG.maxTier, p.ng); if (!t && !p.chal.length) return b; const on = (c: ChalId) => p.chal.includes(c);
  return { ...b, enemyHp: b.enemyHp * (1 + NG.hp * t), enemyDmg: b.enemyDmg * (1 + NG.dmg * t) * (on('fragile') ? 1.3 : 1), windup: b.windup * (on('swift') ? 0.9 : 1), slots: b.slots + (on('swarm') ? 1 : 0), heals: on('scarce') ? Math.ceil(b.heals / 2) : b.heals, drop: b.drop * (t ? NG.drop : 1) * (on('scarce') ? 0.5 : 1) };
}
/** 依周目改變敵人組合；同一周目每次進入結果相同 */
export function remix(def: LevelDef, ng: number): LevelDef {
  if (!ng) return def; let i = 0; const f = (s: SpawnDef): SpawnDef => ((i++ + ng) % 3 === 0 && REMIX[s.kind] ? { ...s, kind: REMIX[s.kind]! } : s); return { ...def, spawns: def.spawns.map(f), arenas: def.arenas.map((a) => (a.boss ? a : { ...a, waves: a.waves.map((w) => w.map(f)) })) };
}
/** 由通關存檔建立下一周目。原存檔物件不會被更動 */
export function nextCycle(o: Profile, chal: ChalId[] = [], difficulty: Difficulty = o.difficulty): Profile {
  const p = newProfile(o.char, difficulty); p.ng = o.ng + 1; p.chal = chal.filter((c, i) => c in CHALLENGES && chal.indexOf(c) === i); p.bag = o.bag.map((g) => ({ ...structuredClone(g), plus: Math.max(0, g.plus - NG.plusLoss) })); p.equip = { ...o.equip }; p.codex = [...o.codex]; p.skins = [...o.skins]; p.skin = o.skin; p.crystals = Math.floor(o.crystals * NG.keepCrystals); p.parts = Math.floor(o.parts * NG.keepCrystals); p.skillLv = o.skillLv.map((v) => Math.floor(v / 2));
  p.seen = o.seen.filter((s) => s.startsWith('tut.')); p.heals = diffOf(p, difficulty).heals; const d = derive(p); p.hp = d.hp; p.ep = d.ep; return p;
}
/** 確認畫面用：會保留與重置的內容 */
export function inheritText(o: Profile): { keep: string[]; reset: string[] } { const n = o.bag.filter((g) => ITEMS[g.id]?.rarity > 0).length; return { keep: [`${n} 件裝備與詞條（強化等級各 −${NG.plusLoss}，最低 0）`, `能源晶石 ${Math.floor(o.crystals * NG.keepCrystals)}、科技材料 ${Math.floor(o.parts * NG.keepCrystals)}（原有的三成）`, `技能等級減半：${o.skillLv.map((v) => Math.floor(v / 2)).join('／')}`, '外觀、收集圖鑑與教學進度'], reset: ['角色等級與能力點（重新由 Lv.1 成長）', '關卡、機關、隱藏區域、寶箱與紀錄'] }; }
