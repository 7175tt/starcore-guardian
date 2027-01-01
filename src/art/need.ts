import { BY_KEY, type AssetSpec } from './catalog';
import { ENEMIES } from '../data/enemies';
import { BOSSES } from '../data/enemies/bosses';
import type { CharId } from '../data/characters';
import type { LevelDef } from '../data/levels/schema';
import { requiredVfx } from '../vfx/deps';
export interface NeedOpt { /** 是否有正式圖檔 */ has: (a: AssetSpec) => boolean; /** 敵人實際使用的圖組 */ base: (kind: string, alias?: string) => string; /** 額外的敵人（演練場、選角預覽） */ kinds?: string[] }
/** 奧米伽前兩個型態不會播放瓦解，第一型態不會播放轉換；不載入 */
const UNUSED = new Set(['omega_die', 'omega2_die', 'omega_phase']);
/** 奧米伽的後續型態：戰鬥中才載入，換型後釋放前一型態 */
export const omegaForm = (k: string) => (/^omega([23])_/.exec(k)?.[1] ?? '') as '' | '2' | '3';
/** 某一關、某一角色需要載入的全部圖片。遊戲載入與記憶體預算工具共用同一份清單 */
export function neededArt(d: LevelDef, char: CharId, o: NeedOpt): string[] {
    const k = new Set<string>(); const pre = (p0: string) => { const p = o.base(p0, (ENEMIES as any)[p0]?.art); for (const q of BY_KEY.keys()) if (q.startsWith(p + '_')) k.add(q); }; pre(char); const kinds = new Set<string>([...d.spawns.map((s) => s.kind), ...d.arenas.flatMap((a) => a.waves.flat().map((s) => s.kind)), ...d.props.flatMap((p) => p.foes ?? []), ...(o.kinds ?? [])]); if (d.props.some((p) => p.kind === 'camera')) kinds.add('lmech');
    for (const a of d.arenas) if (a.boss) kinds.add(a.boss); for (let n = 0; n !== kinds.size; ) { n = kinds.size; for (const q of [...kinds]) for (const at of ((ENEMIES as any)[q] ?? BOSSES[q]).attacks) if (at.type === 'summon' && at.kind) kinds.add(at.kind); }
    for (const q of kinds) { pre(q); if (q === 'omega') { pre('omega2'); pre('omega3'); } } const t = d.theme; for (const n of [0, 1, 2]) k.add(`bg_${t}_${n}`); k.add('tiles_' + t); { const q = BY_KEY.get('tilesx_' + t); if (q && o.has(q)) k.add(q.key); }
    k.add('prop_holo'); for (const p of d.props) { if (p.kind === 'deco') k.add('prop_' + p.deco); else for (const s of ['', 'On', 'Open']) if (BY_KEY.has('prop_' + p.kind + s)) k.add('prop_' + p.kind + s); } for (const p of ['plat', 'crystal', 'hp', 'ep', 'part', 'drone', 'trap', 'battery']) k.add('prop_' + p); for (const a of BY_KEY.values()) if (a.key.startsWith('fx_') && a.type !== 'vfx') { const who = a.who?.split(',') ?? []; if (!who.length || who.includes(char)) k.add(a.key); } /* 特效圖集：由依賴解析決定，含跨角色引用；沒有正式圖的不必載入 */ for (const q of requiredVfx({ char: char, kinds, theme: t, lasers: d.lasers.length > 0 }).keys()) if (o.has(BY_KEY.get(q)!)) k.add(q); const f3 = BY_KEY.get(`bg_${t}_3`); if (f3 && o.has(f3)) k.add(f3.key); return [...k].filter((q) => !UNUSED.has(q) && (q !== 'prop_beacon' || o.has(BY_KEY.get(q)!)));
}
