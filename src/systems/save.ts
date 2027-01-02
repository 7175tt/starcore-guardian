import { SAVE_VERSION } from '../config/constants';
import { CHARACTERS } from '../data/characters';
import { ITEMS } from '../data/items';
import { AFFIXES, type AffixId } from '../data/items/affixes';
import { CHALLENGES } from '../data/ngplus';
import { newPerLevel, newProfile, type Profile } from './profile';
const SET = 'starcore.settings', ACTIVE = 'starcore.slot'; export const SLOTS = [0, 1, 2] as const; export type SlotId = (typeof SLOTS)[number];
/** 對外編號 0–2；實際鍵名沿用舊版（槽 0 就是舊單一存檔的 starcore.save，其餘為 save2、save3），
 * 因此舊存檔、舊備份與先前版本的三槽存檔都直接可讀，不會有搬移中斷而遺失的風險 */
const keyOf = (s: number) => 'starcore.save' + (s === 0 ? '' : s + 1), bakOf = (s: number) => keyOf(s) + '.bak';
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

/** 統計欄位：缺少或損壞的補預設值。新增的完美次數由舊欄位接續 */
function cleanStats(s: any, old: any): Profile['s'] {
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0), o: any = {}; for (const k in s) if (k !== 'perLevel' && k !== 'skillCasts') o[k] = n(s[k]);
  o.perLevel = newPerLevel(); for (const k in o.perLevel) { const q = s.perLevel?.[k]; o.perLevel[k] = { time: n(q?.time), deaths: n(q?.deaths), healsUsed: n(q?.healsUsed) }; }
  o.skillCasts = [0, 1, 2, 3].map((i) => n(s.skillCasts?.[i])); if (old?.perfectDodges === undefined) o.perfectDodges = o.dodges; if (old?.perfectParries === undefined) o.perfectParries = o.parries; return o;
}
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
  out.bag = out.bag.filter((g: any) => g && ITEMS[g.id]).map((g: any) => ({ id: g.id, plus: Number.isFinite(g.plus) ? Math.min(8, Math.max(0, Math.floor(g.plus))) : 0, ...(Array.isArray(g.affix) ? { affix: g.affix.filter((a: any) => a in AFFIXES && AFFIXES[a as AffixId].slots.includes(ITEMS[g.id].slot)).slice(0, 2) } : {}), ...(g.lock === true ? { lock: true } : {}) })); out.codex = [...new Set([...out.codex.filter((i: any) => ITEMS[i]), ...out.bag.map((g: any) => g.id)])]; if (!Number.isFinite(out.ng) || out.ng < 0) out.ng = 0; out.ng = Math.floor(out.ng); out.chal = out.chal.filter((c: any) => c in CHALLENGES); out.s = cleanStats(out.s, p.s);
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
/** 儲存值沿用先前版本的 1–3 */
const curSlot = (): SlotId => { const n = Number(store.getItem(ACTIVE)); return n === 2 || n === 3 ? ((n - 1) as SlotId) : 0; };
export interface SlotInfo { slot: SlotId; active: boolean; /** 完全沒有資料；損壞的存檔不算空 */ empty: boolean; result: LoadResult }
export const Save = {
  /** 最後遊玩的存檔槽 */
  get activeSlot(): SlotId { return curSlot(); },
  set activeSlot(s: SlotId) { try { store.setItem(ACTIVE, String(s + 1)); } catch { /* 容量不足時沿用原槽 */ } },
  write(p: Profile, s: number = curSlot()): boolean {
    // 原檔讀不出來（損壞或來自較新版本）時先另存一份，不直接蓋掉
    try { const k = keyOf(s), cur = store.getItem(k); if (cur) store.setItem(decode(cur).ok ? bakOf(s) : k + '.broken', cur); store.setItem(k, encode(p)); return true; } catch { return false; }
  },
  /** 目前的槽沒有可用存檔時，改用第一個可用的槽 */
  pick(): SlotId { const s = this.activeSlot; if (this.read(s).ok) return s; return SLOTS.find((q) => this.read(q).ok) ?? s; },
  /** 第一個空的槽 */ free(): SlotId | null { return this.listSlots().find((q) => q.empty)?.slot ?? null; },
  listSlots(): SlotInfo[] { const a = curSlot(); return SLOTS.map((slot) => { const result = this.read(slot); return { slot, active: slot === a, empty: !result.ok && result.reason === 'none', result }; }); },
  read(s: number = curSlot()): LoadResult {
    const raw = store.getItem(keyOf(s)); if (!raw) return { ok: false, reason: 'none' }; const r = decode(raw); if (r.ok) return r;
    const b = store.getItem(bakOf(s)); if (b) { const rb = decode(b); if (rb.ok) return { ...rb, recovered: true }; } return r;
  },
  clear(s: number = curSlot()): void { for (const k of [keyOf(s), bakOf(s), keyOf(s) + '.broken']) store.removeItem(k); },
  /** 附校驗與備份的一般資料盒 */
  readBox(key: string): unknown { for (const k of [key, key + '.bak']) try { const o = JSON.parse(store.getItem(k) ?? ''); if (hash(o.d) === o.h) return JSON.parse(o.d); } catch { /* 改讀備份 */ } return null; },
  writeBox(key: string, v: unknown): boolean { try { const cur = store.getItem(key), d = JSON.stringify(v); if (cur) try { const o = JSON.parse(cur); if (hash(o.d) === o.h) store.setItem(key + '.bak', cur); } catch { /* 損壞的不當備份 */ } store.setItem(key, JSON.stringify({ h: hash(d), d })); return true; } catch { return false; } },
  export: (p: Profile) => btoa(unescape(encodeURIComponent(encode(p)))),
  import(text: string): LoadResult { try { return decode(decodeURIComponent(escape(atob(text.trim())))); } catch { return { ok: false, reason: 'corrupt' }; } },
  readSettings<A extends object>(def: A): A { try { const r = store.getItem(SET); if (!r) return structuredClone(def); return { ...structuredClone(def), ...JSON.parse(r) }; } catch { return structuredClone(def); } },
  writeSettings(s: object) { try { store.setItem(SET, JSON.stringify(s)); return true; } catch { return false; } },
};
