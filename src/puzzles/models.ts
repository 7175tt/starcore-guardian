import { Rng } from '../utils/math';
/** 所有解謎以純資料模型實作：UI、自動測試與魔王戰共用同一套規則。 */
export interface PuzzleBase { type: string; title: string; brief: string; solved: boolean; moves: number; reset(): void; hints: string[] }
export const GLYPH = ['▲', '●', '■', '◆', '★', '✚'];
export const GLYPH_COLOR = ['#ff6a5c', '#4fb8ff', '#5fe08a', '#ffc94d', '#d07bff', '#f4f7ff'];
export const GLYPH_NAME = ['赤三角', '蒼圓', '翠方塊', '金菱', '紫星', '白十字'];

// ---------- 1. 能源連接 ----------
const N = 1, E = 2, S = 4, W = 8;
const DX: Record<number, number> = { 1: 0, 2: 1, 4: 0, 8: -1 }, DY: Record<number, number> = { 1: -1, 2: 0, 4: 1, 8: 0 };
const OPP: Record<number, number> = { 1: 4, 2: 8, 4: 1, 8: 2 };
export const rotMask = (m: number, r: number) => { for (let i = 0; i < r; i++) m = ((m << 1) & 15) | (m >> 3); return m; };
export interface CircuitCell { mask: number; rot: number; /** 1 = 位於設計解答的路徑上 */ sol: number; locked?: boolean }
export class CircuitPuzzle implements PuzzleBase {
  type = 'circuit'; solved = false; moves = 0; cells: CircuitCell[] = []; private init: number[] = [];
  ends: { color: number; row: number; side: 'src' | 'dst' }[] = [];
  lit: number[] = [];
  constructor(public title: string, public brief: string, public w: number, public h: number, seed: number, public colors = 1, public sinksPer = 1, public hints: string[] = []) {
    const base = new Rng(seed);
    for (let tries = 0; ; tries++) {
      if (tries > 4000) throw new Error('circuit generation failed ' + title);
      if (this.generate(new Rng(base.int(1e9)))) break;
    }
    const r = new Rng(seed + 7);
    do {
      this.cells.forEach((c) => (c.rot = c.locked ? 0 : r.int(4)));
      this.evaluate();
    } while (this.solved);
    this.init = this.cells.map((c) => c.rot);
  }
  private generate(r: Rng): boolean {
    const { w, h } = this, sol: number[] = new Array(w * h).fill(0);
    this.ends = [];
    const srcRows = r.shuffle([...Array(h).keys()]).slice(0, this.colors).sort((a, b) => a - b);
    const dstRows = r.shuffle([...Array(h).keys()]);
    const own: number[] = new Array(w * h).fill(-1);
    for (let c = 0; c < this.colors; c++) {
      const sr = srcRows[c]; if (own[sr * w] >= 0) return false;
      const sinks = [dstRows[c * this.sinksPer], ...(this.sinksPer > 1 ? dstRows.slice(c * this.sinksPer + 1, (c + 1) * this.sinksPer) : [])];
      this.ends.push({ color: c, row: sr, side: 'src' });
      own[sr * w] = c; sol[sr * w] |= W;
      for (let k = 0; k < sinks.length; k++) {
        const goal = sinks[k] * w + w - 1;
        this.ends.push({ color: c, row: sinks[k], side: 'dst' });
        // 由已擁有的格子隨機擴張至目標
        const starts = own.map((o, i) => (o === c ? i : -1)).filter((i) => i >= 0);
        if (own[goal] >= 0 && own[goal] !== c) return false;
        if (own[goal] !== c) {
          const prev = new Map<number, [number, number]>(); const seen = new Set(starts); const q = [starts[r.int(starts.length)]];
          let ok = false;
          while (q.length) {
            const cur = r.next() < 0.7 ? q.pop()! : q.splice(r.int(q.length), 1)[0];
            if (cur === goal) { ok = true; break; }
            for (const d of r.shuffle([N, E, S, W])) {
              const x = (cur % w) + DX[d], y = Math.floor(cur / w) + DY[d], ni = y * w + x;
              if (x < 0 || y < 0 || x >= w || y >= h || seen.has(ni) || own[ni] >= 0) continue;
              seen.add(ni); prev.set(ni, [cur, d]); q.push(ni);
            }
          }
          if (!ok) return false;
          let cur = goal;
          while (prev.has(cur)) { const [p, d] = prev.get(cur)!; sol[p] |= d; sol[cur] |= OPP[d]; own[cur] = c; cur = p; if (own[p] === c && !prev.has(p)) break; }
        }
        sol[goal] |= E;
      }
    }
    const shapes = [N | S, N | E, N | E | S];
    this.cells = sol.map((m) => {
      if (!m) { const s = shapes[r.int(3)]; return { mask: s, rot: 0, sol: 0 }; }
      return { mask: m, rot: 0, sol: 1, locked: m === 15 };
    });
    return true;
  }
  maskAt(i: number) { return rotMask(this.cells[i].mask, this.cells[i].rot); }
  rotate(i: number) { if (this.solved || this.cells[i].locked) return; this.cells[i].rot = (this.cells[i].rot + 1) % 4; this.moves++; this.evaluate(); }
  evaluate() {
    const { w, h } = this; this.lit = new Array(w * h).fill(-1); let mix = false;
    for (const e of this.ends.filter((x) => x.side === 'src')) {
      const s = e.row * w; if (!(this.maskAt(s) & W)) continue;
      const q = [s]; if (this.lit[s] >= 0 && this.lit[s] !== e.color) { mix = true; continue; } this.lit[s] = e.color;
      while (q.length) {
        const c = q.pop()!;
        for (const d of [N, E, S, W]) {
          if (!(this.maskAt(c) & d)) continue;
          const x = (c % w) + DX[d], y = Math.floor(c / w) + DY[d], n = y * w + x;
          if (x < 0 || y < 0 || x >= w || y >= h || !(this.maskAt(n) & OPP[d])) continue;
          if (this.lit[n] === e.color) continue;
          if (this.lit[n] >= 0) { mix = true; continue; }
          this.lit[n] = e.color; q.push(n);
        }
      }
    }
    this.solved = !mix && this.ends.every((e) => { const i = e.row * w + (e.side === 'src' ? 0 : w - 1); return this.lit[i] === e.color && !!(this.maskAt(i) & (e.side === 'src' ? W : E)); });
  }
  reset() { this.cells.forEach((c, i) => (c.rot = this.init[i])); this.moves = 0; this.evaluate(); }
}

