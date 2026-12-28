import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import sharp from 'sharp';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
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
/** 一般建置輸出 dist/；--mode single 將程式與圖檔全部內嵌為單一 HTML */
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return { base: './', plugins: [webp(single), ...(single ? [viteSingleFile()] : [])], build: { outDir: single ? 'dist-single' : 'dist', target: 'es2020', assetsInlineLimit: single ? 1e9 : 0, chunkSizeWarningLimit: 2500, rollupOptions: single ? {} : { output: { manualChunks: { phaser: ['phaser'] } } } } };
});
