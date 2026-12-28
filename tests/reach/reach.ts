import { describe, expect, it } from 'vitest';
import { getLevel } from '../../src/data/levels';
import { newProfile } from '../../src/systems/profile';
import { World } from '../../src/core/World';
import { TILE } from '../../src/config/constants';
import type { CharId } from '../../src/data/characters';
import { Nav, setNavPlats } from '../bot';

type N = { x: number; y: number; s: number; mp?: number };
const parse = (k: string): N => { const a = k.split(','); return k[0] === 'm' ? { mp: 1, x: 0, y: 0, s: +a[1] } : { x: +a[0], y: +a[1], s: +a[2] }; };
/** 以指定角色的速度與加速度、無任何裝備加成的真實物理模擬建立導覽圖 */
function atProp(nav: Nav, n: N, p: { x: number; y: number; tall?: number }) { if (n.mp !== undefined) return false; const px = (n.x + 0.5) * TILE; return Math.abs(px - p.x) < 60 && (p.tall ? true : nav.grav(px, n.s) === 1 && Math.abs((n.y + 1) * TILE - p.y) < 80); }

/** 每名角色一個測試檔，讓 vitest 平行執行 */
export const checkReach = (hero: CharId) => describe(`關卡可達性：${hero}`, () => { it.each([1, 2, 3, 4, 5, 6, 7, 8])('第 %i 關無死局：任一可達位置都能抵達下一個目標；隱藏區與寶箱可達', (id) => {
    const def = getLevel(id);
    const w = new World(def, newProfile(hero, 'adventure')); const nav = new Nav(w, w.player.d.speed, true); setNavPlats(w);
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
}, 120000); });
