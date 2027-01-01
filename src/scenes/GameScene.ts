import Phaser from 'phaser';
import { DT, LOW_HP, T, TILE, VIEW_H } from '../config/constants';
import { BY_KEY, FOOT, THEMES } from '../art/catalog';
import fitData from '../art/fit.json';
import hold from '../art/hold.json';
import { artBase, artUrl, preload, source } from '../art/registry';
import { CHAR_VFX } from '../data/vfx';
import { hex } from '../utils/color';
import { FEEL, type FeelKind } from '../data/feedback';
import { VfxManager } from '../vfx/VfxManager';
import { VfxRenderer } from '../vfx/VfxRenderer';
import { frameAt } from '../vfx/VfxTimeline';
import { band, bolt, soft, tri } from '../vfx/VfxDraw';
import { PAL } from '../data/vfx/common';
import { DamageText } from './DamageText';
import { NOW, SIGN, type Sign } from '../data/threats';
import { edgePoint, edgeThreats } from '../systems/threat';
import { SCENERY, type LayerCfg } from '../data/parallax';
import { motes, streak, visible } from '../systems/scenery';
import { CameraRig } from '../systems/camera';
import { TIERS, type Tier } from '../data/quality';
import type { Session } from '../core/Session';
import { PROP_ART, type LevelDef } from '../data/levels/schema';
import type { PropState, World } from '../core/World';
import type { GameEvent } from '../core/types';
import type { Enemy } from '../entities/enemies/Enemy';
import { dustOf } from '../vfx/EnvironmentEffects';
import { Boss, Omega } from '../entities/bosses/Boss';
import { ENEMIES } from '../data/enemies';
import { BOSSES } from '../data/enemies/bosses';
import { solidTile } from '../systems/physics';
import { settings } from '../systems/settings';
import { audio } from '../audio/AudioManager';
import type { InputManager } from '../input/InputManager';
import { clamp, lerp } from '../utils/math';

