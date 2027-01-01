/** 固定容量的物件池：啟用中的物件排在前段，釋放時與末端交換，不產生新陣列 */
export class VfxPool<T> {
  readonly all: T[] = []; n = 0; /** 累計因池滿而未播放的次數 */ dropped = 0;
  constructor(public cap: number, private make: () => T, /** 歸還時解除對敵人等大型物件的參照 */ private reset?: (o: T) => void) {}
  take(): T | null { if (this.n >= this.cap) { this.dropped++; return null; } if (this.n === this.all.length) this.all.push(this.make()); return this.all[this.n++]; }
  free(i: number) { const a = this.all, l = --this.n, t = a[i]; a[i] = a[l]; a[l] = t; this.reset?.(t); }
  clear() { if (this.reset) for (let i = 0; i < this.n; i++) this.reset(this.all[i]); this.n = 0; }
}
