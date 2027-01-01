import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, relative, resolve } from 'node:path';
import sharp from 'sharp';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { CATALOG } from './src/art/catalog';
/** 建置時將 assets/ 的 PNG 轉為 WebP（原檔不變）。結果依內容雜湊快取於 node_modules/.cache */
function webp(single: boolean): Plugin {
  const dir = resolve('node_modules/.cache/starcore-webp');
  return {
    name: 'starcore-webp', apply: 'build', enforce: 'pre',
    async load(id) {
      const [file, q] = id.split('?'); if (q !== 'url' || !/\/assets\/.*\.png$/.test(file)) return null;
      const src = readFileSync(file), out = resolve(dir, createHash('sha1').update('v1q88').update(src).digest('hex') + '.webp'); let buf: Buffer;
      if (existsSync(out)) buf = readFileSync(out); else { buf = await sharp(src).webp({ quality: 88, alphaQuality: 100, effort: 5 }).toBuffer(); mkdirSync(dir, { recursive: true }); writeFileSync(out, buf); }
      if (single) return `export default "data:image/webp;base64,${buf.toString('base64')}"`;
      const ref = this.emitFile({ type: 'asset', name: basename(file, '.png') + '.webp', source: buf }); return `export default import.meta.ROLLUP_FILE_URL_${ref}`;
    },
  };
}
/** 需要半解析度版本的圖：中、低畫質會縮小的特效圖集、角色、敵人、守衛與背景 */
const HALF = new Set(CATALOG.filter((a) => a.type === 'vfx' || a.type === 'sheet' || a.type === 'bg').flatMap((a) => [a.path, a.path.replace(/\.png$/, '.webp')]));
/** 半解析度 WebP：手機直接下載與解碼小圖，不必先解開原圖。原檔不變；單檔版不內嵌，避免檔案再變大 */
function half(single: boolean): Plugin {
  const dir = resolve('node_modules/.cache/starcore-webp'); let serve = false;
  const make = async (file: string) => { const src = readFileSync(file), out = resolve(dir, createHash('sha1').update('half1q88').update(src).digest('hex') + '.webp'); if (existsSync(out)) return readFileSync(out); const m = await sharp(src).metadata(), buf = await sharp(src).resize(Math.round(m.width! / 2), Math.round(m.height! / 2), { fit: 'fill', kernel: 'cubic' }).webp({ quality: 88, alphaQuality: 100, effort: 5 }).toBuffer(); mkdirSync(dir, { recursive: true }); writeFileSync(out, buf); return buf; };
  return {
    name: 'starcore-half', enforce: 'pre', configResolved(c) { serve = c.command === 'serve'; },
    async load(id) { const [file, q] = id.split('?'); if (q !== 'half') return null; const p = relative(process.cwd(), file).replace(/\\/g, '/'); if (single || !HALF.has(p)) return 'export default null'; if (serve) return `export default "/@half/${p}"`; const ref = this.emitFile({ type: 'asset', name: basename(file).replace(/\.\w+$/, '') + '-half.webp', source: await make(file) }); return `export default import.meta.ROLLUP_FILE_URL_${ref}`; },
    configureServer(s) { s.middlewares.use('/@half/', (q, r, next) => { const p = decodeURIComponent((q.url ?? '').split('?')[0]).replace(/^\/+/, ''); if (!HALF.has(p) || !existsSync(p)) return next(); make(p).then((b) => { r.setHeader('content-type', 'image/webp'); r.end(b); }, next); }); },
  };
}
/** 一般建置輸出 dist/；--mode single 將程式與圖檔全部內嵌為單一 HTML */
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return { base: './', plugins: [half(single), webp(single), ...(single ? [viteSingleFile()] : [])], build: { outDir: single ? 'dist-single' : 'dist', target: 'es2020', assetsInlineLimit: single ? 1e9 : 0, chunkSizeWarningLimit: 2500, rollupOptions: single ? {} : { output: { manualChunks: { phaser: ['phaser'] } } } } };
});
