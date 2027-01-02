import { artEl } from '../art/registry';
import { audio } from '../audio/AudioManager';
import type { World } from '../core/World';
import { AFFIXES, SCHOOLS, type AffixId, type School } from '../data/items/affixes';
import { FX_DESC, ITEMS, RARITY, SLOT_NAME, itemName, type Fx, type Slot } from '../data/items';
import { compare, affixSlots, canDismantle, dismantle, dismantleGain, IMPRINT, imprint, listGear, plusCap, recommend, slotAffixes, toggleLock, type FilterKey, type SortKey } from '../systems/gear';
import { compareGear, equip, gearCost, upgradeGear } from '../systems/profile';
import { btn, costEl, h } from './dom';
import { modText } from './App';
export type Ask = (text: string, yes: string, fn: () => void) => void;
let sort: SortKey = 'rarity', filter: FilterKey = 'all', open = ''; // 檢視偏好，僅保留於本次執行
const NUM = ['Ⅰ', 'Ⅱ'];
/** 與目前裝備的差異：變好為綠色、變差為紅橘色，箭頭表示數值增減；另列特殊效果的得失 */
export function diffEl(w: World, id: string): HTMLElement {
  const p = w.profile, l = compare(p, id), d = compareGear(p, id), lost = (f: Fx) => h('p', { class: 'cmpfx dn2' }, h('b', {}, '－ 失去　'), FX_DESC[f]);
  return h('div', { class: 'cmpbox' }, h('small', {}, `與裝備中的${itemName(d.from, p.char)}相比`), h('p', { class: 'cmp' }, ...(l.length ? l.map((q) => h('span', { class: q.good ? 'up' : 'dn2', title: `${q.from} → ${q.to}`, 'aria-label': `${q.name} ${q.delta}，${q.good ? '變好' : '變差'}` }, `${q.up ? '↑' : '↓'} ${q.name} ${q.delta}`)) : ['數值相同'])), d.gain.length ? h('p', { class: 'cmpfx up' }, h('b', {}, '＋ 獲得上述特殊效果')) : null, ...d.lose.map(lost));
}
/** 裝備面板；up 為在強化站（可強化、刻印、分解） */
export function gearView(w: World, up: boolean, re: () => void, ask: Ask): HTMLElement {
  const p = w.profile, seg = <T extends string>(n: string, l: [T, string][], cur: T, set: (v: T) => void) => h('div', { class: 'opt gfil' }, h('span', {}, n), h('div', { class: 'segs' }, ...l.map(([v, t]) => h('button', { type: 'button', class: 'seg' + (v === cur ? ' on' : ''), 'aria-pressed': String(v === cur), onClick: () => { audio.sfx('ui'); set(v); re(); } }, t)))); const chg = () => { w.player.refresh(); re(); };
  const sets = Object.entries(w.player.d.sets) as [School, number][]; const active = sets.filter(([, n]) => n >= 2);
  return h('section', { class: 'panel' }, h('h3', {}, '裝備', costEl(p)),
    h('div', { class: 'opt' }, h('span', {}, '快速裝備'), h('div', { class: 'lvls' }, ...(Object.keys(SCHOOLS) as School[]).map((s) => btn(`${SCHOOLS[s].icon} ${SCHOOLS[s].name}`, () => { p.equip = recommend(p, s); chg(); }, { class: 'sm', title: SCHOOLS[s].desc })))),
    h('p', { class: 'fx' }, active.length ? active.map(([s, n]) => `${SCHOOLS[s].icon} ${SCHOOLS[s].name}共鳴（${n}）：${SCHOOLS[s].bonus} +${Math.round(SCHOOLS[s].v * (n >= 3 ? 2 : 1) * 100)}%`).join('　') : '裝備 2 件同流派的詞條可啟動流派共鳴，3 件效果加倍。詞條於強化站刻印。'),
    seg<SortKey>('排序', [['rarity', '稀有度'], ['plus', '強化等級'], ['name', '名稱']], sort, (v) => (sort = v)), seg<FilterKey>('篩選', [['all', '全部'], ['upgradable', '可強化'], ['affix', '有詞條'], ['fx', '有特效'], ['locked', '已鎖定']], filter, (v) => (filter = v)),
    ...(Object.keys(SLOT_NAME) as Slot[]).map((sl) => h('div', { class: 'slot' }, h('h4', {}, SLOT_NAME[sl]), h('div', { class: 'gear' }, ...listGear(p, sl, sort, filter).map((g) => {
      const i = ITEMS[g.id], on = p.equip[sl] === g.id, c = gearCost(g), max = g.plus >= plusCap(p), n = affixSlots(p, g); const eq = () => { equip(p, g.id); chg(); };
      const picker = (k: number) => h('div', { class: 'afx' }, ...slotAffixes(sl).filter((a) => !g.affix?.includes(a)).map((a) => btn([`${SCHOOLS[AFFIXES[a].school].icon} ${AFFIXES[a].name}`, h('small', {}, AFFIXES[a].desc)], () => { const go = () => { if (imprint(p, g.id, a, k)) { open = ''; audio.sfx('levelup'); chg(); } }; if (g.affix?.[k]) ask(`以「${AFFIXES[a].name}」覆蓋現有的「${AFFIXES[g.affix[k]].name}」？`, '覆蓋刻印', go); else go(); }, { class: 'sm', disabled: p.crystals < IMPRINT.crystals || p.parts < IMPRINT.parts })));
      return h('div', { class: 'gi' + (on ? ' on' : ''), style: `--c:${RARITY[i.rarity].color}` }, artEl(`item_${sl}_${i.rarity}`), h('div', {}, h('b', {}, (g.lock ? '【鎖定】' : '') + itemName(g.id, p.char) + (g.plus ? ` +${g.plus}` : '')), h('small', {}, `${'◆'.repeat(i.rarity + 1)} ${RARITY[i.rarity].name}${on ? '・裝備中' : ''}`), h('p', {}, modText(i.mods, g.plus)), i.fx ? h('p', { class: 'fx' }, FX_DESC[i.fx]) : null,
        ...(g.affix ?? []).map((a: AffixId) => h('p', { class: 'fx' }, `${SCHOOLS[AFFIXES[a].school].icon} ${AFFIXES[a].name}：${AFFIXES[a].desc}`)), on ? null : diffEl(w, g.id),
        h('div', { class: 'row grow' }, on ? null : btn('裝備', eq, { class: 'sm' }), up ? btn(max ? '已達上限' : ['強化', costEl(c)], () => { if (upgradeGear(p, g.id)) { audio.sfx('levelup'); chg(); } }, { class: 'sm', disabled: max || p.crystals < c.crystals || p.parts < c.parts }) : null,
          ...(up ? [...Array(n)].map((_, k) => (k > (g.affix?.length ?? 0) ? null : btn([`${g.affix?.[k] ? '重刻' : '刻印'}詞條${n > 1 ? NUM[k] : ''}`, costEl(IMPRINT)], () => { const q = g.id + k; open = open === q ? '' : q; re(); }, { class: 'sm' }))) : []), btn(g.lock ? '解除鎖定' : '鎖定', () => { toggleLock(p, g.id); re(); }, { class: 'sm' }),
          up && canDismantle(p, g) ? btn('分解', () => { const r = dismantleGain(g); ask(`分解「${itemName(g.id, p.char)}」可得能源晶石 ${r.crystals}、科技材料 ${r.parts}。分解後無法復原，確定嗎？`, '分解', () => { if (dismantle(p, g.id)) { audio.sfx('door'); chg(); } }); }, { class: 'sm warn' }) : null), up && open.startsWith(g.id) && open.length === g.id.length + 1 ? picker(+open.slice(-1)) : null));
    })))));
}
