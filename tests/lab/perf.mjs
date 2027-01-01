/* 效能量測：node tests/lab/perf.mjs [關卡,..] [high,mid,low]　每組連續戰鬥 8 秒，輸出 JSON 一行。
   數據來自執行環境的瀏覽器；沒有 GPU 時為軟體渲染（renderer 欄會標明），只能比較相對負擔 */
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/')('playwright'); }
const [lv = '1,5,8', tiers = 'high,mid,low'] = process.argv.slice(2), port = 7900 + (process.pid % 90), v = spawn('npx', ['vite', '--port', String(port), '--strictPort'], { stdio: 'ignore', detached: true }), url = `http://localhost:${port}/tests/lab/index.html?auto`;
for (let i = 0; i < 80; i++) { try { if ((await fetch(url)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
const b = await pw.chromium.launch(); try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), cdp = await p.context().newCDPSession(p);
  await p.addInitScript(() => { window.DC = 0; for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) for (const f of ['drawArrays', 'drawElements']) { const o = C.prototype[f]; C.prototype[f] = function (...a) { window.DC++; return o.apply(this, a); }; } });
  await p.goto(url); await p.waitForFunction(() => window.labReady);
  for (const l of lv.split(',')) for (const t of tiers.split(',')) {
    const r = await p.evaluate(async ([l, t]) => { const L = window.lab, s = L.app.scene; Object.assign(L.o, { char: ['nova', 'rayne', 'aria', 'kairo'][l % 4], level: +l, foe: 'lmech', n: 6, still: false, hud: true, quality: t, loop: 'combo0' }); const t0 = performance.now(); await L.enter(); const load = performance.now() - t0; L.app.input.enabled = true; let k = 0; const acts = ['combo0', 'skill0', 'combo1', 'skill1', 'heavy', 'skill2', 'skill3', 'charged'], id = setInterval(() => L.act(acts[k++ % acts.length]), 700);
      await new Promise((q) => setTimeout(q, 1000)); const F = [], C = []; let last = performance.now(), dc = window.DC, pk = { parts: 0, fx: 0, trails: 0 }; await new Promise((done) => { const end = last + 7000, f = (now) => { F.push(now - last); last = now; C.push(window.DC - dc); dc = window.DC; const q = s.stats(); for (const a in pk) pk[a] = Math.max(pk[a], q[a]); now < end ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); clearInterval(id);
      F.sort((a, b) => a - b); const at = (q) => +F[Math.floor((F.length - 1) * q)].toFixed(1), worst = F.slice(-Math.max(1, Math.ceil(F.length * 0.01))), avg = F.reduce((a, b) => a + b, 0) / F.length; let tex = 0; for (const x of Object.values(s.textures.list)) for (const q of x.source) tex += q.width * q.height * 4; C.sort((a, b) => a - b);
      const g = L.app.game.renderer.gl, e = g?.getExtension('WEBGL_debug_renderer_info'); return { 關卡: +l, 畫質: t, 平均FPS: +(1000 / avg).toFixed(1), 最低1pct_FPS: +(1000 / (worst.reduce((a, b) => a + b, 0) / worst.length)).toFixed(1), 中位ms: at(0.5), p95ms: at(0.95), p99ms: at(0.99), 繪製呼叫中位: C[C.length >> 1], 繪製呼叫最大: C.at(-1), 粒子峰值: pk.parts, 特效峰值: pk.fx, 拖尾峰值: pk.trails, 貼圖估算MB: Math.round(tex / 1e6), 載入ms: Math.round(load), renderer: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'canvas' }; }, [l, t]);
    r.JS記憶體MB = +((await cdp.send('Runtime.getHeapUsage')).usedSize / 1e6).toFixed(1); console.log(JSON.stringify(r)); }
} finally { await b.close(); process.kill(-v.pid); }
