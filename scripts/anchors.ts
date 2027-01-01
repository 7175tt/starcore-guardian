/* 量測主角動作圖每格的武器位置，寫入 src/art/anchors.json（不改動圖檔）。座標為單格內的比例（0–1，朝右）：
   t 武器尖端／槍口、b 握柄側、o 副手武器尖端（雙刃）、x 該格原圖已畫有槍口火光 */
import { existsSync, writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import sharp from 'sharp'; import { CATALOG } from '../src/art/catalog';
const ROOT = resolve(import.meta.dirname, '..'), r3 = (v: number) => Math.round(v * 1000) / 1000;
const GLOW: Record<string, (r: number, g: number, b: number) => boolean> = { rayne: (r, g, b) => r > 190 && r - b > 95 && g > 70, aria: (r, g, b) => r > 150 && b > 120 && r - g > 90 };
export async function anchors() {
  const out: Record<string, { t: number[][]; b: number[][]; o?: number[][]; x?: number[] }> = {};
  for (const a of CATALOG) { const who = a.key.split('_')[0], f = resolve(ROOT, a.path); if (a.type !== 'sheet' || !['rayne', 'aria', 'kairo', 'nova'].includes(who) || !existsSync(f)) continue; const { data, info } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), S = a.w; const e = (out[a.key] = { t: [], b: [], ...(who === 'aria' ? { o: [] } : {}), ...(GLOW[who] ? {} : { x: [] }) }) as any;
    for (let i = 0; i < a.frames; i++) {
      const px = (x: number, y: number) => { const q = (y * info.width + i * S + x) * 4; return [data[q], data[q + 1], data[q + 2], data[q + 3]]; }; let sx = 0, sy = 0, n = 0, top = S, bot = 0; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const [r, g, b, al] = px(x, y); if (al < 120 || Math.max(r, g, b) > 200) continue; sx += x; sy += y; n++; top = Math.min(top, y); bot = Math.max(bot, y); } const cx = sx / n, cy = sy / n;
      if (GLOW[who]) { // 發光刃：尋找細長的發光區塊，取離身體最遠的一端
        const on = new Uint8Array(S * S), id = new Int32Array(S * S), L: number[][] = []; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const [r, g, b, al] = px(x, y); if (al > 120 && GLOW[who](r, g, b)) on[y * S + x] = 1; }
        for (let s = 0; s < on.length; s++) if (on[s] && !id[s]) { const q = [s]; id[s] = L.length + 1; for (let k = 0; k < q.length; k++) { const x = q[k] % S, y = (q[k] - x) / S; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy, v = Y * S + X; if (X >= 0 && Y >= 0 && X < S && Y < S && on[v] && !id[v]) { id[v] = L.length + 1; q.push(v); } } } L.push(q); }
        const ends = L.filter((q) => q.length > (who === 'rayne' ? 120 : 14)).map((q) => { let far = q[0], fd = -1, near = q[0], nd = 1e9; for (const v of q) { const x = v % S, y = (v - x) / S, d = Math.hypot(x - cx, y - cy); if (d > fd) { fd = d; far = v; } if (d < nd) { nd = d; near = v; } } return { far, near, fd, n: q.length, front: far % S > cx }; }).sort((p, q) => (who === 'rayne' ? q.n - p.n : +q.front - +p.front || q.fd - p.fd)); const P = (v: number) => [r3((v % S) / S), r3(Math.floor(v / S) / S)];
        const m = ends[0], back = ends.find((q) => !q.front); e.t.push(m ? P(m.far) : [r3(cx / S + 0.12), r3(cy / S)]); e.b.push(m ? P(m.near) : [r3(cx / S), r3(cy / S)]); if (e.o) e.o.push(back ? P(back.far) : e.t[i]);
      } else { // 槍械：上半身最前方的深色像素；之外的亮區為原圖已畫的火光
        const lim = top + (bot - top) * 0.66; let mx = 0; for (let x = S - 1; x > cx && !mx; x--) { let c = 0; for (let y = top; y < lim; y++) { const [r, g, b, al] = px(x, y); if (al > 150 && Math.max(r, g, b) < 190 && g - r < 34 && b - r < 46) c++; } if (c >= 2) mx = x; } let ys = 0, k = 0; for (let x = mx - 3; x <= mx; x++) for (let y = top; y < lim; y++) { const [, , , al] = px(x, y); if (al > 150) { ys += y; k++; } } let glow = 0; for (let y = top; y < lim; y++) for (let x = mx - 6; x < S; x++) { const [r, g, b, al] = px(x, y); if (al > 120 && Math.max(r, g, b) > 215) glow++; }
        e.t.push([r3(mx / S), r3(k ? ys / k / S : cy / S)]); e.b.push([r3(cx / S), r3((top + (bot - top) * 0.32) / S)]); e.x.push(glow > 24 ? 1 : 0);
      }
    } }
  writeFileSync(resolve(ROOT, 'src/art/anchors.json'), '{\n' + Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n'); console.log(`武器掛點已更新：${Object.keys(out).length} 張`);
}
if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) await anchors();