const HOLD = new Set<string>(hold);
const FIT = fitData as Record<string, { k: number; f: number[]; x?: number[]; c?: number } | undefined>;
type Img = Phaser.GameObjects.Image;
const SKIN: Record<string, number> = { default: 0xffffff }; const HEAD = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
/** 世界渲染：只讀取模擬狀態並消費事件，不改變任何遊戲規則 */
export class GameScene extends Phaser.Scene {
  session: Session | null = null; input2!: InputManager; paused = true; onFrame: (dt: number) => void = () => {}; onEvent: (e: GameEvent) => void = () => {}; onReady: () => void = () => {};
  private acc = 0; private w: World | null = null; private map: Phaser.Tilemaps.Tilemap | null = null; private layer!: Phaser.Tilemaps.TilemapLayer; private bg: Phaser.GameObjects.TileSprite[] = []; private sp = new Map<any, Img>(); private live = new Set<any>(); private back!: Phaser.GameObjects.Graphics; private mid0!: Phaser.GameObjects.Graphics; private dust!: Phaser.GameObjects.Graphics; private foreK = 1; private under!: Phaser.GameObjects.Graphics; private over!: Phaser.GameObjects.Graphics; private add2!: Phaser.GameObjects.Graphics;
  readonly vfx = new VfxManager(); private vr!: VfxRenderer; private nums = new DamageText(this); private overlays = new Map<number, Img>(); private kick = { x: 0, y: 0, t: 9, d: 0.2 }; private air = { vy: 0, ground: true }; private shake = 0; private flash = 0; private flashC = 0xffffff; readonly rig = new CameraRig(); private ghosts: { o: Img; t: number }[] = []; private phaseSeen = -1; private stepT = 0; private rt = 0; private vig!: Img; private levelKeys = new Set<string>(); private markers = new Map<any, Phaser.GameObjects.Text>(); private chargeSfx = false; private z0 = 1; private punch = 0; private squash = new Map<number, { t: number; a: number; d: number }>(); private stride = 0; tier: Tier = 'high'; /** 近期影格時間（毫秒），供自動畫質與效能量測 */ frames: number[] = [];
  constructor() { super('game'); }
  /** 縮放為標準高度時的可見寬度 */ get viewW() { return this.scale.width / this.z0; }
  private get aspect() { return this.scale.width / this.scale.height; }
  private get q() { return TIERS[this.tier]; }
  private get flashK() { return [0, 0.18, 0.6][settings.flash]; }
  create() {
    this.back = this.add.graphics().setDepth(-9.5).setScrollFactor(0); this.mid0 = this.add.graphics().setDepth(-8.5).setScrollFactor(0); this.dust = this.add.graphics().setDepth(3).setScrollFactor(0);
    this.under = this.add.graphics().setDepth(4); this.over = this.add.graphics().setDepth(30); this.add2 = this.add.graphics().setDepth(28).setBlendMode(Phaser.BlendModes.ADD);
    const c = document.createElement('canvas'); c.width = 256; c.height = 144; const x = c.getContext('2d')!; const g = x.createRadialGradient(128, 72, 50, 128, 72, 150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,8,.62)'); x.fillStyle = g; x.fillRect(0, 0, 256, 144); this.textures.addCanvas('vignette', c); this.vig = this.add.image(0, 0, 'vignette').setScrollFactor(0).setDepth(40);
    const q = document.createElement('canvas'); q.width = q.height = 128; const y = q.getContext('2d')!; const r = y.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.3, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); y.fillStyle = r; y.fillRect(0, 0, 128, 128); this.textures.addCanvas('glow', q); this.vr = new VfxRenderer(this, this.vfx); this.fit(); this.scale.on('resize', () => this.fit()); this.onReady();
  }
  fit() { const cam = this.cameras.main, z = (this.z0 = this.scale.height / VIEW_H); cam.setZoom(z); const W = this.scale.width / z; this.vig?.setPosition(this.scale.width / 2, this.scale.height / 2).setDisplaySize(W + 4, VIEW_H + 4); for (const b of this.bg) b.setPosition(this.scale.width / 2, this.scale.height / 2).setSize((W + 80) / b.getData('s'), (VIEW_H + 80) / b.getData('s')); }
  // ---------- 資源 ----------
  private floor = 0x05070c;
  /** 背景圖最下緣的平均色：圖沒有畫到的下方以同色延續，不露出黑邊 */
  private baseTone(k: string) { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(this.textures.get(k).getSourceImage() as CanvasImageSource, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; for (let y = 15; y >= 0; y--) { let r = 0, gr = 0, b = 0, n = 0; for (let x = 0; x < 16; x++) { const i = (y * 16 + x) * 4; if (d[i + 3] < 230) continue; r += d[i]; gr += d[i + 1]; b += d[i + 2]; n++; } if (n >= 12) return ((r / n * 0.6) << 16) | ((gr / n * 0.6) << 8) | (b / n * 0.6); } return 0x05070c; }
  private bases = new Map<string, string>();
  private baseOf(kind: string, alias?: string) { let b = this.bases.get(kind); if (!b) this.bases.set(kind, (b = artBase(kind, alias))); return b; }
  private need(w: { def: LevelDef; profile: { char: string }; lab?: unknown }): string[] {
    const k = new Set<string>(); const pre = (p0: string) => { const p = artBase(p0, (ENEMIES as any)[p0]?.art); for (const q of BY_KEY.keys()) if (q.startsWith(p + '_')) k.add(q); }; pre(w.profile.char); const kinds = new Set<string>([...w.def.spawns.map((s) => s.kind), ...w.def.arenas.flatMap((a) => a.waves.flat().map((s) => s.kind)), ...w.def.props.flatMap((p) => p.foes ?? []), ...(w.lab ? Object.keys(ENEMIES) : [])]); if (w.def.props.some((p) => p.kind === 'camera')) kinds.add('lmech');
    for (const a of w.def.arenas) if (a.boss) kinds.add(a.boss); for (let n = 0; n !== kinds.size; ) { n = kinds.size; for (const q of [...kinds]) for (const at of ((ENEMIES as any)[q] ?? BOSSES[q]).attacks) if (at.type === 'summon' && at.kind) kinds.add(at.kind); }
    for (const q of kinds) { pre(q); if (q === 'omega') { pre('omega2'); pre('omega3'); } } const t = w.def.theme; for (const n of [0, 1, 2]) k.add(`bg_${t}_${n}`); k.add('tiles_' + t);
    k.add('prop_holo'); for (const p of w.def.props) { if (p.kind === 'deco') k.add('prop_' + p.deco); else for (const s of ['', 'On', 'Open']) if (BY_KEY.has('prop_' + p.kind + s)) k.add('prop_' + p.kind + s); } for (const p of ['plat', 'crystal', 'hp', 'ep', 'part', 'drone', 'trap', 'battery']) k.add('prop_' + p); const th = w.def.theme; for (const a of BY_KEY.values()) { if (!a.key.startsWith('fx_') || (a.type === 'vfx' && !artUrl(a))) continue; const o = a.who?.split(',') ?? []; if (!o.length || o.includes(w.profile.char) || o.some((q) => kinds.has(q)) || o.includes(th)) k.add(a.key); } const f3 = BY_KEY.get(`bg_${t}_3`); if (f3 && artUrl(f3)) k.add(f3.key); return [...k];
  }
  async loadWorld(s: Session, progress: (n: number) => void) {
    this.paused = true; this.clearWorld(); this.session = s; const w = s.world, need = this.need(w), set = new Set(need); for (const k of this.levelKeys) if (!set.has(k)) this.textures.remove(k); this.levelKeys = set; let last = performance.now(), done = 0; const todo = need.filter((k) => !this.textures.exists(k)); this.failed = 0;
    // 同時載入數張；圖檔失敗會重試，仍失敗則以佔位圖代替並計數
    const one = async (k: string) => { const src = await source(k, undefined, () => this.failed++), a = BY_KEY.get(k)!; if (this.textures.exists(k)) return; const tex = src instanceof HTMLCanvasElement ? this.textures.addCanvas(k, src)! : this.textures.addImage(k, src)!; if (a.type === 'vfx') { const c = a.cols ?? a.frames, fw = src.width / c, fh = src.height / Math.ceil(a.frames / c); for (let f = 0; f < a.frames; f++) tex.add(f, 0, (f % c) * fw, Math.floor(f / c) * fh, fw, fh); } else if (a.type === 'sheet') { const fw = src.width / a.frames; for (let f = 0; f < a.frames; f++) tex.add(f, 0, f * fw, 0, fw, src.height); } done++; if (performance.now() - last > 24) { progress(done / todo.length); await new Promise((r) => setTimeout(r)); last = performance.now(); } };
    let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < todo.length) await one(todo[i++]); }));
    this.bind(w); progress(1);
  }
  /** 上次載入時改用佔位圖的張數 */ failed = 0;
  /** 預先下載另一關需要、目前尚未載入的正式圖檔 */
  preloadLevel(def: LevelDef, char: string) { void preload(this.need({ def, profile: { char } }).filter((k) => !this.textures.exists(k))); }
  /** 返回主選單時釋放關卡畫面與貼圖 */
  unload() { if (!this.under) return; this.clearWorld(); this.session = null; for (const k of this.levelKeys) this.textures.remove(k); this.levelKeys.clear(); }
  /** 以實際時鐘記錄影格時間：Phaser 的 delta 經過平滑，極慢時會謊報為 60 fps。切換分頁造成的長空檔不計 */
  private wall = 0;
  private clock() { const now = performance.now(), d = now - this.wall; this.wall = now; if (this.paused || d > 1000) return; this.frames.push(d); if (this.frames.length > 600) this.frames.shift(); }
  stats() { return { textures: this.textures.getTextureKeys().length, objects: this.children.length, sprites: this.sp.size, parts: this.vfx.parts.n, fx: this.vfx.fx.n, trails: this.vfx.trails.pool.n, dropped: this.vfx.fx.dropped }; }
  private clearWorld() { for (const o of this.sp.values()) o.destroy(); this.sp.clear(); for (const o of this.markers.values()) o.destroy(); this.markers.clear(); for (const g of this.ghosts) g.o.destroy(); this.ghosts = []; for (const b of this.bg) b.destroy(); this.bg = []; this.map?.destroy(); this.map = null; this.nums.clear(); for (const i of this.overlays.values()) i.destroy(); this.overlays.clear(); this.vfx.clear(); this.vr?.clear(); this.kick.t = 9; this.squash.clear(); this.punch = 0; this.w = null; for (const g of [this.under, this.over, this.add2, this.back, this.mid0, this.dust]) g.clear(); }
  /** 綁定新的世界（換關或重生） */
  bind(w: World) {
    this.clearWorld(); this.w = w; this.vfx.tier = this.tier; this.vr.bind(w); const t = w.def.theme; this.foreK = 1; this.floor = this.baseTone(`bg_${t}_0`); this.cameras.main.setBackgroundColor(this.floor); SCENERY[t].layers.forEach((l) => { if ((l.kind !== 'art' && l.kind !== 'fore') || !l.on) return; const k = `bg_${t}_${l.art}`; if (!BY_KEY.has(k) || !this.textures.exists(k)) return; const h = this.textures.get(k).getSourceImage().height, fore = l.kind === 'fore', s = ((VIEW_H + 80) / h) * (fore ? 1.5 : 1); this.bg.push(this.add.tileSprite(0, 0, 100, 100, k).setScrollFactor(0).setScale(s).setDepth(fore ? 27 : -10 + l.art!).setAlpha(l.alpha).setTint(hex(l.tint)).setData('l', l).setData('s', s)); });
    this.map = this.make.tilemap({ tileWidth: 96, tileHeight: 96, width: w.def.w, height: w.def.h }); const ts = this.map.addTilesetImage('t', 'tiles_' + t, 96, 96)!; this.layer = this.map.createBlankLayer('l', ts)!.setScale(0.5).setDepth(2); for (let y = 0; y < w.def.h; y++) for (let x = 0; x < w.def.w; x++) this.paint(x, y); w.tileDirty.length = 0; this.phaseSeen = w.phase;
    this.fit(); this.rig.reset(w, this.aspect, settings, !w.profile.checkpoint); this.shake = this.flash = 0; this.acc = 0; w.events.length = 0;
  }
  private paint(x: number, y: number) {
    const w = this.w!; if (x < 0 || y < 0 || x >= w.def.w || y >= w.def.h) return; const t = w.tileAt(x, y); let i = -1, al = 1, fl = false; const s = (dx: number, dy: number) => { const q = w.tileAt(x + dx, y + dy); return q === T.SOLID || q === T.BREAK || q === T.CONV_L || q === T.CONV_R || y + dy < 0; };
    switch (t) { case T.SOLID: { const u = s(0, -1), l = s(-1, 0), r = s(1, 0), d = s(0, 1) || y === w.def.h - 1; i = !u ? (!l && r ? 4 : !r && l ? 5 : 1) : !l ? 2 : !r ? 3 : !d ? 6 : 0; break; } case T.ONEWAY: { const l = w.tileAt(x - 1, y) === T.ONEWAY, r = w.tileAt(x + 1, y) === T.ONEWAY; i = l && r ? 8 : l ? 9 : r ? 7 : 8; break; } case T.BREAK: i = 10; break; case T.PHASE_A: i = 11; al = solidTile(t, w.phase) ? 1 : 0.2; break; case T.PHASE_B: i = 12; al = solidTile(t, w.phase) ? 1 : 0.2; break; case T.HAZARD: i = 13; break; case T.CONV_L: i = 14; fl = true; break; case T.CONV_R: i = 14; break; case T.DOOR: i = 15; break; }
    if (i < 0) { this.layer.removeTileAt(x, y); return; } const q = this.layer.putTileAt(i, x, y); q.setAlpha(al); q.flipX = fl;
  }
  // ---------- 主迴圈 ----------
  update(_t: number, ms: number) {
    const w = this.w; if (!w) return; const dt = Math.min(0.1, ms / 1000); this.rt += dt; this.clock();
    if (!this.paused) { this.acc = Math.min(this.acc + dt, DT * 5); while (this.acc >= DT) { this.acc -= DT; w.update(this.input2.read()); if (this.session?.world !== w) return; } } const ev = w.events.splice(0); for (const e of ev) { this.handle(e); this.onEvent(e); }
    if (w.tileDirty.length) { const W = w.def.w; const s = new Set<number>(); for (const i of w.tileDirty) for (const d of [0, 1, -1, W, -W]) s.add(i + d); w.tileDirty.length = 0; for (const i of s) if (i >= 0) this.paint(i % W, Math.floor(i / W)); }
    if (this.phaseSeen !== w.phase) { this.phaseSeen = w.phase; for (let i = 0; i < w.tiles.length; i++) if (w.tiles[i] === T.PHASE_A || w.tiles[i] === T.PHASE_B) this.paint(i % w.def.w, Math.floor(i / w.def.w)); }
    this.camera(dt); const frozen = this.paused || !!w.modal && !(w.modal.type === 'puzzle' && w.modal.live); this.draw(w, frozen ? 0 : dt, w.modal || this.paused || w.stop > 0 ? 1 : this.acc / DT); audio.mood(w.boss && !w.boss.dead ? 1 : w.fightT > 0 ? 0.6 : 0); this.onFrame(dt);
  }
  private camera(dt: number) {
    const w = this.w!, cam = this.cameras.main, sh = this.scale.height, my = w.def.h * TILE; this.rig.update(w, dt, this.aspect, settings);
    this.shake = Math.max(0, this.shake - dt * (12 + this.shake * 3)); this.punch = Math.max(0, this.punch - dt * (0.05 + this.punch * 6)); cam.setZoom((sh / this.rig.h) * (1 + this.punch)); const s = Math.min(14, this.shake) * settings.shake, kq = this.kick, ku = Math.min(1, kq.t / kq.d), kk = ku < 1 ? Math.sin(ku * Math.PI * 2.5 + 0.9) * (1 - ku) * (1 - ku) * settings.shake : 0, T0 = this.rt; /* 平滑噪聲：避免逐格亂跳 */ cam.centerOn(this.rig.x + (Math.sin(T0 * 61) + Math.sin(T0 * 97 + 2)) * 0.5 * s + kq.x * kk, this.rig.y + (Math.sin(T0 * 73 + 1) + Math.sin(T0 * 109)) * 0.5 * s + kq.y * kk);
    // 背景與暗角抵消鏡頭縮放，維持固定的畫面大小
    const m = this.rig.h / VIEW_H; this.vig.setDisplaySize((this.viewW + 4) * m, (VIEW_H + 4) * m); const busy = w.fightT > 0 || !!w.near; this.foreK += ((busy ? 0 : 1) - this.foreK) * Math.min(1, dt * 3); for (const b of this.bg) { const l = b.getData('l') as LayerCfg, q = b.getData('s'); b.setVisible(visible(l, this.tier)).setScale(q * m); b.tilePositionX = (this.rig.x * l.f + (settings.motion ? this.rt * l.drift : 0)) / q; b.tilePositionY = 0; b.y = sh / 2 + (my / 2 - this.rig.y) * l.fy * m; if (l.kind === 'fore') b.setAlpha(l.alpha * this.foreK); } this.ambient(w, m);
  }
  /** 大氣、微粒與偶發光痕。畫在固定於螢幕的圖層上，座標為標準高度 720 的可見範圍 */
  private ambient(w: World, m: number) {
    const S = SCENERY[w.def.theme], W = this.viewW, H = VIEW_H, k = settings.motion ? 1 : 0.4, t = this.rt * k, ox = this.scale.width / 2 - (W / 2) * m, oy = this.scale.height / 2 - (H / 2) * m; for (const g of [this.back, this.mid0, this.dust]) g.clear().setPosition(ox, oy).setScale(m);
    for (const l of S.layers) {
      if (!visible(l, this.tier)) continue; const c = hex(l.tint);
      if (l.kind === 'haze') { const a = l.alpha * (1 - (l.pulse && settings.flash === 2 ? l.pulse.a * (0.5 + 0.5 * Math.sin(t * l.pulse.hz * 6.283)) : 0)); this.back.fillGradientStyle(c, c, c, c, 0, 0, a, a).fillRect(-40, H * 0.35, W + 80, H * 0.65 + 40); }
      else if (l.kind === 'motes') { const g = l.f > 0.6 ? this.dust : this.mid0; for (const q of motes(l.mote!, l.f, l.fy, t, this.rig, W, H, this.q.ambient * (settings.motion ? 1 : 0.5))) { const col = hex(q.c), a = q.a * l.alpha; switch (l.mote!.shape) { case 'ember': g.fillStyle(col, a * 0.3).fillCircle(q.x, q.y, q.r * 2.2); g.fillStyle(col, a).fillCircle(q.x, q.y, q.r * 0.8); break; case 'bit': g.fillStyle(col, a * 0.8).fillTriangle(q.x - q.r, q.y + q.r * 0.6, q.x + q.r, q.y, q.x - q.r * 0.2, q.y - q.r); break; case 'ring': g.lineStyle(1.2, col, a).strokeCircle(q.x, q.y, q.r); break; case 'line': g.lineStyle(1.2, col, a).lineBetween(q.x - q.r * 3, q.y, q.x + q.r * 3, q.y); break; default: g.fillStyle(col, a).fillCircle(q.x, q.y, q.r); } } }
    }
    if (S.streak && settings.motion && this.tier !== 'low') { const q = streak(S.streak, t, W, H); if (q) { const c = hex(S.streak.c), a = q.a * (settings.flash === 2 ? 0.7 : 0.35); this.back.lineStyle(S.streak.w * 3, c, a * 0.25).lineBetween(q.x, q.y, q.x - q.dx * 0.7, q.y - q.dy * 0.7).lineStyle(S.streak.w, c, a).lineBetween(q.x, q.y, q.x - q.dx, q.y - q.dy); } }
  }
  private img(o: any, key: string, depth: number): Img { this.live.add(o); let s = this.sp.get(o); if (!s) { s = this.add.image(0, 0, key).setDepth(depth); this.sp.set(o, s); } if (s.texture.key !== key) s.setTexture(key); return s; }
  private anim(s: Img, key: string, t: number, dur?: number, /** 招式的判定時間與影格對應：傷害發生時必定是命中影格 */ mv?: { hits: number[]; v?: (typeof CHAR_VFX)['rayne'][string] }) { const a = BY_KEY.get(key)!; const n = a.frames, q = artUrl(a) ? FIT[key] : undefined; const f = dur && mv ? frameAt(n, t, dur, mv.hits, mv.v, q?.c) : dur ? clamp(Math.floor((t / dur) * n), 0, n - 1) : a.loop ? Math.floor(t * a.fps!) % n : Math.min(n - 1, Math.floor(t * a.fps!)); s.setTexture(key, f); this.foot = q?.f[f] ?? FOOT; this.mid = q?.x?.[f] ?? 0.5; this.frame = f; s.setScale(((0.5 * (a.nat ?? a.w)) / s.frame.width) * (q?.k ?? 1)); }
  private frame = 0;
  /** 目前影格的腳底比例（正式圖檔依 fit.json 校正） */
  private foot = FOOT; private mid = 0.5;
  private mark(o: any, txt: string, x: number, y: number, c: string, size = 18) { const id = 'm' + (o.id ?? o); this.live.add(id); let t = this.markers.get(id); if (!t) { t = this.add.text(0, 0, '', { fontFamily: HEAD, fontSize: '22px', fontStyle: 'bold', stroke: '#000814', strokeThickness: 5 }).setOrigin(0.5, 1).setDepth(33); this.markers.set(id, t); } if (t.text !== txt) t.setText(txt); if (t.style.color !== c) t.setColor(c); t.setPosition(x, y).setScale(size / 22); }
  private draw(w: World, dt: number, k: number) {
    this.live.clear(); const u = this.under.clear(), o = this.over.clear(), g = this.add2.clear(), t = this.rt, p = w.player, th = THEMES[w.def.theme], ac = hex(th.colors[2]), v = this.cameras.main.worldView, inV = (x: number, m = 300) => x > v.x - m && x < v.right + m; const pul = 0.5 + 0.5 * Math.sin(t * 9);
    // 場域
    for (const z of w.def.zones) { const x0 = Math.max(z.x0, v.x), x1 = Math.min(z.x1, v.right); if (x1 <= x0) continue; u.fillStyle(z.kind === 'lowg' ? 0x60c8ff : 0x8f7bff, 0.05).fillRect(x0, v.y, x1 - x0, v.height); const d = z.kind === 'flip' && !w.flipped ? 1 : -1; for (let i = 0; i < 26; i++) { const x = ((i * 137.5) % (z.x1 - z.x0)) + z.x0, y = (((i * 91 + t * 40 * d) % 720) + 720) % 720 + v.y; if (x > x0 && x < x1) { if (z.kind === 'flip') u.fillStyle(0xb8a8ff, 0.3).fillTriangle(x - 6, y, x + 6, y, x, y + 10 * d); else u.fillStyle(0xa8e8ff, 0.35).fillCircle(x, y, 2); } } }
    // 移動平台
    for (const m of w.plats) if (inV(m.x, 500)) { const s = this.img(m, 'prop_plat', 5), x = lerp(m.px, m.x, k), y = lerp(m.py, m.y, k); s.setOrigin(0.5, 0).setPosition(x + m.w / 2, y - 2).setDisplaySize(m.w, 24); u.lineStyle(2, ac, 0.18).lineBetween(m.x0 + m.w / 2, m.y0 + 10, m.x1 + m.w / 2, m.y1 + 10); }
    // 陷落預警
    for (const c of w.crumbled) if (c.warn > 0) for (const i of c.tiles) { const x = (i % w.def.w) * TILE, y = Math.floor(i / w.def.w) * TILE; o.fillStyle(0xff5040, 0.25 + 0.35 * pul).fillRect(x, y, TILE, 14); }
    // 雷射
    for (const l of w.def.lasers) if (inV(l.x, 600)) { const on = w.laserOn(l), wn = w.laserWarn(l), x1 = l.x1 ?? l.x; o.fillStyle(0x39424e, 1).fillCircle(l.x, l.y0, 9).fillCircle(x1, l.y1, 9); if (on) { g.lineStyle(14, 0xff3040, 0.28).lineBetween(l.x, l.y0, x1, l.y1); g.lineStyle(5, 0xff8080, 0.95).lineBetween(l.x, l.y0, x1, l.y1); } else if (wn) g.lineStyle(2, 0xffb0a0, 0.3 + pul * 0.5).lineBetween(l.x, l.y0, x1, l.y1); }
    for (const q of w.props) if (inV(q.x)) this.prop(w, q, u, g, o, pul);
    for (const c of w.traps) { this.img(c, 'prop_trap', 6).setOrigin(0.5, 1).setPosition(c.x, c.y).setScale(0.5); g.fillStyle(0x58c0ff, 0.15 + pul * 0.15).fillCircle(c.x, c.y - 10, 26); }
    for (const c of w.pickups) if (inV(c.x)) { const s = this.img(c, 'prop_' + c.kind, 9); s.setPosition(lerp(c.px, c.x, k), lerp(c.py, c.y, k) - 8 + Math.sin(t * 5 + c.id) * 3).setScale(0.5).setAlpha(c.t > 34 && pul > 0.5 ? 0.3 : 1); }
    for (const e of w.enemies) if (inV(e.b.x, 500)) this.enemy(w, e, k, u, g, o, pul); this.player(w, k, dt, g, o, pul);
    // 投射物
    for (const s of w.shots) { const a = 'fx_' + (this.textures.exists('fx_' + s.kind) ? s.kind : s.owner === 'p' ? 'bolt' : 'plasma'), i = this.img(s, a, 22), x = lerp(s.px, s.x, k), y = lerp(s.py, s.y, k) + this.vfx.trails.lift(s.id); if (s.kind === 'bolt' && s.owner === 'p' && s.mv && p.def.id === 'kairo') this.vr.tracer(i, x, y, Math.atan2(s.vy, s.vx), s.r); if (s.wave) i.setOrigin(0.5, 1).setPosition(x, s.y + 24).setFlipX(s.vx < 0).setScale(0.9); else i.setOrigin(0.66, 0.5).setPosition(x, y).setRotation(Math.atan2(s.vy, s.vx)).setScale(clamp(s.r / 13, 0.5, 2)); if (s.owner === 'e') { g.fillStyle(0xff5040, 0.18).fillCircle(x, s.wave ? s.y : y, s.r * 2); o.lineStyle(2, 0xff7060, 0.75).strokeCircle(x, s.wave ? s.y : y, s.r + 3); } }
    // 光束與能量柱
    for (const b of w.beams) { const x2 = b.x + Math.cos(b.ang) * b.len, y2 = b.y + Math.sin(b.ang) * b.len; if (b.warn > 0) { const f = 1 - b.warn / b.warn0; o.lineStyle(b.width * f + 2, 0xff4040, 0.12 + f * 0.12).lineBetween(b.x, b.y, x2, y2); o.lineStyle(2, 0xffc0a0, b.warn < 0.35 ? 0.95 : 0.4).lineBetween(b.x, b.y, x2, y2); } else if (b.life > 0) this.beam(g, b.x, b.y, x2, y2, b.width, Math.min(1, b.life * 8), t); }
    for (const c of w.columns) { if (c.warn > 0) { const f = 1 - c.warn / c.warn0; o.fillStyle(0xff4030, 0.08 + f * 0.17).fillRect(c.x - c.w / 2, v.y, c.w, c.y - v.y); o.lineStyle(2, 0xffb080, 0.7).strokeEllipse(c.x, c.y - 3, c.w, 14).lineBetween(c.x - c.w / 2, v.y, c.x - c.w / 2, c.y).lineBetween(c.x + c.w / 2, v.y, c.x + c.w / 2, c.y); this.mark('col' + c.id, '落', c.x, c.y - 14, '#ffe0c0', 18); o.fillStyle(0xff6040, 0.6).fillEllipse(c.x, c.y - 3, c.w * f, 12 * f); } else { this.beam(g, c.x, v.y - 20, c.x, c.y, c.w * 0.8, 1, t); this.vr.light(c.x, c.y - 10, c.w * 1.6, 0xff8050, 0.5); } }
    for (const f of w.fields) { const r = f.r * (f.warn > 0 ? 1 - f.warn / f.warn0 : 1), a = f.warn > 0 ? 0.08 : 0.16 * Math.min(1, f.life); u.fillStyle(0x58b8ff, a).fillCircle(f.x, f.y, r); u.lineStyle(2, 0xa8dcff, 0.75).strokeCircle(f.x, f.y, f.r); if (f.warn <= 0) for (let i = 0; i < 3; i++) u.lineStyle(1.5, 0xa8dcff, 0.35).strokeCircle(f.x, f.y, f.r * (1 - ((t * 0.4 + i / 3) % 1))); this.mark('fd' + f.id, '緩', f.x, f.y - f.r + 6, '#cfeaff', 16); }
    this.effects(w, dt); this.overlay(w, o, v); if (!w.modal) this.edges(w, o, v);
    for (const [id, s] of this.sp) if (!this.live.has(id)) { s.destroy(); this.sp.delete(id); } for (const [id, s] of this.markers) if (!this.live.has(id)) { s.destroy(); this.markers.delete(id); }
  }
  private overlay(w: World, o: Phaser.GameObjects.Graphics, v: Phaser.Geom.Rectangle) { if (this.flash > 0) { o.fillStyle(this.flashC, this.flash * this.flashK).fillRect(v.x - 20, v.y - 20, v.width + 40, v.height + 40); } if (w.boss instanceof Omega && w.boss.phase === 3) o.fillStyle(0xff2040, 0.05 + (settings.flash < 2 ? 0 : 0.03 * Math.sin(this.rt * 3))).fillRect(v.x - 20, v.y - 20, v.width + 40, v.height + 40); if (settings.lowHp && w.player.p.hp < w.player.d.hp * LOW_HP && !w.player.dead) { const a = 0.12 + (settings.flash < 2 ? 0 : 0.08 * Math.sin(this.rt * 5)); o.fillStyle(0xff2030, a).fillRect(v.x, v.y, v.width, 10).fillRect(v.x, v.bottom - 10, v.width, 10).fillRect(v.x, v.y, 10, v.height).fillRect(v.right - 10, v.y, 10, v.height); } }
  private prop(w: World, q: PropState, u: Phaser.GameObjects.Graphics, g: Phaser.GameObjects.Graphics, o: Phaser.GameObjects.Graphics, pul: number) {
    const d = q.def, done = w.propDone(d); if (q.hidden) return; if (['card', 'supply', 'core'].includes(d.kind) && done) return; const om = w.boss instanceof Omega ? w.boss : null, oc = d.id.startsWith('oc') ? om?.consoles.find((c) => c.id === d.id) : null; let k: string = d.kind;
    if (k === 'deco') k = d.deco!; else if (k === 'chest' && done) k = 'chestOpen'; else if (k === 'checkpoint' && w.profile.checkpoint === d.id) k = 'checkpointOn'; else if (k === 'console' && (d.id.startsWith('oc') ? !oc || oc.done : done)) k = 'consoleOn'; else if (k === 'switch' && done) k = 'switchOn'; else if (k === 'socket' && done) k = 'socketOn'; k = PROP_ART[d.kind] ?? k; if (!BY_KEY.has('prop_' + k)) return;
    const hang = d.kind === 'camera'; const s = this.img(q, 'prop_' + k, d.kind === 'deco' ? 1 : 6).setScale(0.5 * (d.kind === 'deco' ? 1.25 : 1)); s.setOrigin(0.5, hang ? 0.7 : 1).setPosition(q.x, q.y); const lock = !!d.needs && !d.needs.every((f) => w.has(f)); s.setTint(lock ? 0x667080 : d.kind === 'beacon' && !done ? 0xff8a9a : 0xffffff);
    if (d.tall) { const c = d.kind === 'gravity' ? 0x60b0ff : 0xb070ff; u.fillStyle(c, 0.1 + pul * 0.05).fillRect(q.x - 10, q.y - d.tall, 20, d.tall); }
    if (hang) { const seen = q.t > 0, L = 430; o.fillStyle(q.cool > 0 || w.empT > 0 || w.has(d.flag ?? '') ? 0x50ff90 : seen ? 0xff3030 : 0xffc040, 0.12).fillTriangle(q.x, q.y, q.x + Math.cos(q.aim - 0.24) * L, q.y + Math.sin(q.aim - 0.24) * L, q.x + Math.cos(q.aim + 0.24) * L, q.y + Math.sin(q.aim + 0.24) * L); }
    if (d.kind === 'timer' && (w.timed[d.flag!] ?? 0) > 0) { const f = clamp(w.timed[d.flag!] / ((d.time ?? 8) * 1.4), 0, 1); o.lineStyle(5, 0xffb84d, 1).beginPath().arc(q.x, q.y - 84, 14, -1.57, -1.57 + 6.28 * f).strokePath(); }
    if (d.kind === 'hackturret' && q.t > 0) { g.fillStyle(0x5fe08a, 0.25).fillCircle(q.x, q.y - 34, 26); o.lineStyle(4, 0x5fe08a, 1).lineBetween(q.x, q.y - 34, q.x + Math.cos(q.aim) * 34, q.y - 34 + Math.sin(q.aim) * 34); }
    if (w.near === q && !w.modal) { o.lineStyle(2, 0xffe08a, 0.5 + pul * 0.5).strokeEllipse(q.x, q.y - 2, s.displayWidth + 14, 12); } if (oc && !oc.done && om!.shieldUp) this.mark(q.def, '▼ 控制台', q.x, q.y - 84 - pul * 6, '#ffd84d', 17);
  }
  private player(w: World, k: number, dt: number, g: Phaser.GameObjects.Graphics, o: Phaser.GameObjects.Graphics, pul: number) {
    const p = w.player, b = p.b, x = lerp(b.px, b.x, k), y = lerp(b.py, b.y, k), up = b.g === -1, c = hex(p.def.color), s = this.img('player', `${p.def.id}_idle`, 20); let dur: number | undefined; if (p.move && p.anim === p.move.anim) dur = p.move.dur; if (p.anim === 'dodge') dur = 0.24;
    // 步伐依實際位移推進，避免腳步滑動
    const gait = p.anim === 'run' ? 150 : p.anim === 'walk' ? 84 : 0; if (gait) this.stride = (this.stride + (Math.abs(b.vx) * dt * (w.slowT > 0 ? w.slowK : 1)) / gait) % 1; const mv = dur && p.move?.hits.length && p.anim === p.move.anim ? { hits: p.move.hits.map((h) => h.t), v: CHAR_VFX[p.def.id][p.moveKind] } : undefined;
    this.anim(s, `${p.def.id}_${p.anim}`, gait ? (this.stride * BY_KEY.get(`${p.def.id}_${p.anim}`)!.frames) / BY_KEY.get(`${p.def.id}_${p.anim}`)!.fps! : p.animT, dur, mv); const P = this.vfx.pose; P.key = s.texture.key; P.f = this.frame; P.x = x; P.y = up ? y - b.h : y; P.ox = this.mid; P.oy = this.foot; P.size = s.frame.width * s.scaleY; P.dir = p.dir; P.g = up ? -1 : 1; P.h = b.h; this.shadow(w, 'player', x, y, b.h, b.w * 1.5, up); s.setOrigin(p.dir < 0 ? 1 - this.mid : this.mid, up ? 1 - this.foot : this.foot).setPosition(x, up ? y - b.h : y).setFlip(p.dir < 0, up).setAlpha(p.inv > 0.3 && !p.dead && p.hurtT <= 0 && p.dodgeT <= 0 && Math.sin(this.rt * 40) > 0 ? 0.45 : 1); s.setTint(p.hurtT > 0 ? 0xff9090 : w.profile.skin !== 'default' ? 0xffe2a0 : SKIN.default);
    const cy = y - b.h / 2; if (this.q.ghosts && p.dodgeT > 0 && dt > 0 && (this.ghosts.length === 0 || this.ghosts[this.ghosts.length - 1].t > 0.035)) { const h = this.add.image(s.x, s.y, s.texture.key, s.frame.name).setOrigin(s.originX, s.originY).setScale(s.scaleX, s.scaleY).setFlip(s.flipX, s.flipY).setTint(c).setAlpha(0.5).setDepth(19); this.ghosts.push({ o: h, t: 0 }); }
    if (p.charging && p.charge >= 1) { if (!this.chargeSfx) { this.chargeSfx = true; audio.sfx('chargeFull'); } } else if (!p.charging) this.chargeSfx = false;
    if (p.echoT > 0) for (const [n, ago] of [[0, 0.06], [1, 0.13]] as const) { const q = this.vfx.pastPose(ago); if (!q || Math.abs(q.x - x) + Math.abs(q.y - P.y) + Math.abs(q.f - P.f) < 1) continue; const h = this.img('echo' + n, q.key, 19 - n * 0.1); h.setTexture(q.key, q.f).setOrigin(q.dir < 0 ? 1 - q.ox : q.ox, q.g < 0 ? 1 - q.oy : q.oy).setPosition(q.x, q.y).setScale(q.size / h.frame.height).setFlip(q.dir < 0, q.g < 0).setTint(n ? 0xa048ff : 0xff4fa0).setAlpha(n ? 0.26 : 0.42); }
    if (p.droneT > 0) { const h = this.img('drone', 'prop_drone', 21); h.setScale(0.6).setPosition(x - p.dir * 42, cy - 58 + Math.sin(this.rt * 4) * 6).setFlipX(p.dir < 0); } if (p.carrying) this.img('carry', 'prop_battery', 21).setScale(0.5).setPosition(x, y - b.h - 18);
    if (w.near && !w.modal && !p.dead) this.mark('near', `${this.input2.usedTouch ? '✋' : '[' + this.keyLabel() + ']'} ${w.promptOf(w.near)}`, w.near.x, Math.min(w.near.y - 74, w.near.y - (w.near.def.kind === 'exit' ? 134 : 74)), '#ffe9b0', 17);
    if (dt > 0 && p.anim === 'run' && b.ground && (this.stepT += dt) > 0.27) { this.stepT = 0; audio.sfx('step', { x: b.x, mat: w.def.theme }); this.vfx.burst({ k: 'smoke', n: 1, v: 40, l: 0.35, r: 7, c: dustOf(w), up: -14, minor: true }, b.x - p.dir * 10, up ? b.y - b.h + 4 : b.y - 3, -p.dir, P.g); }
    if (b.ground && !this.air.ground && this.air.vy > 520) { const big = Math.min(1.6, this.air.vy / 700); this.vfx.burst({ k: 'smoke', n: Math.round(5 * big), v: 130 * big, l: 0.45, r: 13 * big, c: dustOf(w), spread: 3, up: -16 }, b.x, up ? b.y - b.h + 4 : b.y - 4, 1, P.g); this.vfx.burst({ k: 'debris', n: 3, v: 170, l: 0.4, r: 2.4, c: 0x7c7468, a: -1.57, spread: 1.2, minor: true }, b.x, b.y - 4); audio.sfx('land', { x: b.x, mat: w.def.theme }); } this.air.ground = b.ground; this.air.vy = Math.abs(b.vy);
    for (const h of this.ghosts) { h.t += dt; h.o.setAlpha(Math.max(0, 0.5 - h.t * 2)); if (h.t > 0.25) h.o.destroy(); } this.ghosts = this.ghosts.filter((h) => h.t <= 0.25);
  }
  keyLabel: () => string = () => 'E';
  private enemy(w: World, e: Enemy, k: number, u: Phaser.GameObjects.Graphics, g: Phaser.GameObjects.Graphics, o: Phaser.GameObjects.Graphics, pul: number) {
    const b = e.b, x = lerp(b.px, b.x, k), y = lerp(b.py, b.y, k), cy = y - b.h / 2, kd = e.def.kind; const om = e instanceof Omega ? e : null; const base = om ? (om.phase === 0 ? 'omega' : om.phase === 1 ? 'omega2' : 'omega3') : this.baseOf(kd, e.def.art); let a = e.anim === 'guard' ? 'idle' : e.anim; if (HOLD.has(`${base}_${a}`) || !BY_KEY.has(`${base}_${a}`)) a = a === 'intro' ? 'idle' : a === 'hurt' ? 'stun' : 'idle'; let dur: number | undefined; if (a === 'windup' && e.cur) dur = e.ad.w0; if (a === 'attack' && e.cur && !['charge', 'leap', 'dive'].includes(e.cur.type)) dur = e.cur.active; if (a === 'intro') dur = (e as Boss).introT;
    const s = this.img(e, `${base}_idle`, e.isBoss ? 14 : 15); this.anim(s, `${base}_${a}`, e.animT, dur); s.setOrigin(e.dir < 0 ? 1 - this.mid : this.mid, this.foot); const sq = this.squash.get(e.id); if (sq) { const v = sq.a * Math.max(0, 1 - sq.t / 0.14) * (e.isBoss ? 0.35 : 1); s.scaleX *= 1 - v; s.scaleY *= 1 + v * 0.7; } s.setPosition(x + (a === 'windup' && dt0(e) ? Math.sin(this.rt * 60) * 1.5 : 0), y).setFlipX(e.dir < 0);
    let al = 1; if (e.cloak > 0 && e.reveal <= 0) al = 0.1 + pul * 0.05; if (e.dead) al = clamp(1 - e.dieT / (e.isBoss ? 5 : 0.85), 0, 1); const bs = e instanceof Boss ? e : null; if (bs?.bd.mechanic === 'phase' && !e.dead) { if (bs.bphase !== w.phase) al = 0.4; this.mark(e, bs.bphase ? '◇ 彼側' : '◆ 此側', x, y - b.h - 34, bs.bphase !== w.phase ? '#a890ff' : '#ffd84d'); } s.setAlpha(al);
    this.shadow(w, e.id, x, y, b.h, b.w * 1.25, false, al); if (e.hitFlash > 0 && settings.flash > 0 && !e.dead) { let h = this.overlays.get(e.id); if (!h) { h = this.add.image(0, 0, s.texture.key).setBlendMode(Phaser.BlendModes.ADD).setDepth(s.depth + 0.1); this.overlays.set(e.id, h); } h.setVisible(true).setTexture(s.texture.key, s.frame.name).setOrigin(s.originX, s.originY).setPosition(s.x, s.y).setScale(s.scaleX, s.scaleY).setFlip(s.flipX, s.flipY).setTint(e.def.mech ? 0xffc890 : 0xe0a0ff).setAlpha((settings.flash === 2 ? 0.75 : 0.35) * al); } else this.overlays.get(e.id)?.setVisible(false); { if (e.def.tint && base !== kd) s.setTint(hex(e.def.tint)); else s.clearTint(); if (e.state === 'windup' && pul > 0.45) s.setTint(0xff9a80); else if (e.emp > 0) s.setTint(0x80c0ff); else if (e.hitFlash > 0) s.setTint(0xffa8a0); }
    if (e.dead) return; const top = y - b.h - (b.h > 100 ? 26 : 14);
    if (e.state === 'windup' && e.cur) this.telegraph(e, u, x, y); if (e.state === 'windup' && e.cur) { const s = SIGN[e.cur.type], r = e.isBoss ? 25 : 18, Y = top - 14 - r; this.badge(o, x, Y, r, s.shape, e.cur.heavy ? 0xff5040 : 0xffd84d, clamp(1 - e.t / (e.ad.w0 || 1), 0, 1), e.t < NOW); this.mark(e, s.icon, x, Y + r * 0.8, '#ffffff', r * 1.15); if (settings.warn === 'full') this.mark('w' + e.id, (e.cur.heavy ? '‼ ' : '') + s.act, x, Y - r - 4, e.cur.heavy ? '#ff9a80' : '#ffe9a0', e.isBoss ? 20 : 16); } else if (e.stun > 0) this.mark(e, '✶ 暈眩 ✶', x, top - 4, '#ffe080', 16); else if (e.exposed) this.mark(e, '◎ 弱點', x, top - 4, '#8affc0', 16);
    if (e.exposed || e.stun > 0) g.fillStyle(0xffe070, 0.1 + pul * 0.12).fillEllipse(x, cy, b.w * 1.3, b.h * 1.2); if (e.state === 'guard' || (e.def.frontArmor && !e.exposed && !e.isBoss && e.stun <= 0 && e.reveal > 0)) o.lineStyle(4, 0x9fdcff, 0.75).lineBetween(x + e.dir * (b.w / 2 + 12), y - b.h, x + e.dir * (b.w / 2 + 18), y - 8);
    if (bs?.bd.mechanic === 'dual') { this.mark('core' + e.id, bs.core ? '● 蒼核：技能有效' : '▲ 赤核：重攻擊有效', x, top - 34, bs.core ? '#6fc4ff' : '#ff8070', 16); g.fillStyle(bs.core ? 0x4fb8ff : 0xff5a4c, 0.35).fillCircle(x, y - b.h * 0.62, 26); }
    if (om) { if (om.shieldUp) { const R = b.h * 0.62; g.lineStyle(6, 0xb080ff, 0.6 + pul * 0.3).strokeCircle(x, cy, R); g.fillStyle(0x8050ff, 0.14).fillCircle(x, cy, R); for (const c of om.consoles) if (!c.done) g.lineStyle(3, 0xffd84d, 0.25 + pul * 0.3).lineBetween(x, cy, c.x, c.y - 50); } if (om.exposeT > 0) { g.fillStyle(0xffffff, 0.5).fillCircle(x, y - b.h * 0.62, 30 + pul * 12); this.mark('omx', `◎ 核心外露 ${om.exposeT.toFixed(1)}`, x, y - b.h * 0.62 - 46, '#ffe080', 20); } }
    if (!e.isBoss && (e.reveal > 0 || e.hp < e.maxHp) && al > 0.3) { const W = Math.max(44, b.w); o.fillStyle(0x05080f, 0.8).fillRect(x - W / 2 - 1, top - 1, W + 2, 6); o.fillStyle(e.def.mech ? 0xff8a50 : 0xc070ff, 1).fillRect(x - W / 2, top, (W * Math.max(0, e.hp)) / e.maxHp, 4); }
  }
  /** 預警徽章：外形代表攻擊類別，外框隨倒數填滿，最後一刻轉為實心 */
  private badge(o: Phaser.GameObjects.Graphics, x: number, y: number, r: number, shape: Sign['shape'], c: number, f: number, now: boolean) {
    const P = shape === 'tri' ? [[0, -1.25], [1.25, 0.85], [-1.25, 0.85]] : shape === 'diamond' ? [[0, -1.3], [1.3, 0], [0, 1.3], [-1.3, 0]] : shape === 'square' ? [[0, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]] : Array.from({ length: 20 }, (_, i) => [Math.sin((i / 20) * 6.283), -Math.cos((i / 20) * 6.283)]);
    const Q = P.map(([a, b]) => ({ x: x + a * r, y: y + b * r })) as Phaser.Math.Vector2[]; o.fillStyle(now ? c : 0x0a0f1c, now ? 1 : 0.86).fillPoints(Q, true); o.lineStyle(2, 0xffffff, 0.35).strokePoints(Q, true, true);
    let L = 0; const seg = Q.map((a, i) => { const b = Q[(i + 1) % Q.length], l = Math.hypot(b.x - a.x, b.y - a.y); L += l; return { a, b, l }; }); let left = L * f; o.lineStyle(4, c, 1); for (const s of seg) { if (left <= 0) break; const k = Math.min(1, left / s.l); o.lineBetween(s.a.x, s.a.y, s.a.x + (s.b.x - s.a.x) * k, s.a.y + (s.b.y - s.a.y) * k); left -= s.l; }
  }
  /** 斜線填滿的危險範圍：不靠顏色也能辨識 */
  private hatch(u: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, a: number) { u.lineStyle(2, 0xffc0a0, a); for (let s = 14; s < w + h; s += 22) u.lineBetween(x + Math.min(s, w), y + Math.max(0, s - w), x + Math.max(0, s - h), y + Math.min(s, h)); }
  /** 畫面外的威脅：邊緣箭頭＋類別圖示＋距離 */
  private edges(w: World, o: Phaser.GameObjects.Graphics, v: Phaser.Geom.Rectangle) {
    const V = { x: v.x, y: v.y + 60, right: v.right, bottom: v.bottom - 60 }; for (const t of edgeThreats(w, v)) { const q = edgePoint(V, t.x, t.y), c = t.heavy ? 0xff5040 : 0xffd84d, ax = Math.cos(q.a), ay = Math.sin(q.a), tx = q.x + ax * 34, ty = q.y + ay * 34; o.fillStyle(c, 0.95).fillTriangle(tx, ty, tx - ax * 14 - ay * 10, ty - ay * 14 + ax * 10, tx - ax * 14 + ay * 10, ty - ay * 14 - ax * 10); this.badge(o, q.x, q.y, 15, t.sign.shape, c, 1, t.t < NOW * 2); this.mark('eg' + t.id, t.sign.icon, q.x, q.y + 12, '#ffffff', 17); this.mark('ed' + t.id, `${t.heavy ? '‼ ' : ''}${Math.round(t.dist / TILE)}m`, q.x, q.y + 36, '#ffe9a0', 13); }
  }
  private telegraph(e: Enemy, u: Phaser.GameObjects.Graphics, x: number, y: number) {
    const a = e.cur!, f = clamp(1 - e.t / (e.ad.w0 || 1), 0, 1), b = e.b, c = 0xff4030, al = 0.1 + f * 0.22, d = e.dir; if (['melee', 'combo', 'teleport'].includes(a.type)) { const W = a.w! + 10, X = d > 0 ? x + b.w / 2 - 24 : x - b.w / 2 + 24 - W; u.fillStyle(c, al).fillRect(X, y - a.h!, W, a.h!); u.lineStyle(2, 0xffa080, 0.5).strokeRect(X, y - a.h!, W, a.h!); this.hatch(u, X, y - a.h!, W, a.h!, 0.12 + f * 0.3); }
    else if (a.type === 'charge') { const L = Math.min(620, a.v! * a.active); for (let i = 0; i < 6; i++) { const X = x + d * (b.w / 2 + 20 + (i * L) / 6); u.fillStyle(c, al * (f * 6 > i ? 1.6 : 0.5)).fillTriangle(X, y - b.h * 0.85, X, y - 6, X + d * 40, y - b.h * 0.45); } } else if (a.type === 'shock') { u.fillStyle(c, al).fillRect(x - (a.w! + b.w) / 2, y - 26, a.w! + b.w, 26); this.hatch(u, x - (a.w! + b.w) / 2, y - 26, a.w! + b.w, 26, 0.12 + f * 0.3); for (const q of [-1, 1]) u.fillTriangle(x + q * (a.w! + b.w) / 2, y - 26, x + q * (a.w! + b.w) / 2, y, x + q * ((a.w! + b.w) / 2 + 50), y - 6); }
    else if (a.type === 'mend') { const q = e.ad.pt as Enemy | null; if (q && !q.dead) { u.lineStyle(3 + f * 3, 0x60ffa0, 0.35 + f * 0.4).lineBetween(x, y - b.h / 2, q.b.x, q.cy); u.lineStyle(2, 0x60ffa0, 0.7).strokeCircle(q.b.x, q.cy, q.b.h * 0.6); } } else if (a.type === 'burst' || a.type === 'blast') { u.fillStyle(c, al).fillCircle(x, y - b.h / 2, (a.w! / 2) * f); u.lineStyle(3, 0xffc0a0, 0.25 + f * 0.5).strokeCircle(x, y - b.h / 2, (a.w! / 2) * f); u.lineStyle(2, 0xffa080, 0.6).strokeCircle(x, y - b.h / 2, a.w! / 2); } else if (a.type === 'leap' || a.type === 'dive') { const p = this.w!.player.b; const fy = this.w!.floorY(p.x, p.y - 30), W = b.w * (0.5 + f * 0.7); u.fillStyle(c, al).fillEllipse(p.x, fy, W, 18); u.lineStyle(2, 0xffc0a0, 0.3 + f * 0.5).strokeEllipse(p.x, fy, W, 18).lineBetween(p.x - 10, fy, p.x + 10, fy).lineBetween(p.x, fy - 7, p.x, fy + 7); } else if (a.type === 'shoot') { u.lineStyle(2, c, al * 2).lineBetween(x, y - b.h / 2, this.w!.player.b.x, this.w!.player.cy); }
  }
  // ---------- 特效 ----------
  /** 光束：白熱核心、色彩外層與沿線電弧；寬度即判定寬度 */
  private beam(g: Phaser.GameObjects.Graphics, x0: number, y0: number, x1: number, y1: number, wd: number, al: number, t: number) { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, p = PAL.danger, f = 0.92 + 0.08 * Math.sin(t * 50); for (const e of [-1, 1]) { const a = wd * 0.24 * f * e, b = wd * 0.5 * e, c = wd * 1.05 * e; g.fillStyle(0xffffff, al); band(g, x0, y0, x1, y1, 0xffffff, al, al, x0 + nx * a, y0 + ny * a, x1 + nx * a, y1 + ny * a, p.edge, al, al); band(g, x0 + nx * a, y0 + ny * a, x1 + nx * a, y1 + ny * a, p.edge, al, al, x0 + nx * b, y0 + ny * b, x1 + nx * b, y1 + ny * b, p.main, al * 0.7, al * 0.7); band(g, x0 + nx * b, y0 + ny * b, x1 + nx * b, y1 + ny * b, p.main, al * 0.4, al * 0.4, x0 + nx * c, y0 + ny * c, x1 + nx * c, y1 + ny * c, p.main, 0, 0); } if (this.tier !== 'low') for (let i = 0; i < 2; i++) bolt(g, x0, y0, x1, y1, Math.floor(t * 24) + i * 9, 1.6, p, al * 0.6, 9); soft(g, x0, y0, wd, wd, p.edge, al * 0.8, 12); }
  /** 接地陰影：離地越高越小越淡；重力反轉時落在天花板 */
  private shadow(w: World, id: unknown, x: number, y: number, h: number, width: number, up: boolean, al = 1) {
    const top = up ? y - h : y, fy = up ? ceilY(w, x, top + 20) : w.floorY(x, y - 4), d = Math.abs(fy - top), k = 1 - d / 260; if (k <= 0.05 || al <= 0) return; const s = this.img('sh' + id, 'glow', 4.5); s.setTint(0x000000).setAlpha(0.72 * k * al).setPosition(x, fy + (up ? 3 : -2)).setDisplaySize(width * (0.65 + 0.35 * k) * 1.5, 22);
  }
  private effects(w: World, dt: number) {
    for (const [k, s] of this.squash) if ((s.t += dt) > 0.14) this.squash.delete(k); this.flash = Math.max(0, this.flash - dt * 3); this.nums.update(dt); this.kick.t += dt; this.vfx.tier = this.tier; this.vfx.update(dt); this.vr.draw(w, this.cameras.main.worldView, w.time, dt, settings.motion); for (const [id, i] of this.overlays) if (!this.live.has(w.enemies.find((e) => e.id === id))) { i.destroy(); this.overlays.delete(id); }
  }
  private float(x: number, y: number, s: string, c: string, size = 22, d = 0.75) { this.nums.say(x, y, s, c, size, d); }
  /** 有方向的鏡頭衝擊：沿打擊方向推出後彈回 */
  private push(x: number, y: number, a: number, d = 0.2) { if (Math.hypot(x, y) * a < Math.hypot(this.kick.x, this.kick.y) * (1 - Math.min(1, this.kick.t / this.kick.d))) return; this.kick = { x: x * a, y: y * a, t: 0, d }; }
  private handle(e: GameEvent) {
    const w = this.w!, p = w.player, x = e.x ?? 0, y = e.y ?? 0; this.vfx.handle(e);
    switch (e.t) {
      case 'feel': { const f = FEEL[e.k as FeelKind]; if (f.flash) { this.flash = Math.max(this.flash, f.flash); this.flashC = e.k === 'hurtHeavy' ? 0xff3030 : e.k === 'parry' || e.k === 'perfect' ? 0xfff0c0 : 0xffffff; } if (settings.motion) this.punch = Math.max(this.punch, f.zoom); if (e.k === 'parry') this.push(-p.dir, 0, 7, 0.12); else if (e.k === 'break') this.push(0.4 * p.dir, 1, 9, 0.26); break; }
      case 'sfx': audio.sfx(e.id, { ...e, x: e.x ?? p.b.x, lx: p.b.x, char: p.def.id }); break; case 'shake': this.shake = Math.max(this.shake, e.a); break; case 'emend': this.float(x, y - 8, '+' + e.n, '#60ffa0', 20, 0.9); break;
      case 'move': audio.sfx('move', { cls: e.cls, kind: e.kind, char: e.char, x, lx: x }); break; case 'release': audio.sfx('release', { cls: e.cls, kind: e.kind, char: e.char, i: e.i, n: e.n, heavy: e.heavy, x, lx: x }); if (e.cls === 'projectile') this.push(-p.dir, 0, e.heavy ? 6 : 1.6, e.heavy ? 0.2 : 0.1); if (e.kind === 'skill3' && e.cls === 'area') this.push(0, 1, 12, 0.34); break;
      case 'eswing': audio.sfx('eswing', { heavy: e.heavy, x, lx: p.b.x }); break; case 'atk': { const q = w.enemies.find((n) => n.id === e.e); if (q?.isBoss && ['leap', 'shock', 'dive'].includes(e.kind)) this.push(0, 1, 9, 0.32); audio.sfx('eatk', { kind: e.kind, heavy: e.heavy, x, lx: p.b.x }); break; }
      case 'cast': this.float(p.b.x, p.b.y - 118, e.name, p.def.accent, 19, 0.9); break; case 'deny': audio.sfx('deny'); this.float(p.b.x, p.b.y - 110, e.why, '#ff9a8a', 17, 0.9); break; case 'heal': this.float(x, y - 40, '+' + e.n, '#7dffa8', 24); break;
      case 'pdmg': this.float(x, y - 40, '-' + e.n, '#ff6a5c', 26); if (e.n > p.d.hp * 0.15) { this.flash = 0.4; this.flashC = 0xff3030; } break;
      case 'dmg': this.nums.hit(e.e ?? 0, x, y, e, Math.max(FEEL[e.k as FeelKind]?.text ?? 22, e.crit ? FEEL.crit.text : 0)); break;
      case 'hit': { const f = FEEL[e.k as FeelKind], m = e.crit ? FEEL.crit : f; if (settings.motion) this.punch = Math.max(this.punch, f.zoom, m.zoom); this.squash.set(e.id, { t: 0, a: Math.max(f.squash, m.squash), d: e.dir }); if (e.k === 'heavy' || e.k === 'charged' || e.crit) this.push(e.dir || 1, 0.25, e.k === 'charged' ? 10 : 6, 0.2); break; }
      case 'perfect': this.float(p.b.x, p.b.y - 122, e.text, '#fff0a0', 26, 1); break; case 'alert': this.float(x, y - 16, e.q ? '?' : '!', e.q ? '#ffe08a' : '#ff7060', 28, 0.6); break; case 'levelup': this.float(p.b.x, p.b.y - 130, `等級提升 ${e.lvl}`, '#ffe080', 28, 1.6); break;
      case 'phaseShift': this.flash = 0.35; this.flashC = e.p ? 0x8f7bff : 0xffc94d; break; case 'opened': this.rig.show(w, this.aspect, x, y - 60); break; case 'bossIntro': { const b = w.boss!; this.rig.watchBoss(b.introT * 0.75); this.shake = b.quick ? 5 : 12; break; } case 'bossGo': if (settings.motion) this.punch = Math.max(this.punch, 0.05); this.shake = Math.max(this.shake, 7); break;
      case 'omegaPhase': this.rig.watchBoss(1.4); break; case 'bossDead': this.rig.watchBoss(2.2); break; case 'stunned': this.float(x, y - 14, '破綻！', '#ffe080', 24, 0.9); break; case 'windup': audio.sfx(e.heavy ? 'charge' : 'warn', { x: w.enemies.find((n) => n.id === e.e)?.b.x, lx: p.b.x }); break;
    }
  }
}
/** 反轉重力時，頭頂上方最近的天花板 */
const ceilY = (w: World, x: number, y: number) => { const tx = Math.floor(x / TILE); for (let ty = Math.floor(y / TILE); ty >= 0; ty--) if (w.solidAt(tx, ty)) return (ty + 1) * TILE; return 0; };
const dt0 = (e: Enemy) => e.state === 'windup' && e.isBoss;
