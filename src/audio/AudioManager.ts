import { TRACKS, type Track } from './music';
type Bus = GainNode;
const f = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
interface Playing { id: string; tr: Track; g: Bus; step: number; next: number; stop: number }
/** WebAudio 合成音樂與音效；需於使用者手勢後 unlock() */
export class AudioManager {
  ctx: AudioContext | null = null; private master!: Bus; private mus!: Bus; private sfxBus!: Bus; private rev!: ConvolverNode; private noise!: AudioBuffer; private cur: Playing | null = null; private old: Playing[] = []; private want = ''; vol = { music: 0.7, sfx: 0.8 }; private last: Record<string, number> = {}; private timer = 0;
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') void this.ctx.resume(); return; }
    const C = window.AudioContext ?? (window as any).webkitAudioContext; if (!C) return; try { this.ctx = new C(); } catch { return; }
    const x = this.ctx!; this.master = x.createGain(); const comp = x.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; this.master.connect(comp).connect(x.destination);
    this.mus = x.createGain(); this.sfxBus = x.createGain(); this.mus.connect(this.master); this.sfxBus.connect(this.master);
    this.noise = x.createBuffer(1, x.sampleRate, x.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = x.createBuffer(2, x.sampleRate * 1.8, x.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 2.6); }
    this.rev = x.createConvolver(); this.rev.buffer = ir; const rg = x.createGain(); rg.gain.value = 0.35; this.rev.connect(rg).connect(this.mus);
    this.setVol(this.vol.music, this.vol.sfx); this.timer = window.setInterval(() => this.pump(), 45); if (this.want) { const w = this.want; this.want = ''; this.music(w); }
    document.addEventListener('visibilitychange', () => { if (document.hidden) void x.suspend(); else void x.resume(); });
  }
  setVol(music: number, sfx: number) { this.vol = { music, sfx }; if (this.ctx) { this.mus.gain.setTargetAtTime(music * music * 0.55, this.ctx.currentTime, 0.05); this.sfxBus.gain.setTargetAtTime(sfx * sfx * 0.9, this.ctx.currentTime, 0.03); } }
  get playing() { return this.want; }
  music(id: string) {
    if (this.want === id) return; this.want = id; if (!this.ctx) return; const t = this.ctx.currentTime; if (this.cur) { this.cur.g.gain.cancelScheduledValues(t); this.cur.g.gain.setTargetAtTime(0, t, 0.35); this.cur.stop = t + 1.6; this.old.push(this.cur); this.cur = null; }
    const tr = TRACKS[id]; if (!tr) return; const g = this.ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(tr.vol, t + 0.1, 0.5); g.connect(this.mus); g.connect(this.rev); this.cur = { id, tr, g, step: 0, next: t + 0.15, stop: 0 };
  }
  private pump() {
    const x = this.ctx!; if (x.state !== 'running') return; const t = x.currentTime; for (const p of [...this.old, this.cur]) { if (!p) continue; if (p.next < t - 0.3) p.next = t + 0.05; while (p.next < t + 0.22 && (!p.stop || p.next < p.stop - 0.6)) { this.step(p); p.next += 60 / p.tr.bpm / 4; p.step++; } }
    this.old = this.old.filter((p) => { if (t > p.stop + 2) { p.g.disconnect(); return false; } return true; });
  }
  private voice(out: AudioNode, w: OscillatorType, n: number, t: number, a: number, d: number, v: number, cut: number, det = 0) { const x = this.ctx!, o = x.createOscillator(), g = x.createGain(), q = x.createBiquadFilter(); o.type = w; o.frequency.value = f(n); o.detune.value = det; q.type = 'lowpass'; q.frequency.value = cut; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0008, t + a + d); o.connect(q).connect(g).connect(out); o.start(t); o.stop(t + a + d + 0.03); }
  private hit(out: AudioNode, kind: 'k' | 's' | 'h', t: number) { const x = this.ctx!, g = x.createGain(); g.connect(out); if (kind === 'k') { const o = x.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.connect(g); o.start(t); o.stop(t + 0.25); return; } const n = x.createBufferSource(); n.buffer = this.noise; const q = x.createBiquadFilter(); q.type = kind === 's' ? 'bandpass' : 'highpass'; q.frequency.value = kind === 's' ? 1800 : 7500; const d = kind === 's' ? 0.16 : 0.045; g.gain.setValueAtTime(kind === 's' ? 0.3 : 0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); n.connect(q).connect(g); n.start(t, Math.random() * 0.5, d + 0.02); }
  private step(p: Playing) {
    const { tr, step, next: t, g } = p, i = step % 16, bar = Math.floor(step / 16), ch = tr.chords[bar % tr.chords.length], beat = 60 / tr.bpm;
    if (i === 0) for (const n of ch) for (const d of [-7, 7]) this.voice(g, tr.pad, tr.root + 12 + n, t, beat * 0.9, beat * 3.6, tr.pad === 'sawtooth' ? 0.028 : 0.05, tr.cut, d);
    const b = tr.bass[i]; if (b !== '-') this.voice(g, 'sawtooth', tr.root - 12 + ch[+b % ch.length], t, 0.008, beat * 0.75, 0.17, tr.cut * 0.6);
    const a = tr.arp?.[i]; if (a && a !== '-') this.voice(g, 'triangle', tr.root + 24 + ch[+a % ch.length], t, 0.004, beat * 0.5, 0.055, 3200);
    // 旋律每兩輪休息一輪，避免循環疲勞
    const len = tr.lead.length * 2, round = Math.floor(step / len) % 3; if (step % 2 === 0 && round !== 0) { const n = tr.lead[(step % len) / 2]; if (n !== null) { this.voice(g, tr.leadW, tr.root + 12 + n, t, 0.02, beat * 1.5, tr.leadW === 'sine' || tr.leadW === 'triangle' ? 0.13 : 0.05, 2600, 4); if (tr.bells) this.voice(g, 'sine', tr.root + 36 + n, t, 0.003, beat * 1.8, 0.02, 6000); } }
    if (tr.drums) for (const k of ['k', 's', 'h'] as const) if (tr.drums[k][i] === 'x') this.hit(g, k, t);
  }
  // ---------- 音效 ----------
  private tone(w: OscillatorType, f0: number, f1: number, d: number, v: number, at = 0) { const x = this.ctx!, t = x.currentTime + at, o = x.createOscillator(), g = x.createGain(); o.type = w; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g).connect(this.sfxBus); o.start(t); o.stop(t + d + 0.02); }
  private nz(type: BiquadFilterType, f0: number, f1: number, d: number, v: number, at = 0, q0 = 1) { const x = this.ctx!, t = x.currentTime + at, n = x.createBufferSource(), q = x.createBiquadFilter(), g = x.createGain(); n.buffer = this.noise; n.loop = true; q.type = type; q.Q.value = q0; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); n.connect(q).connect(g).connect(this.sfxBus); n.start(t, Math.random()); n.stop(t + d + 0.02); }
  private seq(w: OscillatorType, ns: number[], gap: number, d: number, v: number) { ns.forEach((n, i) => this.tone(w, f(n), f(n), d, v, i * gap)); }
  sfx(id: string) {
    const x = this.ctx; if (!x || x.state !== 'running' || this.vol.sfx <= 0) return; const t = x.currentTime; if (t - (this.last[id] ?? -1) < (SFX_GAP[id] ?? 0.035)) return; this.last[id] = t; const T = this.tone.bind(this), N = this.nz.bind(this), S = this.seq.bind(this), r = 0.93 + Math.random() * 0.14;
    switch (id) {
      case 'step': N('lowpass', 420 * r, 160, 0.07, 0.12); break; case 'jump': T('sine', 260 * r, 520, 0.14, 0.14); N('highpass', 1800, 4200, 0.1, 0.05); break; case 'land': N('lowpass', 500, 90, 0.13, 0.28); break;
      case 'dodge': N('bandpass', 700, 3400, 0.2, 0.24, 0, 1.4); break; case 'swing': N('bandpass', 2400 * r, 700, 0.13, 0.2, 0, 1.2); break; case 'swingHeavy': N('bandpass', 1300 * r, 260, 0.26, 0.34, 0, 1.1); T('sawtooth', 160, 60, 0.2, 0.08); break;
      case 'hit': N('lowpass', 2600 * r, 300, 0.1, 0.4); T('square', 190 * r, 80, 0.08, 0.13); break; case 'hitHeavy': N('lowpass', 1900, 120, 0.24, 0.55); T('sine', 130, 38, 0.26, 0.5); break; case 'crit': T('triangle', 1700 * r, 700, 0.12, 0.16); N('highpass', 5200, 2400, 0.1, 0.24); T('sine', 150, 52, 0.16, 0.34); break; case 'guardBreak': N('bandpass', 3400, 500, 0.4, 0.5); T('sawtooth', 420, 60, 0.32, 0.18); T('sine', 96, 30, 0.42, 0.5); S('triangle', [91, 86, 79], 0.04, 0.22, 0.1); break; case 'clang': T('square', 1250 * r, 900, 0.09, 0.07); T('triangle', 2350 * r, 2100, 0.22, 0.1); break;
      case 'block': T('triangle', 900, 620, 0.16, 0.16); N('bandpass', 2600, 900, 0.1, 0.2); break; case 'guard': T('triangle', 420, 560, 0.09, 0.08); break; case 'parry': S('triangle', [88, 95, 100], 0.03, 0.4, 0.15); N('highpass', 5000, 2000, 0.16, 0.15); break; case 'perfect': S('sine', [79, 86, 91], 0.045, 0.35, 0.15); break;
      case 'hurt': T('sawtooth', 300, 90, 0.2, 0.2); N('lowpass', 1500, 200, 0.15, 0.3); break; case 'die': T('sawtooth', 320, 40, 1.1, 0.24); N('lowpass', 1200, 60, 1, 0.3); break;
      case 'shot': T('square', 880 * r, 210, 0.11, 0.08); N('highpass', 3000, 1500, 0.05, 0.1); break; case 'shotHeavy': T('sawtooth', 620, 70, 0.32, 0.24); N('lowpass', 3000, 200, 0.24, 0.35); break; case 'eshot': T('sawtooth', 500 * r, 180, 0.15, 0.09); break;
      case 'skill': T('sawtooth', 180, 720, 0.24, 0.11); T('sine', 360, 1440, 0.3, 0.12); break; case 'shield': T('sine', 260, 780, 0.45, 0.17); T('triangle', 390, 1170, 0.5, 0.08); break; case 'shieldBreak': N('highpass', 5200, 900, 0.7, 0.35); S('triangle', [96, 91, 87, 80, 74], 0.05, 0.4, 0.12); break;
      case 'slam': T('sine', 110, 26, 0.5, 0.6); N('lowpass', 900, 60, 0.45, 0.6); break; case 'explode': N('lowpass', 2200, 60, 0.6, 0.6); T('sine', 140, 30, 0.45, 0.4); break; case 'squish': N('bandpass', 900 * r, 200, 0.26, 0.5, 0, 2.4); T('sine', 210, 60, 0.22, 0.22); break;
      case 'zap': N('bandpass', 4200, 1100, 0.2, 0.3, 0, 3); T('square', 1600, 220, 0.16, 0.09); break; case 'beam': T('sawtooth', 220, 140, 0.55, 0.22); T('sawtooth', 331, 207, 0.55, 0.14); N('highpass', 2400, 3800, 0.4, 0.14); break; case 'teleport': T('sine', 1400, 180, 0.24, 0.17); N('bandpass', 3200, 500, 0.22, 0.14, 0, 3); break;
      case 'warp': T('sine', 180, 900, 0.5, 0.18); T('sine', 900, 180, 0.5, 0.12); break; case 'gravity': T('sine', 90, 360, 0.6, 0.34); T('triangle', 360, 90, 0.6, 0.12); break; case 'device': S('square', [72, 79], 0.06, 0.1, 0.07); break; case 'switch': N('lowpass', 1400, 200, 0.09, 0.4); T('square', 150, 300, 0.16, 0.12, 0.07); break;
      case 'door': N('lowpass', 700, 140, 0.55, 0.4); T('sawtooth', 70, 48, 0.55, 0.18); break; case 'chest': S('triangle', [67, 72, 76, 79], 0.07, 0.26, 0.15); break; case 'item': S('sine', [76, 83], 0.07, 0.22, 0.17); break; case 'pickup': T('sine', 1050 * r, 1580 * r, 0.09, 0.08); break; case 'heal': S('sine', [67, 71, 74, 79], 0.06, 0.4, 0.13); break;
      case 'checkpoint': S('triangle', [62, 69, 74, 78], 0.1, 0.6, 0.15); break; case 'levelup': S('square', [67, 71, 74, 79, 83], 0.075, 0.28, 0.07); S('sine', [55, 62, 67], 0.1, 0.8, 0.16); break; case 'secret': S('sine', [74, 78, 81, 85, 90], 0.09, 0.5, 0.13); break; case 'solve': S('triangle', [69, 73, 76, 81], 0.09, 0.5, 0.17); break;
      case 'ready': S('sine', [84, 91], 0.04, 0.14, 0.05); break; case 'lowhp': T('sine', 95, 60, 0.16, 0.3); T('sine', 90, 55, 0.2, 0.26, 0.2); break; case 'fail': S('square', [57, 53], 0.13, 0.2, 0.08); break; case 'click': T('square', 640, 520, 0.045, 0.06); break; case 'ui': T('sine', 780, 980, 0.055, 0.09); break; case 'confirm': S('sine', [72, 79], 0.055, 0.17, 0.13); break; case 'back': S('sine', [72, 65], 0.055, 0.13, 0.1); break; case 'deny': T('square', 170, 120, 0.13, 0.09); break; case 'type': T('square', 1250 * r, 1150, 0.016, 0.022); break; case 'tick': T('square', 1000, 1000, 0.03, 0.07); break;
      case 'bossGo': T('sawtooth', 110, 55, 0.5, 0.3); T('square', 330, 660, 0.16, 0.12, 0.02); N('lowpass', 2400, 200, 0.35, 0.3); break;
      case 'alarm': for (let i = 0; i < 3; i++) T('square', 880, 560, 0.18, 0.08, i * 0.2); break; case 'rumble': N('lowpass', 180, 70, 1.1, 0.7); break; case 'phase': T('sawtooth', 60, 480, 0.8, 0.3); N('lowpass', 300, 4000, 0.8, 0.3); T('sine', 90, 28, 0.9, 0.5, 0.75); break; case 'bossIn': T('sawtooth', 55, 41, 1.8, 0.4); T('sawtooth', 82, 62, 1.8, 0.22); N('lowpass', 260, 60, 1.6, 0.6); break; case 'bossDie': for (let i = 0; i < 6; i++) N('lowpass', 1800, 70, 0.6, 0.45, i * 0.24); T('sawtooth', 220, 24, 2, 0.35); break; case 'charge': T('sawtooth', 120, 520, 0.6, 0.07); break; case 'chargeFull': S('sine', [84, 91], 0.04, 0.2, 0.13); break;
    }
  }
}
const SFX_GAP: Record<string, number> = { pickup: 0.05, clang: 0.07, eshot: 0.06, type: 0.045, zap: 0.08, tick: 0.2, rumble: 0.5 };
export const audio = new AudioManager();
