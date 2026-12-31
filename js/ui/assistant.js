// Arthx Assistente: perguntas sugeridas e campo livre, com respostas prontas tiradas dos dados do site.
// Não é um modelo de linguagem, e a página diz isso. A pergunta não sai do navegador.
import { $, el, icon } from '../core/dom.js';
import { hrefFor, destination } from '../data/destinos.js';
import { answer, suggestions } from '../data/respostas.js';

/** Quantas trocas ficam na tela. As antigas saem para a conversa não empurrar a página. */
const KEEP = 4;

export class Assistant {
  /** `onLink` cuida dos links que são ação (provador, visita, tecnologia); os demais são links comuns. */
  constructor({ bus, audio, motion, visit, onLink, onAnswer }) {
    this.box = $('#assistente');
    if (!this.box) return;
    Object.assign(this, { audio, motion, visit, onLink, onAnswer });
    this.log = el('div', { class: 'ask__log', role: 'log', 'aria-label': 'Conversa com o Arthx' });
    this.chips = el('div', { class: 'ask__chips', role: 'group', 'aria-label': 'Perguntas sugeridas' });
    this.input = el('input', { id: 'perguntaCampo', type: 'text', maxLength: 160, autocomplete: 'off', enterKeyHint: 'send', placeholder: 'Ex.: ele sabe Python?', 'aria-label': 'Sua pergunta' });
    const form = this.form = el('form', { class: 'ask__form', noValidate: true, on: { submit: (e) => { e.preventDefault(); const q = this.input.value.trim(); if (!q) { this.input.focus(); return; } this.input.value = ''; this.ask(q); } } },
      this.input, el('button', { class: 'btn btn--main', type: 'submit' }, 'Perguntar'));
    this.box.classList.add('is-live');
    this.box.replaceChildren(
      el('p', { class: 'ask__note' }, 'Sou um assistente local: comparo a sua pergunta com o que está escrito neste site. Não sou um modelo de linguagem, e nada do que você digita sai do navegador.'),
      this.log, this.chips, form);
    this.#suggest();
    bus.on('visit:path', () => this.#suggest());
  }
  #suggest() {
    this.chips.replaceChildren(...suggestions(this.visit.path).slice(0, 4).map((one) => el('button', { class: 'ask__chip', type: 'button', on: { click: () => this.ask(typeof one === 'string' ? one : one.ask) } }, typeof one === 'string' ? one : one.ask)));
  }

  /** Responde na conversa. `focus` leva a pessoa até o campo, para quando a pergunta veio de outra parte do site. */
  ask(question, { focus = false } = {}) {
    if (!this.box) return null;
    const said = answer(question);
    if (!said) return null;
    const turn = el('div', { class: 'ask__turn' },
      el('p', { class: 'ask__me' }, el('span', { class: 'sr' }, 'Você perguntou: '), question),
      el('div', { class: 'ask__it' }, el('p', {}, el('span', { class: 'sr' }, 'Arthx: '), said.text), said.links?.length ? el('p', { class: 'ask__go' }, said.links.map((l) => this.#link(l))) : null));
    this.log.append(turn);
    while (this.log.children.length > KEEP) this.log.firstElementChild.remove();
    if (!focus) this.#follow(turn);                                    // quem chega de outra parte do site já está sendo levado até aqui
    this.audio.play(said.out ? 'fechar' : 'toque');
    if (!this.motion.calm) this.motion.gsap.fromTo(turn.children, { y: 18, scale: 0.96 }, { y: 0, scale: 1, duration: 0.45, ease: 'arthx', stagger: { each: 0.09 }, transformOrigin: '0 100%', clearProps: 'all' });
    if (focus) this.input.focus({ preventScroll: true });
    this.onAnswer?.(said);
    return said;
  }
  /** A conversa cresce para baixo: a página anda o bastante para o campo continuar na tela, sem esconder a pergunta. */
  #follow(turn) {
    const foot = this.form.getBoundingClientRect().bottom + 24 - innerHeight, head = turn.getBoundingClientRect().top - (parseFloat(getComputedStyle(this.box).scrollMarginTop) || 88);
    const by = Math.min(foot, head);
    if (by > 0) scrollBy({ top: by, behavior: this.motion.calm ? 'instant' : 'smooth' });
  }
  #link(l) {
    if (l.url) return el('a', { href: l.url, target: l.url.startsWith('mailto:') ? null : '_blank', rel: 'noopener noreferrer' }, l.label, l.url.startsWith('mailto:') ? null : icon('out'));
    if (l.go) return el('a', { href: hrefFor(destination(l.go)), 'data-go': l.go }, l.label);
    return el('button', { type: 'button', on: { click: (e) => this.onLink(l, e.currentTarget) } }, l.label);
  }
}
