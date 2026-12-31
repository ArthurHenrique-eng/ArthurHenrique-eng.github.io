// Apresentação de um projeto, contada pelo Arthx em quatro capítulos. O cartão vem ao centro, a imagem
// anda até o trecho de que ele está falando e nada fica escondido à espera da vez.
import { $, $$, el, icon, modal, wait } from '../core/dom.js';
import { PROJECTS, chapters, project, shots } from '../data/projetos.js';
import { forIntent, forProject, whatsapp } from '../data/mensagens.js';

/** A chamada do último capítulo: quem contrata vê a prova; quem tem uma ideia vê como pedir algo parecido. */
export function lastCall(one, path) {
  const live = one.live && { url: one.live.url, label: one.live.action };
  const code = one.code && { url: one.code, label: 'Ver o código' };
  const similar = { url: whatsapp(forProject(one).message), label: 'Quero algo parecido' };
  const plan = { go: 'briefing', label: 'Montar o briefing' };
  const talk = { url: whatsapp(forIntent('estagio').message), label: 'Falar de vaga' };
  const order = { recrutador: [code, live, talk], projeto: [similar, plan, live] }[path] ?? [live, code, similar];
  return order.filter(Boolean);
}

export class ProjectPresentation {
  constructor({ bus, motion, audio, engine, arthx, animation, nav, visit, onShare }) {
    Object.assign(this, { bus, motion, audio, engine, arthx, animation, nav, visit, onShare });
    this.perch = el('div', { class: 'perch perch--show', 'aria-hidden': 'true' });
    this.img = el('img', { alt: '' });
    this.screen = el('span', { class: 'show__screen' }, this.img);
    this.zoom = el('button', { class: 'show__zoom', type: 'button', 'aria-pressed': 'false', 'aria-label': 'Ampliar a imagem', on: { click: () => this.toggleZoom() } }, this.screen, el('span', { class: 'show__hint', 'aria-hidden': 'true' }, icon('zoom')));
    this.name = el('h2', { id: 'showNome', tabIndex: -1 });
    this.kind = el('p', { class: 'card__kind' });
    this.steps = el('div', { class: 'show__steps', role: 'group', 'aria-label': 'Capítulos' });
    this.chapter = el('div', { class: 'show__chapter' });
    this.back = el('button', { class: 'btn btn--quiet', type: 'button', on: { click: () => this.turn(-1) } }, icon('left'), 'Voltar');
    this.next = el('button', { class: 'btn', type: 'button', on: { click: () => this.turn(1) } }, 'Continuar', icon('right'));
    this.panel = el('div', { class: 'show__panel' },
      el('div', { class: 'show__media' }, this.zoom, this.perch),
      el('div', { class: 'show__info' }, this.name, this.kind, this.steps, this.chapter, el('div', { class: 'show__walk' }, this.back, this.next, el('p', { class: 'show__keys only-keys' }, 'Ou use as setas do teclado.'))),
      el('button', { class: 'round show__close', type: 'button', 'aria-label': 'Fechar', on: { click: () => this.close() } }, icon('close')));
    this.count = el('p', { class: 'show__count' });
    this.bar = el('div', { class: 'show__bar' },
      el('button', { class: 'round', type: 'button', 'aria-label': 'Projeto anterior', on: { click: () => this.step(-1) } }, icon('left')), this.count,
      el('button', { class: 'round', type: 'button', 'aria-label': 'Próximo projeto', on: { click: () => this.step(1) } }, icon('right')));
    this.status = el('p', { class: 'sr', role: 'status' });
    this.dialog = el('dialog', { class: 'show', id: 'apresentacao', 'aria-labelledby': 'showNome' }, this.panel, this.bar, this.status);
    document.body.append(this.dialog);
    this.modal = modal(this.dialog, { onClose: () => this.#closed() });
    this.dialog.addEventListener('cancel', (e) => { e.preventDefault(); if (this.zoomed) this.toggleZoom(); else this.close(); });
    this.dialog.addEventListener('click', (e) => { if (e.target === this.dialog) this.close(); });
    this.dialog.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') this.turn(1);
      if (e.key === 'ArrowLeft') this.turn(-1);
      if (e.key === 'Tab') this.#land();                               // quem usa o teclado não espera a entrada: tudo aparece na hora
    });
    for (const b of $$('[data-present]')) { b.hidden = false; b.addEventListener('click', () => this.open(b.dataset.present, b)); }
  }

