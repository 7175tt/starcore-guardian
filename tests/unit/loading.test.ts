import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BY_KEY, CATALOG } from '../../src/art/catalog';
import { AHEAD_MB, aheadMB, artUrl, dropPreload, fetchArt, prefetch, preload } from '../../src/art/registry';
/* 以可控制的假圖片驗證取消、預載上限與重試；圖片內容與 WebGL 由 tests/lab/loading.mjs 在瀏覽器驗證 */
class Img { static all: Img[] = []; static auto = false; onload: (() => void) | null = null; onerror: (() => void) | null = null; naturalWidth = 64; naturalHeight = 64; u = ''; free!: () => void; decode = () => new Promise<void>((r) => { this.free = r; if (Img.auto) r(); }); constructor() { Img.all.push(this); } get src() { return this.u; } set src(v: string) { this.u = v; if (v) queueMicrotask(() => this.onload?.()); } }
const tick = () => new Promise((r) => setTimeout(r, 0)), cut = CATALOG.filter((a) => (a.path.includes('/cutscenes/') || a.type === 'bg') && artUrl(a));
beforeEach(() => { Img.all = []; Img.auto = false; vi.stubGlobal('Image', Img); }); afterEach(() => { dropPreload(); vi.unstubAllGlobals(); });
describe('圖片載入的取消', () => {
  it('解碼途中取消：清除來源、拋出取消錯誤且不重試', async () => { const c = new AbortController(), p = fetchArt(BY_KEY.get('rayne_idle')!, 1, c.signal), r = expect(p).rejects.toMatchObject({ name: 'AbortError' }); await tick(); expect(Img.all.length).toBe(1); c.abort(); await r; expect(Img.all[0].src).toBe(''); Img.all[0].free(); await new Promise((q) => setTimeout(q, 300)); expect(Img.all.length).toBe(1); });
  it('尚未開始就已取消：不建立圖片', async () => { const c = new AbortController(); c.abort(); await expect(fetchArt(BY_KEY.get('rayne_idle')!, 1, c.signal)).rejects.toMatchObject({ name: 'AbortError' }); expect(Img.all.length).toBe(0); });
});
describe('預載', () => {
  it('解碼後保留的圖不超過上限，且一次只解碼一張', async () => { expect(cut.length).toBeGreaterThan(10); const p = preload(cut.map((a) => a.key)); await tick(); expect(Img.all.length).toBe(1); Img.auto = true; Img.all[0].free(); await p; expect(aheadMB()).toBeGreaterThan(0); expect(aheadMB()).toBeLessThanOrEqual(AHEAD_MB); });
  it('dropPreload 中止進行中的解碼並清空', async () => { const p = preload(cut.slice(0, 3).map((a) => a.key)); await tick(); dropPreload(); await p; expect(aheadMB()).toBe(0); expect(Img.all.length).toBe(1); expect(Img.all[0].src).toBe(''); });
  it('整關預載只下載、不解碼；取消後不再下載', async () => { let n = 0, sig: AbortSignal | undefined, go!: () => void; vi.stubGlobal('fetch', (_: string, o: RequestInit) => { n++; sig = o.signal!; return new Promise((ok, no) => { go = () => ok({ body: null }); sig!.addEventListener('abort', () => no(new DOMException('x', 'AbortError'))); }); }); const p = prefetch(['rayne_idle', 'rayne_run', 'aria_idle'], () => 1); await tick(); go(); await tick(); expect(n).toBe(2); dropPreload(); await p; expect(n).toBe(2); expect(sig!.aborted).toBe(true); expect(Img.all.length).toBe(0); });
});
