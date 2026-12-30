// Audio Manager: sons curtos feitos no próprio navegador, sem baixar arquivos.
// Decisão: o som começa desligado em toda visita e só liga com um clique. O volume fica guardado; o liga e
// desliga, não, porque um site que volta fazendo barulho assusta. O contexto de áudio só existe depois do clique.

/** A assinatura do Arthx: quatro notas no ritmo de uma bola parando de quicar, cada quique mais perto do outro. */
const NOTES = [392, 523.25, 659.25, 783.99], BOUNCE = [0, 0.19, 0.31, 0.385];
const motif = (from, to, { gain, pace = 1, at = 0 }) => NOTES.slice(from, to).map((f, i) => ({ from: f, to: f * 0.985, at: at + (BOUNCE[from + i] - BOUNCE[from]) * pace, time: i === to - from - 1 ? 0.34 : 0.15, type: 'triangle', gain }));

const SOUNDS = {
  assinatura: motif(0, 4, { gain: 0.4 }),
  abrir: motif(0, 3, { gain: 0.26, pace: 0.5 }),
  pouso: [{ from: 190, to: 95, at: 0, time: 0.13, type: 'sine', gain: 0.6 }, ...motif(2, 4, { gain: 0.12, at: 0.04 })],
  ligar: motif(0, 4, { gain: 0.4 }),
  pulo: [{ from: 240, to: 520, at: 0, time: 0.16, type: 'sine', gain: 0.5 }],
  feliz: [{ from: 520, to: 940, at: 0, time: 0.14, type: 'triangle', gain: 0.32 }, { from: 655, to: 1184, at: 0.09, time: 0.14, type: 'triangle', gain: 0.32 }],
  toque: [{ from: 620, to: 560, at: 0, time: 0.05, type: 'triangle', gain: 0.28 }],
  fechar: [{ from: 620, to: 240, at: 0, time: 0.18, type: 'sine', gain: 0.3 }],
  viagem: [{ from: 180, to: 380, at: 0, time: 0.4, type: 'sine', gain: 0.26 }],
};
export const score = (name) => SOUNDS[name] ?? [];

export class AudioManager {
  constructor({ bus, prefs, Context = globalThis.AudioContext ?? globalThis.webkitAudioContext }) {
    this.bus = bus;
    this.prefs = prefs;
    this.Context = Context;
    this.enabled = false;
    this.last = {};
  }
  get volume() { return this.prefs.get('volume'); }

  /** Liga o som. Devolve false se o navegador não liberar: quem chamou explica para a pessoa. */
  async enable() {
    if (!this.Context) return false;
    try {
      if (!this.ctx) {
        this.ctx = new this.Context();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
      }
      // Alguns navegadores deixam a promessa pendurada em vez de recusar.
      await Promise.race([this.ctx.resume(), new Promise((_, no) => { setTimeout(no, 1500, new Error('sem resposta')); })]);
    } catch { return false; }
    if (this.ctx.state !== 'running') return false;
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
    const notes = score(name);
    if (!this.enabled || !notes.length) return false;
    const now = this.ctx.currentTime;
    if (now - (this.last[name] ?? -1) < 0.07) return false;       // evita metralhadora de sons
    this.last[name] = now;
    for (const n of notes) {
      const osc = this.ctx.createOscillator(), amp = this.ctx.createGain(), at = now + n.at;
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.from, at);
      osc.frequency.exponentialRampToValueAtTime(n.to, at + n.time);
      amp.gain.setValueAtTime(0.0001, at);
      amp.gain.exponentialRampToValueAtTime(n.gain, at + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, at + n.time + 0.05);
      osc.connect(amp).connect(this.master);
      osc.start(at);
      osc.stop(at + n.time + 0.08);
    }
    return true;
  }
}
