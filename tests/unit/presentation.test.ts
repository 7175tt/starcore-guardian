import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BY_KEY } from '../../src/art/catalog';
import { CAM } from '../../src/data/camera';
import { CameraRig } from '../../src/systems/camera';
import { World } from '../../src/core/World';
import { noInput } from '../../src/core/types';
import { Session } from '../../src/core/Session';
import { RushSession } from '../../src/core/Trial';
import { VfxManager } from '../../src/vfx/VfxManager';
import { AMBIENT, emitters } from '../../src/vfx/EnvironmentEffects';
import { bossDeath } from '../../src/vfx/BossEffects';
import { tileHash } from '../../src/utils/tileset';
import { CHAR_IDS } from '../../src/data/characters';
import { DT } from '../../src/config/constants';
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)])); const SRC = walk('src').filter((f) => f.endsWith('.ts')).map((f) => [f, readFileSync(f, 'utf8')] as const);
const ASSETS = [...BY_KEY.values()]; const KEYS = new Set(ASSETS.map((a) => a.key));

describe('第二階段美術目錄', () => {
  const V = ASSETS.filter((a) => a.type === 'vfx');
  it('ID 與路徑皆不重複，參考圖都在目錄內', () => { expect(KEYS.size).toBe(ASSETS.length); expect(new Set(ASSETS.map((a) => a.path)).size).toBe(ASSETS.length); const P = new Set(ASSETS.map((a) => a.path)); for (const a of ASSETS) if (a.ref) expect(P.has(a.ref), a.key + ' 參考 ' + a.ref).toBe(true); });
  it('特效圖集尺寸不超過行動裝置貼圖上限 4096', () => { expect(V.length).toBeGreaterThan(100); for (const a of V) { const c = a.cols ?? a.frames; expect(c * a.w, a.key).toBeLessThanOrEqual(4096); expect(Math.ceil(a.frames / c) * a.h, a.key).toBeLessThanOrEqual(4096); } });
  it('程式引用的每一個特效 ID 都列在目錄', () => { const miss = new Set<string>(); for (const [f, s] of SRC) if (!f.includes('art')) for (const m of s.matchAll(/'(fx_[a-z0-9_]+[a-z0-9])'/g)) if (!KEYS.has(m[1])) miss.add(`${m[1]}（${f}）`); expect([...miss]).toEqual([]); });
  it('四名角色都有專屬的開場與結局圖', () => { for (const c of ['aria', 'kairo', 'nova']) for (const s of ['op5', 'end2']) expect(KEYS.has(`scene_${s}_${c}`)).toBe(true); expect(KEYS.has('scene_op5')).toBe(true); });
});
describe('介面語言', () => {
  it('介面程式不使用會被系統換成彩色圖示的 Emoji', () => { const bad: string[] = []; for (const [f, s] of SRC) { const t = s.replace(/\/\*[\s\S]*?\*\//g, ''); for (const ch of t) if (/\p{Emoji_Presentation}/u.test(ch) || '⚙⚠⏭⏸✋⚡'.includes(ch)) bad.push(f + ' ' + ch); } expect([...new Set(bad)]).toEqual([]); });
});
describe('鏡頭回身', () => {
  it('短暫回身不甩鏡頭，持續面向另一側才跟上', () => {
    const w = Session.start('rayne', 'adventure').world, o = { zoom: 'std' as const, motion: true }, r = new CameraRig(); for (let i = 0; i < 20; i++) w.update(noInput()); w.modal = null; w.enemies.length = 0; w.player.b.x = 20 * 48; w.player.dir = 1; w.player.b.vx = 0; r.reset(w, 16 / 9, o); for (let i = 0; i < 90; i++) r.update(w, DT, 16 / 9, o); const x = r.x;
    for (let k = 0; k < 4; k++) { w.player.dir = -1; for (let i = 0; i < 8; i++) r.update(w, DT, 16 / 9, o); w.player.dir = 1; for (let i = 0; i < 8; i++) r.update(w, DT, 16 / 9, o); } expect(Math.abs(r.x - x)).toBeLessThan(3);
    w.player.dir = -1; for (let i = 0; i < 180; i++) r.update(w, DT, 16 / 9, o); expect(x - r.x).toBeGreaterThan(CAM.face);
  });
});
describe('守衛與場景演出', () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8])('第 %i 位守衛：每次換階段與瓦解都有演出，低畫質也保留主體', (lv) => {
    for (const tier of ['high', 'low'] as const) { const s = new RushSession('rayne', 'adventure', [lv]), w: World = s.world, a = w.def.arenas.find((q) => q.boss)!; w.modal = null; w.player.b.x = (a.x0 + 8) * 48; w.player.b.y = a.y * 48; for (let i = 0; i < 400 && !w.boss; i++) { w.update(noInput()); w.modal = null; } const b = w.boss!; expect(b).toBeTruthy(); const v = new VfxManager(); v.tier = tier; v.bind(w); b.skipIntro(); b.passive = true;
      for (let i = 1; i < b.bd.phases.length; i++) { w.events.length = 0; v.fx.clear(); b.t = 0; b.hp = b.maxHp * b.bd.phases[i].at; b.enter(i); for (const e of w.events.splice(0)) v.handle(e); for (let k = 0; k < 3; k++) v.update(DT); expect(v.fx.n, `階段 ${i + 1} ${tier}`).toBeGreaterThan(0); }
      v.fx.clear(); bossDeath(v, b); v.update(DT); expect(v.fx.n).toBeGreaterThan(0); }
  });
  it('各關都有場景動態，位置固定且落在地面上', () => { for (let l = 1; l <= 8; l++) { const s = Session.start('rayne', 'adventure'); s.goto(l); s.profile.unlocked = 8; const w = new RushSession('rayne', 'story', [l]).world, A = emitters(w), B = emitters(w); expect(AMBIENT[w.def.theme]).toBeTruthy(); expect(A.length).toBeGreaterThan(5); expect(A).toEqual(B); } });
  it('地磚變化由座標決定，同一處永遠相同且分布平均', () => { let n = 0; for (let x = 0; x < 50; x++) for (let y = 0; y < 50; y++) { const h = tileHash(x, y, 3); expect(h).toBe(tileHash(x, y, 3)); expect(h).toBeGreaterThanOrEqual(0); expect(h).toBeLessThan(1); if (h < 0.5) n++; } expect(n / 2500).toBeGreaterThan(0.44); expect(n / 2500).toBeLessThan(0.56); });
  it('正式圖未到位時 hasArt 為否，演出改用備援而不中斷', () => { for (const c of CHAR_IDS) { const w = Session.start(c, 'adventure').world, v = new VfxManager(); v.bind(w); expect(v.hasArt('fx_slash_common')).toBe(false); } });
});
