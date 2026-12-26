import { describe, expect, it } from 'vitest';
import { getLevel, totals } from '../src/data/levels';
import { newProfile } from '../src/systems/profile';
import { World } from '../src/core/World';
import { TILE } from '../src/config/constants';
import { LOGS } from '../src/data/dialogue';
import { DIALOGUES } from '../src/data/dialogue';
import { Nav, setNavPlats } from './bot';

type N = { x: number; y: number; s: number; mp?: number };
const parse = (k: string): N => { const a = k.split(','); return k[0] === 'm' ? { mp: 1, x: 0, y: 0, s: +a[1] } : { x: +a[0], y: +a[1], s: +a[2] }; };
/** 以最慢的角色（雷恩）、無任何裝備加成的真實物理模擬建立導覽圖 */
function atProp(nav: Nav, n: N, p: { x: number; y: number; tall?: number }) { if (n.mp !== undefined) return false; const px = (n.x + 0.5) * TILE; return Math.abs(px - p.x) < 60 && (p.tall ? true : nav.grav(px, n.s) === 1 && Math.abs((n.y + 1) * TILE - p.y) < 80); }

for (let id = 1; id <= 8; id++) describe(`第 ${id} 關結構`, () => {
  const def = getLevel(id);
  it('無死局：任一可達位置都能抵達下一個目標；隱藏區與寶箱可達', () => {
    const w = new World(def, newProfile('rayne', 'adventure')); const nav = new Nav(w, w.player.d.speed, true); setNavPlats(w);
    const bad: string[] = []; const steps = [...def.objectives.map((o) => o.target), ...(id < 8 ? [`L${id}.exit`] : [])];
    for (const target of steps) {
      (w as any).syncTiles(); const goals: { x: number; y: number; tall?: number }[] = []; const P = (q: string) => def.props.find((p) => p.id === q); const sync = def.syncs.find((s) => s.done === target), ar = def.arenas.find((a) => a.id === target);
      if (target === 'L2.pass') { w.flags.add('L2.tmF'); (w as any).syncTiles(); goals.push(P('L2.tm')!, { x: def.triggers.find((t) => t.flag === 'L2.pass')!.x, y: P('L2.tm')!.y }); } else if (target === 'L1.batt') goals.push(P('L1.batt')!, P('L1.sock')!); else if (sync) goals.push(...def.props.filter((p) => p.kind === 'timer' && sync.flags.includes(p.flag!))); else if (ar) goals.push({ x: (ar.x0 + 6) * TILE, y: ar.y * TILE }); else goals.push(P(target)!);
      const start = nav.near(def.start.x, def.start.y, 0)!; const reach = nav.reach(start); const rev = new Map<string, string[]>(); for (const k of reach) for (const e of nav.edges(k)) (rev.get(e.to) ?? rev.set(e.to, []).get(e.to)!).push(k);
      for (const g of goals) { const q = [...reach].filter((k) => atProp(nav, parse(k), g)); if (!q.length) { bad.push(`${target} 不可達`); continue; } const ok = new Set(q); while (q.length) for (const p of rev.get(q.pop()!) ?? []) if (!ok.has(p)) { ok.add(p); q.push(p); } const stuck = [...reach].filter((k) => !ok.has(k)); if (stuck.length) bad.push(`${target}: ${stuck.length} 個位置會卡住，例如 ${stuck.slice(0, 4).join(' ')}`); }
      w.flags.add(target); const p = P(target); if (p?.flag) w.flags.add(p.flag); for (const s of def.syncs) if (s.done === target) s.flags.forEach((f) => w.flags.add(f));
    }
    (w as any).syncTiles(); const reach = [...nav.reach(nav.near(def.start.x, def.start.y, 0)!)].map(parse);
    for (const p of def.props) if (!['deco', 'camera', 'lamp', 'sign'].includes(p.kind)) if (!reach.some((n) => atProp(nav, n, p))) bad.push(`${p.id} 不可達`);
    for (const s of def.secrets) if (!reach.some((n) => { const x = (n.x + 0.5) * TILE, y = n.y * TILE + 10; return n.mp === undefined && x > s.x && x < s.x + s.w && y > s.y - 40 && y < s.y + s.h; })) bad.push(`${s.id} 不可達`);
    expect(bad).toEqual([]);
  }, 120000);
  it('必備內容：隱藏區、寶箱、紀錄、檢查點、守衛', () => {
    expect(def.secrets.length).toBeGreaterThan(0); expect(def.props.filter((p) => p.kind === 'chest').length).toBeGreaterThan(1); expect(def.props.some((p) => p.log)).toBe(true); expect(def.props.some((p) => p.kind === 'checkpoint')).toBe(true); expect(def.arenas.some((a) => a.boss)).toBe(true);
  });
  it('所有紀錄與對話都有內容，且 ID 不重複', () => { for (const p of def.props) { if (p.log) expect(LOGS[p.log], p.log).toBeTruthy(); if (p.dialogue) expect(DIALOGUES[p.dialogue], p.dialogue).toBeTruthy(); } for (const t of def.triggers) if (t.dialogue) expect(DIALOGUES[t.dialogue], t.dialogue).toBeTruthy(); expect(new Set(def.props.map((p) => p.id)).size).toBe(def.props.length); });
});
it('完成度分母有效', () => { const t = totals(); expect(t.secrets).toBe(8); expect(t.puzzles).toBeGreaterThan(15); });
