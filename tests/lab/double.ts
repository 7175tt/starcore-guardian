/* 正式貼圖的測試替身：只存在於記憶體，用來驗證影格、方向、掛點與接入流程。
   每格標有格號、朝右箭頭與最亮格框線；刻意畫成校正圖，不可能被誤認為正式美術，也不會寫入 assets/ */
import { CATALOG, type AssetSpec } from '../../src/art/catalog';
import { artFiles, badArt, halfFiles } from '../../src/art/registry';
/* 替身期間暫代的正式圖網址，結束後還原；只在記憶體中，不碰檔案 */ const kept = new Map<string, { a?: string; h?: string | null }>();
/** full 為正式規格的完整尺寸（量測記憶體峰值用），預設為半尺寸以縮短準備時間 */ let SIZE = 0.5; export const fullSize = (v: boolean) => { SIZE = v ? 1 : 0.5; }; const cache = new Map<string, string>();
/* 以半解析度繪製並快取，縮短準備時間；比例與切格方式和正式規格相同 */
const draw = async (q: AssetSpec) => {
  const a = { ...q, w: q.w * SIZE, h: q.h * SIZE }, id = `${q.key}:${q.w}:${SIZE}`, hit = cache.get(id); if (hit) return hit;
  const c = a.cols ?? a.frames, r = Math.ceil(a.frames / c), cv = document.createElement('canvas'); cv.width = c * a.w; cv.height = r * a.h; const g = cv.getContext('2d', { willReadFrequently: true })!, R = Math.PI / 180;
  for (let f = 0; f < a.frames; f++) {
    const x = (f % c) * a.w, y = Math.floor(f / c) * a.h, cx = x + a.w * (a.ox ?? 0.5), cy = y + a.h * (a.oy ?? 0.5), pk = f === (a.peak ?? 0), hue = (f / a.frames) * 300, col = `hsl(${hue} 90% 60%)`; g.save(); g.beginPath(); g.rect(x, y, a.w, a.h); g.clip();
    if (a.arc) { const [a0, a1, ry] = a.arc, rr = a.w * 0.4; g.translate(x + a.w / 2, y + a.h / 2); g.scale(1, ry); g.lineWidth = a.w * 0.07; g.strokeStyle = col; g.beginPath(); g.arc(0, 0, rr, a0 * R, a1 * R, a1 < a0); g.stroke(); /* 終點以大白點標示，用來確認揮砍方向 */ g.fillStyle = '#fff'; g.beginPath(); g.arc(Math.cos(a1 * R) * rr, Math.sin(a1 * R) * rr, a.w * 0.06, 0, 7); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); }
    else { g.globalAlpha = 0.5; g.fillStyle = col; g.beginPath(); g.ellipse(x + a.w / 2, y + a.h / 2, a.w * 0.36, a.h * 0.36, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, a.h * 0.05); g.beginPath(); g.moveTo(x + a.w * 0.2, y + a.h / 2); g.lineTo(x + a.w * 0.8, y + a.h / 2); g.lineTo(x + a.w * 0.68, y + a.h * 0.38); g.stroke(); }
    if (pk) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(x + 3, y + 3, a.w - 6, a.h - 6); } g.fillStyle = '#ff0'; g.fillRect(cx - 3, cy - 3, 6, 6); g.fillStyle = '#fff'; g.font = `bold ${Math.max(12, a.h * 0.2)}px sans-serif`; g.fillText(String(f + 1), x + 8, y + a.h * 0.22); g.restore();
  }
  return new Promise<string>((ok) => cv.toBlob((b) => { const u = URL.createObjectURL(b!); cache.set(id, u); ok(u); }, 'image/webp', 0.8));
};
export type Fault = 'ok' | 'missing' | 'broken' | 'size';
/** 以替身暫代所有特效圖；fault 可指定部分 ID 為解碼失敗或尺寸錯誤 */
export async function useDoubles(fault: Record<string, Fault> = {}) { clearDoubles(); await Promise.all(CATALOG.map(async (a) => { if (a.type !== 'vfx') return; const P = '/' + a.path; kept.set(P, { a: artFiles[P], h: halfFiles[P] }); halfFiles[P] = null; delete artFiles[P]; const k = fault[a.key] ?? 'ok'; if (k === 'missing') return; const u = k === 'broken' ? 'data:image/png;base64,AAAA' : await draw(k === 'size' ? { ...a, w: a.w + 31 } : a); if (kept.has(P)) artFiles[P] = u; })); }
export function clearDoubles() { for (const [k, v] of kept) { if (v.a) artFiles[k] = v.a; else delete artFiles[k]; halfFiles[k] = v.h ?? null; } kept.clear(); badArt.clear(); }
