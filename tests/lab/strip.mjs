/* 連續影格拍攝：node tests/lab/strip.mjs <輸出資料夾> <角色,角色> <招式,招式> [every=2] [關卡] [敵人]
   每招輸出一張 PNG：由左至右為連續的模擬影格（1 格＝1/60 秒）。需要已安裝 playwright 與 chromium */
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { mkdirSync, writeFileSync } from 'node:fs'; import sharp from 'sharp';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/')('playwright'); }
const [out, chars, acts, every = '2', level = '1', foe = 'lmech'] = process.argv.slice(2), port = 7300 + (process.pid % 600); mkdirSync(out, { recursive: true });
const v = spawn('npx', ['vite', '--port', String(port), '--strictPort'], { stdio: 'ignore', detached: true }); const url = `http://localhost:${port}/tests/lab/index.html?auto`;
for (let i = 0; i < 80; i++) { try { if ((await fetch(url)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
const b = await pw.chromium.launch(); try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(url); await p.waitForFunction(() => window.labReady);
  for (const c of chars.split(',')) { await p.evaluate(async ([c, l, f]) => { const L = window.lab; L.manualMode(false); Object.assign(L.o, { char: c, level: +l, foe: f, hud: false }); await L.enter(); L.manualMode(true); L.step(20); }, [c, level, foe]);
    for (const a of acts.split(',')) { const W = 300, H = 240, r = await p.evaluate(([a, ev, W, H]) => { const L = window.lab, w = L.app.session.world, P = w.player; L.step(70); w.shots.length = 0; P.b.x = P.b.px = 14.5 * 48; P.b.vx = 0; w.enemies.forEach((e, i) => { e.b.x = e.b.px = P.b.x + (/kairo|nova/.test(P.def.id) ? 190 : 95) + i * 80; e.b.vx = 0; }); P.stop = 0; L.step(12); const C = P.def, m = a.startsWith('combo') ? C.combo[+a[5]] : a.startsWith('skill') ? C.skills[+a[5]].move : C[a]; if (!m) return []; const n = Math.ceil((m.dur * 60 + 14) / ev), o = []; L.act(a); for (let i = 0; i < n; i++) { L.step(ev); o.push({ d: L.snap(W, H), t: P.move ? P.moveT.toFixed(2) : '', s: w.stop }); } return o; }, [a, +every, W, H]);
      if (!r.length) continue; const cols = 8, rows = Math.ceil(r.length / cols); await sharp({ create: { width: cols * W, height: rows * H, channels: 3, background: '#000' } }).composite(r.map((q, i) => ({ input: Buffer.from(q.d.split(',')[1], 'base64'), left: (i % cols) * W, top: Math.floor(i / cols) * H }))).png().toFile(`${out}/${c}_${a}.png`); } }
} finally { await b.close(); process.kill(-v.pid); }