// ---------- 2. 密碼破解 ----------
export class CodePuzzle implements PuzzleBase {
  type = 'code'; solved = false; moves = 0; input = ''; feedback = '';
  constructor(public title: string, public brief: string, private answer: string, public hints: string[]) {}
  get length() { return this.answer.length; }
  press(d: string) { if (this.solved || this.input.length >= this.length) return; this.input += d; this.feedback = ''; if (this.input.length === this.length) this.submit(); }
  back() { this.input = this.input.slice(0, -1); }
  private submit() { this.moves++; if (this.input === this.answer) { this.solved = true; this.feedback = '密碼正確'; } else { this.feedback = '密碼錯誤，請重新比對紀錄。'; this.input = ''; } }
  reset() { this.input = ''; this.feedback = ''; }
}

// ---------- 3. 顏色與符號順序 ----------
export class SequencePuzzle implements PuzzleBase {
  type = 'sequence'; solved = false; moves = 0; input: number[] = []; feedback = '';
  constructor(public title: string, public brief: string, public answer: number[], public hints: string[], public symbols = 6) {}
  press(i: number) {
    if (this.solved) return; this.moves++;
    if (this.answer[this.input.length] !== i) { this.input = []; this.feedback = '順序錯誤，裝置已重置。'; return; }
    this.input.push(i); this.feedback = '';
    if (this.input.length === this.answer.length) { this.solved = true; this.feedback = '順序正確'; }
  }
  reset() { this.input = []; this.feedback = ''; }
}

