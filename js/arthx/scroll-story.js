// Scroll Story: o Arthx acompanha a leitura. A rolagem diz ONDE a pessoa está; o
// controller leva o Arthx até lá. Aqui mora a boa educação entre um e outro: nada de
// pular a cada seção que passa voando, nem de olhar para algo enquanto a pessoa usa a interface.
import { $, $$ } from '../core/dom.js';

/** Acima disto (px/s) a pessoa está de passagem: o Arthx espera ela escolher onde parar. */
const FAST = 1500;
/** Pausa mínima entre duas olhadas e quanto dura cada uma, em segundos. */
const REST = 0.7, LOOK = 1.3;
/** O que merece uma olhada quando chega à altura da leitura. */
const BEATS = '.hero__foot, .proof, .about__frame, .about__text, .pitch__rows, .card__name, .card__body, .case, .more__name, .flow__stage, .tech__pick, .tech__proof, .school, .cert__open, .work__offer, .steps li, .order__card, .channels, .form, .job, .line__stop';
/** Partes sem lugar próprio para ele: em vez de pular, faz um gesto. */
const MOVES = { certificados: 'concordar' };
const MOVE_REST = 25;

export class ScrollStory {
  /**
   * @param {object} o
   * @param {() => Promise<boolean>} o.follow   leva o Arthx (lugar e roupa) à seção atual; false se foi interrompido
   * @param {() => boolean} o.free  verdadeiro quando nenhuma janela, menu ou navegação está no comando
   */
  constructor({ bus, motion, arthx, animation, engine, follow, free }) {
    Object.assign(this, { motion, arthx, animation, engine, follow, free });
    this.speed = 0;
    this.pending = false;
    this.looked = -REST;
    this.moved = new Map();
    this.end = () => { this.speed = 0; this.settle(); };
    bus.on('arthx:land', () => this.settle());
    bus.on('motion:change', calm => { if (calm) this.stop(); else if (this.started) this.start(); });
    document.addEventListener('focusin', e => { if (e.target.closest?.('main') && e.target.matches(':focus-visible')) this.look(e.target, { now: true }); });
  }

  start() {
    this.started = true;
    if (this.motion.calm || this.ctx) return;
    const ST = window.ScrollTrigger;
    ST.addEventListener('scrollEnd', this.end);
    this.ctx = this.motion.gsap.context(() => {
      ST.create({ start: 0, end: 'max', onUpdate: self => { this.speed = Math.abs(self.getVelocity()); this.settle(); } });
      // Quem está chegando por baixo ganha uma olhada antes do pulo. Chegar é rolar: ao abrir a página, o que já
      // está na tela não prende o olho dele, que é do mouse.
      for (const h of $$('[data-host]')) ST.create({ trigger: h, start: 'top 90%', onEnter: () => { if (this.speed) this.look($('h1, h2, h3', h) ?? h, { seconds: 0.9 }); } });
      for (const b of $$(BEATS)) ST.create({ trigger: b, start: 'top 60%', end: 'bottom 40%', onToggle: self => { if (self.isActive && this.speed) this.look(b); } });
    });
  }
  stop() {
    window.ScrollTrigger?.removeEventListener('scrollEnd', this.end);
    this.ctx?.revert();
    this.ctx = null;
    this.speed = 0;
    this.settle();
  }

  /** A seção mudou. O Arthx vai já, se a rolagem está calma, ou quando ela se acalmar. */
  section(id) {
    this.pending = true;
    this.settle();
    this.#move(id);
  }
  settle() {
    if (!this.pending || !this.free() || this.arthx.flight || (this.speed > FAST && !this.motion.calm)) return;
    this.pending = false;
    // Uma janela pode abrir enquanto a roupa baixa: aí o pedido fica guardado para quando ela fechar.
    this.follow().then((arrived) => { if (!arrived && !this.free()) this.pending = true; });
  }

  look(target, { seconds = LOOK, now = false } = {}) {
    const t = performance.now() / 1000;
    if (!this.free() || this.engine.behaviour || (!now && (this.speed > FAST || t - this.looked < REST))) return false;
    if (!(target.checkVisibility?.() ?? target.getClientRects().length) || !this.arthx.glance(target, seconds)) return false;   // o que está recolhido não se olha
    this.looked = t;
    return true;
  }

  /** Olha para o que a pessoa escolheu e, em seguida, para o resultado. */
  react(from, to) {
    if (this.motion.calm || !this.free()) return;
    this.animation.cancel();
    this.arthx.actor.kick(0.055);
    this.arthx.glance(from, 0.6);
    clearTimeout(this.then);
    this.then = setTimeout(() => { if (this.free()) this.arthx.glance(to, 1.2); }, 620);
  }

  #move(id) {
    const gesture = MOVES[id], t = performance.now() / 1000;
    if (!gesture || this.motion.calm || t - (this.moved.get(id) ?? -Infinity) < MOVE_REST) return;
    this.moved.set(id, t);
    clearTimeout(this.soon);
    this.soon = setTimeout(() => {
      if (this.free() && this.speed < FAST && this.arthx.visible && !this.arthx.flight && !this.engine.behaviour) this.animation.play(gesture);
    }, 420);
  }
}
