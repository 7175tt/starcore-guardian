import { BY_KEY, type AssetSpec } from './catalog';
import { drawPlaceholder } from './placeholder';
/** 正式圖檔（由 Codex CLI 產製並存於 assets/）。檔案存在即自動取代執行期佔位圖。 */
const files = import.meta.glob('/assets/**/*.{png,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const artUrl = (a: AssetSpec): string | null => files['/' + a.path] ?? files['/' + a.path.replace(/\.png$/, '.webp')] ?? null;
/** 劇情圖：有該角色專屬版本就用專屬版本；專屬圖未完成時沿用通用圖。後日談與真相有自己的備援 */
const SCENE_ALT: Record<string, string> = { ep: 'end4', truth: 'mid2' };
export const sceneKey = (art: string, hero: string): string => { for (const k of [`scene_${art}_${hero}`, `scene_${art}`]) { const a = BY_KEY.get(k); if (a && artUrl(a)) return k; } return 'scene_' + (SCENE_ALT[art] ?? art); };
/** 主要 414 張與第二階段分開計數：第二階段有程式備援，不影響遊玩 */
export const artStatus = () => { const all = [...BY_KEY.values()], n = (l: AssetSpec[]) => ({ total: l.length, done: l.filter((a) => artUrl(a)).length }); return { ...n(all.filter((a) => a.group <= 10)), more: n(all.filter((a) => a.group > 10)) }; };
/** 敵人使用的圖組：專用圖全部完成前，沿用 art 指定的既有圖並染色 */
export const ownArt = (kind: string) => { const l = [...BY_KEY.values()].filter((a) => a.key.startsWith(kind + '_')); return l.length > 0 && l.every((a) => artUrl(a)); };
export const artBase = (kind: string, alias?: string) => (alias && !ownArt(kind) ? alias : kind);
const load = (u: string, tries = 3): Promise<HTMLImageElement> => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => (tries > 1 ? setTimeout(() => load(u, tries - 1).then(ok, no), 250) : no(new Error('圖檔載入失敗'))); i.src = u; });
/** 已預載但尚未使用的圖。取用後即移除，解碼後的圖像不會長留記憶體 */
const ahead = new Map<string, Promise<HTMLImageElement>>();
export async function source(key: string, hero?: string, onFail?: () => void): Promise<HTMLImageElement | HTMLCanvasElement> {
  const a = BY_KEY.get(key); if (!a) throw new Error('unknown asset ' + key); const u = artUrl(a); if (!u) return drawPlaceholder(a, hero);
  const p = ahead.get(u) ?? load(u); ahead.delete(u); return p.catch(() => { onFail?.(); return drawPlaceholder(a, hero); });
}
/** 逐張預載，不與遊戲搶頻寬；換目標時捨棄上一批 */
let batch = 0;
export async function preload(keys: string[]) { const id = ++batch; ahead.clear(); for (const k of keys) { if (id !== batch) return; const a = BY_KEY.get(k), u = a && artUrl(a); if (!u) continue; const p = load(u); ahead.set(u, p); await p.catch(() => ahead.delete(u)); } }
export const dropPreload = () => { batch++; ahead.clear(); };
const cache = new Map<string, HTMLCanvasElement>();
/** 供 DOM 介面使用的圖像元素 */
export function artEl(key: string, cls = '', hero = 'rayne'): HTMLElement {
  const a = BY_KEY.get(key); if (!a) { const s = document.createElement('span'); s.className = cls; return s; } const u = artUrl(a);
  if (u) { const i = document.createElement('img'); i.src = u; i.alt = a.name; i.className = cls; i.draggable = false; return i; }
  const small = a.w <= 256; const id = key + (key.startsWith('scene') || key === 'cover' ? hero : ''); let c = cache.get(id); if (!c) { c = drawPlaceholder(a, hero); if (small) cache.set(id, c); else return Object.assign(c, { className: cls }); }
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d')!.drawImage(c, 0, 0); o.className = cls; o.setAttribute('role', 'img'); o.setAttribute('aria-label', a.name); return o;
}
