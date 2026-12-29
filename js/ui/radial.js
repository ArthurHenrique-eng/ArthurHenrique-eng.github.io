// Menu radial: o Arthx no centro e as opções em volta dele.
// É um sistema separado da ilha. Cada opção é um link de verdade.
import { $, $$, el, icon, modal } from '../core/dom.js';
import { hrefFor, radialDestinations } from '../core/navigation.js';
import { ring } from './ring.js';

export class RadialMenu {
  constructor({ bus, motion, audio, nav, engine, arthx, animation }) {
    Object.assign(this, { bus, motion, audio, nav, engine, arthx, animation });
    this.options = radialDestinations();
    this.perch = el('div', { class: 'perch radial__core', 'aria-hidden': 'true' });
    this.items = this.options.map(d => el('a', { class: 'radial__item', href: hrefFor(d), 'data-id': d.id, target: d.kind === 'link' ? '_blank' : null, rel: d.kind === 'link' ? 'noopener noreferrer' : null }, d.label));
    this.ring = el('nav', { class: 'radial__ring', 'aria-label': 'Opções do Arthx' }, this.items);
    this.dialog = el('dialog', { class: 'radial', id: 'radial', 'aria-label': 'Arthx Assistente' },
      el('button', { class: 'round radial__close', type: 'button', 'aria-label': 'Fechar', on: { click: () => this.close() } }, icon('close')),
      this.perch, this.ring);
    document.body.append(this.dialog);
    this.modal = modal(this.dialog, { onClose: () => this.#closed() });

    this.dialog.addEventListener('cancel', e => { e.preventDefault(); this.close(); });
    this.dialog.addEventListener('click', e => { if (e.target === this.dialog || e.target === this.ring) this.close(); });
    this.dialog.addEventListener('keydown', e => this.#keys(e));
    for (const [i, item] of this.items.entries()) {
      item.addEventListener('click', e => this.#choose(e, i));
      item.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') this.#aim(i); });
      item.addEventListener('focus', () => this.#aim(i));
      item.addEventListener('pointerleave', () => this.#unaim());
    }
    addEventListener('resize', () => { if (this.dialog.open) { this.layout(); this.arthx.measure(); } });
  }

  get isOpen() { return this.dialog.open && !this.closing; }

  // ------------------------------------------------------------ desenho
  layout() {
    const d = this.dialog, width = d.clientWidth, height = d.clientHeight, css = getComputedStyle(document.documentElement);
    const safe = parseFloat(css.getPropertyValue('--island-top')) || 12;
    d.dataset.layout = 'anel';
    for (const size of ['normal', 'compacto']) {
      d.dataset.size = size;
      const sizes = this.items.map(i => ({ w: i.offsetWidth, h: i.offsetHeight })), edge = width < 600 ? 10 : 28;
      const r = ring(sizes, { width, height, core: Math.min(380, width * 0.42), pad: { top: Math.max(edge, safe), right: edge, bottom: Math.max(edge, 16), left: edge } });
      if (r.gap >= 5 && r.core >= 84 && !this.#hitsClose(r.points, sizes, width, height)) {
        this.points = r.points;
        d.style.setProperty('--core', `${Math.round(r.core)}px`);
        this.items.forEach((item, i) => { item.style.transform = this.#at(i); });
        return;
      }
    }
    d.dataset.layout = 'lista';                                   // tela baixa demais para um círculo
    d.style.removeProperty('--core');
    this.points = null;
  }
  #hitsClose(points, sizes, width, height) {
    const x = width / 2 - 40, y = -height / 2 + 38;
    return points.some((p, i) => Math.abs(p.x - x) < sizes[i].w / 2 + 30 && Math.abs(p.y - y) < sizes[i].h / 2 + 30);
  }
  #at(i, k = 1) { const p = this.points[i]; return `translate(-50%, -50%) translate(${(p.x * k).toFixed(1)}px, ${(p.y * k).toFixed(1)}px)`; }

  // ------------------------------------------------------- abrir, fechar
  open(from) {
    if (this.dialog.open) return;
    this.closing = false;
    this.modal.open(from);
    this.layout();
    this.arthx.hop(this.perch);
    this.audio.play('abrir');
    this.bus.emit('radial:open');
    this.items[0].focus({ preventScroll: true });
    if (this.motion.calm || !this.points) { this.animation.play('feliz'); return; }
    const { gsap } = this.motion;
    this.tl?.kill();
    this.items.forEach(i => { i.style.pointerEvents = 'none'; });
    this.tl = gsap.timeline({ onComplete: () => this.animation.play('feliz') });
    this.items.forEach((item, i) => {
      const s = { k: 0.18 };
      this.tl.fromTo(item, { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.16 + i * 0.016);
      this.tl.to(s, { k: 1, duration: 0.8, ease: 'arthx', onUpdate: () => { item.style.transform = this.#at(i, s.k); }, onComplete: () => { item.style.pointerEvents = ''; } }, 0.16 + i * 0.016);
    });
    this.tl.call(() => this.items.forEach(i => { i.style.pointerEvents = ''; }), [], 0.55);
  }

  close({ leave = false } = {}) {
    if (!this.dialog.open || this.closing) return Promise.resolve();
    this.closing = true;
    this.#unaim();
    this.audio.play('fechar');
    const end = () => { if (leave) this.modal.leave(); else this.dialog.close(); };
    this.tl?.kill();
    if (this.motion.calm || !this.points) { end(); return Promise.resolve(); }
    return new Promise(done => {
      const s = { k: 1 };
      this.motion.gsap.to(s, {
        k: 0.1, duration: 0.22, ease: 'power2.in',
        onUpdate: () => this.items.forEach((item, i) => { item.style.transform = this.#at(i, s.k); item.style.opacity = String(s.k); }),
        onComplete: () => { end(); done(); },
      });
    });
  }
  #closed() {
    this.closing = false;
    this.items.forEach(i => { i.style.opacity = ''; i.style.pointerEvents = ''; });
    this.engine.clear('manual');
    if (!this.leaving) this.arthx.goHome();
    this.leaving = false;
    this.bus.emit('radial:close');
  }

  // --------------------------------------------------------------- foco
  /** O Arthx olha para a opção; se a pessoa parar nela, ele se veste para o assunto. */
  #aim(i) {
    if (this.closing || this.aimed === i) return;
    this.#unaim();
    this.aimed = i;
    this.arthx.lookAt(this.items[i]);
    this.dwell = setTimeout(() => { if (this.isOpen) this.engine.setContext(this.options[i].context, { priority: 'manual' }); }, 380);
  }
  #unaim() { clearTimeout(this.dwell); this.aimed = null; this.arthx.actor.release(); }

  #keys(e) {
    const i = this.items.indexOf(document.activeElement), n = this.items.length;
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    this.items[(to + n) % n].focus();
  }

  #choose(e, i) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const d = this.options[i];
    this.audio.play('toque');
    this.engine.setContext(d.context, { priority: 'manual' });
    if (d.kind === 'link' || d.kind === 'mail') { this.bus.emit('nav:start', { dest: d, here: false }); this.close(); return; }   // o próprio link abre
    e.preventDefault();
    this.leaving = true;
    this.close({ leave: true }).then(() => this.nav.go(d.id));
  }
}
