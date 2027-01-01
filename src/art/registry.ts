import { BY_KEY, type AssetSpec } from './catalog';
import { drawPlaceholder } from './placeholder';
/** 正式圖檔（由 Codex CLI 產製並存於 assets/）。檔案存在即自動取代執行期佔位圖。 */
/** 實際存在的圖檔；自動測試可加入替身圖以驗證接入流程，不會寫入 assets/ */
export const artFiles = import.meta.glob('/assets/**/*.{png,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const artUrl = (a: AssetSpec): string | null => artFiles['/' + a.path] ?? artFiles['/' + a.path.replace(/\.png$/, '.webp')] ?? null;
/** 劇情圖：有該角色專屬版本就用專屬版本；專屬圖未完成時沿用通用圖。後日談與真相有自己的備援 */
const SCENE_ALT: Record<string, string> = { ep: 'end4', truth: 'mid2' };
export const sceneKey = (art: string, hero: string): string => { for (const k of [`scene_${art}_${hero}`, `scene_${art}`]) { const a = BY_KEY.get(k); if (a && artUrl(a)) return k; } return 'scene_' + (SCENE_ALT[art] ?? art); };
/** 主要 414 張與第二階段分開計數：第二階段有程式備援，不影響遊玩 */
export const artStatus = () => { const all = [...BY_KEY.values()], n = (l: AssetSpec[]) => ({ total: l.length, done: l.filter((a) => artUrl(a)).length }); return { ...n(all.filter((a) => a.group <= 10)), more: n(all.filter((a) => a.group > 10)) }; };
/** 敵人使用的圖組：專用圖全部完成前，沿用 art 指定的既有圖並染色 */
export const ownArt = (kind: string) => { const l = [...BY_KEY.values()].filter((a) => a.key.startsWith(kind + '_')); return l.length > 0 && l.every((a) => artUrl(a)); };
export const artBase = (kind: string, alias?: string) => (alias && !ownArt(kind) ? alias : kind);
const once = (u: string): Promise<HTMLImageElement> => new Promise((ok, no) => { const i = new Image(), t = setTimeout(() => { i.onload = i.onerror = null; i.src = ''; no(new Error('載入逾時')); }, 30000); i.onload = () => { clearTimeout(t); i.decode ? i.decode().then(() => ok(i), () => no(new Error('解碼失敗'))) : ok(i); }; i.onerror = () => { clearTimeout(t); no(new Error('圖檔載入失敗')); }; i.src = u; });
const load = (u: string, tries = 3): Promise<HTMLImageElement> => once(u).catch((e) => { if (tries <= 1) throw e; return new Promise<void>((r) => setTimeout(r, 250)).then(() => load(u, tries - 1)); });
/** 特效圖集的尺寸檢查：必須能依欄列整除，且每格比例與目錄一致。回傳不合格原因 */
export function sheetError(a: Pick<AssetSpec, 'w' | 'h' | 'frames' | 'cols'>, W: number, H: number): string | null {
  const c = a.cols ?? a.frames, r = Math.ceil(a.frames / c); if (!W || !H) return '圖片沒有內容'; if (W % c || H % r) return `尺寸 ${W}×${H} 無法切成 ${c}×${r} 格`; const k = W / (c * a.w) / (H / (r * a.h)); return Math.abs(k - 1) > 0.02 ? `尺寸 ${W}×${H} 與規格 ${c * a.w}×${r * a.h} 比例不符` : null;
}
/** 已確認不可用的正式特效圖與原因：改用即時備援，不以佔位圖冒充 */
export const badArt = new Map<string, string>();
/** 載入正式特效圖；失敗、解碼錯誤或規格不符時回傳 null，由戰鬥特效備援接手 */
export async function formalSheet(key: string): Promise<HTMLImageElement | null> {
  const a = BY_KEY.get(key), u = a && artUrl(a); if (!a || !u) return null; const p = ahead.get(u) ?? load(u); ahead.delete(u);
  try { const i = await p, e = sheetError(a, i.naturalWidth, i.naturalHeight); if (e) { badArt.set(key, e); return null; } badArt.delete(key); return i; } catch (e) { badArt.set(key, (e as Error).message); return null; }
}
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
