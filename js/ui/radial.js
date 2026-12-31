// Menu radial: o mapa do site. O Arthx fica no centro, os quatro destinos principais em volta dele e os
// outros em órbita, separados por área. Cada opção é um link de verdade. Quando o círculo não cabe na tela,
// as mesmas opções viram um painel agrupado.
import { $, el, icon, modal, svg } from '../core/dom.js';
import { AREAS, hrefFor, radialDestinations } from '../data/destinos.js';
import { arc, orbit } from './orbit.js';

const ASK = 'Para onde vamos?';
/** Os principais em volta do Arthx: alto à esquerda, alto à direita, baixo à direita, baixo à esquerda. */
const CORNERS = ['sobre', 'projetos', 'human3d', 'contato'];
/** O anel é desenhado para pelo menos FULL px de altura. Entre LOW e FULL (o notebook comum no zoom de 100%) ele
 *  encolhe por inteiro, com a mesma cara do zoom de 90%. Abaixo de LOW (110% ou mais) vale o painel. */
const FULL = 640, LOW = 550;

export class RadialMenu {
  /** `poke` cuida das cutucadas; `onFitting` abre o provador de figurinos. */
  constructor({ bus, motion, audio, nav, engine, arthx, animation, poke, onFitting }) {
    Object.assign(this, { bus, motion, audio, nav, engine, arthx, animation, poke });
    const all = radialDestinations();
    this.mains = CORNERS.map((id) => all.find((d) => d.id === id));
    this.outer = AREAS.flatMap(([area]) => all.filter((d) => d.area === area && !d.main));
    this.sizes = AREAS.map(([area]) => this.outer.filter((d) => d.area === area).length);
    this.options = [...this.mains, ...this.outer];
    this.aimed = null;
    this.items = this.options.map((d) => this.#link(d));
    this.labels = this.items.map((i) => $('.radial__label', i));
    this.core = el('button', { class: 'radial__poke', type: 'button', 'aria-label': 'Cutucar o Arthx', on: { click: () => this.#poke() } });
    this.perch = el('div', { class: 'perch radial__core', 'aria-hidden': 'true' });
    this.name = el('strong', {}, ASK);
    this.hint = el('span');
    this.say = el('p', { class: 'radial__say', 'aria-hidden': 'true' }, this.name, this.hint);
    this.live = el('p', { class: 'sr', role: 'status' });
    this.acts = el('div', { class: 'radial__acts' }, el('button', { class: 'btn btn--quiet btn--small', type: 'button', on: { click: (e) => { this.close({ leave: true }).then(() => onFitting(e)); } } }, icon('roupa'), 'Vestir o Arthx'));
    this.groups = AREAS.map(([id, name]) => el('div', { class: 'radial__group', role: 'group', 'aria-label': name, 'data-area': id },
      el('p', { class: 'radial__cat', 'aria-hidden': 'true' }, name), this.items.filter((_, i) => i >= CORNERS.length && this.options[i].area === id)));
    this.first = el('div', { class: 'radial__mains', role: 'group', 'aria-label': 'Principais' }, this.items.slice(0, CORNERS.length));
    this.map = el('nav', { class: 'radial__map', 'aria-label': 'Mapa do site' }, this.first, this.groups);
    this.#drawing();
    this.dialog = el('dialog', { class: 'radial', id: 'radial', 'aria-label': 'Arthx Assistente, mapa do site' },
      this.orbit, this.perch, this.core, this.say, this.map, this.acts, this.live,
      el('button', { class: 'round radial__close', type: 'button', 'aria-label': 'Fechar o mapa', on: { click: () => this.close() } }, icon('close')));
    document.body.append(this.dialog);
    this.modal = modal(this.dialog, { onClose: () => this.#closed() });

    this.dialog.addEventListener('cancel', (e) => { e.preventDefault(); this.close(); });
    this.dialog.addEventListener('click', (e) => { if (!e.target.closest('a, button')) this.close(); });
    this.dialog.addEventListener('keydown', (e) => this.#keys(e));
    this.items.forEach((item, i) => {
      item.addEventListener('click', (e) => this.#choose(e, i));
      item.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.#aim(i); });
      item.addEventListener('focus', () => { if (item.matches(':focus-visible')) this.#aim(i); });
      item.addEventListener('pointerleave', () => { clearTimeout(this.away); this.away = setTimeout(() => this.#unaim(), 140); });
    });
    this.core.addEventListener('focus', () => this.#unaim());
    bus.on('section:change', ({ dest }) => { this.here = dest; });
    addEventListener('resize', () => { if (this.dialog.open) { this.layout(); this.arthx.measure(); } });
  }

  get isOpen() { return this.dialog.open && !this.closing; }

  #link(d) {
    const away = d.kind === 'link';
    return el('a', { class: `radial__item${d.main ? ' radial__item--main' : ''}`, href: hrefFor(d), 'data-id': d.id, 'data-area': d.area, 'aria-label': `${d.label}. ${d.hint}`, target: away ? '_blank' : null, rel: away ? 'noopener noreferrer' : null },
      el('span', { class: 'radial__disc' }, icon(d.icon)), el('span', { class: 'radial__label' }, d.label, away ? icon('out') : null));
  }

  /** Trilho da órbita, um arco colorido por área e o nome da área escrito em curva, por dentro. */
  #drawing() {
    this.track = svg('circle', { class: 'radial__track', cx: 0, cy: 0 });
    this.arcs = AREAS.map(([id]) => svg('path', { class: 'radial__arc', 'data-area': id, pathLength: 1 }));
    this.curves = AREAS.map(([id]) => svg('path', { id: `curva-${id}`, fill: 'none' }));
    this.cats = AREAS.map(([id, name]) => { const t = svg('textPath', { href: `#curva-${id}`, startOffset: '50%' }); t.textContent = name; return svg('text', { class: 'radial__curve', 'data-area': id }, t); });
    this.orbit = svg('svg', { class: 'radial__orbit', 'aria-hidden': 'true' }, svg('defs', {}, ...this.curves), this.track, ...this.arcs, ...this.cats);
  }

  // ------------------------------------------------------------ desenho
  layout() {
    const d = this.dialog, n = CORNERS.length;
    Object.assign(d.style, { zoom: '', width: '', height: '' });
    let width = d.clientWidth, height = d.clientHeight;
    const z = width >= 1000 && height >= LOW && height < FULL ? height / FULL : 1;
    if (z < 1) {
      Object.assign(d.style, { zoom: z, width: `calc(100vw / ${z})`, height: `calc(100dvh / ${z})` });
      width = Math.round(width / z);
      height = FULL;
    }
    d.dataset.layout = 'anel';
    const r = this.plan = orbit(this.labels.slice(n).map((l) => ({ w: l.offsetWidth, h: l.offsetHeight })), this.sizes, { width, height });
    if (!r.fits) {                                                // tela pequena: painel agrupado
      d.dataset.layout = 'painel';
      d.removeAttribute('style');
      for (const node of [...this.items, ...this.labels]) node.removeAttribute('style');
      return;
    }
    for (const [k, v] of Object.entries({ '--core': r.core, '--disc': r.disc, '--main-w': r.main.w, '--main-h': r.main.h })) d.style.setProperty(k, `${v}px`);
    // Entre os botões de baixo e o anel cabem a dica e o nome da área. Em janela baixa os dois se apertam: a dica sobe e o nome vai para junto do anel.
    const edge = r.radius - r.disc / 2, below = r.mains[2].y + r.main.h / 2, ease = Math.max(0, Math.min(1, (edge - below - 88) / 22));
    d.style.setProperty('--below', `${Math.round(below)}px`);
    d.style.setProperty('--inner', `${Math.round(edge)}px`);
    d.style.setProperty('--gap', `${Math.round(4 + 10 * ease)}px`);
    this.items.forEach((_, i) => this.#place(i, 1));
    this.labels.slice(n).forEach((l, i) => { l.style.transform = `translate(-50%, -50%) translate(${r.points[i].lx.toFixed(1)}px, ${r.points[i].ly.toFixed(1)}px)`; });
    this.orbit.setAttribute('viewBox', `${-width / 2} ${-height / 2} ${width} ${height}`);
    this.track.setAttribute('r', r.radius);
    const wide = r.step * 0.36, inside = edge - 6 - 7 * ease;
    r.arcs.forEach(({ from, to }, k) => {
      this.arcs[k].setAttribute('d', arc(r.radius, from - wide, to + wide));
      const mid = (from + to) / 2, low = Math.sin(mid) > 0.3;     // na metade de baixo o texto corre ao contrário, para não ficar de ponta-cabeça
      this.curves[k].setAttribute('d', arc(low ? inside : inside - 9, mid - 0.7, mid + 0.7, low));
      this.cats[k].classList.toggle('is-low', low);
    });
  }
  /** k vai de 0, dentro do Arthx, a 1, no lugar. No caminho, o disco faz uma curva. */
  #place(i, k, scale = 1) {
    const { points, radius, mains } = this.plan, n = CORNERS.length, main = mains[i];
    let x, y;
    if (i < n) { x = main.x * k; y = main.y * k; } else { const a = points[i - n].a - (1 - k) * 0.7; x = Math.cos(a) * radius * k; y = Math.sin(a) * radius * k; }
    this.items[i].style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(3)})`;
  }

  // ------------------------------------------------------- abrir, fechar
  open(from) {
    if (this.dialog.open) return;
    this.closing = false;
    this.items.forEach((item, i) => { if (this.options[i].id === this.here) item.setAttribute('aria-current', 'location'); else item.removeAttribute('aria-current'); });
    this.modal.open(from);
    this.layout();
    this.arthx.hop(this.perch);
    this.audio.play('abrir');
    this.bus.emit('radial:open');
    this.items[0].focus({ preventScroll: true });
    if (this.motion.calm) return;
    const { gsap } = this.motion, pace = this.seen ? 0.62 : 1;    // da segunda vez em diante, sem cerimônia
    this.seen = true;
    this.tl?.kill();
    this.tl = gsap.timeline();
    if (!this.plan.fits) { this.tl.fromTo(this.map, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.5 * pace, ease: 'assenta', clearProps: 'opacity,transform' }, 0.08 * pace); return; }
    const n = CORNERS.length;
    this.items.forEach((item, i) => {
      // Os principais saem primeiro, juntos. A órbita vem atrás, cada vez mais rápida, como uma volta que ganha impulso.
      const s = { k: 0.12, z: 0.3 }, at = (i < n ? 0.08 : 0.14 + 0.2 * (1 - (1 - (i - n) / this.outer.length) ** 2)) * pace;
      this.#place(i, s.k, s.z);
      this.tl.fromTo(item, { opacity: 0 }, { opacity: 1, duration: 0.14 * pace, clearProps: 'opacity' }, at);
      this.tl.to(s, { k: 1, duration: 0.6 * pace, ease: 'assenta' }, at);
      this.tl.to(s, { z: 1, duration: 0.8 * pace, ease: 'arthx', onUpdate: () => this.#place(i, s.k, s.z) }, at + 0.05);
    });
    this.tl.fromTo([...this.arcs], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6 * pace, ease: 'power2.out', clearProps: 'strokeDashoffset' }, 0.24 * pace);
    this.tl.fromTo([...this.labels.slice(n), ...this.cats, this.track, this.say, this.acts], { opacity: 0 }, { opacity: 1, duration: 0.26 * pace, clearProps: 'opacity' }, 0.4 * pace);
  }

  close({ leave = false } = {}) {
    if (!this.dialog.open || this.closing) return Promise.resolve();
    this.closing = true;
    this.#unaim();
    this.audio.play('fechar');
    const end = () => { if (leave) this.modal.leave(); else this.dialog.close(); };
    this.tl?.kill();
    if (this.motion.calm) { end(); return Promise.resolve(); }
    const { gsap } = this.motion;
    if (this.plan.fits) this.arthx.actor.kick(0.09);              // ele puxa as opções de volta
    return new Promise((done) => {
      const s = { k: 1 };
      this.gone = done;
      this.tl = gsap.timeline({ onComplete: () => { this.gone = null; end(); done(); } });
      this.tl.to([this.orbit, this.say, this.acts, ...this.labels.slice(CORNERS.length)], { opacity: 0, duration: 0.12 }, 0);
      if (!this.plan.fits) this.tl.to(this.map, { opacity: 0, y: 20, duration: 0.18, ease: 'power2.in' }, 0);
      this.tl.to(s, {
        k: 0, duration: 0.24, ease: 'power2.in',
        onUpdate: () => { if (this.plan.fits) this.items.forEach((item, i) => { this.#place(i, 0.1 + s.k * 0.9, 0.3 + s.k * 0.7); item.style.opacity = String(Math.min(1, s.k * 1.6)); }); },
      }, 0);
    });
  }
  #closed() {
    this.tl?.kill();                                              // Esc repetido: o navegador fecha a janela no meio da animação
    this.gone?.();
    this.gone = null;
    this.closing = false;
    this.motion.gsap?.set([this.orbit, this.track, this.say, this.acts, this.map, ...this.labels, ...this.arcs, ...this.cats, ...this.items], { clearProps: 'opacity,strokeDashoffset' });
    if (!this.plan?.fits) this.map.removeAttribute('style');
    this.items.forEach((i) => i.classList.remove('is-picked'));
    this.engine.clear('manual');
    if (!this.leaving) this.arthx.goHome();
    this.leaving = false;
    this.bus.emit('radial:close');
  }

  // --------------------------------------------------------------- foco
  /** O Arthx olha e se inclina para a opção; se a pessoa parar nela, ele se veste para o assunto. */
  #aim(i) {
    clearTimeout(this.away);
    if (this.closing || this.aimed === i) return;
    const d = this.options[i], item = this.items[i];
    this.#clear();
    this.aimed = i;
    item.classList.add('is-aimed');
    for (const n of [...this.groups, ...this.arcs, ...this.cats]) n.classList.toggle('is-near', n.dataset.area === d.area);
    this.#tell(d.label, d.hint);
    this.animation.cancel();
    this.arthx.lookAt($('.radial__disc', item));
    this.arthx.actor.setExpression('curioso');
    if (this.plan.fits) this.arthx.actor.lean(-Math.sign(item.getBoundingClientRect().left + item.offsetWidth / 2 - innerWidth / 2) * 0.08);
    this.dwell = setTimeout(() => { if (this.isOpen) { this.engine.setContext(d.context, { priority: 'manual' }); this.arthx.actor.setExpression(this.engine.state.expression); } }, 320);
  }
  #tell(name, hint = '', voice = false) {
    this.name.textContent = name;
    this.hint.textContent = hint;
    this.say.classList.toggle('is-voice', voice);
    this.orbit.classList.toggle('is-quiet', voice);
  }
  #clear() {
    clearTimeout(this.dwell);
    clearTimeout(this.away);
    if (this.aimed !== null) this.items[this.aimed].classList.remove('is-aimed');
    this.aimed = null;
  }
  #unaim() {
    if (this.aimed === null) return;
    this.#clear();
    this.#tell(ASK);
    this.arthx.actor.release();
    this.arthx.actor.lean(0);
    this.arthx.actor.setExpression(this.engine.state.expression);
  }

  /** Cutucada: a fala dele entra no lugar da dica, e o contador só aparece depois de algumas. */
  #poke() {
    this.#unaim();
    const { say, count } = this.poke.hit();
    this.#tell(say, count >= 3 ? `${count} cutucadas nesta visita` : '', true);
    this.live.textContent = say;
    clearTimeout(this.away);
    this.away = setTimeout(() => { if (this.isOpen && this.aimed === null) this.#tell(ASK); }, 4200);
  }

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
    this.items[i].classList.add('is-picked');
    this.engine.setContext(d.context, { priority: 'manual' });
    if (d.kind === 'link' || d.kind === 'mail') { this.bus.emit('nav:start', { dest: d, here: false }); this.close(); return; }   // o próprio link abre
    e.preventDefault();
    this.leaving = true;
    this.close({ leave: true }).then(() => this.nav.go(d.id));
  }
}
