/* 打包交付物到 release/：網站版 zip、單檔 HTML、原始碼 zip（以 git HEAD 為準）。先執行 npm run build && npm run build:single */
import { execFileSync } from 'node:child_process'; import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
const v = JSON.parse(readFileSync('package.json', 'utf8')).version; for (const f of ['dist/index.html', 'dist-single/index.html']) if (!existsSync(f)) { console.error('缺少 ' + f); process.exit(1); } mkdirSync('release', { recursive: true });
const n = (s) => `release/starcore-guardian-${v}${s}`; execFileSync('git', ['archive', '--format=zip', '--prefix=starcore-guardian/', '-o', n('-source.zip'), 'HEAD']); execFileSync('python3', ['-c', 'import shutil,sys; shutil.make_archive(sys.argv[1], "zip", "dist")', n('-web')]); copyFileSync('dist-single/index.html', n('.html'));
for (const f of [n('-source.zip'), n('-web.zip'), n('.html')]) console.log(f, (statSync(f).size / 1e6).toFixed(2) + ' MB');
