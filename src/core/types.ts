import type { Rect } from '../utils/math';
import type { Puzzle } from '../puzzles/models';
/** 以中心點與腳底描述的物理體：x 為中心、y 為腳底（重力反轉時為頭頂貼天花板） */
export interface Body { x: number; y: number; w: number; h: number; vx: number; vy: number; g: 1 | -1; ground: boolean; wall: number; ride: MovingPlat | null; drop: number; px: number; py: number }
export const makeBody = (x: number, y: number, w: number, h: number): Body => ({ x, y, w, h, vx: 0, vy: 0, g: 1, ground: false, wall: 0, ride: null, drop: 0, px: x, py: y });
export const rectOf = (b: Body): Rect => ({ x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h });
export interface MovingPlat { id: string; x: number; y: number; w: number; h: number; x0: number; y0: number; x1: number; y1: number; dx: number; dy: number; dir: 1 | -1; wait: number; def: import('../data/levels/schema').PlatDef; px: number; py: number; gone?: number }
export interface Strike { owner: 'p' | 'e'; src: any; ox: number; oy: number; w: number; h: number; both: boolean; life: number; dmg: number; kb: number; stun: number; heavy: boolean; emp: boolean; hits: Set<any>; x: number; y: number; ranged?: boolean; skill?: boolean; fixedDir?: number; /** 玩家招式名稱與出招序號 */ mv?: string; seq?: number; /** 敵方招式，供死因紀錄 */ atk?: import('../data/enemies').AttackDef | null }
export interface Projectile { id: number; owner: 'p' | 'e'; src: any; kind: string; x: number; y: number; vx: number; vy: number; r: number; dmg: number; life: number; kb: number; stun: number; heavy: boolean; pierce: boolean; homing: number; grav: number; hits: Set<any>; emp?: boolean; wave?: boolean; skill?: boolean; px: number; py: number; mv?: string; seq?: number; atk?: import('../data/enemies').AttackDef | null }
export interface Beam { id: number; src: any; x: number; y: number; ang: number; len: number; width: number; warn: number; warn0: number; life: number; life0: number; sweep: number; dmg: number; hit: boolean; aim: boolean; oy: number; atk?: import('../data/enemies').AttackDef | null }
export interface Column { id: number; x: number; y: number; w: number; warn: number; warn0: number; life: number; dmg: number; hit: boolean; src: any; atk?: import('../data/enemies').AttackDef | null }
/** 減速力場：只影響玩家移動速度 */
export interface Field { id: number; x: number; y: number; r: number; warn: number; warn0: number; life: number; src: any }
export interface Pickup { id: number; kind: 'crystal' | 'hp' | 'ep' | 'part'; n: number; x: number; y: number; vx: number; vy: number; t: number; px: number; py: number }
export interface Trap { x: number; y: number; life: number; dmg: number }
export interface GameEvent { t: string; x?: number; y?: number; [k: string]: any }
export type Modal =
  | { type: 'dialogue'; id: string }
  | { type: 'puzzle'; prop: string; puzzle: Puzzle; live?: boolean }
  | { type: 'log'; log: string }
  | { type: 'station' }
  | { type: 'loot'; item: string; dup: boolean }
  | { type: 'levelEnd' }
  | { type: 'trial' }
  | { type: 'dead' }
  | { type: 'ending' };
export interface InputState { left: boolean; right: boolean; up: boolean; down: boolean; jump: boolean; dash: boolean; attack: boolean; heavy: boolean; skill: boolean; guard: boolean; interact: boolean; heal: boolean; sel: number }
export const noInput = (): InputState => ({ left: false, right: false, up: false, down: false, jump: false, dash: false, attack: false, heavy: false, skill: false, guard: false, interact: false, heal: false, sel: -1 });
