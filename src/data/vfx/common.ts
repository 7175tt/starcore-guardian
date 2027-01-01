import type { Burst, Pal, VfxDef } from '../../vfx/VfxTypes';
export const PAL = {
  rayne: { core: 0xfff4d8, main: 0xff8a2c, edge: 0xffc25a, dark: 0xc2340c }, aria: { core: 0xfff0fb, main: 0xff3f9e, edge: 0xffa0dc, dark: 0xa01070 }, kairo: { core: 0xf2fbff, main: 0x3c9cff, edge: 0x9fe0ff, dark: 0x1440b0 }, nova: { core: 0xf4fff8, main: 0x2fe0a0, edge: 0xa8ffdc, dark: 0x0c7a64 },
  metal: { core: 0xffffff, main: 0xffd488, edge: 0xfff0c8, dark: 0xb07030 }, organic: { core: 0xfff0ff, main: 0xb45cf0, edge: 0xe0a8ff, dark: 0x5a1890 }, shield: { core: 0xffffff, main: 0x86ccff, edge: 0xd8f2ff, dark: 0x2c6cb0 }, stone: { core: 0xfffbe8, main: 0xd8c08a, edge: 0xffe8b8, dark: 0x6a5a40 }, energy: { core: 0xffffff, main: 0xa884ff, edge: 0xe0d0ff, dark: 0x5030b0 },
  danger: { core: 0xfff2e8, main: 0xff5a3c, edge: 0xffb090, dark: 0xa01818 }, gold: { core: 0xffffff, main: 0xffd860, edge: 0xfff2b0, dark: 0xb07a18 }, heal: { core: 0xf4fff4, main: 0x62f09a, edge: 0xb8ffd0, dark: 0x148048 }, smoke: { core: 0x9aa4b4, main: 0x6c7686, edge: 0x8a94a4, dark: 0x3a424e },
} satisfies Record<string, Pal>;
const P = Math.PI;
type O = Partial<VfxDef>;
/** 所有特效定義的登記表，供資源依賴與播放設定檢查使用 */
export const DEFS: VfxDef[] = []; const reg = (d: VfxDef) => (DEFS.push(d), d);
export const arc = (id: string, pal: Pal, a0: number, a1: number, r: number, w: number, o: O = {}): VfxDef => reg({ id, shape: 'arc', art: id, pal, a0: (a0 * P) / 180, a1: (a1 * P) / 180, r, w, ry: 1, dur: 0.24, pk: 0.05, anchor: 'chest', stick: 0.04, layer: 'front', jag: 0.2, ...o });
export const fx = (id: string, shape: VfxDef['shape'], pal: Pal, dur: number, o: O = {}): VfxDef => reg({ id, shape, art: id, pal, dur, pk: 0, anchor: 'world', layer: 'front', ...o });
export const spray = (k: Burst['k'], n: number, v: number, l: number, r: number, c: number, o: Partial<Burst> = {}): Burst => ({ k, n, v, l, r, c, ...o });
