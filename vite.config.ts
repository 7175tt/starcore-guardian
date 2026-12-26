import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
/** 一般建置輸出 dist/；--mode single 將程式與圖檔全部內嵌為單一 HTML */
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return { base: './', plugins: single ? [viteSingleFile()] : [], build: { outDir: single ? 'dist-single' : 'dist', target: 'es2020', assetsInlineLimit: single ? 1e9 : 0, chunkSizeWarningLimit: 2500, rollupOptions: single ? {} : { output: { manualChunks: { phaser: ['phaser'] } } } } };
});
