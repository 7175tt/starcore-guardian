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
/** 建置時產生的半解析度圖檔（見 vite.config.ts）；單檔版沒有，改由原圖縮小 */
export const halfFiles = import.meta.glob(['/assets/{characters,enemies,bosses,environments,vfx}/**/*.{png,webp}'], { eager: true, query: '?half', import: 'default' }) as Record<string, string | null>;
/** 依需要的倍率選擇圖檔：有半解析度版本就直接下載小圖，不必先解碼原圖 */
export const artPick = (a: AssetSpec, scale: number): { url: string; k: number } | null => { const url = artUrl(a); if (!url) return null; const h = scale <= 0.5 ? halfFiles['/' + a.path] ?? halfFiles['/' + a.path.replace(/\.png$/, '.webp')] : null; return h ? { url: h, k: 0.5 } : { url, k: 1 }; };
const gone = () => new DOMException('已取消', 'AbortError');
const once = (u: string, sig?: AbortSignal): Promise<HTMLImageElement> => new Promise((ok, no) => {
  if (sig?.aborted) return no(gone()); const i = new Image(); let end = false; const fin = (f: () => void) => { if (end) return; end = true; clearTimeout(t); sig?.removeEventListener('abort', stop); i.onload = i.onerror = null; f(); };
  /* 取消時清除來源，讓瀏覽器中止下載與解碼 */ const stop = () => fin(() => { i.src = ''; no(gone()); }), t = setTimeout(() => fin(() => { i.src = ''; no(new Error('載入逾時')); }), 30000); sig?.addEventListener('abort', stop);
  i.onload = () => { i.decode ? i.decode().then(() => fin(() => ok(i)), () => fin(() => no(new Error('解碼失敗')))) : fin(() => ok(i)); }; i.onerror = () => fin(() => no(new Error('圖檔載入失敗'))); i.src = u;
});
const load = (u: string, sig?: AbortSignal, tries = 3): Promise<HTMLImageElement> => once(u, sig).catch((e) => { if (tries <= 1 || sig?.aborted) throw e; return new Promise<void>((r) => setTimeout(r, 250)).then(() => load(u, sig, tries - 1)); });
/** 特效圖集的尺寸檢查：必須能依欄列整除，且每格比例與目錄一致。回傳不合格原因 */
export function sheetError(a: Pick<AssetSpec, 'w' | 'h' | 'frames' | 'cols'>, W: number, H: number): string | null {
  const c = a.cols ?? a.frames, r = Math.ceil(a.frames / c); if (!W || !H) return '圖片沒有內容'; if (W % c || H % r) return `尺寸 ${W}×${H} 無法切成 ${c}×${r} 格`; const k = W / (c * a.w) / (H / (r * a.h)); return Math.abs(k - 1) > 0.02 ? `尺寸 ${W}×${H} 與規格 ${c * a.w}×${r * a.h} 比例不符` : null;
}
/** 已確認不可用的正式特效圖與原因：改用即時備援，不以佔位圖冒充 */
export const badArt = new Map<string, string>();
export interface Fetched { img: HTMLImageElement | HTMLCanvasElement | null; /** 圖檔本身已縮小的倍率 */ k: number; /** 不可用的原因；有值時 img 為佔位圖，特效圖則為 null */ err?: string }
/** 取得一張圖供建立貼圖。只有取消時才會拋出錯誤；載入失敗以 err 回報，是否記錄由呼叫端決定 */
export async function fetchArt(a: AssetSpec, scale: number, sig?: AbortSignal): Promise<Fetched> {
  const p = artPick(a, scale), vfx = a.type === 'vfx', bad = (err?: string): Fetched => ({ img: vfx ? null : drawPlaceholder(a), k: 1, err }); if (!p) return bad(); let err: string;
  try { const i = await take(p.url, sig), e = vfx ? sheetError(a, i.naturalWidth, i.naturalHeight) : null; if (!e) return { img: i, k: p.k }; err = e; } catch (e) { if (sig?.aborted) throw e; err = (e as Error).message; } return bad(err);
}
/** 已解碼、尚未取用的圖。數量與容量都有上限，取用後即移除 */
interface Ahead { p: Promise<HTMLImageElement>; ctl: AbortController; bytes: number }
const ahead = new Map<string, Ahead>(); export const AHEAD_MB = 24;
/** 預載快取佔用的記憶體（MB） */
export const aheadMB = () => [...ahead.values()].reduce((n, q) => n + q.bytes, 0) / 1048576;
/** 優先取用已預載的圖；預載被取消或失敗時重新載入 */
const take = (u: string, sig?: AbortSignal) => { const q = ahead.get(u); if (!q) return load(u, sig); ahead.delete(u); return q.p.then((i) => { if (sig?.aborted) throw gone(); return i; }, () => load(u, sig)); };
/** 介面使用的圖 */
export async function source(key: string): Promise<HTMLImageElement | HTMLCanvasElement> { const a = BY_KEY.get(key); if (!a) throw new Error('unknown asset ' + key); const u = artUrl(a); return u ? take(u).catch(() => drawPlaceholder(a)) : drawPlaceholder(a); }
/** 逐張解碼少量即將顯示的圖（例如下一張過場圖）；換目標時中止上一批 */
let batch: AbortController | null = null;
export async function preload(keys: string[]) {
  dropPreload(); const ctl = (batch = new AbortController()); for (const k of keys) { if (ctl.signal.aborted) return; const a = BY_KEY.get(k), u = a && artUrl(a); if (!a || !u) continue; const bytes = a.w * a.h * a.frames * 4; if (aheadMB() + bytes / 1048576 > AHEAD_MB) return;
    const p = load(u, ctl.signal), q = { p, ctl, bytes }; ahead.set(u, q); await p.catch(() => { if (ahead.get(u) === q) ahead.delete(u); }); }
}
/** 只把圖檔下載到瀏覽器快取，不解碼：預載整關時不佔用圖片記憶體。一次一張，不與遊戲搶頻寬 */
export async function prefetch(keys: string[], scale: (a: AssetSpec) => number) {
  dropPreload(); const ctl = (batch = new AbortController()); for (const k of keys) { if (ctl.signal.aborted) return; const a = BY_KEY.get(k), p = a && artPick(a, scale(a)); if (!p || /^(data|blob):/.test(p.url)) continue; try { const r = await fetch(p.url, { signal: ctl.signal, priority: 'low' } as RequestInit), d = r.body?.getReader(); if (d) while (!(await d.read()).done); } catch { /* 預載失敗不影響遊玩，進關時會再載入 */ } }
}
export const dropPreload = () => { batch?.abort(); batch = null; ahead.clear(); };
const cache = new Map<string, HTMLCanvasElement>();
/** 供 DOM 介面使用的圖像元素 */
export function artEl(key: string, cls = '', hero = 'rayne'): HTMLElement {
  const a = BY_KEY.get(key); if (!a) { const s = document.createElement('span'); s.className = cls; return s; } const u = artUrl(a);
  if (u) { const i = document.createElement('img'); i.src = u; i.alt = a.name; i.className = cls; i.draggable = false; return i; }
  const small = a.w <= 256; const id = key + (key.startsWith('scene') || key === 'cover' ? hero : ''); let c = cache.get(id); if (!c) { c = drawPlaceholder(a, hero); if (small) cache.set(id, c); else return Object.assign(c, { className: cls }); }
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d')!.drawImage(c, 0, 0); o.className = cls; o.setAttribute('role', 'img'); o.setAttribute('aria-label', a.name); return o;
}
