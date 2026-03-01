import { Injectable } from '@angular/core';

type SoundKey = 'footstep' | 'encounter' | 'attack' | 'hit' | 'magic' | 'victory' | 'defeat' | 'menu' | 'card';

@Injectable({ providedIn: 'root' })
export class AudioService {

  private ctx: AudioContext | null = null;
  private enabled = true;
  private buffers = new Map<SoundKey, AudioBuffer>();

  preload(): void {
    // AudioContext created lazily on first interaction (browser autoplay policy)
  }

  private getCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.ctx;
  }

  /** Play a synthesised retro sound — no assets required */
  play(key: SoundKey): void {
    if (!this.enabled) return;
    try {
      const ctx = this.getCtx();
      switch (key) {
        case 'footstep': this.beep(ctx, 80, 0.05, 'square', 0.08); break;
        case 'encounter': this.chord(ctx, [220, 277, 330], 0.3); break;
        case 'attack':   this.beep(ctx, 440, 0.15, 'sawtooth', 0.2); break;
        case 'hit':      this.noise(ctx, 0.15); break;
        case 'magic':    this.sweep(ctx, 300, 800, 0.4); break;
        case 'victory':  this.fanfare(ctx); break;
        case 'defeat':   this.sweep(ctx, 440, 110, 0.8); break;
        case 'menu':     this.beep(ctx, 523, 0.05, 'square', 0.1); break;
        case 'card':     this.beep(ctx, 660, 0.1, 'triangle', 0.12); break;
      }
    } catch (_) {
      // Silently fail — audio not critical
    }
  }

  toggle(): void { this.enabled = !this.enabled; }

  // ── Synthesis helpers ─────────────────────────────────────────────────────

  private beep(ctx: AudioContext, freq: number, dur: number, type: OscillatorType, vol = 0.3): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start(); osc.stop(ctx.currentTime + dur);
  }

  private chord(ctx: AudioContext, freqs: number[], dur: number): void {
    freqs.forEach((f, i) => {
      setTimeout(() => this.beep(ctx, f, dur, 'triangle', 0.15), i * 80);
    });
  }

  private sweep(ctx: AudioContext, f0: number, f1: number, dur: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f0, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(f1, ctx.currentTime + dur);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start(); osc.stop(ctx.currentTime + dur);
  }

  private noise(ctx: AudioContext, dur: number): void {
    const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buf; src.connect(gain); gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.start(); src.stop(ctx.currentTime + dur);
  }

  private fanfare(ctx: AudioContext): void {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => setTimeout(() => this.beep(ctx, f, 0.3, 'square', 0.2), i * 120));
  }
}
