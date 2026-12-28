import { describe, expect, it } from 'vitest';
import { Session } from '../src/core/Session';
import { RushSession } from '../src/core/Trial';
import { CHAR_IDS } from '../src/data/characters';
import { nextCycle } from '../src/systems/ngplus';
import { addItem, newProfile } from '../src/systems/profile';
import { Bot } from './bot';
/** 新周目與守衛連戰可由玩家輸入實際完成。以 npm run test:play 執行；FILTER 可依角色平行拆分 */
const only = process.env.FILTER;
for (const c of CHAR_IDS) describe.skipIf(!!only && only !== c)(`進階模式：${c}`, () => {
  it('二周目（兩項挑戰）可通關', () => {
    const o = newProfile(c, 'adventure'); for (const id of ['w4', 'c3', 'a3', 'm2', 's2']) { addItem(o, id); o.equip[({ w: 'weapon', c: 'core', a: 'armor', m: 'mobility', s: 'skill' } as const)[id[0] as 'w']] = id; } o.bag.forEach((g) => (g.plus = 3)); o.skillLv = [2, 2, 2, 2]; o.crystals = 600; o.parts = 20;
    let s = new Session(nextCycle(o, ['fragile', 'swarm'])), b = new Bot(s, { skill: 0.85 }), end = false; for (let i = 0; i < 60 * 60 * 120 && !end; i++) { const r = b.step(); if (r === 'level') { s = new Session(s.profile); b = new Bot(s, { skill: 0.85 }); } end = r === 'end'; }
    console.log(`${c}/ng1 失敗 ${s.profile.s.deaths} 次，模擬 ${(s.profile.s.time / 60).toFixed(1)} 分，Lv.${s.profile.lvl}`); expect(end, `停在第 ${s.world.def.id} 關 x=${(s.world.player.b.x / 48).toFixed(1)}`).toBe(true);
  }, 120000);
  it('八位守衛的標準配置皆可擊敗', () => {
    const out: string[] = []; for (let n = 1; n <= 8; n++) { let won = false, tries = 0; for (; tries < 4 && !won; tries++) { const s = new RushSession(c, 'adventure', [n]), b = new Bot(s, { skill: 0.85 }); for (let i = 0; i < 60 * 60 * 6; i++) { b.step(); const m = s.world.modal?.type; if (m === 'trial') { won = true; s.settle(); out.push(`${n}:${s.time.toFixed(0)}s/${s.hits}`); break; } if (s.world.player.dead) break; } } expect(won, `第 ${n} 關守衛 ${tries} 次未勝`).toBe(true); }
    console.log(`${c}/rush ${out.join(' ')}`);
  }, 120000);
});