// ---------- 4. 雷射反射 ----------
export type LCell = { k: 'empty' } | { k: 'mirror'; o: 0 | 1; sol: 0 | 1 } | { k: 'target'; c: number } | { k: 'wall' };
export class LaserPuzzle implements PuzzleBase {
  type = 'laser'; solved = false; moves = 0; cells: LCell[] = []; src: { x: number; y: number; dx: number; dy: number; c: number }[] = [];
  beams: { c: number; pts: [number, number][] }[] = []; hit = new Set<number>(); private init: number[] = [];
  constructor(public title: string, public brief: string, public w: number, public h: number, seed: number, public targets: number, public turns: number, public emitters = 1, public hints: string[] = []) {
    const base = new Rng(seed);
    for (let t = 0; ; t++) { if (t > 20000) throw new Error('laser generation failed ' + title); if (this.generate(new Rng(base.int(1e9)))) break; }
    const r = new Rng(seed + 3);
    do { this.cells.forEach((c) => { if (c.k === 'mirror') c.o = r.int(2) as 0 | 1; }); this.trace(); } while (this.solved);
    this.init = this.cells.map((c) => (c.k === 'mirror' ? c.o : 0));
  }
  private generate(r: Rng): boolean {
    const { w, h } = this; this.cells = Array.from({ length: w * h }, () => ({ k: 'empty' }) as LCell); this.src = [];
    const used = new Set<number>();
    const rows = r.shuffle([...Array(h).keys()]);
    for (let e = 0; e < this.emitters; e++) {
      let x = -1, y = rows[e], dx = 1, dy = 0; this.src.push({ x, y, dx, dy, c: e });
      const segs: number[][] = [];
      for (let t = 0; t <= this.turns; t++) {
        const len = 1 + r.int(Math.max(1, (dx ? w : h) - 2)) + (t === 0 ? 1 : 1); const seg: number[] = [];
        for (let k = 0; k < len; k++) {
          x += dx; y += dy; if (x < 0 || y < 0 || x >= w || y >= h || used.has(y * w + x)) return false;
          used.add(y * w + x); seg.push(y * w + x);
        }
        if (t < this.turns) { const i = seg.pop()!; const o = r.int(2) as 0 | 1; this.cells[i] = { k: 'mirror', o, sol: o }; [dx, dy] = o === 0 ? [-dy, -dx] : [dy, dx]; }
        segs.push(seg);
      }
      const last = segs[segs.length - 1]; if (!last.length) return false;
      this.cells[last[last.length - 1]] = { k: 'target', c: e };
      const more = this.targets - 1; const cand = segs.slice(1, -1).filter((s) => s.length); if (cand.length < more) return false;
      r.shuffle(cand).slice(0, more).forEach((s) => (this.cells[s[r.int(s.length)]] = { k: 'target', c: e }));
    }
    let decoy = this.turns; while (decoy-- > 0) { const i = r.int(w * h); if (!used.has(i) && this.cells[i].k === 'empty') this.cells[i] = r.next() < 0.6 ? { k: 'mirror', o: 0, sol: 0 } : { k: 'wall' }; }
    return true;
  }
  rotate(i: number) { const c = this.cells[i]; if (this.solved || c.k !== 'mirror') return; c.o = c.o ? 0 : 1; this.moves++; this.trace(); }
  trace() {
    this.beams = []; this.hit.clear(); const { w, h } = this;
    for (const s of this.src) {
      let { x, y, dx, dy } = s; const pts: [number, number][] = [[x, y]]; const seen = new Set<string>();
      for (;;) {
        x += dx; y += dy; const key = `${x},${y},${dx},${dy}`; if (seen.has(key)) break; seen.add(key);
        if (x < 0 || y < 0 || x >= w || y >= h) { pts.push([x, y]); break; }
        const c = this.cells[y * w + x];
        if (c.k === 'wall') { pts.push([x, y]); break; }
        if (c.k === 'target' && c.c === s.c) this.hit.add(y * w + x);
        if (c.k === 'mirror') { pts.push([x, y]); [dx, dy] = c.o === 0 ? [-dy, -dx] : [dy, dx]; }
      }
      this.beams.push({ c: s.c, pts });
    }
    this.solved = this.cells.every((c, i) => c.k !== 'target' || this.hit.has(i));
  }
  reset() { this.cells.forEach((c, i) => { if (c.k === 'mirror') c.o = this.init[i] as 0 | 1; }); this.moves = 0; this.trace(); }
}

