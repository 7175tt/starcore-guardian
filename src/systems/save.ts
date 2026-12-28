import { SAVE_VERSION } from '../config/constants';
import { CHARACTERS } from '../data/characters';
import { ITEMS } from '../data/items';
import { AFFIXES, type AffixId } from '../data/items/affixes';
import { newProfile, type Profile } from './profile';
const KEY = 'starcore.save', BAK = 'starcore.save.bak', SET = 'starcore.settings';
export interface KV { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
const mem = new Map<string, string>();
const memory: KV = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k) };
let store: KV = memory;
export let persistent = false;
try { if (typeof localStorage !== 'undefined') { localStorage.setItem('starcore.probe', '1'); localStorage.removeItem('starcore.probe'); store = localStorage; persistent = true; } } catch { /* 隱私模式：改用記憶體 */ }
export const setStore = (s: KV) => { store = s; };

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export const encode = (p: Profile) => { const d = JSON.stringify(p); return JSON.stringify({ game: 'starcore-guardian', v: SAVE_VERSION, h: hash(d), d }); };
export type LoadResult = { ok: true; profile: Profile; recovered?: boolean } | { ok: false; reason: 'none' | 'corrupt' | 'version' };

function migrate(p: any): Profile | null {
  if (!p || typeof p !== 'object') return null;
  if (p.version > SAVE_VERSION || !(p.char in CHARACTERS)) return null;
  const base = newProfile(p.char, ['story', 'adventure', 'guardian'].includes(p.difficulty) ? p.difficulty : 'adventure');
  const out: any = { ...base };
  for (const k of Object.keys(base) as (keyof Profile)[]) {
    const v = p[k]; if (v === undefined || v === null) continue; const b: any = base[k];
    if (Array.isArray(b)) { if (Array.isArray(v)) out[k] = v; } else if (b !== null && typeof b === 'object') out[k] = { ...b, ...v }; else if (b === null || typeof v === typeof b) out[k] = v;
  }
  for (const k of ['hp', 'ep', 'xp', 'lvl', 'level', 'crystals', 'parts', 'heals'] as const) if (!Number.isFinite(out[k])) out[k] = (base as any)[k];
  out.level = Math.min(8, Math.max(1, Math.floor(out.level))); out.unlocked = Math.min(8, Math.max(out.level, out.unlocked)); out.lvl = Math.min(20, Math.max(1, out.lvl));
  out.bag = out.bag.filter((g: any) => g && ITEMS[g.id]).map((g: any) => ({ id: g.id, plus: Number.isFinite(g.plus) ? Math.min(8, Math.max(0, Math.floor(g.plus))) : 0, ...(Array.isArray(g.affix) ? { affix: g.affix.filter((a: any) => a in AFFIXES && AFFIXES[a as AffixId].slots.includes(ITEMS[g.id].slot)).slice(0, 2) } : {}), ...(g.lock === true ? { lock: true } : {}) })); out.codex = [...new Set([...out.codex.filter((i: any) => ITEMS[i]), ...out.bag.map((g: any) => g.id)])]; if (!Number.isFinite(out.ng) || out.ng < 0) out.ng = 0;
  for (const [s, id] of Object.entries(base.equip)) { if (!out.bag.some((g: any) => g.id === id)) out.bag.push({ id, plus: 0 }); if (!ITEMS[out.equip[s]] || ITEMS[out.equip[s]].slot !== s) out.equip[s] = id; }
  // 第 1 關後來加入練習區閘門：已在更後方的舊進度視為已開啟
  if (out.level === 1 && ((out.checkpoint && out.checkpoint !== 'L1.tcp') || out.flags.some((f: string) => /^L1\.(crew|batt|power|ctrl|boss)$/.test(f))) && !out.flags.includes('L1.tsw')) out.flags = [...out.flags, 'L1.tsw'];
  out.marks = out.marks.filter((m: any) => m && [m.l, m.x, m.y].every(Number.isFinite) && [0, 1, 2, 3].includes(m.k)); for (const k in out.map) if (!/^[01]*$/.test(out.map[k])) delete out.map[k];
  out.version = SAVE_VERSION; return out;
}
export function decode(raw: string): LoadResult {
  try {
    const o = JSON.parse(raw); if (o.game !== 'starcore-guardian' || typeof o.d !== 'string') return { ok: false, reason: 'corrupt' };
    if (o.v > SAVE_VERSION) return { ok: false, reason: 'version' }; if (hash(o.d) !== o.h) return { ok: false, reason: 'corrupt' };
    const p = migrate(JSON.parse(o.d)); return p ? { ok: true, profile: p } : { ok: false, reason: 'version' };
  } catch { return { ok: false, reason: 'corrupt' }; }
}
export const Save = {
  write(p: Profile): boolean {
    try { const cur = store.getItem(KEY); if (cur && decode(cur).ok) store.setItem(BAK, cur); store.setItem(KEY, encode(p)); return true; } catch { return false; }
  },
  read(): LoadResult {
    const raw = store.getItem(KEY); if (!raw) return { ok: false, reason: 'none' }; const r = decode(raw); if (r.ok) return r;
    const b = store.getItem(BAK); if (b) { const rb = decode(b); if (rb.ok) return { ...rb, recovered: true }; } return r;
  },
  clear() { store.removeItem(KEY); store.removeItem(BAK); },
  export: (p: Profile) => btoa(unescape(encodeURIComponent(encode(p)))),
  import(text: string): LoadResult { try { return decode(decodeURIComponent(escape(atob(text.trim())))); } catch { return { ok: false, reason: 'corrupt' }; } },
  readSettings<A extends object>(def: A): A { try { const r = store.getItem(SET); if (!r) return structuredClone(def); return { ...structuredClone(def), ...JSON.parse(r) }; } catch { return structuredClone(def); } },
  writeSettings(s: object) { try { store.setItem(SET, JSON.stringify(s)); return true; } catch { return false; } },
};
