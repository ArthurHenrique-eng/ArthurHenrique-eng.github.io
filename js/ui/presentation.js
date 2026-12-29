// Project Presentation: o cartão vem ao centro, o conteúdo entra em partes e o
// Arthx aponta cada uma. O conteúdo é lido do próprio cartão da página.
import { $, $$, el, icon, modal } from '../core/dom.js';

const wait = ms => new Promise(r => setTimeout(r, ms));

/** Lê um projeto do HTML: o cartão é a única fonte do texto. */
export function readProject(card) {
  const text = q => $(q, card)?.textContent.trim() ?? '', img = $('.screen img', card);
  return {
    id: card.dataset.project, name: text('h2, h3'), kind: text('[data-kind]'), about: text('[data-about]'), stack: text('[data-stack]'), note: text('[data-note]'),
    links: $$('.acts a', card).map(a => ({ label: a.textContent.trim(), href: a.href })),
    image: { src: img.getAttribute('src'), srcset: img.getAttribute('srcset') ?? '', alt: img.alt, width: img.width, height: img.height, tall: img.classList.contains('is-tall') },
    zoom: card.dataset.zoom,
  };
}

export class ProjectPresentation {
  constructor({ bus, motion, audio, engine, arthx, animation }) {
    Object.assign(this, { bus, motion, audio, engine, arthx, animation });
    this.cards = $$('[data-project]');
    this.ids = this.cards.map(c => c.dataset.project);
    this.perch = el('div', { class: 'perch perch--show', 'aria-hidden': 'true' });
    this.img = el('img', { alt: '' });
    this.zoom = el('button', { class: 'show__zoom', type: 'button', 'aria-label': 'Ampliar a imagem', on: { click: () => this.toggleZoom() } }, el('div', { class: 'screen' }, this.img, el('span', { class: 'show__hint' }, icon('zoom'))));
    this.kind = el('p', { class: 'card__kind' });
    this.name = el('h2', { id: 'showNome', tabIndex: -1 });
    this.about = el('p');
    this.tech = el('p', { class: 'show__tech' });
    this.note = el('p', { class: 'card__note' });
    this.links = el('div', { class: 'acts' });
    this.panel = el('div', { class: 'show__panel' },
      el('div', { class: 'show__media' }, this.zoom, this.perch),
      el('div', { class: 'show__info' }, this.name, this.kind, this.about, this.tech, this.note, this.links),
      el('button', { class: 'round show__close', type: 'button', 'aria-label': 'Fechar', on: { click: () => this.close() } }, icon('close')));
    this.count = el('p', { role: 'status' });
    this.bar = el('div', { class: 'show__bar' },
      el('button', { class: 'round', type: 'button', 'aria-label': 'Projeto anterior', on: { click: () => this.step(-1) } }, icon('left')), this.count,
      el('button', { class: 'round', type: 'button', 'aria-label': 'Próximo projeto', on: { click: () => this.step(1) } }, icon('right')));
    this.dialog = el('dialog', { class: 'show', id: 'apresentacao', 'aria-labelledby': 'showNome' }, this.panel, this.bar);
    document.body.append(this.dialog);
    this.modal = modal(this.dialog, { onClose: () => this.#closed() });
    this.dialog.addEventListener('cancel', e => { e.preventDefault(); if (this.zoomed) this.toggleZoom(); else this.close(); });
    this.dialog.addEventListener('click', e => { if (e.target === this.dialog) this.close(); });
    this.dialog.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') this.step(1);
      if (e.key === 'ArrowLeft') this.step(-1);
    });
    for (const b of $$('[data-present]')) { b.hidden = false; b.addEventListener('click', () => this.open(b.dataset.present, b)); }
  }

  get isOpen() { return this.dialog.open; }
  get zoomed() { return this.dialog.classList.contains('is-zoomed'); }

