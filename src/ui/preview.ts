import { source } from '../art/registry';
import { PLAYER_ANIMS } from '../art/catalog';
import type { CharId } from '../data/characters';
import { settings } from '../systems/settings';
import { h } from './dom';
/** 角色動畫預覽：播放正式動作圖（尚未製作者為佔位圖）。離開畫面後自動停止 */
export function charPreview(id: CharId) {
  const cv = h('canvas', { width: 480, height: 300, class: 'pv', role: 'img', 'aria-label': '動作預覽' }), c = cv.getContext('2d')!; const img = new Map<string, Promise<HTMLImageElement | HTMLCanvasElement>>(); let anim = 'idle', cur: HTMLImageElement | HTMLCanvasElement | null = null, t = 0, last = 0, seen = false, left = 0;
  const load = (a: string) => { if (!img.has(a)) img.set(a, source(`${id}_${a}`)); return img.get(a)!; };
  const play = (a: string, loops = 1) => { anim = a; left = loops; void load(a).then((i) => { if (anim === a) { cur = i; t = 0; } }); };
  const f = (now: number) => { if (cv.isConnected) seen = true; else if (seen) return; const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; const a = PLAYER_ANIMS[anim]; if (cur && a) { t += dt * a.fps * (anim === 'idle' ? 1 : 0.7); let k = Math.floor(t); if (k >= a.n && anim !== 'idle' && --left <= 0) { play('idle'); k = a.n - 1; } else if (k >= a.n) { t -= a.n; k %= a.n; } if (!settings.motion && anim === 'idle') k = 0; const w = cur.width / a.n; if (!out.live) { c.clearRect(0, 0, 480, 300); c.drawImage(cur, Math.min(k, a.n - 1) * w, 0, w, cur.height, 100, 10, 280, 280); } } requestAnimationFrame(f); };
  const out = { el: cv, /** 實戰預覽就緒後由它接手演出 */ live: null as ((a: string) => void) | null, play: (a: string, n = 1) => { if (out.live) out.live(a); else play(a, n); } }; play('idle'); requestAnimationFrame(f); return out;
}
