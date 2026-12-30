// Menu radial: o Arthx no centro e as opções em órbita, separadas em quatro áreas.
// É um sistema separado da ilha. Cada opção é um link de verdade. Quando o círculo
// não cabe, as mesmas opções viram um painel de ícones.
import { $, $$, el, icon, modal, svg } from '../core/dom.js';
import { AREAS, hrefFor, radialDestinations } from '../core/navigation.js';
import { arc, ring } from './ring.js';

const TAU = Math.PI * 2, ASK = 'Para onde vamos?';
const ROOM = 270;                                                 // raio a partir do qual cabem os nomes das áreas

export class RadialMenu {
  constructor({ bus, motion, audio, nav, engine, arthx, animation }) {
    Object.assign(this, { bus, motion, audio, nav, engine, arthx, animation });
    this.options = radialDestinations();
    this.aimed = null;
    this.lead = (this.options.filter(d => d.area === AREAS[0][0]).length - 1) / 2;   // a primeira área fica centrada no topo
    this.items = this.options.map(d => el('a', { class: 'radial__item', href: hrefFor(d), 'data-id': d.id, target: d.kind === 'link' ? '_blank' : null, rel: d.kind === 'link' ? 'noopener noreferrer' : null },
      el('span', { class: 'radial__disc' }, icon(d.icon)), el('span', { class: 'radial__label' }, d.label, d.kind === 'link' ? icon('out') : null)));
    this.labels = this.items.map(i => $('.radial__label', i));
    this.groups = AREAS.map(([id, name]) => el('div', { class: 'radial__group', role: 'group', 'aria-label': name, 'data-area': id },
      el('p', { class: 'radial__cat', 'aria-hidden': 'true' }, name), this.items.filter((_, i) => this.options[i].area === id)));
    this.cats = this.groups.map(g => $('.radial__cat', g));
    this.ring = el('nav', { class: 'radial__ring', 'aria-label': 'Opções do Arthx' }, this.groups);
    this.arcs = AREAS.map(([id]) => svg('path', { class: 'radial__arc', 'data-area': id, pathLength: 1 }));
    this.hand = svg('line', { class: 'radial__hand', pathLength: 1 });
    this.orbit = svg('svg', { class: 'radial__orbit', 'aria-hidden': 'true' }, ...this.arcs, this.hand);
    this.light = el('div', { class: 'radial__light', 'aria-hidden': 'true' });
    this.perch = el('div', { class: 'perch radial__core', 'aria-hidden': 'true' });
    this.name = el('strong', {}, ASK);
    this.hint = el('span');
    this.say = el('p', { class: 'radial__say', 'aria-hidden': 'true' }, this.name, this.hint);
    this.dialog = el('dialog', { class: 'radial', id: 'radial', 'aria-label': 'Arthx Assistente' },
      el('button', { class: 'round radial__close', type: 'button', 'aria-label': 'Fechar', on: { click: () => this.close() } }, icon('close')),
      this.light, this.orbit, this.perch, this.say, this.ring);
    document.body.append(this.dialog);
    this.modal = modal(this.dialog, { onClose: () => this.#closed() });

    this.dialog.addEventListener('cancel', e => { e.preventDefault(); this.close(); });
    this.dialog.addEventListener('click', e => { if (!e.target.closest('a, button')) this.close(); });
    this.dialog.addEventListener('keydown', e => this.#keys(e));
    for (const [i, item] of this.items.entries()) {
      item.addEventListener('click', e => this.#choose(e, i));
      item.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') this.#aim(i); });
      item.addEventListener('focus', () => { if (item.matches(':focus-visible')) this.#aim(i); });
      item.addEventListener('pointerleave', () => { clearTimeout(this.away); this.away = setTimeout(() => this.#unaim(), 140); });
    }
    bus.on('section:change', ({ dest }) => { this.here = dest; });
    addEventListener('resize', () => { if (this.dialog.open) { this.layout(); this.arthx.measure(); } });
  }

  get isOpen() { return this.dialog.open && !this.closing; }

  // ------------------------------------------------------------ desenho
  layout() {
    const d = this.dialog, width = d.clientWidth, height = d.clientHeight, safe = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--island-top')) || 12;
    d.dataset.layout = 'anel';
    const labels = this.labels.map(l => ({ w: l.offsetWidth, h: l.offsetHeight })), r = this.plan = ring(labels, { width, height, pad: Math.max(14, safe), lead: this.lead, max: Math.min(460, Math.max(380, height * 0.32)) });
    if (!r.fits) {                                                // tela pequena: painel de ícones
      d.dataset.layout = 'painel';
      d.removeAttribute('style');
      for (const n of [...this.items, ...this.labels, ...this.cats]) n.removeAttribute('style');
      return;
    }
    d.style.setProperty('--core', `${Math.round(r.core)}px`);
    d.style.setProperty('--disc', `${r.disc}px`);
    this.items.forEach((_, i) => this.#place(i, 1));
    this.labels.forEach((l, i) => { l.style.transform = `translate(-50%, -50%) translate(${r.points[i].lx.toFixed(1)}px, ${r.points[i].ly.toFixed(1)}px)`; });
    this.orbit.setAttribute('viewBox', `${-width / 2} ${-height / 2} ${width} ${height}`);
    d.classList.toggle('has-cats', r.radius >= ROOM);
    this.groups.forEach((g, k) => {
      const own = this.options.flatMap((o, i) => (o.area === g.dataset.area ? [r.points[i].a] : [])), from = own[0], to = own.at(-1), mid = (from + to) / 2;
      this.arcs[k].setAttribute('d', arc(r.radius, from - r.step * 0.34, to + r.step * 0.34));
      const c = this.cats[k], u = Math.cos(mid), v = Math.sin(mid), inner = r.radius - r.disc / 2 - 14;
      c.style.transform = `translate(-50%, -50%) translate(${(u * (inner - c.offsetWidth / 2)).toFixed(1)}px, ${(v * (inner - c.offsetHeight / 2)).toFixed(1)}px)`;
    });
    for (const [k, v] of Object.entries({ x1: r.core * 0.56, x2: r.radius - r.disc / 2 - 8, y1: 0, y2: 0 })) this.hand.setAttribute(k, v.toFixed(1));
  }
  /** k vai de 0, dentro do Arthx, a 1, no lugar. No caminho, o disco faz uma curva. */
  #place(i, k, scale = 1) {
    const { points, radius } = this.plan, a = points[i].a - (1 - k) * 0.7;
    this.items[i].style.transform = `translate(-50%, -50%) translate(${(Math.cos(a) * radius * k).toFixed(1)}px, ${(Math.sin(a) * radius * k).toFixed(1)}px) scale(${scale.toFixed(3)})`;
  }

  // ------------------------------------------------------- abrir, fechar
  open(from) {
    if (this.dialog.open) return;
    this.closing = false;
    for (const [i, item] of this.items.entries()) if (this.options[i].id === this.here) item.setAttribute('aria-current', 'location'); else item.removeAttribute('aria-current');
    this.modal.open(from);
    this.layout();
    this.arthx.hop(this.perch);
    this.audio.play('abrir');
    this.bus.emit('radial:open');
    this.items[0].focus({ preventScroll: true });
    if (this.motion.calm) return;
    const { gsap } = this.motion, happy = () => { if (this.isOpen && this.aimed === null) this.animation.play('feliz'); };
    this.tl?.kill();
    this.tl = gsap.timeline({ onComplete: happy });
    if (!this.plan.fits) {
      this.tl.fromTo(this.groups, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.5, ease: 'assenta', stagger: 0.05, clearProps: 'opacity,transform' }, 0.1);
      return;
    }
    this.items.forEach((item, i) => {
      const s = { k: 0.12, z: 0.3 }, at = 0.14 + i * 0.014;
      this.#place(i, s.k, s.z);
      this.tl.fromTo(item, { opacity: 0 }, { opacity: 1, duration: 0.14, clearProps: 'opacity' }, at);
      this.tl.to(s, { k: 1, duration: 0.62, ease: 'assenta' }, at);
      this.tl.to(s, { z: 1, duration: 0.8, ease: 'arthx', onUpdate: () => this.#place(i, s.k, s.z) }, at + 0.06);
    });
    this.tl.fromTo(this.labels, { opacity: 0 }, { opacity: 1, duration: 0.24, stagger: 0.014, clearProps: 'opacity' }, 0.4);
    this.tl.fromTo(this.arcs, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out', stagger: 0.07, clearProps: 'strokeDashoffset' }, 0.3);
    this.tl.fromTo([this.cats, this.say], { opacity: 0 }, { opacity: 1, duration: 0.3, clearProps: 'opacity' }, 0.62);
    this.tl.fromTo(this.light, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'power2.out', clearProps: 'opacity,transform' }, 0.1);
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
    return new Promise(done => {
      const s = { k: 1 };
      gsap.to([this.light, this.orbit, this.say, ...this.labels, ...this.cats], { opacity: 0, duration: 0.12 });
      if (!this.plan.fits) gsap.to(this.ring, { opacity: 0, y: 20, duration: 0.18, ease: 'power2.in' });
      gsap.to(s, {
        k: 0, duration: 0.24, ease: 'power2.in',
        onUpdate: () => { if (this.plan.fits) this.items.forEach((item, i) => { this.#place(i, 0.1 + s.k * 0.9, 0.3 + s.k * 0.7); item.style.opacity = String(Math.min(1, s.k * 1.6)); }); },
        onComplete: () => { end(); done(); },
      });
    });
  }
  #closed() {
    this.closing = false;
    this.motion.gsap?.set([this.light, this.orbit, this.say, this.ring, ...this.labels, ...this.cats, ...this.items, ...this.groups], { clearProps: 'opacity' });
    if (!this.plan?.fits) this.ring.removeAttribute('style');
    this.items.forEach(i => i.classList.remove('is-picked'));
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
    const before = this.aimed, d = this.options[i], item = this.items[i];
    this.#clear();
    this.aimed = i;
    item.classList.add('is-aimed');
    this.dialog.classList.add('is-aiming');
    for (const n of [...this.groups, ...this.arcs]) n.classList.toggle('is-near', n.dataset.area === d.area);
    this.name.textContent = d.label;
    this.hint.textContent = d.hint;
    this.animation.cancel();
    this.arthx.lookAt($('.radial__disc', item));
    this.arthx.actor.setExpression('curioso');
    if (this.plan.fits) { this.arthx.actor.lean(-Math.cos(this.plan.points[i].a) * 0.09); this.#start(this.plan.points[i].a); this.#point(this.plan.points[i].a, before === null); }
    this.dwell = setTimeout(() => { if (this.isOpen) { this.engine.setContext(d.context, { priority: 'manual' }); this.arthx.actor.setExpression(this.engine.state.expression); } }, 380);
  }
  /** Quando a opção fica embaixo, o ponteiro começa depois da legenda, para não riscar o texto. */
  #start(a) {
    const c = Math.abs(Math.cos(a)), s = Math.sin(a), top = this.say.offsetTop - this.dialog.clientHeight / 2, half = this.say.offsetWidth / 2 + 10;
    const crosses = s > 0 && (c * top) / s < half, beyond = crosses ? Math.min((top + this.say.offsetHeight + 8) / s, half / Math.max(c, 0.001)) : 0;
    this.hand.setAttribute('x1', Math.min(Math.max(this.plan.core * 0.56, beyond), this.plan.radius - this.plan.disc / 2 - 30).toFixed(1));
  }
  /** O ponteiro gira pelo caminho mais curto até a opção. */
  #point(to, jump) {
    const { gsap } = this.motion, deg = 180 / Math.PI;
    if (jump || this.motion.calm || this.angle === undefined) this.angle = to;
    const from = this.angle, turn = ((to - from + Math.PI) % TAU + TAU) % TAU - Math.PI, s = { a: from }, draw = () => { this.angle = s.a; this.hand.setAttribute('transform', `rotate(${(s.a * deg).toFixed(2)})`); };
    this.spin?.kill();
    if (!turn || this.motion.calm) { s.a = to; draw(); return; }
    this.spin = gsap.to(s, { a: from + turn, duration: 0.42, ease: 'assenta', onUpdate: draw });
  }
  #clear() {
    clearTimeout(this.dwell);
    clearTimeout(this.away);
    if (this.aimed !== null) this.items[this.aimed].classList.remove('is-aimed');
    this.aimed = null;
  }
  #unaim() {
    this.#clear();
    this.dialog.classList.remove('is-aiming');
    this.name.textContent = ASK;
    this.hint.textContent = '';
    this.arthx.actor.release();
    this.arthx.actor.lean(0);
    this.arthx.actor.setExpression(this.engine.state.expression);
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
