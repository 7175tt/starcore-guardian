import { describe, expect, it } from 'vitest';
import { Session } from '../src/core/Session';
import { CHAR_IDS } from '../src/data/characters';
import type { Difficulty } from '../src/config/constants';
import { completion } from '../src/systems/completion';
import { decode, encode } from '../src/systems/save';
import { Bot } from './bot';
/** 由第 1 關起點以純玩家輸入遊玩至結局；每關切換時進行一次真正的存讀檔往返。FILTER 環境變數可平行拆分 */
const only = process.env.FILTER;
for (const c of CHAR_IDS) describe.skipIf(!!only && only !== c)(`全程通關：${c}`, () => { it.each(['story', 'adventure', 'guardian'] as Difficulty[])('%s', (d) => {
  let s = Session.start(c, d), b = new Bot(s, { skill: 0.85 }), end = false; const seen = [1]; for (let i = 0; i < 60 * 60 * 120 && !end; i++) { const r = b.step(); if (r === 'level') { seen.push(s.world.def.id); const x = decode(encode(s.profile)); expect(x.ok).toBe(true); if (x.ok) { s = new Session(x.profile); b = new Bot(s, { skill: 0.85 }); } } end = r === 'end'; }
  expect(end, `停在第 ${s.world.def.id} 關 x=${(s.world.player.b.x / 48).toFixed(1)}`).toBe(true); expect(seen).toEqual([1, 2, 3, 4, 5, 6, 7, 8]); const k = completion(s.profile); expect(k.levels).toBe(8); console.log(`${c}/${d} 失敗 ${s.profile.s.deaths} 次，模擬 ${(s.profile.s.time / 60).toFixed(1)} 分，完成度 ${k.pct}%，Lv.${s.profile.lvl}`);
}, 120000); });
