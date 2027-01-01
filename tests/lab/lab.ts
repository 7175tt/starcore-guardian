/* 戰鬥演練場：以正式的 World／Player／GameScene 執行，只從外部改變狀態。由 `npm run lab` 開啟，正式建置的入口只有 index.html，不含此檔 */
import { app } from '../../src/main';
import { noInput, rectOf, type InputState } from '../../src/core/types';
import { LabSession, RushSession } from '../../src/core/Trial';
import { CHARACTERS, CHAR_IDS, type CharId, type Move } from '../../src/data/characters';
import { ENEMIES } from '../../src/data/enemies';
import { settings } from '../../src/systems/settings';
import { BOSSES } from '../../src/data/enemies/bosses';
import { clearDoubles, useDoubles } from './double';
import { badArt, artUrl } from '../../src/art/registry';
import { BY_KEY } from '../../src/art/catalog';
import { DEFS } from '../../src/data/vfx/common';
const scene = app.scene as any, BN = Object.keys(BOSSES);
const o = { char: 'rayne' as CharId, foe: 'lmech', level: 1, n: 1, phase: 0, still: true, hp: true, ep: true, cd: true, tough: true, state: 'none', shield: false, flip: false, box: false, anchor: false, line: false, stats: true, hud: true, minor: true, solo: false, quality: 'high', speed: 1, loop: '', dir: 1, art: 'auto', ids: false };
let held: Partial<InputState> = {}, tap: { i: Partial<InputState>; n: number } | null = null, stepN = 0, wait = 0; const read = app.input.read.bind(app.input); let manual = false;
app.input.read = () => { let i = manual ? noInput() : read(); i = { ...i, ...held }; if (tap) { i = { ...i, ...tap.i }; if (--tap.n <= 0) tap = null; } return i; };
const up = scene.update.bind(scene);
scene.update = (t: number, ms: number) => { const d = manual || o.speed === 0 ? (stepN > 0 ? (stepN--, 1000 / 60 + 0.0001) : 0) : ms * o.speed; before(); up(t, d); after(); };
function before() {
  const w = app.session?.world; if (!w) return; const p = w.player, P = app.session!.profile; if (o.hp) P.hp = p.d.hp; if (o.ep) P.ep = p.d.ep; if (o.cd) p.cds.fill(0); if (o.shield && p.shield <= 0) p.addShield(p.d.hp * 0.4, 7); scene.tier = o.quality; if (w.modal) { w.modal = null; w.queue.length = 0; } w.flipped = o.flip;
  for (const e of w.enemies) { if (o.tough && !e.dead) e.hp = e.maxHp * (e.isBoss ? Math.max(0.02, BOSSES[e.def.kind].phases[(e as any).phase].at - 0.001) : 1); if (o.state === 'weak') e.stun = Math.max(e.stun, 0.2); if (o.state === 'guard' && e.stun <= 0) { e.state = 'guard'; e.t = 0.5; e.dir = e.b.x > p.b.x ? -1 : 1; } if (e.isBoss && o.still && e.state !== 'intro') e.passive = true; }
  if (o.loop && !p.move && !p.charging && ++wait > 24) { wait = 0; act(o.loop); } if (scene.vfx) { scene.vfx.minor = o.minor; } for (const [k, s] of scene.sp) if (o.solo && (k === 'player' || w.enemies.includes(k))) s.setVisible(false); else s.setVisible(true);
}
/** 正式圖來源：auto 依現況、off 強制即時備援、double 用校正圖替身驗證接入 */
export async function artMode(v: string, fault: any = {}) { const k = o.art; o.art = v; const vr = scene.vr; delete vr.art; if (v === 'off') vr.art = () => null; if (v === 'double') await useDoubles(fault); else if (k === 'double') clearDoubles(); scene.unload(); await enter(); }
const tags: any[] = [];
let dbg: any = null;
function after() {
  const w = app.session?.world; document.body.classList.toggle('nohud', !o.hud); if (!w || !scene.under) return; dbg ??= scene.add.graphics().setDepth(60); dbg.clear(); const p = w.player;
  if (o.box) { dbg.lineStyle(1, 0x50ff90, 1); for (const b of [p.b, ...w.enemies.map((e) => e.b)]) { const r = rectOf(b); dbg.strokeRect(r.x, r.y, r.w, r.h); } dbg.lineStyle(1, 0xff5050, 1); for (const s of w.strikes) dbg.strokeRect(s.x, s.y, s.w, s.h); for (const s of w.shots) dbg.strokeCircle(s.x, s.y, s.r); }
  if (o.anchor && scene.vfx) for (const [n, c] of [['tip', 0xffe050], ['base', 0x50d0ff], ['chest', 0xff70d0], ['feet', 0x90ff90]] as const) { const a = scene.vfx.anchor(n); dbg.fillStyle(c, 1).fillCircle(a.x, a.y, 3); }
  scene.vr.trace = o.ids ? (scene.vr.trace ?? []) : scene.vr.trace; if (o.ids) { const use = scene.vr.trace as any[], lack: any[] = []; for (let i = 0; i < scene.vfx.fx.n; i++) { const f = scene.vfx.fx.all[i], a = f.def.art && BY_KEY.get(f.def.art); if (a && f.t >= 0 && !scene.textures.exists(a.key)) lack.push({ id: a.key, x: f.x, y: f.y, t: `缺圖・備援${badArt.has(a.key) ? '（' + badArt.get(a.key) + '）' : ''}`, c: '#ff8080' }); } const L = [...use.map((q) => ({ id: q.id, x: q.x, y: q.y, t: `格 ${q.frame + 1}／最亮 ${q.peak + 1}・${q.mode}`, c: '#a0ffa0' })), ...lack]; for (const q of use) dbg.lineStyle(2, 0xffff40, 1).lineBetween(q.x, q.y, q.x + Math.cos(q.rot) * 46, q.y + Math.sin(q.rot) * 46).strokeCircle(q.x, q.y, 4);
    L.forEach((q, i) => { const t = (tags[i] ??= scene.add.text(0, 0, '', { fontSize: '12px', stroke: '#000', strokeThickness: 3 }).setDepth(61)); t.setVisible(true).setText(`${q.id} ${q.t}`).setColor(q.c).setPosition(q.x + 8, q.y - 40 - i * 14); }); for (let i = L.length; i < tags.length; i++) tags[i].setVisible(false); } else for (const t of tags) t.setVisible(false);
  if (o.stats) { const e = document.querySelector('#lab pre'); const f = [...scene.frames].slice(-240).sort((a: number, b: number) => a - b), q = (k: number) => (f[Math.floor(f.length * k)] ?? 0).toFixed(1); if (e) e.textContent = `幀時 中位 ${q(0.5)}　p95 ${q(0.95)}　p99 ${q(0.99)} ms\n` + Object.entries(scene.stats()).map(([k, v]) => `${k} ${v}`).join('　') + `\n特效貼圖 ${vfxMB().toFixed(0)} MB／全部 ${scene.textureMB().toFixed(0)} MB　遺漏 ${[...scene.vr.missing.keys()].join(' ') || '無'}` + (p.move && o.line ? '\n' + line(p.move, p.moveT) : ''); }
}
const vfxMB = () => { let n = 0; for (const k of scene.textures.getTextureKeys()) if (BY_KEY.get(k)?.type === 'vfx') for (const q of scene.textures.get(k).source) n += q.width * q.height * 4; return n / 1048576; };
const line = (m: Move, t: number) => { const N = 30; return Array.from({ length: N }, (_, i) => { const a = (i / N) * m.dur, b = ((i + 1) / N) * m.dur; return t >= a && t < b ? '▼' : m.hits.some((h) => h.t >= a && h.t < b) ? '●' : a < m.cancel ? '─' : '·'; }).join('') + `\n${t.toFixed(3)} / ${m.dur}s　判定 ${m.hits.map((h) => h.t).join(', ')}`; };
/** 觸發招式：一律走正式的出招入口 */
export function act(a: string) { const p = app.session!.world.player; if (o.dir) p.dir = o.dir as 1 | -1; if (/^combo\d/.test(a)) { const i = +a[5]; if (p.def.combo[i]) p.start(p.def.combo[i], a); } else if (a === 'heavy') p.start(p.def.heavy, 'heavy'); else if (a === 'charged') p.start(p.def.charged, 'charged'); else if (a === 'air') { p.b.vy = -620 * p.b.g; p.b.ground = false; p.start(p.def.air, 'air'); } else if (/^skill\d/.test(a)) { p.sel = +a[5]; p.cast(+a[5]); } else if (a === 'dodge') tap = { i: { dash: true }, n: 2 }; else if (a === 'charge') tap = { i: { heavy: true }, n: 55 }; else if (a === 'guard') tap = { i: { guard: true }, n: 40 }; else if (a === 'combo') tap = { i: {}, n: 1 }; }
export async function enter() {
  const boss = BN.includes(o.foe); let s: any; if (boss) s = new RushSession(o.char, 'adventure', [BN.indexOf(o.foe) + 1]); else { s = new LabSession(o.char, 'adventure', o.level); s.opt = { kind: o.foe, n: o.n, still: o.still, hp: o.hp, ep: o.ep, cd: o.cd }; s.spawn(); }
  await app.play(s); const w = s.world; w.modal = null; w.queue.length = 0; w.def = { ...w.def, triggers: [] }; if (!boss) { w.def.zones = [{ x0: 0, x1: 9999, kind: 'flip' }] as any; w.player.b.x = 14.5 * 48; w.enemies.forEach((e: any, i: number) => (e.b.x = e.b.px = w.player.b.x + 95 + i * 80)); }
  else { const a = w.def.arenas.find((q: any) => q.boss); w.player.b.x = (a.x0 + 9) * 48; w.player.b.y = (a.y - 0) * 48; }
}
export const boss = () => app.session!.world.boss as any;
export function phase(i: number) { const b = boss(); if (!b) return; b.skipIntro(); b.t = 0; b.hp = b.maxHp * b.bd.phases[i].at; if (i) b.enter(i); else b.phase = 0; }
export function foeAct(id: string) { const w = app.session!.world, e = w.boss ?? w.enemies.find((q) => !q.dead); if (!e) return; const a = e.def.attacks.find((q) => q.id === id) ?? e.def.attacks[0]; e.passive = false; if (e.state === 'intro') { e.t = 0; e.state = 'approach'; } if (e.cur) e.cancel(); e.begin(a); }
/** 手動逐格：回傳前已完成模擬與繪製 */
export const manualMode = (v: boolean) => { manual = v; if (v) app.game.loop.stop(); else app.game.loop.wake(); }; let T = performance.now();
export const step = (n = 1) => { for (let i = 0; i < n; i++) { stepN = 1; T += 1000 / 60; /* 只推進場景，拍照時才真正渲染 */ scene.update(T, 1000 / 60); /* 更新可見範圍：畫面外的物件會被略過 */ scene.cameras.main.preRender(); } };
export const snap = (cw: number, ch: number, follow = true, k = 1) => { stepN = 0; app.game.step(T, 0); const c = app.game.canvas, cam = scene.cameras.main, p = app.session!.world.player, z = cam.zoom; const sx = follow ? (p.b.x - cam.worldView.x) * z : c.width / 2, sy = follow ? (p.b.y - 60 - cam.worldView.y) * z : c.height / 2; const q = document.createElement('canvas'); q.width = cw; q.height = ch; const s = 1 / k; q.getContext('2d')!.drawImage(c, sx - (cw * s) / 2, sy - (ch * s) / 2, cw * s, ch * s, 0, 0, cw, ch); return q.toDataURL('image/jpeg', 0.9); };
/** 以指定對象為中心截圖（縮小顯示，供守衛等大型對象使用） */
export const snapAt = (e: any, cw: number, ch: number) => { stepN = 0; app.game.step(T, 0); const c = app.game.canvas, v = scene.cameras.main.worldView, z = scene.cameras.main.zoom, K = 1.2, q = document.createElement('canvas'); q.width = cw; q.height = ch; q.getContext('2d')!.drawImage(c, (e.b.x - v.x) * z - (cw * K) / 2, (e.b.y - e.b.h / 2 - v.y) * z - (ch * K) / 2, cw * K, ch * K, 0, 0, cw, ch); return q.toDataURL('image/jpeg', 0.9); };
const hold = (h: Partial<InputState>) => (held = h);
Object.assign(window, { lab: { o, act, enter, phase, boss, foeAct, step, snap, snapAt, settings, manualMode, hold, artMode, artUrl, DEFS, BY_KEY, badArt, vfxMB, app, scene, press: (i: any, n = 2) => (tap = { i, n }), CHARACTERS, BOSSES, ENEMIES } });
// ---------- 面板 ----------
const P = document.getElementById('lab')!, el = (t: string, a: any = {}, ...c: any[]) => { const e = Object.assign(document.createElement(t), a); e.append(...c); return e; };
const sel = (k: keyof typeof o, v: [string, string][], f?: () => void) => { const s = el('select', { onchange: () => { (o as any)[k] = typeof o[k] === 'number' ? +s.value : s.value; f?.(); } }); for (const [a, b] of v) s.append(el('option', { value: a, textContent: b })); s.value = String(o[k]); return s; };
const chk = (k: keyof typeof o, n: string, f?: () => void) => { const i = el('input', { type: 'checkbox', checked: !!o[k], onchange: () => { (o as any)[k] = i.checked; f?.(); } }); return el('label', {}, i, ' ' + n); };
const btn = (n: string, f: () => void) => el('button', { textContent: n, onclick: (e: any) => { f(); e.target.blur(); } });
const go = () => void enter();
P.append(el('pre'), el('h4', { textContent: '場景' }), sel('char', CHAR_IDS.map((c) => [c, CHARACTERS[c].name]), go), sel('foe', [...Object.entries(ENEMIES), ...Object.entries(BOSSES)].map(([k, e]) => [k, e.name]), go), sel('level', Array.from({ length: 8 }, (_, i) => [String(i + 1), `背景：第 ${i + 1} 關`]), go), sel('n', [1, 3, 6, 10].map((n) => [String(n), `敵人數 ${n}`]), go), el('div', { className: 'r' }, ...[0, 1, 2, 3].map((i) => btn('階段' + (i + 1), () => phase(i)))),
  el('h4', { textContent: '出招' }), el('div', { className: 'r' }, ...['combo0', 'combo1', 'combo2', 'combo3', 'heavy', 'charge', 'charged', 'air', 'skill0', 'skill1', 'skill2', 'skill3', 'dodge', 'guard'].map((a) => btn(a, () => act(a)))), sel('loop', [['', '不重複'], ...['combo0', 'combo1', 'combo2', 'heavy', 'charged', 'skill0', 'skill1', 'skill2', 'skill3'].map((a) => [a, '重複 ' + a] as [string, string])]), btn('左右轉向', () => (o.dir *= -1)), btn('敵人出招（輪流）', (() => { let i = 0; return () => { const w = app.session!.world, e = w.boss ?? w.enemies[0]; foeAct(e.def.attacks[i++ % e.def.attacks.length].id); }; })()),
  el('h4', { textContent: '時間' }), el('div', { className: 'r' }, ...[1, 0.5, 0.25, 0].map((v) => btn(v ? v + '×' : '暫停', () => (o.speed = v))), btn('▶ 一格', () => { o.speed = 0; stepN = 1; })), el('h4', { textContent: '狀態' }), sel('state', [['none', '敵人：正常'], ['weak', '敵人：弱點外露'], ['guard', '敵人：架盾']]), chk('still', '敵人靜止', go), chk('tough', '敵人不死'), chk('hp', '無限生命'), chk('ep', '無限能量'), chk('cd', '無冷卻'), chk('shield', '持續護盾'), chk('flip', '重力反轉'),
  el('h4', { textContent: '顯示' }), sel('quality', [['high', '高畫質'], ['mid', '中畫質'], ['low', '低畫質']]), sel('art', [['auto', '特效圖：依現況'], ['off', '特效圖：強制備援'], ['double', '特效圖：校正替身']], () => void artMode(o.art)), chk('ids', '標示使用中的資源、影格與方向'), chk('box', '碰撞框'), chk('anchor', '武器掛點'), chk('line', '判定時間軸'), chk('hud', '顯示 HUD'), chk('minor', '次要特效'), chk('solo', '只看特效'), chk('stats', '效能統計'));
addEventListener('keydown', (e) => { if (e.key === 'F2') P.classList.toggle('off'); }); void (app as any).ready.then(() => { if (!new URLSearchParams(location.search).has('auto')) go(); (window as any).labReady = true; });
