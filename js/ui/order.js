// Montador de briefing: cinco passos curtos que viram um texto pronto para enviar.
// Tudo acontece no navegador. O que é pessoal (nome, contato e observações) nunca é guardado, nem na aba.
import { $, el, icon, toast } from '../core/dom.js';
import { copyText, download } from '../core/share.js';
import { checks, choices, confirm } from './fields.js';
import { AUDIENCE, BUDGETS, DEADLINES, EMPTY, REPLY, STEPS, TERMS, TYPES, WITH_DATE, build, featuresFor, missing, typeLabel } from '../data/briefing.js';
import { fits, mail, whatsapp } from '../data/mensagens.js';

const KEY = 'arthx-briefing';
const PRIVATE = ['name', 'reply', 'address', 'note'];
const LONG = 'Olá, Arthur! Montei um briefing no seu portfólio. Vou colar o texto aqui na conversa.';
const asItems = (list) => list.map((label) => ({ id: label, label }));

/** Recupera as respostas da aba, só com campos conhecidos e do tipo certo. */
export function restore(text) {
  try {
    const saved = JSON.parse(text ?? 'null');
    if (!saved || typeof saved !== 'object') return { ...EMPTY };
    return Object.fromEntries(Object.entries(EMPTY).map(([k, v]) => [k, !PRIVATE.includes(k) && typeof saved[k] === typeof v && Array.isArray(saved[k]) === Array.isArray(v) ? saved[k] : v]));
  } catch { return { ...EMPTY }; }
}
export const keep = (answers) => JSON.stringify(Object.fromEntries(Object.entries(answers).filter(([k]) => !PRIVATE.includes(k))));

