import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { Session } from '../../src/core/Session';
import { noInput, type InputState } from '../../src/core/types';
import { Boss, Omega } from '../../src/entities/bosses/Boss';
import { BOSSES } from '../../src/data/enemies/bosses';
import { ENEMIES } from '../../src/data/enemies';
import { CHAR_IDS, CHARACTERS } from '../../src/data/characters';
import { CATALOG, BY_KEY, ENEMY_ANIMS, PLAYER_ANIMS } from '../../src/art/catalog';
import { TRACKS } from '../../src/audio/music';
import { DIALOGUES, ENDING } from '../../src/data/dialogue';
import { makePuzzle } from '../../src/puzzles/models';
import { getLevel } from '../../src/data/levels';
import { PROP_ART } from '../../src/data/levels/schema';
import { solveStep } from '../bot';
import { PASSIVE } from '../../src/data/characters/core';
import { Combo } from '../../src/systems/combo';

const start = (c: any = 'rayne', d: any = 'adventure') => { const s = Session.start(c, d), w = s.world; w.enemies.length = 0; w.def = { ...w.def, triggers: [] }; for (let i = 0; i < 30; i++) w.update(noInput()); w.modal = null; return { s, w, p: w.player }; };
const run = (w: any, n: number, i: Partial<InputState> = {}) => { for (let k = 0; k < n; k++) { w.update({ ...noInput(), ...i }); } };
const foe = (w: any, kind: any, dx: number) => { const e = w.spawn({ kind, x: w.player.b.x + dx, y: w.player.b.y }); return e; };
describe('玩家動作', () => {
  it.each(CHAR_IDS)('%s：四個技能皆消耗能量並進入冷卻，冷卻後可再次施放', (c) => { for (let i = 0; i < 4; i++) { const { s, w, p } = start(c); s.profile.ep = 999; p.d.ep = 999; const e0 = s.profile.ep; w.update({ ...noInput(), sel: i, skill: true }); w.update(noInput()); expect(p.cds[i]).toBeGreaterThan(0); expect(s.profile.ep).toBeLessThan(e0); const e1 = s.profile.ep; run(w, 70); w.update({ ...noInput(), sel: i, skill: true }); expect(s.profile.ep).toBeGreaterThanOrEqual(e1); run(w, Math.ceil(CHARACTERS[c].skills[i].cd * 60) + 30); expect(p.cds[i]).toBeLessThanOrEqual(0); } });
  it('能量不足時無法施放', () => { const { s, w, p } = start(); s.profile.ep = 0; w.update({ ...noInput(), sel: 0, skill: true }); expect(p.cds[0]).toBe(0); });
  it('連擊依序推進三段', () => { const { w, p } = start(); const seen = new Set<string>(); for (let i = 0; i < 160; i++) { w.update({ ...noInput(), attack: i % 6 === 0 }); if (p.move) seen.add(p.moveKind); } expect([...seen]).toEqual(['combo0', 'combo1', 'combo2']); });
  it('跳躍高度隨按住時間改變、落地可再跳', () => { const top = (n: number) => { const { w, p } = start(); const y = p.b.y; let m = y; for (let i = 0; i < 60; i++) { w.update({ ...noInput(), jump: i < n }); m = Math.min(m, p.b.y); } expect(p.b.ground).toBe(true); return y - m; }; expect(top(30)).toBeGreaterThan(top(3) + 30); });
  it('閃避無敵、完美閃避、完美防禦與一般防禦減傷', () => { const a = start(); a.w.update({ ...noInput(), dash: true }); expect(a.p.hit(50, a.p.b.x + 50)).toBe('dodge'); expect(a.p.counterT).toBeGreaterThan(0); const b = start(); b.w.update({ ...noInput(), guard: true }); expect(b.p.hit(50, b.p.b.x + b.p.dir * 50)).toBe('parry'); const c = start(); run(c.w, 30, { guard: true }); const h = c.s.profile.hp; expect(c.p.hit(50, c.p.b.x + c.p.dir * 50)).toBe('block'); const blocked = h - c.s.profile.hp; const d = start(); d.p.hit(50, d.p.b.x + 50); expect(d.p.d.hp - d.s.profile.hp).toBeGreaterThan(blocked * 3); });
  it('背後攻擊無法防禦', () => { const { w, p } = start(); run(w, 30, { guard: true }); expect(p.hit(20, p.b.x - p.dir * 50)).toBe('hit'); });
  it('治療裝置會消耗並回復', () => { const { s, w } = start(); s.profile.hp = 20; const n = s.profile.heals; w.update({ ...noInput(), heal: true }); expect(s.profile.heals).toBe(n - 1); expect(s.profile.hp).toBeGreaterThan(20); });
  it('死亡後由檢查點重生並補足補給；連續失敗會追加補給', () => { const { s, w, p } = start(); s.profile.heals = 0; p.hit(99999, p.b.x + 50); run(w, 200); expect(w.modal?.type).toBe('dead'); s.retry(); expect(s.profile.hp).toBe(s.world.player.d.hp); const base = s.profile.heals; expect(base).toBeGreaterThanOrEqual(4); s.retry(); s.retry(); s.retry(); expect(s.profile.heals).toBeGreaterThan(base); expect(s.profile.s.deaths).toBe(1); });
});
describe('敵人', () => {
  it('恰有 15 種，皆有弱點說明與獨立招式組合', () => { const l = Object.values(ENEMIES); expect(l).toHaveLength(15); expect(new Set(l.map((e) => e.attacks.map((a) => a.type + a.max + a.windup).join())).size).toBe(15); for (const e of l) { expect(e.weak.length).toBeGreaterThan(4); for (const a of e.attacks) expect(a.windup, e.name + a.id).toBeGreaterThanOrEqual(0.25); } });
  it.each(Object.keys(ENEMIES))('%s：偵測→預備→攻擊→破綻 狀態流轉，且可被擊敗', (k) => { const { s, w, p } = start('rayne', 'adventure'); /* 自爆型出招後即死亡，沒有收招 */ const flow = k === 'bomber' ? ['windup', 'attack', 'dead'] : ['windup', 'attack', 'recover']; let e = foe(w, k, 150); if (k === 'medic') { const q = foe(w, 'hmech', 200); q.hp = 1; q.update = () => {}; } const st = new Set<string>(); for (let i = 0; i < 1500 && !flow.every((x) => st.has(x)); i++) { s.profile.hp = p.d.hp; p.b.vx = 0; w.update(noInput()); st.add(e.state); } if (e.dead) e = foe(w, k, 150); expect([...st]).toEqual(expect.arrayContaining(flow)); for (let i = 0; i < 60 && !e.dead; i++) e.damage(60, { x: p.b.x, kb: 0, stun: 0, heavy: true }); expect(e.dead).toBe(true); });
  it('裝甲巨獸正面減傷、背面較高；露出腹部時更高', () => { const { w } = start(); const dmg = (x: number, ex = false) => { const e = foe(w, 'behemoth', 300); e.dir = -1; e.state = 'approach'; e.exposed = ex; return e.damage(50, { x: e.b.x + x, kb: 0, stun: 0 }); }; expect(dmg(60)).toBeGreaterThan(dmg(-60) * 2); expect(dmg(-60, true)).toBeGreaterThan(dmg(-60) * 2); });
  it('電磁技能使機械癱瘓、對生物無此效果', () => { const { w } = start(); const a = foe(w, 'lmech', 200), b = foe(w, 'crawler', 200); a.damage(5, { x: 0, kb: 0, stun: 0, emp: true }); b.damage(5, { x: 0, kb: 0, stun: 0, emp: true }); expect(a.stun).toBeGreaterThan(2); expect(b.stun).toBe(0); });
  it('同時進攻名額受難度限制', () => { const { w } = start('rayne', 'story'); const l = [1, 2, 3].map((i) => foe(w, 'crawler', 100 * i)); expect(l.map((e) => w.claim(e))).toEqual([true, false, false]); });
});
const arena = (lv: number) => { const s = Session.start('rayne', 'adventure'); s.profile.unlocked = lv; s.goto(lv); const w = s.world, a = w.def.arenas.find((q) => q.boss)!; w.enemies.length = 0; s.profile.seen.push(a.boss + '.in'); w.player.b.x = (a.x0 + 5) * 48; w.player.b.y = a.y * 48; w.update(noInput()); return { s, w, b: w.boss as Boss }; };
describe('守衛與奧米伽', () => {
  it.each([1, 2, 3, 4, 5, 6, 7])('第 %i 關守衛：每一階段都會出現且招式擴充', (lv) => { const { s, w, b } = arena(lv); expect(b).toBeInstanceOf(Boss); b.state = 'approach'; const seen = [b.phase]; for (let i = 0; i < 4000 && !b.dead; i++) { b.stun = 0; if ((b.state as string) === 'intro') b.state = 'approach'; b.damage(400, { x: b.b.x, kb: 0, stun: 0, heavy: true }); if (seen[seen.length - 1] !== b.phase) seen.push(b.phase); } expect(b.dead).toBe(true); expect(seen).toEqual(b.bd.phases.map((_, i) => i)); expect(w.flags.has(w.def.arenas.find((a) => a.boss)!.id)).toBe(true); void s; });
  it('奧米伽四階段：第三階段需解除三座控制台才能造成傷害，低於 10% 進入狂暴', () => {
    const { s, w, b } = arena(8); const o = b as Omega; expect(o).toBeInstanceOf(Omega); o.state = 'approach'; const hit = () => { o.transT = 0; return o.damage(9000, { x: o.b.x, kb: 0, stun: 0, heavy: true }); }; while (o.phase < 2) hit(); expect(o.shieldUp).toBe(true); expect(o.consoles).toHaveLength(3); const h = o.hp; hit(); expect(h - o.hp).toBeLessThan(60);
    for (const c of o.consoles) { expect(w.usable(w.props.find((p) => p.def.id === c.id)!)).toBe(true); let n = 0; while (!c.puzzle.solved && n++ < 40) solveStep(c.puzzle, w); expect(c.puzzle.solved).toBe(true); c.done = true; } o.transT = 0; for (let i = 0; i < 20; i++) { s.profile.hp = 999; w.update(noInput()); } expect(o.shieldUp).toBe(false); expect(o.exposeT).toBeGreaterThan(0); while (o.phase < 3) hit(); expect(o.hp / o.maxHp).toBeLessThanOrEqual(0.1001); expect(o.dead).toBe(false); while (!o.dead) hit(); w.modal = null; for (let i = 0; i < 600; i++) w.update(noInput()); expect(w.flags.has('L8.boss')).toBe(true);
  });
  it('破盾時間耗盡後護盾會重新展開且控制台換題', () => { const { s, w, b } = arena(8); const o = b as Omega; o.state = 'approach'; o.enter(2); o.transT = 0; const q = o.consoles[0].puzzle.cells.map((c) => c.mask).join(); o.consoles.forEach((c) => (c.done = true)); for (let i = 0; i < 60 * 14; i++) { s.profile.hp = 9999; w.player.inv = 1; if (w.modal) w.closeModal(); w.update(noInput()); } expect(o.shieldUp).toBe(true); expect(o.consoles[0].puzzle.cells.map((c) => c.mask).join()).not.toBe(q); });
});
describe('解謎', () => {
  it('全關卡謎題：初始未解、可解、可重置、具提示', () => { let n = 0; const types = new Set<string>(); for (let lv = 1; lv <= 8; lv++) { const w = Session.start('rayne', 'story').world; for (const d of getLevel(lv).props) if (d.puzzle) { n++; types.add(d.puzzle.type); const p = makePuzzle(d.puzzle); expect(p.solved, d.id).toBe(false); expect(p.hints.length, d.id).toBeGreaterThan(0); for (let i = 0; i < 200 && !p.solved; i++) solveStep(p, { ...w, def: getLevel(lv) } as any); expect(p.solved, d.id).toBe(true); } } expect(n).toBeGreaterThanOrEqual(8); expect(types.size).toBe(5); });
  it('加上重力、限時、相位三種場景機關共 8 類', () => { const k = new Set([1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => getLevel(i).props.map((p) => p.kind))); for (const x of ['gravity', 'timer', 'phase'] as const) expect(k.has(x)).toBe(true); });
});
describe('內容與資源完整性', () => {
  it('13 首以上配樂且旋律互異、長度與和弦對齊', () => { const l = Object.values(TRACKS); expect(l.length).toBeGreaterThanOrEqual(13); expect(new Set(l.map((t) => t.lead.join())).size).toBe(l.length); for (const t of l) { expect(t.bass).toHaveLength(16); expect(t.lead.length % 8).toBe(0); } for (let i = 1; i <= 8; i++) expect(TRACKS[getLevel(i).music]).toBeTruthy(); });
  it('程式發出的每個音效 id 都有合成器', () => { const src = (d: string): string => readdirSync(d, { withFileTypes: true }).map((f) => (f.isDirectory() ? src(d + '/' + f.name) : f.name.endsWith('.ts') ? readFileSync(d + '/' + f.name, 'utf8') : '')).join('\n'); const all = src('src'), am = readFileSync('src/audio/AudioManager.ts', 'utf8'); const ids = new Set<string>(); for (const m of all.matchAll(/'sfx', id: ([^}]+)\}/g)) for (const q of m[1].split(/\?/).slice(-1)[0].matchAll(/'(\w+)'/g)) ids.add(q[1]); for (const m of all.matchAll(/audio\.sfx\('(\w+)'\)/g)) ids.add(m[1]); expect(ids.size).toBeGreaterThan(30); for (const i of ids) expect(am.includes(`case '${i}'`), i).toBe(true); });
  it('每個角色／敵人／守衛動畫、技能圖示與機關都有目錄項目且鍵值與路徑唯一', () => { expect(new Set(CATALOG.map((a) => a.path)).size).toBe(CATALOG.length); expect(BY_KEY.size).toBe(CATALOG.length); for (const c of CHAR_IDS) { const d = CHARACTERS[c]; for (const m of [...d.combo, d.air, d.heavy, d.charged, ...d.skills.map((s) => s.move)]) expect(PLAYER_ANIMS[m.anim], c + m.anim).toBeTruthy(); for (const a in PLAYER_ANIMS) expect(BY_KEY.has(`${c}_${a}`)).toBe(true); for (const s of d.skills) expect(BY_KEY.has('icon_' + s.icon)).toBe(true); } for (const e in ENEMIES) for (const a in ENEMY_ANIMS) expect(BY_KEY.has(`${e}_${a}`)).toBe(true); for (let i = 1; i <= 8; i++) for (const p of getLevel(i).props) expect(BY_KEY.has('prop_' + (p.kind === 'deco' ? p.deco : PROP_ART[p.kind] ?? p.kind)), p.id).toBe(true); });
  it('關卡引用的對話皆存在，守衛皆有進退場台詞', () => { for (let i = 1; i <= 8; i++) { const l = getLevel(i); for (const t of l.triggers) if (t.dialogue) expect(DIALOGUES[t.dialogue], t.dialogue).toBeTruthy(); for (const p of l.props) if (p.dialogue) expect(DIALOGUES[p.dialogue], p.dialogue).toBeTruthy(); } for (const b of Object.values(BOSSES)) { expect(b.intro.length).toBeGreaterThan(0); expect(b.outro.length).toBeGreaterThan(0); } });
  it('結局以指定文字收尾', () => { expect(ENDING[ENDING.length - 1].text).toBe('即使只剩下一個人，只要希望仍在，守護的使命就不會結束。'); });
  it('每項美術都有完整描述，不會送出空白提示', () => { for (const a of CATALOG) expect(`${a.name}${a.desc}${a.use}`, a.key).not.toMatch(/undefined|null|NaN/); });
  it('正式程式不含測試鉤子，且不引用測試碼', () => { const src = (d: string): string => readdirSync(d, { withFileTypes: true }).map((f) => (f.isDirectory() ? src(d + '/' + f.name) : readFileSync(d + '/' + f.name, 'utf8'))).join('\n'); expect(/tests\/|debugMode|godMode|window\.app/.test(src('src'))).toBe(false); expect(existsSync('index.html')).toBe(true); });
});
describe('專屬被動', () => {
  const still = (w: any, kind: any, dx: number) => { const e = foe(w, kind, dx); e.passive = true; e.hp = e.maxHp = 1e6; return e; };
  it('每位角色都有名稱與說明，說明中的數值與資料一致', () => { for (const c of CHAR_IDS) { const q = CHARACTERS[c].passive; expect(q.name.length).toBeGreaterThan(1); expect(q.desc.length).toBeGreaterThan(8); } expect(CHARACTERS.rayne.passive.desc).toContain(`${PASSIVE.rayneCut * 100}%`); expect(CHARACTERS.aria.passive.desc).toContain(`${PASSIVE.ariaCd} 秒`); expect(CHARACTERS.kairo.passive.desc).toContain(`+${PASSIVE.kairoCrit * 100}%`); expect(CHARACTERS.kairo.passive.desc).toContain(`${PASSIVE.kairoEp} 點`); expect(CHARACTERS.nova.passive.desc).toContain(`${PASSIVE.novaEp} 點`); expect(CHARACTERS.nova.passive.desc).toContain(`${PASSIVE.novaCd} 秒`); });
  it('雷恩：地面攻擊硬扛輕擊且減傷 15%；重擊、空中攻擊與其他角色不適用', () => {
    const take = (c: any, kind: 'combo0' | 'air' | null, heavy = false) => { const { s, p } = start(c); if (kind) p.start(kind === 'air' ? p.def.air : p.def.combo[0], kind); const h = s.profile.hp; expect(p.hit(40, p.b.x + 50, { heavy })).toBe('hit'); return { n: h - s.profile.hp, stun: p.hurtT }; };
    const base = take('rayne', null), arm = take('rayne', 'combo0'); expect(base.stun).toBeGreaterThan(0); expect(arm.stun).toBeLessThanOrEqual(0); expect(arm.n / base.n).toBeCloseTo(0.85, 5);
    for (const q of [take('rayne', 'combo0', true), take('rayne', 'air')]) { expect(q.stun).toBeGreaterThan(0); expect(q.n).toBeCloseTo(base.n, 5); } const k = take('kairo', 'combo0'), k0 = take('kairo', null); expect(k.stun).toBeGreaterThan(0); expect(k.n).toBeCloseTo(k0.n, 5);
  });
  it('艾莉亞：完美閃避使所有技能冷卻縮短 1.5 秒且不低於 0；一般閃避與其他角色不變', () => {
    const go = (c: any, perfect = true) => { const { w, p } = start(c); w.update({ ...noInput(), dash: true }); if (!perfect) p.dodgeAge = 0.2; p.cds = [5, 1, 0, 3]; expect(p.hit(20, p.b.x + 50)).toBe('dodge'); return p.cds; };
    expect(go('aria')).toEqual([3.5, 0, 0, 1.5]); expect(go('aria', false)).toEqual([5, 1, 0, 3]); expect(go('rayne')).toEqual([5, 1, 0, 3]);
  });
  it('凱洛：只有遠距射擊命中才回復 3 EP 並提高暴擊率', () => {
    const ep = (c: any, dx: number, o: object) => { const { s, w, p } = start(c), e = still(w, 'lmech', dx); s.profile.ep = 20; w.hurtEnemy(e, 5, { x: p.b.x, kb: 0, stun: 0, mv: 'combo0', seq: 1, ...o }); return s.profile.ep - 20; };
    expect(ep('kairo', 300, { shot: true })).toBe(3); expect(ep('kairo', 200, { shot: true })).toBe(0); expect(ep('kairo', 300, {})).toBe(0); expect(ep('kairo', 300, { shot: true, mv: undefined })).toBe(0); expect(ep('nova', 300, { shot: true })).toBe(0);
    const rate = (dx: number) => { const { w, p } = start('kairo'), e = still(w, 'lmech', dx); let n = 0; for (let i = 0; i < 4000; i++) { e.hp = 1e6; w.events.length = 0; w.hurtEnemy(e, 5, { x: p.b.x, kb: 0, stun: 0, mv: 'combo0', seq: i, shot: true }); if (w.events.some((q: any) => q.t === 'dmg' && q.crit)) n++; } return n / 4000; };
    expect(rate(300) - rate(200)).toBeGreaterThan(0.08); expect(rate(300) - rate(200)).toBeLessThan(0.16);
    const { s, w, p } = start('kairo'); still(w, 'lmech', 330); s.profile.ep = 20; p.d.regen = 0; p.start(p.def.combo[0], 'combo0'); run(w, 40); expect(s.profile.ep).toBe(23);
  });
  it('諾瓦：技能與無人機命中回復 2 EP，0.4 秒內只算一次；普攻不回復', () => {
    const { s, w, p } = start('nova'), e = still(w, 'lmech', 200); p.d.regen = 0; s.profile.ep = 20; const hit = (o: object) => w.hurtEnemy(e, 5, { x: p.b.x, kb: 0, stun: 0, seq: 1, ...o });
    hit({ mv: 'combo0' }); expect(s.profile.ep).toBe(20); for (let i = 0; i < 5; i++) hit({ mv: 'skill0', skill: true }); expect(s.profile.ep).toBe(22); w.stop = 0; run(w, 12); hit({ mv: 'skill0', skill: true }); expect(s.profile.ep).toBe(22); w.stop = 0; run(w, 16); hit({ mv: 'drone', skill: true }); expect(s.profile.ep).toBe(24);
    s.profile.ep = p.d.ep; w.stop = 0; run(w, 30); hit({ mv: 'skill0', skill: true }); expect(s.profile.ep).toBe(p.d.ep);
  });
});
describe('反擊強化與連續命中', () => {
  it('強化的那次出招只有第一下命中帶額外回饋，傷害倍率維持 1.6', () => { const { w, p } = start('aria'), e = foe(w, 'lmech', 45); e.passive = true; e.hp = e.maxHp = 1e6; expect(p.boost).toBe(1); p.counterT = 2.5; expect(p.boost).toBe(1.6); p.dir = 1; p.start(p.def.combo[3], 'combo3'); const ev: any[] = []; for (let i = 0; i < 40; i++) { w.update(noInput()); ev.push(...w.events.splice(0).filter((q: any) => q.t === 'hit')); } expect(ev.length).toBe(2); expect(ev.map((q) => q.boost)).toEqual([true, false]); expect(p.counterT).toBeLessThanOrEqual(0); });
  it('連續命中數：3 秒未命中或受擊歸零，評級仍依原規則保留', () => { const c = new Combo(); for (let i = 0; i < 6; i++) c.hit('combo0', i, 'normal', false, false); expect(c.hits).toBe(6); c.hurt('adventure'); expect([c.hits, c.n]).toEqual([0, 3]); c.hit('combo0', 9, 'normal', false, false); expect(c.hits).toBe(1); for (let i = 0; i < 181; i++) c.tick(1 / 60); expect([c.hits, c.n]).toEqual([0, 0]); });
});
describe('奧米伽護盾循環', () => {
  it.each([['story', 14, 1], ['adventure', 11, 1], ['guardian', 10, 0]] as const)('%s：核心外露 %d 秒；再次展開時 %d 座控制台已停機', (d, sec, free) => {
    const s = Session.start('rayne', d); s.profile.unlocked = 8; s.goto(8); const w = s.world, a = w.def.arenas.find((q) => q.boss)!; w.profile.seen.push('omega.in'); w.player.b.x = (a.x0 + 5) * 48; w.player.b.y = a.y * 48; for (let i = 0; i < 10; i++) { if (w.modal) w.closeModal(); w.update(noInput()); }
    const o = w.boss as Omega; expect(o).toBeInstanceOf(Omega); o.state = 'approach'; o.enter(2); o.transT = 0; expect(o.consoles.filter((c) => c.done)).toHaveLength(0); const tick = () => { s.profile.hp = 9999; w.player.inv = 1; w.stop = 0; w.slowT = 0; if (w.modal) w.closeModal(); w.update(noInput()); };
    o.consoles.forEach((c) => (c.done = true)); for (let i = 0; i < 5 && o.shieldUp; i++) tick(); expect(o.exposeT).toBeGreaterThan(sec - 0.1); expect(o.exposeT).toBeLessThanOrEqual(sec); for (let i = 0; i < 60 * (sec + 1) && !o.shieldUp; i++) tick(); expect(o.shieldUp).toBe(true); expect(o.cycle).toBe(2); expect(o.consoles.filter((c) => c.done)).toHaveLength(free);
    for (const c of o.consoles) if (!c.done) { expect(w.usable(w.props.find((p) => p.def.id === c.id)!)).toBe(true); c.done = true; } for (let i = 0; i < 5; i++) tick(); expect(o.shieldUp).toBe(false);
  });
});
