// Audio Manager: sons curtos feitos no próprio navegador, sem baixar arquivos.
// Começa sempre desligado. O contexto de áudio só existe depois do clique da pessoa.
const SOUNDS = {
  pulo: { from: 240, to: 520, time: 0.16, type: 'sine', gain: 0.5 },
  pouso: { from: 190, to: 95, time: 0.13, type: 'sine', gain: 0.7 },
  feliz: { from: 520, to: 940, time: 0.14, type: 'triangle', gain: 0.32, again: 0.09 },
  toque: { from: 620, to: 560, time: 0.05, type: 'triangle', gain: 0.28 },
  abrir: { from: 260, to: 700, time: 0.24, type: 'sine', gain: 0.34 },
  fechar: { from: 620, to: 240, time: 0.18, type: 'sine', gain: 0.3 },
  viagem: { from: 180, to: 380, time: 0.4, type: 'sine', gain: 0.26 },
  ligar: { from: 440, to: 880, time: 0.2, type: 'triangle', gain: 0.4 },
};

export class AudioManager {
  constructor({ bus, prefs, session = globalThis.sessionStorage }) {
    this.bus = bus;
    this.prefs = prefs;
    this.enabled = false;
    this.last = {};
  }
  get volume() { return this.prefs.get('volume'); }

  async enable() {
    const Ctx = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctx) return false;
    if (!this.ctx) {
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
    }
    await this.ctx.resume();
    this.enabled = true;
    this.setVolume(this.volume);
    this.play('ligar');
    this.bus.emit('audio:change', true);
    return true;
  }
  disable() {
    this.enabled = false;
    this.ctx?.suspend();
    this.bus.emit('audio:change', false);
  }
  setVolume(v) {
    const value = this.prefs.set('volume', Number(v));
    if (this.master) this.master.gain.value = value ** 1.6;
    return value;
  }

  play(name) {
    const s = SOUNDS[name];
    if (!this.enabled || !s) return false;
    const now = this.ctx.currentTime;
    if (now - (this.last[name] ?? -1) < 0.07) return false;       // evita metralhadora de sons
    this.last[name] = now;
    for (const [k, at] of (s.again ? [now, now + s.again] : [now]).entries()) {
      const osc = this.ctx.createOscillator(), amp = this.ctx.createGain();
      osc.type = s.type;
      osc.frequency.setValueAtTime(s.from * (k ? 1.26 : 1), at);
      osc.frequency.exponentialRampToValueAtTime(s.to * (k ? 1.26 : 1), at + s.time);
      amp.gain.setValueAtTime(0.0001, at);
      amp.gain.exponentialRampToValueAtTime(s.gain, at + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, at + s.time + 0.05);
      osc.connect(amp).connect(this.master);
      osc.start(at);
      osc.stop(at + s.time + 0.08);
    }
    return true;
  }
}
