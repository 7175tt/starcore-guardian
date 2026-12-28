import { artEl } from '../art/registry';
import { audio } from '../audio/AudioManager';
import { DIFFICULTY, type Difficulty } from '../config/constants';
import { LabSession, RushSession } from '../core/Trial';
import { ACHIEVEMENTS, type AchCat, type AchCtx } from '../data/achievements';
import { CHARACTERS, CHAR_IDS, type CharId } from '../data/characters';
import { ENEMIES, type EnemyKind } from '../data/enemies';
import { BOSSES } from '../data/enemies/bosses';
import { getLevel, LEVEL_COUNT } from '../data/levels';
import { CHALLENGES, type ChalId } from '../data/ngplus';
import { meta } from '../systems/meta';
import { inheritText } from '../systems/ngplus';
import type { Profile } from '../systems/profile';
import { btn, clear, h } from './dom';
export const DIFFS: Difficulty[] = ['story', 'adventure', 'guardian'];
export const seg = <T,>(label: string, l: [string, T][], get: () => T, set: (v: T) => void) => { const bs = l.map(([t, v]) => h('button', { type: 'button', class: 'seg', onClick: () => { set(v); audio.sfx('ui'); upd(); } }, t)), upd = () => l.forEach(([, v], i) => { const on = get() === v; bs[i].classList.toggle('on', on); bs[i].setAttribute('aria-pressed', String(on)); }); upd(); return h('div', { class: 'opt' }, h('span', {}, label), h('div', { class: 'segs' }, ...bs)); };
export const fmtRush = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
const bossOf = (n: number) => BOSSES[getLevel(n).arenas.find((a) => a.boss)!.boss!];
/** 守衛挑戰與訓練場的入口 */
export function challengeBody(saves: Profile[], go: (s: RushSession | LabSession) => void): HTMLElement[] {
  let char: CharId = 'rayne', diff: Difficulty = 'adventure', tier = 1, own = false; const met = new Set([...meta.bosses, ...saves.flatMap((p) => p.flags.filter((f) => /^L\d\.boss$/.test(f)).map((f) => bossOf(+f[1]).kind))]); const list = h('div', { class: 'gear' }); const all = [...Array(LEVEL_COUNT)].map((_, i) => i + 1), open = all.every((n) => met.has(bossOf(n).kind));
  const rec = (k: string) => { const r = meta.rush[k + ':' + diff]; return r ? `最佳 ${fmtRush(r.time)}・受擊 ${r.hits} 次・${CHARACTERS[r.char as CharId]?.name ?? ''}` : '尚無紀錄'; };
  const draw = () => { clear(list); list.append(h('div', { class: 'gi tx', style: '--c:#ffcf5a' }, h('div', {}, h('b', {}, '守衛連戰'), h('small', {}, '依序對戰八位守衛，治療裝置全程共用'), h('p', {}, rec('all')), btn(open ? '開始連戰' : '擊敗所有守衛後開放', () => go(new RushSession(char, diff, all)), { class: 'sm pri', disabled: !open }))), ...all.map((n) => { const b = bossOf(n), k = met.has(b.kind); return h('div', { class: 'gi tx', style: `--c:${b.color}` }, h('div', {}, h('b', {}, k ? b.name : '？？？'), h('small', {}, `第 ${n} 關守衛`), h('p', {}, rec(b.kind)), btn(k ? '單獨挑戰' : '於主線擊敗後開放', () => go(new RushSession(char, diff, [n])), { class: 'sm', disabled: !k }))); })); }; draw();
  const mine = () => saves.filter((p) => p.char === char).sort((a, b) => b.lvl - a.lvl)[0]; const ownEl = h('div'); const drawOwn = () => { clear(ownEl); const m = mine(); if (!m) own = false; ownEl.append(m ? seg('角色配置', [['標準配置', false], [`存檔中的${CHARACTERS[char].name}（Lv.${m.lvl}）`, true]], () => own, (v) => (own = v)) : h('p', { class: 'dim' }, `沒有${CHARACTERS[char].name}的存檔，使用標準配置。`)); }; drawOwn();
  return [h('section', { class: 'panel' }, seg('角色', CHAR_IDS.map((c) => [CHARACTERS[c].name, c] as [string, CharId]), () => char, (v) => { char = v; drawOwn(); }), seg('難度', DIFFS.map((d) => [DIFFICULTY[d].name, d] as [string, Difficulty]), () => diff, (v) => { diff = v; draw(); })), h('section', { class: 'panel' }, h('h3', {}, '守衛挑戰'), h('p', { class: 'dim' }, '所有人使用相同的標準配置，成績依難度分別記錄。不影響主線進度。'), list), h('section', { class: 'panel' }, h('h3', {}, '訓練場'), h('p', { class: 'dim' }, '自由練習連段、防禦與閃避。場內一切都不會寫入存檔。'), seg('強度', all.map((n) => [String(n), n] as [string, number]), () => tier, (v) => (tier = v)), ownEl, h('footer', {}, btn('進入訓練場', () => go(new LabSession(char, diff, tier, own ? mine() : undefined)), { class: 'pri' })))];
}
/** 訓練場的暫停頁 */
export function labBody(s: LabSession): HTMLElement[] {
  const o = s.opt, w = s.world, re = () => s.spawn(), b = [['開', true], ['關', false]] as [string, boolean][]; const kinds = Object.values(ENEMIES).filter((e) => !(e.kind in BOSSES));
  return [h('section', { class: 'panel' }, h('h3', {}, '訓練設定'), h('div', { class: 'opt' }, h('span', {}, '對手'), h('div', { class: 'lvls' }, ...kinds.map((e) => { const x: HTMLElement = btn(e.name, () => { o.kind = e.kind as EnemyKind; x.parentElement!.querySelectorAll('.on').forEach((q) => q.classList.remove('on')); x.classList.add('on'); re(); }, { class: 'sm' + (o.kind === e.kind ? ' on' : '') }); return x; }))), seg('數量', [['1', 1], ['2', 2], ['3', 3]], () => o.n, (v) => { o.n = v; re(); }), seg('行為', [['靜止', true], ['正常進攻', false]], () => o.still, (v) => { o.still = v; re(); }), seg('生命自動補滿', b, () => o.hp, (v) => (o.hp = v)), seg('能量自動補滿', b, () => o.ep, (v) => (o.ep = v)), seg('技能立即冷卻', b, () => o.cd, (v) => (o.cd = v)), h('p', {}, `本段連擊傷害 ${Math.round(w.labStat.dmg)}　最高每秒傷害 ${Math.round(w.labStat.best)}`), btn('重新配置對手', re, { class: 'sm' }))];
}
export function achBody(x: AchCtx): HTMLElement[] {
  const n = ACHIEVEMENTS.filter((a) => x.m.ach[a.id]).length, cats = [...new Set(ACHIEVEMENTS.map((a) => a.cat))] as AchCat[];
  return [h('section', { class: 'panel' }, h('div', { class: 'pct' }, h('b', {}, `${n} / ${ACHIEVEMENTS.length}`), h('span', {}, '已達成'))), ...cats.map((c) => h('section', { class: 'panel' }, h('h3', {}, c), h('div', { class: 'gear' }, ...ACHIEVEMENTS.filter((a) => a.cat === c).map((a) => { const at = x.m.ach[a.id], [v, t] = a.v(x); return h('div', { class: 'gi tx ach' + (at ? ' on' : ''), style: `--c:${at ? '#ffcf5a' : '#44566f'}` }, h('div', {}, h('b', {}, `${at ? '★' : '☆'} ${a.name}`), h('p', {}, a.desc), h('small', {}, at ? `達成於 ${new Date(at).toLocaleDateString('zh-TW')}` : t > 1 ? `進度 ${Math.min(v, t)} / ${t}` : '尚未達成'))); }))))];
}
/** 新周目確認頁：繼承內容、難度與挑戰 */
export function ngBody(p: Profile, go: (c: ChalId[], d: Difficulty) => void): HTMLElement[] {
  const t = inheritText(p), on = new Set<ChalId>(); let d = p.difficulty; const L = (n: string, l: string[]) => h('section', { class: 'panel' }, h('h3', {}, n), h('ul', {}, ...l.map((q) => h('li', {}, q))));
  return [h('section', { class: 'panel' }, h('div', { class: 'row grow' }, artEl('avatar_' + p.char)), h('h3', {}, `${CHARACTERS[p.char].name}・第 ${p.ng + 2} 周目`), h('p', {}, '敵人更強，且約三分之一會換成不同種類；強化上限提高至 +8，史詩以上裝備可刻印第二個詞條，重複取得的裝備會直接強化。'), h('p', {}, h('b', {}, '原本的通關進度會完整保留，新周目寫入另一個存檔槽。'))), L('會繼承', t.keep), L('會重置', t.reset),
    h('section', { class: 'panel' }, seg('難度', DIFFS.map((q) => [DIFFICULTY[q].name, q] as [string, Difficulty]), () => d, (v) => (d = v)), h('h3', {}, '可選挑戰'), h('p', { class: 'dim' }, '每啟用一項，守衛給予的晶石 +25%。旅程中無法更改。'), ...(Object.keys(CHALLENGES) as ChalId[]).map((c) => seg(`${CHALLENGES[c].name}：${CHALLENGES[c].desc}`, [['啟用', true], ['關閉', false]], () => on.has(c), (v) => { if (v) on.add(c); else on.delete(c); })), h('footer', {}, btn('選擇存檔槽並出發', () => go([...on], d), { class: 'pri big' })))];
}
