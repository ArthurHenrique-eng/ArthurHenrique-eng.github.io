// Arthx em imagem: aparece primeiro, e continua no lugar quando não há WebGL.
// Mesma interface do ator 3D, para o resto do site não precisar saber qual está em cena.
const file = outfit => `assets/arthx/arthx-${outfit ?? 'base'}.webp`;

export class ImageActor {
  constructor({ stage, img, motion }) {
    Object.assign(this, { stage, img, motion });
    this.kind = 'imagem';
    this.outfit = null;
    this.loaded = new Map();
  }
  get gsap() { return this.motion.calm ? null : this.motion.gsap; }

  /** Baixa a imagem sem trocar. */
  async prepare(outfit) {
    const next = new Image();
    next.src = file(outfit);
    await next.decode();
    this.loaded.set(outfit, next);
    return next;
  }
  has(outfit) { return this.loaded.has(outfit); }

  async setOutfit(outfit, { instant = false } = {}) {
    if (outfit === this.outfit) return;
    this.outfit = outfit;
    const next = this.loaded.get(outfit) ?? await this.prepare(outfit).catch((e) => { if (this.outfit === outfit) this.outfit = undefined; throw e; });
    if (this.outfit !== outfit) return;
    if (instant || !this.gsap) { this.img.src = next.src; return; }
    this.gsap.timeline({ overwrite: true, defaults: { transformOrigin: '50% 87%' } })
      .to(this.img, { scaleX: 1.12, scaleY: 0.86, duration: 0.12, ease: 'power2.in' })
      .call(() => { this.img.src = next.src; })
      .to(this.img, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'arthx' });
  }
  setExpression() {}
  hold() { this.held = true; }
  release() { this.held = false; }
  look() {}
  /** A imagem é plana: a meia-volta vira uma virada de carta. */
  turn(k) { this.img.style.scale = k % 1 ? `${Math.max(0.04, Math.abs(Math.cos(k * Math.PI))).toFixed(3)} 1` : ''; }
  reaction() { return null; }
  lean(a) { this.gsap?.to(this.img, { rotate: a * -40, duration: 0.8, ease: 'arthx', transformOrigin: '50% 87%' }); }
  kick(v) {
    this.gsap?.fromTo(this.img, { scaleY: 1 + v * 1.4, scaleX: 1 - v * 0.8 }, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'arthx', transformOrigin: '50% 87%' });
  }
  gesture(name) {
    if (!this.gsap) return;
    if (name === 'hop' || name === 'celebrate') {
      this.gsap.timeline().to(this.img, { yPercent: -9, duration: 0.24, ease: 'power2.out' }).to(this.img, { yPercent: 0, duration: 0.2, ease: 'power2.in' }).call(() => this.kick(-0.1));
    } else this.kick(-0.06);
  }
  resize() {}
  run() {}
  dispose() {}
}
