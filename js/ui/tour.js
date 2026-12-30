// Visita guiada: o Arthx leva a pessoa pelo site inteiro, no ritmo dela.
// Enquanto a visita dura, o foco é da barra: a página anda, os botões ficam onde estão.
import { $, el, icon, toast } from '../core/dom.js';
import { stops } from '../data/visita.js';

/** A lista de paradas e em qual delas a visita está. */
export class Itinerary {
  constructor(list) { this.list = list; this.at = 0; }
  get stop() { return this.list[this.at]; }
  get isLast() { return this.at === this.list.length - 1; }
  get label() { return `Parada ${this.at + 1} de ${this.list.length}`; }
  next() { if (this.isLast) return false; this.at++; return true; }
  back() { if (!this.at) return false; this.at--; return true; }
}

export class GuidedTour {
  constructor({ bus, nav, engine, audio, animation, page, visit }) {
    Object.assign(this, { bus, nav, engine, audio, animation, page, visit });
    this.count = el('p', { class: 'tour__count' });
    this.text = el('p', { class: 'tour__say' });
    this.status = el('div', { class: 'tour__text', role: 'status' }, this.count, this.text);
    this.fill = el('i');
    this.back = el('button', { class: 'btn btn--quiet', type: 'button', on: { click: () => this.#step('back') } }, icon('left'), 'Anterior');
    this.next = el('button', { class: 'btn btn--main', type: 'button', on: { click: () => this.#step('next') } }, 'Próximo');
    this.quit = el('button', { class: 'btn btn--quiet tour__stop', type: 'button', on: { click: () => this.stop() } }, 'Parar');
    this.bar = el('section', { class: 'tour', 'aria-label': 'Visita guiada', hidden: true }, el('div', { class: 'tour__track', 'aria-hidden': 'true' }, this.fill), this.status, el('div', { class: 'acts' }, this.quit, this.back, this.next));
    document.body.append(this.bar);
    addEventListener('resize', () => { if (this.isOn) this.#room(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.isOn && !e.defaultPrevented && !$('dialog[open]')) { e.preventDefault(); this.stop(); } });
    bus.on('nav:start', ({ dest }) => { if (this.isOn && !this.leading) this.stop({ why: dest.kind === 'link' || dest.kind === 'mail' ? null : 'Visita encerrada. Para recomeçar, abra os ajustes na cápsula do topo.', leave: true }); });
    const query = new URLSearchParams(location.search);
    if (page === 'inicio' && query.get('visita') === '1') { history.replaceState(null, '', location.pathname); this.pending = true; }
  }
  get isOn() { return !this.bar.hidden; }

  /** `from` é quem chamou: recebe o foco de volta no fim. */
  start(from = null) {
    if (this.page !== 'inicio') { location.assign('index.html?visita=1'); return; }
    this.pending = false;
    this.from = from;
    this.plan = new Itinerary(stops(this.visit.path));
    this.bar.hidden = false;
    document.documentElement.classList.add('has-tour');
    this.#show();
    this.next.focus({ preventScroll: true });
    this.bus.emit('tour:start');
  }

  /** Reserva no fim da página a altura que a barra tem com o texto de agora, para ela não cobrir o rodapé. */
  #room() { document.documentElement.style.setProperty('--tour-h', `${this.bar.offsetHeight}px`); }

  #step(way) {
    if (way === 'next' && this.plan.isLast) { this.stop({ done: true }); return; }
    if (this.plan[way]()) this.#show();
    if (this.back.disabled && document.activeElement !== this.next) this.next.focus({ preventScroll: true });   // o foco não pode ficar em um botão que apagou
  }

  #show() {
    const { stop, label, isLast, at, list } = this.plan;
    this.count.textContent = label;
    this.text.textContent = stop.say;
    this.fill.style.transform = `scaleX(${((at + 1) / list.length).toFixed(4)})`;
    this.back.disabled = at === 0;
    this.next.textContent = isLast ? 'Concluir' : 'Próximo';
    this.#room();
    this.engine.setContext(stop.id, { priority: 'presentation' });
    this.leading = true;
    try { this.nav.go(stop.id, { focus: false }); } finally { this.leading = false; }
  }

  stop({ done = false, why = null, leave = false } = {}) {
    if (!this.isOn) return;
    const inside = this.bar.contains(document.activeElement);
    this.bar.hidden = true;
    document.documentElement.classList.remove('has-tour');
    this.engine.clear('presentation');
    this.audio.play(done ? 'assinatura' : 'fechar');
    if (done) this.animation.play('comemorar');
    if (why) toast(why);
    if (inside && !leave) { if (this.from?.isConnected && this.from.getClientRects().length) this.from.focus({ preventScroll: true }); else this.nav.focus?.($(`[data-host="${this.plan.stop.id}"]`) ?? $('main')); }
    this.bus.emit('tour:end', { done });
  }
}
