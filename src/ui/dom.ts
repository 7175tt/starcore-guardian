import { audio } from '../audio/AudioManager';
import { BY_KEY } from '../art/catalog';
import { artUrl } from '../art/registry';
import { BOSS_FACE } from '../data/readability';
type Child = Node | string | null | undefined | false;
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, any> = {}, ...kids: (Child | Child[])[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === undefined || v === null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v); else if (k in e && !k.startsWith('aria')) (e as any)[k] = v; else e.setAttribute(k, v === true ? '' : String(v)); }
  for (const c of kids.flat()) if (c) e.append(c); return e;
}
export const btn = (label: Child | Child[], fn: () => void, o: Record<string, any> = {}) => h('button', { type: 'button', ...o, class: 'btn ' + (o.class ?? ''), onClick: () => { if (o.sfx !== 'none') audio.sfx(o.sfx ?? 'confirm'); fn(); } }, label);
/** 道具與貨幣圖示：正式圖未到位前以單字標籤呈現，不使用 Emoji */
const ITEM = { heal: ['療', '生命恢復裝置'], cell: ['能', '能量恢復裝置'], shield: ['盾', '緊急護盾'], crystal: ['晶', '能源晶石'], part: ['材', '科技材料'] } as const; export type ItemKey = keyof typeof ITEM;
export const itemIcon = (k: ItemKey) => { const a = BY_KEY.get('ui_it_' + k), u = a && artUrl(a); return u ? h('img', { class: 'itg', src: u, alt: ITEM[k][1], draggable: false }) : h('i', { class: 'itg g-' + k, title: ITEM[k][1], 'aria-label': ITEM[k][1] }, ITEM[k][0]); };
/** 費用或持有數：圖示＋數字 */
export const costEl = (c: { crystals: number; parts: number }) => h('span', { class: 'cost' }, itemIcon('crystal'), String(c.crystals), itemIcon('part'), String(c.parts));
/** 守衛的對話頭像：直接取正式待機圖頭部的區域；圖未到位時回傳 null */
export function bossFace(kind: string, form = 0): HTMLElement | null {
  const f = BOSS_FACE[kind], a = BY_KEY.get(`${kind === 'omega' ? ['omega', 'omega2', 'omega3'][form] ?? kind : kind}_idle`), u = a && artUrl(a); if (!f || !a || !u) return null; const [x, y, s] = f, n = a.frames ?? 1;
  return h('i', { class: 'bface', role: 'img', 'aria-label': a.name, style: `background-image:url("${u}");background-size:${(n / s) * 100}% ${100 / s}%;background-position:${(x / (n - s)) * 100}% ${(y / (1 - s)) * 100}%` });
}
export const clear = (e: Element) => { while (e.firstChild) e.firstChild.remove(); };
const vis = (e: HTMLElement) => e.offsetParent !== null && !(e as HTMLButtonElement).disabled;
/** 方向鍵空間導覽：在最上層視窗的可聚焦元件間移動 */
export function moveFocus(root: HTMLElement, dx: number, dy: number) {
  const l = [...root.querySelectorAll<HTMLElement>('button,input,select,[tabindex="0"]')].filter(vis); if (!l.length) return; const cur = document.activeElement as HTMLElement; if (!l.includes(cur)) { l[0].focus(); return; }
  const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best: HTMLElement | null = null, bs = 1e9; for (const e of l) { if (e === cur) continue; const r = e.getBoundingClientRect(); const px = dx ? (dx > 0 ? r.left - a.right : a.left - r.right) : (dy > 0 ? r.top - a.bottom : a.top - r.bottom); if (px < -4) continue; const off = dx ? Math.abs(r.top + r.height / 2 - ay) : Math.max(0, Math.abs(r.left + r.width / 2 - ax) - r.width / 2); const s = px + off * 2.2; if (s < bs) { bs = s; best = e; } }
  if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); audio.sfx('ui'); }
}
