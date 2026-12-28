import { Save } from './save';
/** 跨存檔的紀錄：成就、挑戰成績、已讀劇情。與各存檔槽分開保存 */
export interface RushRec { time: number; hits: number; char: string; at: number }
export interface Meta { v: 1; read: string[]; ach: Record<string, number>; rush: Record<string, RushRec>; bosses: string[]; feats: string[]; clears: { char: string; diff: string; low: string; ng: number; chal: number; time: number; deaths: number; truth: boolean }[] }
const DEF: Meta = { v: 1, read: [], ach: {}, rush: {}, bosses: [], feats: [], clears: [] };
const strs = (a: any): string[] => (Array.isArray(a) ? [...new Set(a.filter((s) => typeof s === 'string'))] as string[] : []);
export function cleanMeta(o: any): Meta {
  const m: Meta = structuredClone(DEF); if (!o || typeof o !== 'object') return m; for (const k of ['read', 'bosses', 'feats'] as const) m[k] = strs(o[k]); for (const k in o.ach ?? {}) if (Number.isFinite(o.ach[k])) m.ach[k] = o.ach[k];
  for (const k in o.rush ?? {}) { const r = o.rush[k]; if (r && Number.isFinite(r.time) && r.time > 0 && Number.isFinite(r.hits)) m.rush[k] = { time: r.time, hits: r.hits, char: String(r.char), at: +r.at || 0 }; } if (Array.isArray(o.clears)) m.clears = o.clears.filter((c: any) => c && typeof c.char === 'string' && Number.isFinite(c.time)).slice(-60); return m;
}
export let meta: Meta = structuredClone(DEF);
export function loadMeta() { meta = cleanMeta(Save.readBox('starcore.meta')); return meta; }
export const saveMeta = () => Save.writeBox('starcore.meta', meta);
const add = (l: string[], s: string) => { if (l.includes(s)) return false; l.push(s); return true; };
export const wasRead = (c: string, id: string) => meta.read.includes(c + ':' + id);
export function markRead(c: string, id: string) { if (add(meta.read, c + ':' + id)) saveMeta(); }
export const addFeat = (f: string) => add(meta.feats, f);
export const addBoss = (b: string) => add(meta.bosses, b);
/** 只在成績更好時更新；回傳是否為新紀錄 */
export function record(key: string, r: RushRec): boolean { const o = meta.rush[key]; if (o && (o.time < r.time || (o.time === r.time && o.hits <= r.hits))) return false; meta.rush[key] = r; return true; }
