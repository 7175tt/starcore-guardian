import { getLevel, LEVEL_COUNT, totals } from '../data/levels';
import { ITEMS } from '../data/items';
import type { Profile } from './profile';
/** 完成度統計：主線 40%、隱藏區 20%、寶箱 15%、紀錄 15%、裝備 10% */
export function completion(p: Profile) {
  const t = totals(), f = new Set(p.flags); let levels = 0, chests = 0, secrets = 0; for (let i = 1; i <= LEVEL_COUNT; i++) { const l = getLevel(i); const end = l.arenas.filter((a) => a.boss).every((a) => f.has(a.id)); if (end) levels++; for (const c of l.props) if (c.kind === 'chest' && f.has(c.id)) chests++; for (const s of l.secrets) if (f.has(s.id)) secrets++; }
  const gear = Object.keys(ITEMS).length - 5, got = Math.min(gear, new Set([...p.codex, ...p.bag.map((b) => b.id)].filter((i) => ITEMS[i]?.rarity > 0)).size), logs = Math.min(t.logs, new Set(p.logs).size); const r = (a: number, b: number) => (b ? a / b : 1);
  const pct = Math.floor(100 * (0.4 * r(levels, LEVEL_COUNT) + 0.2 * r(secrets, t.secrets) + 0.15 * r(chests, t.chests) + 0.15 * r(logs, t.logs) + 0.1 * r(got, gear)) + 1e-6); return { pct, levels, secrets, secretsAll: t.secrets, chests, chestsAll: t.chests, logs, logsAll: t.logs, gear: got, gearAll: gear, puzzles: p.s.puzzles };
}
export const fmtTime = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, q = Math.floor(s % 60); return `${h ? h + ':' : ''}${String(m).padStart(h ? 2 : 1, '0')}:${String(q).padStart(2, '0')}`; };
