import { it } from 'vitest';
import { Session } from '../src/core/Session';
import type { CharId } from '../src/data/characters';
import type { Difficulty } from '../src/config/constants';
import { Omega } from '../src/entities/bosses/Boss';
import { Bot } from './bot';
/**
 * 平衡分析（不屬於一般測試；以 ANALYZE=角色 執行）：機器人打完整趟，輸出死亡地點與死因，以及奧米伽戰的各階段數據。
 * SKILL 為反應率（0–1），DIFF 為難度。
 */
const c = process.env.ANALYZE as CharId | undefined;
it.skipIf(!c)('平衡分析', () => {
  const sk = +(process.env.SKILL ?? 0.85); for (const d of (process.env.DIFF ?? 'guardian').split(',') as Difficulty[]) {
    const s = Session.start(c!, d), b = new Bot(s, { skill: sk }); const died: Record<string, number> = {}; const ph = [0, 1, 2, 3].map(() => ({ t: 0, open: 0, dmg: 0, hits: 0, blocked: 0, by: {} as Record<string, number>, deaths: 0 })); let end = false, hp = 0, n = 0, chain = 0, worst = 0, lastHit = -9, con = 0, conHit = 0;
    for (let i = 0; i < 60 * 60 * 90 && !end; i++) {
      const w = s.world, o = w.boss instanceof Omega && !w.boss.dead ? w.boss : null; if (w.hurts.length !== n || !w.hurts.length) { const h = w.hurts[w.hurts.length - 1]; if (o && h && h.t >= w.time - 0.05) { const q = ph[o.phase]; q.dmg += h.n; q.hits++; if (h.blocked) q.blocked++; q.by[h.atk] = (q.by[h.atk] ?? 0) + h.n; chain = w.time - lastHit < 1.2 ? chain + 1 : 1; worst = Math.max(worst, chain); lastHit = w.time; if (o.shieldUp) conHit++; } n = w.hurts.length; }
      if (o && o.state !== 'intro') { ph[o.phase].t += 1 / 60; if (o.exposed || o.exposeT > 0 || o.stun > 0) ph[o.phase].open += 1 / 60; if (o.shieldUp) con += 1 / 60; } hp = s.profile.hp; const r = b.step(); if (r === 'dead') { const x = w.death!; const k = `L${x.level}${x.boss ? '魔王P' + x.boss.phase : ''} ${x.last.who}「${x.last.atk}」`; died[k] = (died[k] ?? 0) + 1; if (o) ph[o.phase].deaths++; } end = r === 'end';
    } void hp;
    console.log(`${c}/${d}/反應${sk} ${end ? '通關' : '未通關 L' + s.world.def.id} 失敗 ${s.profile.s.deaths}，${(s.profile.s.time / 60).toFixed(0)} 分`, JSON.stringify(died)); if (process.env.OMEGA) { ph.forEach((q, i) => console.log(`  奧米伽 P${i + 1}：${q.t.toFixed(0)} 秒，破綻 ${((100 * q.open) / (q.t || 1)).toFixed(0)}%，受擊 ${q.hits}（擋 ${q.blocked}），傷害 ${q.dmg.toFixed(0)}，死 ${q.deaths}　${JSON.stringify(q.by)}`)); console.log(`  最長連續受擊 ${worst}，護盾期 ${con.toFixed(0)} 秒受擊 ${conHit}`); }
  }
}, 170000);
