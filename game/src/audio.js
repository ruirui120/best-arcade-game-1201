'use strict';

class TugRadio {
  constructor() {
    this.muted = false;
    this.beat = 0;
    this.next = 0;
    this.ctx = null;
  }

  unlock() {
    const Device = window.AudioContext || window.webkitAudioContext;
    if (!Device) return;
    if (!this.ctx) {
      this.ctx = new Device();
      this.output = this.ctx.createGain();
      this.output.gain.value = this.muted ? 0 : 0.24;
      this.output.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  toggle() {
    this.unlock();
    this.muted = !this.muted;
    if (this.ctx) this.output.gain.setTargetAtTime(this.muted ? 0 : 0.24, this.ctx.currentTime, 0.014);
  }

  note(pitch, duration, shape, volume, when = 0, slide = 0) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const begin = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator(), env = this.ctx.createGain();
    osc.type = shape;
    osc.frequency.setValueAtTime(440 * 2 ** ((pitch - 69) / 12), begin);
    if (slide) osc.frequency.exponentialRampToValueAtTime(440 * 2 ** ((pitch + slide - 69) / 12), begin + duration);
    env.gain.setValueAtTime(0.0001, begin);
    env.gain.exponentialRampToValueAtTime(volume, begin + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, begin + duration);
    osc.connect(env); env.connect(this.output);
    osc.start(begin); osc.stop(begin + duration + 0.012);
    osc.onended = () => { osc.disconnect(); env.disconnect(); };
  }

  signal(event, count = 0) {
    const base = 67 + Math.min(count, 10);
    if (event === 'catch' || event === 'gold') {
      this.note(base, 0.105, 'square', 0.14);
      this.note(base + 7, 0.18, 'sine', 0.34, 0.055);
      if (event === 'gold') this.note(base + 14, 0.26, 'triangle', 0.31, 0.12);
    } else if (event === 'hit' || event === 'over') {
      this.note(44, 0.34, 'sawtooth', 0.36, 0, -23);
      this.note(32, 0.42, 'triangle', 0.65, 0.015, -13);
      if (event === 'over') [62, 55, 48].forEach((p, i) => this.note(p, 0.42, 'triangle', 0.42, 0.24 + 0.17 * i));
    } else {
      const phrase = event === 'bank' ? [60, 67, 74, 79, 86] : event === 'wave' ? [57, 64, 69] : [59, 66, 71];
      phrase.forEach((p, i) => this.note(p, 0.23, 'triangle', 0.39, 0.065 * i));
    }
  }

  soundtrack(active, wave) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (!active || this.muted || this.ctx.state !== 'running') { this.next = now + 0.08; return; }
    if (this.next < now) this.next = now;
    const tick = 0.151 - Math.min(wave - 1, 8) * 0.003;
    const notes = [0, 7, 12, 14, 7, 10, 5, 7, 0, 3, 7, 10, 14, 7, 5, 3];
    const bass = [38, 34, 41, 36];
    while (this.next < now + 0.09) {
      const i = this.beat % 16, root = bass[Math.floor(this.beat / 16) % 4], delay = this.next - now;
      if (i % 4 === 0) this.note(root, tick * 2.3, 'triangle', 0.30, delay);
      if (i % 2 === 0 || i === 7 || i === 13) this.note(root + 24 + notes[i], tick * 0.85, 'square', 0.055, delay);
      if (i % 4 === 2) this.note(83, 0.03, 'triangle', 0.09, delay, -17);
      this.beat++; this.next += tick;
    }
  }
}
