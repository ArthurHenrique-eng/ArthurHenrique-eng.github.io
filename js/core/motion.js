// Motion System: GSAP, ScrollTrigger e a mola do Arthx em um lugar só.
// Tudo aqui é enfeite de algo que já está visível: sem GSAP, a página continua completa.
import { $, $$, el } from './dom.js';

/** Resposta de uma mola amortecida, de 0 a 1. Mesmos números do corpo do Arthx. */
export function springEase(stiffness, damping, seconds) {
  const w = Math.sqrt(stiffness), z = damping / (2 * w), d = w * Math.sqrt(1 - z * z);
  return p => (p >= 1 ? 1 : 1 - Math.exp(-z * w * p * seconds) * (Math.cos(d * p * seconds) + (z * w / d) * Math.sin(d * p * seconds)));
}

/**
 * Calmo é sem animação. O pedido do aparelho (movimento reduzido) vale até a pessoa ligar as animações
 * no site: aí a escolha dela fica guardada como "ligado".
 */
export const isCalm = ({ gsap, choice, system }) => !gsap || choice === 'calmo' || (choice !== 'ligado' && system);

export class MotionSystem {
  constructor({ bus, prefs }) {
    this.bus = bus;
    this.prefs = prefs;
    this.gsap = window.gsap && window.ScrollTrigger ? window.gsap : null;
    this.system = matchMedia('(prefers-reduced-motion: reduce)');
    this.system.addEventListener('change', () => this.#sync());
    if (this.gsap) {
      this.gsap.registerPlugin(window.ScrollTrigger);
      this.gsap.registerEase('arthx', springEase(190, 13, 0.8));
      this.gsap.registerEase('assenta', springEase(260, 25, 0.6));
    }
    this.#sync();
  }

  get calm() { return isCalm({ gsap: this.gsap, choice: this.prefs.get('motion'), system: this.system.matches }); }
  setCalm(on) { this.prefs.set('motion', on ? 'calmo' : this.system.matches ? 'ligado' : 'normal'); this.#sync(); }

  #sync() {
    const root = document.documentElement;
    if (this.calm) root.dataset.motion = 'calmo'; else if (this.system.matches) root.dataset.motion = 'ligado'; else delete root.dataset.motion;
    if (this.calm) this.stopScroll(); else if (this.started) this.startScroll();
    this.bus.emit('motion:change', this.calm);
  }

  /** Títulos que se alargam, nome que se abre, números que contam, etapas que se preenchem, trilho e pilha dos projetos. */
  startScroll() {
    this.started = true;
    if (this.calm || this.ctx) return;
    const { gsap } = this, ST = window.ScrollTrigger;
    this.ctx = gsap.context(() => {
      for (const title of $$('.title')) {
        if (title.getBoundingClientRect().top < innerHeight * 0.9) continue;
        ST.create({ trigger: title, start: 'top 88%', once: true, onEnter: () => this.widen(title) });
      }
      const lists = $$('.steps');
      for (const list of lists) this.#steps(list, ST);
      const photo = $('.about__frame img');
      if (photo) gsap.fromTo(photo, { yPercent: 0 }, { yPercent: -10.7, ease: 'none', scrollTrigger: { trigger: '.about__frame', start: 'top bottom', end: 'bottom top', scrub: true } });
      // Na página de projetos, a tela desliza alguns pixels em relação ao texto. O Arthx vai junto, porque senta nela.
      for (const shot of $$('.tile__shot')) gsap.fromTo(shot, { y: 8 }, { y: -8, ease: 'none', scrollTrigger: { trigger: shot.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      const trail = $('.trail');
      if (trail) gsap.fromTo(trail, { x: 0 }, { x: () => Math.min(0, trail.parentElement.clientWidth - trail.scrollWidth), ease: 'none', scrollTrigger: { trigger: trail, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
      for (const n of $$('[data-count]')) {
        if (n.getBoundingClientRect().top < innerHeight * 0.96) continue;   // já à vista: fica como está
        ST.create({ trigger: n, start: 'top 94%', once: true, onEnter: () => this.#count(n) });
      }
      gsap.fromTo('.watermark', { y: 0 }, { y: 140, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
      const mm = gsap.matchMedia();
      mm.add('(min-width: 901px) and (min-height: 620px)', () => {
        for (const [word, x] of [['.hero__word--a', -26], ['.hero__word--b', 26]]) if ($(word)) gsap.fromTo(word, { x: 0 }, { x, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true } });
        const cards = $$('.deck .card');
        cards.slice(0, -1).forEach((card, i) => gsap.to(card, {
          scale: 0.93, ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 15%', scrub: true },
        }));
      });
      return () => lists.forEach(l => l.classList.remove('is-live'));
    });
  }
  stopScroll() { this.ctx?.revert(); this.ctx = null; }

  /** Número da faixa de prova: sobe de zero ao valor, uma vez. O texto da página é sempre o valor certo;
   *  o que sobe é um desenho por cima dele, que o leitor de tela não lê. */
  #count(node) {
    const end = Number(node.dataset.count), state = { v: 0 }, drawn = el('i', { 'aria-hidden': 'true' }, '0');
    const done = () => { drawn.remove(); node.classList.remove('is-counting'); };
    node.append(drawn);
    node.classList.add('is-counting');
    this.gsap.to(state, {
      v: end, duration: Math.min(1.1, 0.35 + end / 300), ease: 'power2.out',
      onUpdate: () => { drawn.textContent = String(Math.round(state.v)); },
      onComplete: done, onInterrupt: done,
    });
  }

  /** Etapas do trabalho: a linha entre elas se preenche com a leitura e a etapa da vez fica marcada. */
  #steps(list, ST) {
    const steps = $$('li', list), paint = progress => {
      const at = progress * (steps.length - 1), now = Math.min(steps.length - 1, Math.floor(at + 0.02));
      steps.forEach((li, i) => {
        li.style.setProperty('--done', Math.min(1, Math.max(0, at - i)).toFixed(3));
        li.classList.toggle('is-on', i <= now);
        li.classList.toggle('is-now', i === now);
      });
    };
    list.classList.add('is-live');
    ST.create({ trigger: list, start: 'top 66%', end: 'bottom 62%', onUpdate: self => paint(self.progress), onRefresh: self => paint(self.progress) });
  }

  /** O peso dele: quando pousa, o que está embaixo cede alguns pixels junto com o poleiro e volta. */
  dip(perch) {
    if (this.calm || !this.gsap || !perch?.parentElement) return;
    const p = perch.getBoundingClientRect(), base = p.top + p.height * 0.787, mid = p.left + p.width / 2;
    const seat = [...perch.parentElement.children].find((node) => {
      if (node === perch) return false;
      const r = node.getBoundingClientRect();
      return r.left <= mid && r.right >= mid && Math.abs(r.top - base) < p.height * 0.2;
    });
    if (seat) this.gsap.from([seat, perch], { y: '+=7', duration: 0.7, ease: 'arthx', overwrite: true, clearProps: 'transform' });
  }
  /** Abre a largura da letra. As quebras de linha ficam presas para nada pular. */
  widen(title) {
    if (this.calm || title.dataset.wide) return;
    title.dataset.wide = '1';
    const text = title.textContent, node = title.firstChild, range = document.createRange(), lines = [];
    if (title.childNodes.length !== 1 || node.nodeType !== 3) return;
    let top = null;
    for (const m of text.matchAll(/\S+\s*/g)) {
      range.setStart(node, m.index); range.setEnd(node, m.index + m[0].trimEnd().length);
      const y = Math.round(range.getBoundingClientRect().top);
      if (y !== top) { lines.push(''); top = y; }
      lines[lines.length - 1] += m[0];
    }
    title.replaceChildren(...lines.map(l => { const s = document.createElement('span'); s.style.cssText = 'display:block;white-space:nowrap'; s.textContent = l; return s; }));
    const state = { w: 62 }, end = parseFloat(getComputedStyle(title).fontStretch) || 118;
    this.gsap.to(state, {
      w: end, duration: 0.95, ease: 'arthx',
      onUpdate: () => { title.style.fontStretch = `${Math.min(125, state.w).toFixed(1)}%`; },
      onComplete: () => { title.textContent = text; title.style.fontStretch = ''; },
    });
  }

  /** Muda o tamanho de uma caixa com mola: mede, aplica a mudança, mede de novo. */
  morph(box, change, { ease = 'assenta', duration = 0.6 } = {}) {
    const a = box.getBoundingClientRect();
    this.gsap?.killTweensOf(box, 'width,height');
    box.style.width = box.style.height = '';
    change();
    if (this.calm) return Promise.resolve();
    const b = box.getBoundingClientRect();
    if (Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1) return Promise.resolve();
    box.classList.add('is-morphing');
    return new Promise(done => this.gsap.fromTo(box, { width: a.width, height: a.height }, {
      width: b.width, height: b.height, duration, ease, clearProps: 'width,height',
      onComplete: () => { box.classList.remove('is-morphing'); done(); },
      onInterrupt: done,
    }));
  }
}
