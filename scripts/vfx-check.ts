/* 特效圖的自動檢查：角色配色、尾跡的朝向與對位。產圖後立即檢查，不符就帶著原因重畫 */
import type { AssetSpec } from '../src/art/catalog';
/** 角色招式的主色範圍（色相角度）與佔比下限；依角色設定與介面配色 */
export const HUE: Record<string, { from: number; to: number; name: string; no: string }> = { aria: { from: 285, to: 352, name: '洋紅與粉色', no: '不得出現冰藍、青色、雪花或冰晶' }, nova: { from: 125, to: 190, name: '薄荷綠與青綠', no: '不得出現紫色、洋紅或粉紅' }, kairo: { from: 180, to: 245, name: '冰藍', no: '不得出現橙色、黃色、紅色、紫色或火焰' } };
export const HUE_MIN = 0.6;
/** data 為後製完成的整張圖集（RGBA） */
export function vfxIssues(a: AssetSpec, data: Uint8Array | Buffer, w: number): string[] {
  const bad: string[] = [], q = a.who ? HUE[a.who] : undefined, cols = a.cols ?? a.frames; let all = 0, hit = 0;
  const trail = a.type === 'vfx' && a.ox === 0.9, mid: number[] = []; let left = 0, right = 0;
  for (let f = 0; f < a.frames; f++) { let n = 0, sy = 0; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const i = ((Math.floor(f / cols) * a.h + y) * w + (f % cols) * a.w + x) * 4, al = data[i + 3] / 255; if (al < 0.2) continue; const r = data[i], g = data[i + 1], b = data[i + 2], mx = Math.max(r, g, b), d = mx - Math.min(r, g, b), l = (al * (r + g + b)) / 765; n += l; sy += l * y; if (x < a.w / 2) left += l; else right += l;
      if (d < mx * 0.25 || !d) continue; const h = ((mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360, v = (al * d) / 255; all += v; if (q && h >= q.from && h <= q.to) hit += v; } if (n) mid.push(sy / n / a.h); }
  if (q && all && hit / all < HUE_MIN) bad.push(`配色不符：主色必須是${q.name}，目前只佔 ${Math.round((hit / all) * 100)}%`);
  if (trail) { if (mid.some((v) => Math.abs(v - 0.5) > 0.12)) bad.push('尾跡各格必須垂直置中，不可上下位移或混入隔壁影格'); if (left > right) bad.push('尾跡前端（最亮處）必須在右側，尾端向左漸淡'); }
  return bad;
}