export class OrderBuilder {
  /** `onStep` recebe o passo (o Arthx troca de roupa e fala); `onDone`, a conclusão. */
  constructor({ audio, motion, session, onStep, onDone }) {
    this.box = $('#montador');
    if (!this.box) return;
    Object.assign(this, { audio, motion, session, onStep, onDone });
    let saved = null;
    try { saved = session?.getItem(KEY); } catch { /* aba sem armazenamento: começa vazio */ }
    this.answers = restore(saved);
    this.at = 0;
    this.reached = 0;
    this.fill = el('i');
    this.steps = el('ol', { class: 'order__steps' }, STEPS.map((s, i) => el('li', {}, el('button', { type: 'button', on: { click: () => this.#jump(i) } }, el('span', { class: 'order__dot', 'aria-hidden': 'true' }, i + 1), el('span', { class: 'order__name' }, s.short)))));
    this.title = el('h3', { tabIndex: -1 });
    this.hint = el('p', { class: 'order__hint' });
    this.fields = el('div', { class: 'order__fields' });
    this.error = el('p', { class: 'order__error', id: 'briefErro', role: 'alert' });
    this.back = el('button', { class: 'btn btn--quiet', type: 'button', on: { click: () => this.go(this.at - 1) } }, icon('left'), 'Voltar');
    this.next = el('button', { class: 'btn btn--main', type: 'submit' });
    this.form = el('form', { class: 'order__form', noValidate: true, on: { submit: (e) => { e.preventDefault(); this.#forward(); } } }, this.title, this.hint, this.fields, this.error, el('div', { class: 'acts' }, this.back, this.next));
    this.box.replaceChildren(el('div', { class: 'order__bar' }, this.steps, el('div', { class: 'order__track', 'aria-hidden': 'true' }, this.fill)), this.form);
    this.box.classList.add('is-live');
    this.#draw();
  }
  get step() { return STEPS[this.at]; }
  /** A roupa e o rosto do Arthx no passo atual. */
  get look() { return this.step ? { outfit: this.step.outfit, expression: this.step.expression } : null; }
  get done() { return this.at >= STEPS.length; }

  #set(part) {
    this.answers = { ...this.answers, ...part };
    this.#wrong(null);
    try { this.session?.setItem(KEY, keep(this.answers)); } catch { /* cheio ou bloqueado: as respostas seguem na página */ }
  }
  #wrong(problem) {
    this.error.textContent = problem?.text ?? '';
    for (const node of this.fields.querySelectorAll('[aria-invalid]')) { node.removeAttribute('aria-invalid'); node.removeAttribute('aria-describedby'); }
    if (!problem) return;
    const target = $(`[data-field="${problem.field}"]`, this.fields), input = target?.matches('input, textarea') ? target : $('input, textarea', target ?? this.fields);
    input?.setAttribute('aria-invalid', 'true');
    input?.setAttribute('aria-describedby', 'briefErro');
    input?.focus();
  }
  #forward() {
    const problem = missing(this.step.id, this.answers);
    if (problem) { this.audio.play('fechar'); this.#wrong(problem); this.onStep?.(this.step, { problem }); return; }
    this.go(this.at + 1);
  }
  /** Pelos números do topo só se volta, ou se vai até onde já se respondeu. */
  #jump(at) { if (at !== this.at && at <= this.reached) this.go(at); }

  go(at) {
    if (at < 0 || at > STEPS.length) return;
    const way = Math.sign(at - this.at) || 1;
    this.at = at;
    this.reached = Math.max(this.reached, Math.min(at, STEPS.length - 1));
    this.audio.play('toque');
    this.#draw();
    this.title.focus({ preventScroll: true });
    if (!this.motion.calm) this.motion.gsap.fromTo([this.title, this.hint, this.fields], { x: 40 * way, opacity: 0.4 }, { x: 0, opacity: 1, duration: 0.42, ease: 'assenta', clearProps: 'all' });
    // Quem apertou "Continuar" está no pé do cartão. O passo novo começa do alto. No fim, a página volta ao título, onde o Arthx comemora.
    const box = (this.done && this.box.closest('section')) || this.box, top = box.getBoundingClientRect().top, seat = parseFloat(getComputedStyle(box).scrollMarginTop) || 80;
    if (top < seat - 40 || top > innerHeight * 0.6) box.scrollIntoView({ block: 'start', behavior: this.motion.calm ? 'auto' : 'smooth' });
    if (this.done) this.onDone?.(); else this.onStep?.(this.step, {});
  }

  #draw() {
    const { at, answers: a } = this;
    [...this.steps.children].forEach((li, i) => {
      const b = li.firstChild;
      li.toggleAttribute('data-done', i < at);
      b.disabled = i > this.reached;
      if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    this.fill.style.transform = `scaleX(${(Math.min(at, STEPS.length) / STEPS.length).toFixed(3)})`;
    this.error.textContent = '';
    this.box.toggleAttribute('data-ready', this.done);
    if (this.done) { this.#ready(); return; }
    this.title.textContent = this.step.title;
    this.hint.textContent = this.step.hint ?? '';
    this.hint.hidden = !this.step.hint;
    this.fields.replaceChildren(...this[`_${this.step.id}`](a));
    this.back.hidden = at === 0;
    this.next.replaceChildren(at === STEPS.length - 1 ? 'Ver o briefing' : 'Continuar', icon('right'));
    this.next.hidden = false;
  }

  // ------------------------------------------------------------- passos
  #area(field, label, { rows = 4, placeholder = '', small = '', max = 900 } = {}) {
    const id = `brief-${field}`;
    return el('label', { class: 'field', htmlFor: id }, label, el('textarea', { id, 'data-field': field, rows, maxLength: max, placeholder, value: this.answers[field], on: { input: (e) => this.#set({ [field]: e.target.value }) } }), small ? el('small', {}, small) : null);
  }
  #line(field, label, { type = 'text', placeholder = '', small = '', auto = 'off', max = 120 } = {}) {
    const id = `brief-${field}`;
    return el('label', { class: 'field', htmlFor: id }, label, el('input', { id, 'data-field': field, type, maxLength: max, placeholder, autocomplete: auto, value: this.answers[field], on: { input: (e) => this.#set({ [field]: e.target.value }) } }), small ? el('small', {}, small) : null);
  }
  _tipo(a) {
    return [el('fieldset', { class: 'types', 'data-field': 'type' }, el('legend', { class: 'sr' }, 'Tipo de projeto'), TYPES.map((t) => el('label', { class: 'types__one' },
      el('input', { type: 'radio', name: 'brief-tipo', value: t.id, checked: a.type === t.id, on: { change: () => this.#set({ type: t.id, features: this.answers.features.filter((f) => featuresFor(t.id).some((x) => x.id === f)) }) } }),
      el('span', {}, el('b', {}, t.label), el('small', {}, t.text)))))];
  }
  _objetivo(a) {
    return [
      this.#area('goal', 'O que o projeto precisa resolver?', { placeholder: 'Ex.: hoje anoto os pedidos no papel e perco alguns. Quero receber e acompanhar pelo celular.', small: 'Uma ou duas frases já ajudam.' }),
      checks('Quem vai usar?', asItems(AUDIENCE), { value: a.audience, onChange: (audience) => this.#set({ audience }) }),
    ];
  }
  _funcoes(a) {
    return [
      checks(`Para ${typeLabel(a.type).toLowerCase()}, costuma fazer sentido`, featuresFor(a.type), { value: a.features, onChange: (features) => this.#set({ features }) }),
      this.#line('extra', 'Outra coisa importante?', { placeholder: 'Ex.: funcionar sem internet', small: 'Opcional.', max: 200 }),
    ];
  }
  _prazo(a) {
    const date = this.#line('date', 'Qual é a data?', { type: 'date' });
    date.hidden = a.deadline !== WITH_DATE;
    return [
      choices('Prazo desejado', asItems(DEADLINES), { value: a.deadline, onPick: (deadline) => { date.hidden = deadline !== WITH_DATE; this.#set({ deadline }); } }), date,
      choices('Faixa de investimento', asItems(BUDGETS), { value: a.budget, onPick: (budget) => this.#set({ budget }) }),
      el('p', { class: 'order__hint' }, `As faixas só ajudam a começar a conversa. ${TERMS}`),
    ];
  }
  _contato(a) {
    const holder = el('div');
    const address = () => { const r = REPLY.find((x) => x.id === this.answers.reply) ?? REPLY[0]; holder.replaceChildren(this.#line('address', r.field, { type: r.kind, placeholder: r.example, auto: r.auto })); };
    address();
    return [
      this.#line('name', 'Seu nome', { auto: 'name', placeholder: 'Ex.: Ana Souza', max: 80 }),
      choices('Por onde prefere a resposta?', REPLY.map((r) => ({ id: r.id, label: r.label })), { value: a.reply, onPick: (reply) => { this.#set({ reply, address: '' }); address(); } }), holder,
      this.#area('note', 'Quer contar mais alguma coisa?', { rows: 3, small: 'Opcional.' }),
    ];
  }

  // -------------------------------------------------------------- final
  #ready() {
    const ready = build(this.answers), status = el('p', { class: 'order__status', role: 'status' });
    let edited = false;
    const text = el('textarea', { id: 'briefTexto', class: 'order__text', rows: 14, value: ready.text, spellcheck: true, on: { input: () => { edited = true; links(); } } });
    const subject = el('input', { id: 'briefAssunto', type: 'text', maxLength: 140, value: ready.subject, on: { input: () => links() } });
    const whats = el('a', { class: 'btn btn--main', target: '_blank', rel: 'noopener noreferrer' }, icon('whatsapp'), 'Enviar pelo WhatsApp');
    const email = el('a', { class: 'btn' }, icon('email'), 'Enviar por e-mail');
    const long = { whats: false, email: false };
    const links = () => {
      const byWhats = whatsapp(text.value), byMail = mail({ subject: subject.value, message: text.value });
      long.whats = !fits(byWhats);
      long.email = !fits(byMail);
      whats.href = long.whats ? whatsapp(LONG) : byWhats;
      email.href = long.email ? mail({ subject: subject.value, message: `${LONG.replace('na conversa', 'embaixo')}\n\n` }) : byMail;
    };
    links();
    whats.addEventListener('click', async () => { status.textContent = long.whats ? (await copyText(text.value) ? 'O briefing é longo para ir dentro do link. Copiei o texto: cole na conversa que abriu.' : 'O briefing é longo para ir dentro do link. Copie o texto acima e cole na conversa.') : 'WhatsApp aberto com o briefing. Confira e envie por lá.'; });
    email.addEventListener('click', async () => { status.textContent = long.email ? (await copyText(text.value) ? 'O briefing é longo para ir dentro do link. Copiei o texto: cole no e-mail que abriu.' : 'O briefing é longo para ir dentro do link. Copie o texto acima e cole no e-mail.') : 'E-mail preparado. Confira e envie no seu aplicativo.'; });
    const copy = el('button', { class: 'btn btn--quiet', type: 'button', on: { click: async () => { if (await copyText(text.value)) { confirm(copy); toast('Briefing copiado'); } else { text.select(); toast('O navegador bloqueou a cópia. Deixei o texto selecionado.'); } } } }, icon('copy'), el('span', {}, 'Copiar briefing'));
    const save = (kind) => el('button', { class: 'btn btn--quiet', type: 'button', on: { click: (e) => {
      download(`${ready.file}.${kind}`, kind === 'md' && !edited ? ready.markdown : text.value, kind === 'md' ? 'text/markdown' : 'text/plain');
      confirm(e.currentTarget, 'Baixado');
      toast(`Arquivo ${ready.file}.${kind} baixado`);
    } } }, icon('baixar'), el('span', {}, kind === 'md' ? 'Baixar em Markdown' : 'Baixar em texto'));
    this.title.textContent = 'Seu briefing está pronto';
    this.hint.textContent = 'Leia, ajuste o que quiser e escolha como enviar. Nada saiu daqui ainda.';
    this.hint.hidden = false;
    this.fields.replaceChildren(
      el('label', { class: 'field', htmlFor: 'briefAssunto' }, 'Assunto do e-mail', subject),
      el('label', { class: 'field', htmlFor: 'briefTexto' }, 'Texto do briefing', text),
      el('div', { class: 'acts order__send' }, whats, email, copy, save('md'), save('txt')), status,
      el('p', { class: 'order__hint' }, TERMS),
      el('button', { class: 'btn btn--quiet btn--small', type: 'button', on: { click: () => this.restart() } }, icon('tentar'), 'Começar outro briefing'));
    this.back.hidden = false;
    this.next.hidden = true;
  }
  /** Apaga as respostas e volta ao primeiro passo. */
  restart() {
    this.answers = { ...EMPTY };
    this.reached = 0;
    try { this.session?.removeItem(KEY); } catch { /* nada guardado */ }
    this.go(0);
  }
}
