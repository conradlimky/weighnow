/** Tiny synthesised effects: nothing to download, nothing to decode. */
export class Sound {
  on = true; level = 0.8; voices = 0.7; private ctx?: AudioContext;
  private get ac() { try { this.ctx ??= new AudioContext(); if (this.ctx.state === 'suspended') void this.ctx.resume(); } catch { /* no audio */ } return this.ctx; }
  /** Start audio and make the noise buffer ahead of time. */
  warm() { const c = this.ac; if (!c || this.hiss) return; this.hiss = c.createBuffer(1, Math.floor(c.sampleRate * 1.5), c.sampleRate); const d = this.hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  private hiss?: AudioBuffer;
  private tone(f: number, to: number, len: number, vol: number, type: OscillatorType = 'sine', at = 0) {
    const c = this.on && this.ac; if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * this.level * 1.25), t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.02);
  }
  private noise(len: number, vol: number, freq: number) {
    const c = this.on && this.ac; if (!c) return; this.warm(); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.hiss!; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(Math.max(0.0001, vol * this.level * 1.25), t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(c.destination); s.start(t, 0, len);
  }
  close() { void this.ctx?.close().catch(() => {}); }
  pick() { this.tone(1900, 2500, 0.05, 0.05, 'triangle'); }
  drop(size: number) { this.tone(210 - size * 80, 90, 0.11, 0.2); this.noise(0.07, 0.12, 900); }
  remove() { this.tone(420, 240, 0.1, 0.08, 'triangle'); }
  beep() { this.tone(1250, 1250, 0.09, 0.07, 'square'); }
  done() { [660, 880, 1320].forEach((f, i) => this.tone(f, f, 0.2, 0.09, 'triangle', i * 0.09)); }
  sizzle() { this.noise(1.4, 0.22, 5200); }
  /** A whoosh that gets deeper and longer with the heat. */
  fire(level: number) { const k = level / 3; this.noise(0.25 + k * 0.7, 0.1 + k * 0.28, 900 - k * 560); this.tone(150 - k * 70, 60, 0.2 + k * 0.4, 0.04 + k * 0.1, 'sine'); }
  ladle() { this.noise(0.28, 0.14, 700); this.tone(300, 170, 0.16, 0.06, 'sine', 0.03); }
  shutter(len = 0.5) { const n = Math.round(len / 0.045); const c = this.on && this.ac; if (!c) return; for (let i = 0; i < n; i++) { const at = i * 0.045; this.tone(130 + (i % 3) * 30, 90, 0.04, 0.035, 'square', at); } this.noise(len, 0.12, 1500); }
  step() { this.noise(0.05, 0.035, 380); }
  /** Alien speech: one short sung vowel per syllable. `pitch` is the speaker, `near` fades it with distance. Returns its length. */
  speak(text: string, pitch = 1, near = 1, quick = 1) {
    const c = this.on && this.ac, beats = text.toLowerCase().replace(/[^a-z!?]/g, '').match(/[^aeiou!?]*[aeiou]+|[!?]|[^aeiou!?]+$/g)?.slice(0, 26) ?? [], gap = 0.088 / quick; if (!c || near * this.voices < 0.01) return beats.length * gap;
    const out = c.createGain(); out.gain.value = near * this.voices * 0.34; out.connect(c.destination); let t = c.currentTime + 0.02; const V: Record<string, [number, number]> = { a: [820, 1350], e: [480, 2050], i: [330, 2500], o: [520, 950], u: [370, 850] };
    beats.forEach((b, i) => {
      if (b === '!' || b === '?') return; const v = V[b.at(-1)!] ?? V.u, code = b.charCodeAt(0), f = 265 * pitch * (1 + ((code * 7) % 9) * 0.035) * (text.endsWith('!') && i > beats.length - 4 ? 1.28 : 1) * (text.endsWith('?') && i > beats.length - 4 ? 1 + 0.12 * (i - beats.length + 4) : 1), o = c.createOscillator(), g = c.createGain(), len = gap * 1.05; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.08, t); o.frequency.exponentialRampToValueAtTime(f * 0.94, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 0.014); g.gain.setValueAtTime(1, t + len * 0.55); g.gain.linearRampToValueAtTime(0.0001, t + len); for (const [k, w] of [[0, 0.9], [1, 0.42]] as const) { const p = c.createBiquadFilter(); p.type = 'bandpass'; p.frequency.value = v[k] * (0.82 + pitch * 0.22); p.Q.value = 6; const a = c.createGain(); a.gain.value = w; o.connect(p).connect(a).connect(g); } g.connect(out); o.start(t); o.stop(t + len + 0.01); t += gap;
    }); return beats.length * gap;
  }
  /** A springy squeak when you tap someone. */
  boing(pitch = 1) { this.tone(300 * pitch, 780 * pitch, 0.15, 0.1, 'sine'); this.tone(600 * pitch, 1400 * pitch, 0.1, 0.04, 'triangle', 0.05); }
  /** Soft-serve coming out of the machine. */
  pour() { this.noise(0.34, 0.07, 420); this.tone(150, 120, 0.3, 0.05, 'sawtooth'); }
  sparkle() { [1568, 2093, 2637].forEach((f, i) => this.tone(f, f, 0.16, 0.05, 'sine', i * 0.07)); }
  feed() { this.noise(0.055, 0.09, 2600); this.tone(190, 170, 0.05, 0.03, 'square'); }
}