  #fill(id) {
    const p = readProject(this.cards[this.ids.indexOf(id)]);
    this.id = id;
    this.kind.textContent = p.kind;
    this.name.textContent = p.name;
    this.about.textContent = p.about;
    this.tech.textContent = p.stack;
    this.note.textContent = p.note;
    this.note.hidden = !p.note;
    this.img.srcset = p.image.srcset;
    this.img.sizes = '(max-width: 900px) calc(100vw - 64px), 800px';
    this.img.src = p.image.src;
    this.img.alt = p.image.alt;
    this.img.width = p.image.width;
    this.img.height = p.image.height;
    this.img.classList.toggle('is-tall', p.image.tall);
    this.zoomSrc = p.zoom;
    this.links.replaceChildren(...p.links.map(l => el('a', { class: 'btn btn--main', href: l.href, target: '_blank', rel: 'noopener noreferrer' }, l.label, icon('out'))));
    this.links.hidden = !p.links.length;
    this.count.textContent = `${this.ids.indexOf(id) + 1} de ${this.ids.length}`;
    return p;
  }

  async open(id, from) {
    if (!this.ids.includes(id) || this.isOpen) return false;
    const card = this.cards[this.ids.indexOf(id)], run = this.run = Symbol('apresentação');
    this.engine.setContext(id, { priority: 'presentation' });     // 1. o Arthx reage
    this.animation.play('susto');
    this.audio.play('toque');
    if (!this.motion.calm) await wait(170);
    if (run !== this.run) return false;
    const a = $('.screen', card).getBoundingClientRect();
    this.#fill(id);
    this.modal.open(from);
    this.dialog.scrollTop = 0;
    this.audio.play('abrir');
    this.arthx.hop(this.perch);                                   // 2. pula para o painel
    this.name.focus({ preventScroll: true });
    this.bus.emit('show:open', { id });
    if (this.motion.calm) return true;
    const b = this.zoom.getBoundingClientRect(), { gsap } = this.motion;
    this.tl?.kill();
    this.tl = gsap.timeline()                                     // 3. a tela do cartão vem ao centro
      .fromTo(this.panel, { opacity: 0 }, { opacity: 1, duration: 0.2, clearProps: 'opacity' }, 0)
      .fromTo(this.zoom, { x: a.left - b.left, y: a.top - b.top, scale: a.width / b.width, transformOrigin: '0 0' }, { x: 0, y: 0, scale: 1, duration: 0.7, ease: 'assenta', clearProps: 'transform' }, 0)
      .fromTo([this.name, this.kind], { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.5, ease: 'assenta', stagger: 0.05, clearProps: 'all' }, 0.3);   // 4. as informações entram
    this.#point(run, [this.about, this.tech, this.note, this.links]);
    return true;
  }

  /** 5. O Arthx olha e marca cada parte, uma vez, sem travar ninguém. */
  async #point(run, parts) {
    const { gsap } = this.motion;
    for (const p of parts) gsap.set(p, { opacity: 0 });
    await wait(620);
    for (const part of parts) {
      if (run !== this.run || !this.isOpen) break;
      if (part.hidden || this.zoomed) { gsap.set(part, { clearProps: 'all' }); continue; }
      this.arthx.lookAt(part);
      this.arthx.actor.kick(0.05);
      gsap.fromTo(part, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.45, ease: 'assenta', clearProps: 'all' });
      part.classList.add('is-pointed');
      await wait(780);
      part.classList.remove('is-pointed');
    }
    for (const p of parts) { p.classList.remove('is-pointed'); if (run === this.run) gsap.set(p, { clearProps: 'all' }); }
    if (run === this.run) this.arthx.actor.release();
  }

  async step(way) {
    if (!this.isOpen) return;
    const n = this.ids.length, id = this.ids[(this.ids.indexOf(this.id) + way + n) % n], run = this.run = Symbol('apresentação');
    this.id = id;                                                 // cliques seguidos contam a partir do destino, não do que ainda está na tela
    if (this.zoomed) this.toggleZoom();
    this.audio.play('toque');
    this.engine.setContext(id, { priority: 'presentation' });
    const parts = [this.zoom, this.kind, this.name, this.about, this.tech, this.note, this.links];
    if (this.motion.calm) { this.#fill(id); return; }
    const { gsap } = this.motion;
    this.tl?.kill();
    gsap.killTweensOf(parts);
    gsap.set(parts, { clearProps: 'all' });
    parts.forEach(p => p.classList.remove('is-pointed'));
    await gsap.to(parts, { opacity: 0, x: -40 * way, duration: 0.14, ease: 'power1.in' });
    if (run !== this.run) return;
    this.#fill(id);
    this.dialog.scrollTop = 0;
    this.tl = gsap.timeline().fromTo([this.zoom, this.name, this.kind], { opacity: 0, x: 60 * way }, { opacity: 1, x: 0, duration: 0.5, ease: 'assenta', stagger: 0.05, clearProps: 'all' });
    this.#point(run, [this.about, this.tech, this.note, this.links]);
  }

  toggleZoom() {
    const on = this.dialog.classList.toggle('is-zoomed');
    this.zoom.setAttribute('aria-label', on ? 'Reduzir a imagem' : 'Ampliar a imagem');
    if (on) { this.img.sizes = '100vw'; this.audio.play('abrir'); } else this.audio.play('fechar');
    this.arthx.measure();
  }

  close() {
    if (!this.isOpen) return;
    this.run = null;
    this.audio.play('fechar');
    this.dialog.close();
  }
  #closed() {
    this.run = null;
    this.tl?.kill();
    if (this.zoomed) this.toggleZoom();
    this.motion.gsap?.set([this.panel, this.zoom, this.kind, this.name, this.about, this.tech, this.links], { clearProps: 'all' });
    this.arthx.actor.release();
    this.engine.clear('presentation');
    this.arthx.goHome();
    this.bus.emit('show:close');
  }
}
