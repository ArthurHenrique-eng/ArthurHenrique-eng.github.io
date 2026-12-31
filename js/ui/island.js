// Dynamic Island: a navegação do site em uma cápsula só.
// Estados: normal, contexto (diz onde a pessoa está), navegando (diz para onde vai) e aberta (os ajustes).
// O mapa completo do site fica no menu radial: aqui só entram ajustes e poucos atalhos.
import { $, $$, el, icon } from '../core/dom.js';
import { destination, hrefFor, shortcutOf, whereOf } from '../data/destinos.js';

/** Atalhos do painel. Os três últimos só aparecem quando a cápsula é estreita demais para mostrá-los. */
const SHORT = ['briefing', 'curriculo', 'contato'], HIDDEN_LINKS = ['projetos', 'sobre', 'github'];
const MUTED = 'O navegador não liberou o som. Confira se a aba está sem o mudo e toque em Sons de novo.';

export class Island {
  constructor({ bus, motion, audio, theme, onArthx, onSearch, onTour, onFitting, onHelp, onShare }) {
    Object.assign(this, { bus, motion, audio, theme, onTour, onFitting, onHelp, onShare });
    this.root = $('#ilha');
    this.where = $('#ilhaOnde');
    this.panel = $('#ilhaPainel');
    this.menu = $('#ilhaMenu');
    this.button = $('#ilhaArthx');
    this.search = $('#ilhaBusca');
    this.mini = $('.mini', this.button);
    this.links = $('.island__links', this.root);
    this.section = null;
    this.menu.hidden = this.button.hidden = this.search.hidden = false;
    const progress = el('i', { class: 'island__progress', 'aria-hidden': 'true' });
    $('.island__bar', this.root).append(progress);
    this.#buildPanel();

    this.menu.addEventListener('click', () => this.toggle());
    this.button.addEventListener('click', () => onArthx(this.button));
    this.search.addEventListener('click', () => onSearch(this.search));
    this.root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.isOpen) { e.stopPropagation(); this.close(); this.menu.focus(); } });
    document.addEventListener('pointerdown', (e) => { if (this.isOpen && !this.root.contains(e.target)) this.close(); });
    this.root.addEventListener('focusout', (e) => { if (this.isOpen && e.relatedTarget && !this.root.contains(e.relatedTarget)) this.close(); });
    bus.on('section:change', ({ id, dest }) => this.setSection(id, dest));
    bus.on('page:progress', (k) => { progress.style.transform = `scaleX(${k.toFixed(4)})`; });
    bus.on('nav:start', (d) => this.travel(d));
    bus.on('nav:end', () => this.arrive());
    bus.on('theme:accent', () => this.happy(1100));
    bus.on('theme:background', () => this.happy(1100));
    this.#mood();
  }

  get isOpen() { return this.root.dataset.state === 'aberta'; }
  get state() { return this.root.dataset.state; }

  // ------------------------------------------------------------- estados
  setSection(id, dest = id) {
    this.section = id;
    this.dest = dest;
    if (this.state === 'navegando') return;
    this.#morph(() => this.#showSection());
  }
  #showSection() {
    const where = this.section === 'inicio' ? '' : whereOf(this.section), here = shortcutOf(this.dest);
    this.where.textContent = where;
    for (const a of $$('[data-go]', this.panel)) if (a.dataset.go === this.dest) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    for (const a of $$('a', this.links)) if (a.dataset.go === here) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    if (!this.isOpen) this.root.dataset.state = where ? 'contexto' : 'normal';
  }

  travel({ dest, here }) {
    clearTimeout(this.trip);
    if (this.isOpen) this.close({ quiet: true });
    if (dest.kind === 'link' || dest.kind === 'mail') { this.happy(1400); return; }
    this.#morph(() => { this.root.dataset.state = 'navegando'; this.where.textContent = `Indo para ${dest.kind === 'top' ? 'o topo' : dest.label}`; });
    this.audio.play('viagem');
    this.trip = setTimeout(() => this.arrive(), here ? 7000 : 4000);    // nunca fica presa em "navegando"
  }
  arrive() {
    clearTimeout(this.trip);
    if (this.state !== 'navegando') return;
    this.#morph(() => { this.root.dataset.state = 'contexto'; this.#showSection(); });
  }

  toggle() { if (this.isOpen) this.close(); else this.open(); }
  open() {
    this.#morph(() => {
      this.root.dataset.state = 'aberta';
      this.panel.hidden = false;
      this.menu.setAttribute('aria-expanded', 'true');
      this.menu.setAttribute('aria-label', 'Fechar ajustes e atalhos');
      this.menu.replaceChildren(icon('close'));
    }, { duration: 0.7 });
    this.audio.play('toque');
  }
  close({ quiet = false } = {}) {
    if (!this.isOpen) return;
    this.#morph(() => {
      this.panel.hidden = true;
      this.root.dataset.state = 'contexto';
      this.menu.setAttribute('aria-expanded', 'false');
      this.menu.setAttribute('aria-label', 'Abrir ajustes e atalhos');
      this.menu.replaceChildren(icon('menu'));
      this.#showSection();
    });
    if (!quiet) this.audio.play('fechar');
  }
  #morph(change, options) { return this.motion.morph(this.root, change, options); }

  // -------------------------------------------------------- mini Arthx
  /** Carente de atenção: olha para a pessoa, para os lados, e pisca. */
  #mood() {
    const set = (m) => { this.mini.dataset.mood = m; }, over = () => this.glad || this.button.matches(':hover, :focus-visible');
    const rest = () => set(over() ? 'feliz' : 'carente');
    const loop = () => {
      const r = Math.random();
      if (over()) set('feliz');
      else if (this.motion.calm || document.hidden) set('carente');
      else if (r < 0.45) { set('pisca'); setTimeout(rest, 130); }
      else if (r < 0.8) { set(r < 0.62 ? 'esquerda' : 'direita'); setTimeout(rest, 900); }
      setTimeout(loop, 1600 + Math.random() * 2600);
    };
    const greet = () => { set('feliz'); this.audio.play('feliz'); if (!this.motion.calm) setTimeout(() => { if (over()) { set('pisca'); setTimeout(rest, 120); } }, 700); };
    this.button.addEventListener('pointerenter', greet);
    this.button.addEventListener('focus', () => set('feliz'));
    for (const t of ['pointerleave', 'blur']) this.button.addEventListener(t, rest);
    setTimeout(loop, 1800);
  }
  happy(ms) { this.glad = true; this.mini.dataset.mood = 'feliz'; setTimeout(() => { this.glad = false; this.mini.dataset.mood = 'carente'; }, ms); }

  // ------------------------------------------------------------- painel
  #buildPanel() {
    const away = (d) => (d.kind === 'link' ? { target: '_blank', rel: 'noopener noreferrer' } : {});
    const link = (id, small) => { const d = destination(id); return el('li', { class: small ? 'only-small' : undefined }, el('a', { href: hrefFor(d), 'data-go': id, ...away(d) }, icon(d.icon), d.label)); };
    const act = (name, label, props, run) => el('button', { class: 'panel__act', type: 'button', ...props, on: { click: () => { this.close({ quiet: true }); run(this.menu); } } }, icon(name), label);
    this.panel.append(
      el('div', { class: 'panel__set' }, this.#backgrounds(), this.#colors(), this.#sound(), this.#motionToggle()),
      el('div', { class: 'panel__acts' },
        act('visita', 'Visita guiada', { id: 'visita' }, (from) => this.onTour(from)),
        act('roupa', 'Vestir o Arthx', { id: 'provadorAbrir' }, (from) => this.onFitting(from)),
        act('compartilhar', 'Compartilhar', { id: 'compartilharAbrir' }, (from) => this.onShare(from)),
        act('atalhos', 'Atalhos do teclado', { id: 'atalhosAbrir', class: 'panel__act only-keys' }, (from) => this.onHelp(from))),
      el('nav', { class: 'panel__go', 'aria-label': 'Atalhos' }, el('ul', {}, SHORT.map((id) => link(id)), HIDDEN_LINKS.map((id) => link(id, true)))),
    );
  }

  #swatches({ name, title, items, value, choose, kind = '' }) {
    return el('fieldset', { class: `swatches${kind}` }, el('legend', {}, title),
      el('div', { class: 'swatches__row' }, items.map((a) => el('label', {}, el('input', { type: 'radio', name, value: a.id, checked: a.id === value, on: { change: () => { choose(a.id); this.audio.play('toque'); } } }), el('i', { class: `is-${name}-${a.id}` }, icon('ok')), el('span', {}, a.label)))));
  }
  #backgrounds() {
    const { theme } = this, set = this.#swatches({ name: 'fundo', title: 'Fundo', kind: ' swatches--two', items: theme.backgrounds ?? [], value: theme.background, choose: (id) => theme.setBackground(id) });
    this.bus.on('theme:background', (id) => { for (const i of $$('input', set)) i.checked = i.value === id; });
    return set;
  }
  #colors() {
    const { theme } = this, set = this.#swatches({ name: 'cor', title: 'Cor de destaque', items: theme.accents, value: theme.accent, choose: (id) => theme.setAccent(id) });
    const names = () => { for (const i of $$('input', set)) $('span', i.parentElement).textContent = theme.nameOf?.(i.value) ?? i.value; };
    this.bus.on('theme:background', names);
    this.bus.on('theme:accent', (id) => { for (const i of $$('input', set)) i.checked = i.value === id; });
    names();
    return set;
  }

  #sound() {
    const toggle = el('button', { class: 'toggle', type: 'button', id: 'ajusteSom', 'aria-pressed': 'false', 'aria-describedby': 'ajusteSomAviso' }, el('i'), 'Sons');
    const volume = el('input', { type: 'range', id: 'ajusteVolume', min: 0, max: 100, step: 5, value: Math.round(this.audio.volume * 100), 'aria-label': 'Volume', disabled: true });
    const note = el('p', { class: 'panel__note', id: 'ajusteSomAviso', role: 'status' });
    const paint = () => volume.style.setProperty('--fill', `${volume.value}%`);
    toggle.addEventListener('click', async () => {
      note.textContent = '';
      if (this.audio.enabled) this.audio.disable(); else if (!await this.audio.enable()) note.textContent = MUTED;
    });
    volume.addEventListener('input', () => { this.audio.setVolume(volume.value / 100); paint(); });
    volume.addEventListener('change', () => this.audio.play('toque'));
    this.bus.on('audio:change', (on) => { toggle.setAttribute('aria-pressed', String(on)); volume.disabled = !on; });
    paint();
    return el('div', { class: 'sound' }, toggle, volume, note);
  }

  #motionToggle() {
    const toggle = el('button', { class: 'toggle', type: 'button', id: 'ajusteMovimento', 'aria-pressed': String(!this.motion.calm), 'aria-describedby': 'ajusteMovimentoAviso' }, el('i'), 'Animações');
    const note = el('p', { class: 'panel__note', id: 'ajusteMovimentoAviso' });
    const paint = (calm) => { toggle.setAttribute('aria-pressed', String(!calm)); note.textContent = this.motion.system.matches && calm ? 'Desligadas a pedido do seu aparelho. Aqui você pode ligar.' : ''; };
    toggle.addEventListener('click', () => this.motion.setCalm(!this.motion.calm));
    this.bus.on('motion:change', paint);
    paint(this.motion.calm);
    return el('div', { class: 'panel__motion' }, toggle, note);
  }
}