// ---------- 8. 電力分配 ----------
export interface PowerDevice { id: string; name: string; cost: number; note?: string }
export type PowerRule = { k: 'need'; id: string } | { k: 'atLeast'; ids: string[]; n: number } | { k: 'exclude'; a: string; b: string } | { k: 'requires'; a: string; b: string };
export class PowerPuzzle implements PuzzleBase {
  type = 'power'; solved = false; moves = 0; on = new Set<string>(); feedback = '';
  constructor(public title: string, public brief: string, public capacity: number, public devices: PowerDevice[], public rules: PowerRule[], public hints: string[]) {}
  get load() { return this.devices.filter((d) => this.on.has(d.id)).reduce((a, d) => a + d.cost, 0); }
  ruleText(r: PowerRule) {
    const n = (id: string) => this.devices.find((d) => d.id === id)!.name;
    return r.k === 'need' ? `「${n(r.id)}」必須供電` : r.k === 'atLeast' ? `${r.ids.map((i) => `「${n(i)}」`).join('、')}至少啟動 ${r.n} 項` : r.k === 'exclude' ? `「${n(r.a)}」與「${n(r.b)}」不可同時供電` : `「${n(r.a)}」供電時，必須同時啟動「${n(r.b)}」`;
  }
  ok(r: PowerRule, on = this.on) { return r.k === 'need' ? on.has(r.id) : r.k === 'atLeast' ? r.ids.filter((i) => on.has(i)).length >= r.n : r.k === 'exclude' ? !(on.has(r.a) && on.has(r.b)) : !on.has(r.a) || on.has(r.b); }
  toggle(id: string) { if (this.solved) return; if (this.on.has(id)) this.on.delete(id); else this.on.add(id); this.feedback = ''; }
  commit() {
    this.moves++;
    if (this.load > this.capacity) this.feedback = `超載：${this.load} / ${this.capacity}，斷路器跳脫。`;
    else if (!this.rules.every((r) => this.ok(r))) this.feedback = '供電條件尚未滿足。';
    else { this.solved = true; this.feedback = '電力分配完成'; }
  }
  solutions() {
    const res: string[][] = [];
    for (let m = 0; m < 1 << this.devices.length; m++) {
      const ids = this.devices.filter((_, i) => m & (1 << i)); const set = new Set(ids.map((d) => d.id));
      if (ids.reduce((a, d) => a + d.cost, 0) <= this.capacity && this.rules.every((r) => this.ok(r, set))) res.push([...set]);
    }
    return res;
  }
  reset() { this.on.clear(); this.feedback = ''; }
}
export type Puzzle = CircuitPuzzle | CodePuzzle | SequencePuzzle | LaserPuzzle | PowerPuzzle;

export type PuzzleSpec =
  | { type: 'circuit'; title: string; brief: string; w: number; h: number; seed: number; colors?: number; sinks?: number; hints?: string[] }
  | { type: 'code'; title: string; brief: string; answer: string; hints: string[] }
  | { type: 'sequence'; title: string; brief: string; answer: number[]; hints: string[] }
  | { type: 'laser'; title: string; brief: string; w: number; h: number; seed: number; targets: number; turns: number; emitters?: number; hints?: string[] }
  | { type: 'power'; title: string; brief: string; capacity: number; devices: PowerDevice[]; rules: PowerRule[]; hints: string[] };
const CIRCUIT_HINTS = ['從左側的能源來源開始，讓每一段導管都接上前一段。', '也從右側的目標往回推：最後一格必須朝右開口。', '同色導管才能相連；多餘的導管不需要使用。'];
const LASER_HINTS = ['點擊反射鏡可切換「／」與「＼」兩種角度。', '光束會穿過目標繼續前進，所以一道光束可以連續命中多個目標。', '從最後一個目標往回推，找出必須經過的鏡子；有些鏡子是多餘的。'];
export function makePuzzle(s: PuzzleSpec): Puzzle {
  switch (s.type) {
    case 'circuit': return new CircuitPuzzle(s.title, s.brief, s.w, s.h, s.seed, s.colors ?? 1, s.sinks ?? 1, s.hints ?? CIRCUIT_HINTS);
    case 'code': return new CodePuzzle(s.title, s.brief, s.answer, s.hints);
    case 'sequence': return new SequencePuzzle(s.title, s.brief, s.answer, s.hints);
    case 'laser': return new LaserPuzzle(s.title, s.brief, s.w, s.h, s.seed, s.targets, s.turns, s.emitters ?? 1, s.hints ?? LASER_HINTS);
    case 'power': return new PowerPuzzle(s.title, s.brief, s.capacity, s.devices, s.rules, s.hints);
  }
}