  get isOpen() { return this.dialog.open; }
  get zoomed() { return this.dialog.classList.contains('is-zoomed'); }
  /** Os projetos que estão na tela, na ordem da tela. O que o filtro escondeu não entra. */
  #around(id) {
    const shown = $$('[data-project]').filter((c) => !c.hidden).map((c) => c.dataset.project);
    return shown.includes(id) ? shown : PROJECTS.map((p) => p.id);
  }
  #card(id) { return $(`[data-project="${id}"]:not([hidden]) :is(.view__screen, .screen)`); }

  async open(id, from) {
    if (!project(id) || this.isOpen) return false;
    const run = this.run = Symbol('apresentação');
    this.ids = this.#around(id);
    this.engine.setContext(id, { priority: 'presentation' });          // 1. o Arthx reage
    this.animation.play('susto');
    this.audio.play('toque');
    if (!this.motion.calm) await wait(170);
    if (run !== this.run) return false;
    const a = [this.#card(id), $(`[data-project="${id}"] .view`)].map((n) => n?.getBoundingClientRect()).find((r) => r?.width);   // no cartão com demonstração, a captura está recolhida
    this.#project(id);
    this.modal.open(from);
    this.dialog.scrollTop = 0;
    this.audio.play('abrir');
    this.arthx.hop(this.perch);                                        // 2. pula para o painel
    this.name.focus({ preventScroll: true });
    this.bus.emit('show:open', { id });
    this.#tell();
    if (this.motion.calm) return true;
    const { gsap } = this.motion, b = this.zoom.getBoundingClientRect();
    this.tl?.kill();
    this.tl = gsap.timeline().fromTo(this.panel, { opacity: 0 }, { opacity: 1, duration: 0.2, clearProps: 'opacity' }, 0);
    if (a?.width) this.tl.fromTo(this.zoom, { x: a.left - b.left, y: a.top - b.top, scale: a.width / b.width, transformOrigin: '0 0' }, { x: 0, y: 0, scale: 1, duration: 0.7, ease: 'assenta', clearProps: 'transform' }, 0);   // 3. a tela do cartão vem ao centro
    this.#enter(1, 0.18);                                              // 4. as informações entram
    return true;
  }

  /** Troca o projeto do painel e volta ao primeiro capítulo. */
  #project(id, at = 0) {
    const one = project(id), image = shots(one);
    this.id = id;
    this.one = one;
    this.list = chapters(one);
    this.name.textContent = one.name;
    this.kind.textContent = one.kind;
    // Abre com a captura que o cartão já baixou, ou com a menor, e troca pela nítida quando ela chega: os capítulos ampliam pedaços dela.
    const seen = this.#card(id)?.querySelector('img');
    this.img.src = seen?.complete && seen.currentSrc ? seen.currentSrc : image.small ?? image.card;
    this.#sharpen(image.card);
    this.img.alt = one.alt;
    this.img.width = image.width;
    this.img.height = image.height;
    this.screen.classList.toggle('is-tall', !!one.tall);
    this.big = image.zoom;
    this.count.textContent = `${this.ids.indexOf(id) + 1} de ${this.ids.length}`;
    this.steps.replaceChildren(...this.list.map((c, i) => el('button', { type: 'button', class: 'show__step', on: { click: () => this.go(i) } }, el('span', { class: 'show__dot', 'aria-hidden': 'true' }), c.title)));
    this.#chapter(at);
  }

  #chapter(at) {
    const c = this.list[at], last = at === this.list.length - 1, { one } = this;
    this.at = at;
    [...this.steps.children].forEach((b, i) => { b.toggleAttribute('data-done', i < at); if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    this.chapter.replaceChildren(...[
      el('h3', {}, c.title),
      el('p', {}, c.text),
      c.stack && el('p', { class: 'show__tech' }, c.stack.join(', ')),
      c.note && el('p', { class: 'show__note' }, c.note),
      c.stack && one.roleLink && el('a', { class: 'show__more', href: one.roleLink.url, target: '_blank', rel: 'noopener noreferrer' }, one.roleLink.label, icon('out')),
      c.end && el('div', { class: 'acts' }, lastCall(one, this.visit.path).map((a, i) => el('a', {
        class: i ? 'btn btn--quiet' : 'btn btn--main', href: a.url ?? `index.html#${a.go}`, target: a.go ? null : '_blank', rel: a.go ? null : 'noopener noreferrer',
        on: a.go && { click: (e) => { e.preventDefault(); this.modal.leave(); this.nav.go(a.go); } },
      }, a.label, a.go ? null : icon('out'))), el('button', { class: 'quiet-link', type: 'button', 'data-share': one.id, on: { click: (e) => this.onShare?.(one.id, e.currentTarget) } }, icon('compartilhar'), 'Compartilhar')),
    ].filter(Boolean));
    this.back.disabled = at === 0;
    const following = this.ids[(this.ids.indexOf(this.id) + 1) % this.ids.length];
    this.next.replaceChildren(...(last ? [this.ids.length > 1 ? `Próximo: ${project(following).name}` : 'Recomeçar'] : ['Continuar']), icon('right'));
    this.#look(c.focus);
  }

  /** A imagem anda até o trecho do capítulo: canto de cima, à esquerda, e ampliação. Ampliada, ela aparece inteira. */
  #look([left, top, k]) {
    this.img.style.transform = this.zoomed ? '' : `scale(${k}) translate(${-left * 100}%, ${-top * 100}%)`;
  }

  /** O Arthx fala do capítulo, e o leitor de tela ouve onde está e o que mudou. */
  #tell({ full = true } = {}) {
    const c = this.list[this.at];
    this.arthx.say(c.say, 6);
    this.arthx.lookAt(this.chapter);
    clearTimeout(this.free);
    this.free = setTimeout(() => this.arthx.actor.release(), 1600);
    this.status.textContent = `${full ? `${this.one.name}, projeto ${this.count.textContent}. ` : ''}Capítulo ${this.at + 1} de ${this.list.length}: ${c.title}. ${c.text}`;
  }

  /** O texto entra andando, sem passar por invisível: links e botões podem receber foco a qualquer momento. */
  #enter(way, delay = 0) {
    if (this.motion.calm) return;
    const { gsap } = this.motion, parts = [...this.chapter.children];
    gsap.killTweensOf(parts);
    this.entry = gsap.fromTo(parts, { x: 44 * way, opacity: 0.35 }, { x: 0, opacity: 1, duration: 0.42, ease: 'assenta', delay, stagger: { each: 0.03, ease: 'power2.out' }, clearProps: 'all' });
  }

  #land() { this.tl?.progress(1); this.entry?.progress(1); }

  /** Vai a um capítulo deste projeto. */
  go(at) {
    if (!this.isOpen || at === this.at || !this.list[at]) return;
    const way = Math.sign(at - this.at);
    if (this.zoomed) this.toggleZoom();
    this.audio.play('toque');
    this.#chapter(at);
    this.#keep();
    this.#tell({ full: false });
    this.#enter(way);
  }
  /** Um passo adiante ou atrás. No fim de um projeto, começa o próximo. */
  turn(way) {
    if (!this.isOpen) return;
    const at = this.at + way;
    if (at < 0) return;
    if (at < this.list.length) this.go(at); else this.step(1);
  }
  /** Troca de projeto. O foco continua no botão que a pessoa usou. */
  step(way) {
    if (!this.isOpen) return;
    const n = this.ids.length, id = this.ids[(this.ids.indexOf(this.id) + way + n) % n];
    if (this.zoomed) this.toggleZoom();
    this.audio.play('toque');
    this.engine.setContext(id, { priority: 'presentation' });
    this.#project(id);
    this.#keep();
    this.dialog.scrollTop = 0;
    this.bus.emit('show:open', { id });
    this.#tell();
    if (this.motion.calm) return;
    this.tl?.progress(1);                                              // a abertura pode estar no meio: ela termina antes de a troca começar
    this.tl = this.motion.gsap.timeline().fromTo([this.zoom, this.name, this.kind], { x: 60 * way, opacity: 0.35 }, { x: 0, opacity: 1, duration: 0.5, ease: 'assenta', stagger: 0.04, clearProps: 'all' });
    this.#enter(way, 0.06);
  }
  /** Se o botão com foco apagou ou sumiu, o foco vai para o que leva adiante. */
  #keep() { if (document.activeElement === document.body || document.activeElement?.disabled || !this.dialog.contains(document.activeElement)) this.next.focus({ preventScroll: true }); }

  /** Troca a captura por outra mais nítida, só quando ela terminou de baixar. Vale a última pedida. */
  #sharpen(url) {
    const { id } = this, full = new Image();
    this.sharp = url;
    full.onload = () => { if (this.id === id && this.sharp === url && this.img.src !== full.src) this.img.src = url; };
    full.src = url;
  }

  toggleZoom() {
    const on = this.dialog.classList.toggle('is-zoomed');
    this.zoom.setAttribute('aria-pressed', String(on));
    this.zoom.setAttribute('aria-label', on ? 'Reduzir a imagem' : 'Ampliar a imagem');
    this.#look(this.list[this.at].focus);
    this.audio.play(on ? 'abrir' : 'fechar');
    this.status.textContent = on ? 'Imagem ampliada.' : 'Imagem no tamanho normal.';
    if (on) this.#sharpen(this.big);                                   // a versão grande só é baixada aqui
    this.arthx.measure();
  }

  close() {
    if (!this.isOpen) return;
    this.audio.play('fechar');
    this.dialog.close();
  }
  #closed() {
    this.run = null;
    this.tl?.kill();
    clearTimeout(this.free);
    if (this.zoomed) this.toggleZoom();
    this.motion.gsap?.set([this.panel, this.zoom, this.name, this.kind, ...this.chapter.children], { clearProps: 'all' });
    this.arthx.hush?.();
    this.arthx.actor.release();
    this.engine.clear('presentation');
    this.arthx.goHome();
    this.bus.emit('show:close');
  }
}
