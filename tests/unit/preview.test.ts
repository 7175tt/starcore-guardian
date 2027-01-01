import { describe, expect, it } from 'vitest';
import { LabSession } from '../../src/core/Trial';
import { CHAR_IDS, CHARACTERS } from '../../src/data/characters';
import { PreviewShow, stageOf } from '../../src/ui/previewStage';
const run = (c: any, a: string, warm: string[] = []) => { const s = new LabSession(c, 'adventure', 1); s.opt = { ...s.opt, kind: 'lmech', n: 1, still: true }; s.spawn(); const w = s.world, q = new PreviewShow(s, c), ev: any[] = []; w.modal = null; w.queue.length = 0; for (let i = 0; i < 20; i++) w.update(q.input()); for (const k of [...warm, a]) { q.play(k); ev.length = 0; for (let i = 0; i < (k === a ? 300 : 9) && q.act; i++) { w.update(q.input()); ev.push(...w.events); w.events.length = 0; } } return { ev, w, q }; };
describe('選角實戰預覽', () => {
  for (const c of CHAR_IDS) for (const a of ['attack3', 'heavy', 'skill1', 'skill2', 'skill3', 'skill4']) { const st = stageOf(c, a); it(`${c} ${a}：${st.strike ? '示範擋下攻擊' : '實際打中木樁'}`, () => { const { ev, q } = run(c, a), hits = ev.filter((e) => e.t === 'dmg'); if (st.strike) { expect(ev.some((e) => e.t === 'windup')).toBe(true); expect(ev.some((e) => e.t === 'sfx' && e.id === 'shieldHit' || e.t === 'shieldHit' || e.t === 'block' || e.t === 'pdmg') || ev.some((e) => JSON.stringify(e).includes('shield'))).toBe(true); } else expect(hits.length).toBeGreaterThan(0); expect(q.act).toBe(''); }); }
  it('近戰多段技能至少打中一半以上的段數', () => { for (const [c, a] of [['aria', 'skill1'], ['rayne', 'skill2'], ['aria', 'skill3']] as const) { const n = CHARACTERS[c].skills[+a[5] - 1].move.hits.length; expect(run(c, a).ev.filter((e) => e.t === 'dmg').length, `${c} ${a}`).toBeGreaterThanOrEqual(Math.ceil(n * 0.6)); } });
  it('快速連點不同技能後，最後一個仍完整演出；可反覆播放', () => { for (const c of CHAR_IDS) expect(run(c, 'heavy', ['skill1', 'skill2', 'attack3', 'heavy', 'skill4', 'skill2']).ev.some((e) => e.t === 'dmg'), c).toBe(true); });
  it('遠距離技能的木樁比近戰遠', () => { expect(stageOf('kairo', 'skill1').gap).toBeGreaterThan(stageOf('aria', 'skill1').gap * 2); });
});
