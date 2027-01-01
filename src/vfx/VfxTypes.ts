/** 特效的造形。有正式圖檔（art）時播放圖檔；沒有時以此造形作為備援，不屬於正式美術 */
export type Shape = 'arc' | 'cut' | 'star' | 'ring' | 'ground' | 'wave' | 'field' | 'bolts' | 'shards' | 'muzzle' | 'claw' | 'converge' | 'glow' | 'glitch' | 'helix';
/** base 握柄、tip 武器尖端／槍口、off 副手、chest 胸口、feet 腳底；world 為固定座標 */
export type AnchorName = 'base' | 'tip' | 'off' | 'chest' | 'feet' | 'world';
/** 正式圖集的播放方式。windup 由第一格漸進到最亮格；impact 直接由最亮格開始；attack 的最亮格對齊傷害判定；loop 循環；hold 停在最亮格；release 由第一格迅速衝到最亮格再消散；decay 只播消散段 */
export type PlayMode = 'windup' | 'impact' | 'attack' | 'loop' | 'hold' | 'release' | 'decay';
export interface Pal { core: number; main: number; edge: number; dark: number }
export interface VfxDef {
  id: string; shape: Shape; /** 正式圖檔的資源 ID */ art?: string; /** 正式圖的播放方式；省略時由 SheetAnim.playMode 推斷 */ play?: PlayMode; /** 這張正式圖存在時不播放本項（圖上已包含） */ inside?: string; /** 一併在角色後方播放的另一張正式圖 */ pair?: string;
  /** 全長與最亮時刻（秒）。揮擊類的最亮時刻會對齊傷害判定 */ dur: number; pk: number;
  pal: Pal; anchor?: AnchorName; /** 跟隨角色直到判定後這麼久，之後留在原地 */ stick?: number; layer?: 'back' | 'front';
  r?: number; /** 垂直壓扁比例 */ ry?: number; /** 粗細 */ w?: number; /** 起訖角度：0 為正前方，負值向上 */ a0?: number; a1?: number; /** 邊緣不規則程度 */ /** 星芒向四周均勻放射，而非偏向打擊方向 */ even?: boolean; jag?: number; rot?: number; n?: number; len?: number; h?: number; ox?: number; oy?: number; alpha?: number;
  /** 附帶的局部光半徑 */ light?: number; /** 次要效果：低畫質不顯示 */ minor?: boolean; /** ui 類特效以真實時間播放，其餘隨模擬時間 */ clock?: 'sim' | 'real'; /** 池滿時優先保留較大者 */ pri?: number;
  /** 出現時噴出的粒子 */ parts?: Burst[];
}
export type PartKind = 'spark' | 'ember' | 'debris' | 'rise' | 'smoke' | 'bit';
export interface Burst { /** 產生範圍半徑：大量粒子分散產生，不會疊成白球 */ area?: number; k: PartKind; n: number; v: number; l: number; r: number; c: number; /** 主方向與散布角 */ a?: number; spread?: number; up?: number; minor?: boolean }
/** 時間軸上的一個節點 */
export interface Cue { /** 相對出招的時間 */ t: number; /** 對應的傷害判定時間；尚未到達前被打斷就會取消 */ commit?: number; def: VfxDef; /** 第幾段傷害 */ i?: number; stage: Stage }
export type Stage = 'anticipation' | 'windup' | 'release' | 'impact' | 'followThrough' | 'recovery' | 'residual';
export interface MoveVfx {
  /** 每段傷害對應的動作影格；省略時採 fit.json 量測值 */ hit?: number[]; /** 多段射擊兩發之間的影格 */ rest?: number; /** 整圈旋轉的週期 */ spin?: number;
  wind?: VfxDef[]; /** 每段傷害的演出；段數較少時沿用最後一項 */ hits?: VfxDef[][]; end?: VfxDef[];
}
