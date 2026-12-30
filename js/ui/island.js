// Dynamic Island: a navegação do site em uma cápsula só.
// Estados: normal, contexto (diz onde a pessoa está), navegando (diz para onde vai) e aberta.
import { $, $$, el, icon } from '../core/dom.js';
import { DESTINATIONS, destination, hrefFor } from '../core/navigation.js';

const WHERE = {
  sobre: 'Sobre mim', projetos: 'Projetos', human3d: 'Human3D, projeto principal', churrasplan: 'ChurrasPlan, no ar', enemtri: 'ENEM TRI, no ar',
  talentix: 'Talentix, projeto acadêmico', tecnologias: 'Tecnologias', formacao: 'Formação', certificados: 'Certificados', experiencia: 'Experiência em tecnologia',
  contato: 'Canais de contato', duvidas: 'Dúvidas', 'todos-projetos': 'Todos os projetos', 'todas-experiencias': 'Experiência profissional',
  lumora: 'Lumora App', biblioteca: 'Biblioteca', 'academia-fit': 'Academia Fit', estoque: 'Gestão de Estoque', python: 'Sistema Python',
};
const CURRENT = { sobre: 'sobre', projetos: 'projetos', human3d: 'projetos', churrasplan: 'projetos', enemtri: 'projetos', talentix: 'projetos', 'todos-projetos': 'projetos' };

export class Island {
  constructor({ bus, motion, audio, theme, prefs, onArthx, onTour }) {
    Object.assign(this, { bus, motion, audio, theme, prefs, onTour });
    this.root = $('#ilha');
    this.where = $('#ilhaOnde');
    this.panel = $('#ilhaPainel');
    this.menu = $('#ilhaMenu');
    this.button = $('#ilhaArthx');
    this.mini = $('.mini', this.button);
    this.links = $('.island__links', this.root);
    this.section = null;
    this.menu.hidden = this.button.hidden = false;
    const progress = el('i', { class: 'island__progress', 'aria-hidden': 'true' });
    $('.island__bar', this.root).append(progress);
    this.#buildPanel();

    this.menu.addEventListener('click', () => this.toggle());
    this.button.addEventListener('click', () => onArthx(this.button));
    this.root.addEventListener('keydown', e => { if (e.key === 'Escape' && this.isOpen) { e.stopPropagation(); this.close(); this.menu.focus(); } });
    document.addEventListener('pointerdown', e => { if (this.isOpen && !this.root.contains(e.target)) this.close(); });
    this.root.addEventListener('focusout', e => { if (this.isOpen && e.relatedTarget && !this.root.contains(e.relatedTarget)) this.close(); });
    bus.on('section:change', ({ id, dest }) => this.setSection(id, dest));
    bus.on('page:progress', k => { progress.style.transform = `scaleX(${k.toFixed(4)})`; });
    bus.on('nav:start', d => this.travel(d));
    bus.on('nav:end', () => this.arrive());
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
    const id = this.section;
    this.where.textContent = WHERE[id] ?? '';
    for (const a of $$('[data-go]', this.panel)) if (a.dataset.go === this.dest) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    for (const a of $$('a', this.links)) if (a.dataset.go === CURRENT[this.dest]) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    if (!this.isOpen) this.root.dataset.state = WHERE[id] ? 'contexto' : 'normal';
  }

  travel({ dest, here }) {
    clearTimeout(this.trip);
    if (this.isOpen) this.close({ quiet: true });
    if (dest.kind === 'link' || dest.kind === 'mail') { this.#happy(1400); return; }
    this.#morph(() => { this.root.dataset.state = 'navegando'; this.where.textContent = `Indo para ${dest.label === 'Voltar ao topo' ? 'o topo' : dest.label}`; });
    this.audio.play('viagem');
    this.trip = setTimeout(() => this.arrive(), here ? 7000 : 4000);    // nunca fica presa em "navegando"
  }
  arrive() {
    clearTimeout(this.trip);
    if (this.state !== 'navegando') return;
    this.#morph(() => { this.root.dataset.state = 'contexto'; this.#showSection(); });
  }

  toggle() { this.isOpen ? this.close() : this.open(); }
  open() {
    this.#morph(() => {
      this.root.dataset.state = 'aberta';
      this.panel.hidden = false;
      this.menu.setAttribute('aria-expanded', 'true');
      this.menu.setAttribute('aria-label', 'Fechar o menu do site');
      this.menu.replaceChildren(icon('close'));
    }, { duration: 0.7 });
    this.audio.play('abrir');
    this.bus.emit('island:open');
  }
  close({ quiet = false } = {}) {
    if (!this.isOpen) return;
    this.#morph(() => {
      this.panel.hidden = true;
      this.root.dataset.state = 'contexto';
      this.menu.setAttribute('aria-expanded', 'false');
      this.menu.setAttribute('aria-label', 'Abrir o menu do site');
      this.menu.replaceChildren(icon('menu'));
      this.#showSection();
    });
    if (!quiet) this.audio.play('fechar');
  }
  #morph(change, options) { return this.motion.morph(this.root, change, options); }

  // -------------------------------------------------------- mini Arthx
  /** Carente de atenção: olha para a pessoa, para os lados, e pisca. */
  #mood() {
    const set = m => { this.mini.dataset.mood = m; }, over = () => this.happy || this.button.matches(':hover, :focus-visible');
    const loop = () => {
      const r = Math.random();
      if (over()) set('feliz');
      else if (this.motion.calm || document.hidden) set('carente');
      else if (r < 0.45) { set('pisca'); setTimeout(() => set(over() ? 'feliz' : 'carente'), 130); }
      else if (r < 0.8) { set(r < 0.62 ? 'esquerda' : 'direita'); setTimeout(() => set(over() ? 'feliz' : 'carente'), 900); }
      setTimeout(loop, 1600 + Math.random() * 2600);
    };
    const greet = () => { set('feliz'); this.audio.play('feliz'); if (!this.motion.calm) setTimeout(() => { if (over()) { set('pisca'); setTimeout(() => set(over() ? 'feliz' : 'carente'), 120); } }, 700); };
    this.button.addEventListener('pointerenter', greet);
    this.button.addEventListener('focus', () => set('feliz'));
    for (const t of ['pointerleave', 'blur']) this.button.addEventListener(t, () => { if (!over()) set('carente'); });
    setTimeout(loop, 1800);
  }
  #happy(ms) { this.happy = true; this.mini.dataset.mood = 'feliz'; setTimeout(() => { this.happy = false; this.mini.dataset.mood = 'carente'; }, ms); }

  // ------------------------------------------------------------- painel
  #buildPanel() {
    const link = d => el('li', {}, el('a', { href: hrefFor(d), 'data-go': d.id, target: d.kind === 'link' ? '_blank' : null, rel: d.kind === 'link' ? 'noopener noreferrer' : null }, icon(d.icon), d.label));
    const group = (title, name) => el('nav', { 'aria-label': title }, el('h2', {}, title), el('ul', {}, DESTINATIONS.filter(d => d.group === name && d.kind !== 'top').map(link)));
    const accents = el('fieldset', { class: 'swatches', 'aria-label': 'Cor de destaque' }, this.theme.accents.map(a =>
      el('label', {}, el('input', { type: 'radio', name: 'cor', value: a.id, checked: a.id === this.theme.accent, on: { change: () => { this.theme.setAccent(a.id); this.audio.play('toque'); this.#happy(1100); } } }), el('i', { class: `is-${a.id}` }, icon('ok')), a.label)));
    const sound = el('button', { class: 'toggle', type: 'button', id: 'ajusteSom', 'aria-pressed': 'false' }, el('i'), 'Sons');
    const volume = el('input', { type: 'range', id: 'ajusteVolume', min: 0, max: 100, step: 5, value: Math.round(this.audio.volume * 100), 'aria-label': 'Volume', disabled: true });
    sound.addEventListener('click', () => (this.audio.enabled ? this.audio.disable() : this.audio.enable()));
    volume.addEventListener('input', () => this.audio.setVolume(volume.value / 100));
    volume.addEventListener('change', () => this.audio.play('toque'));
    this.bus.on('audio:change', on => { sound.setAttribute('aria-pressed', String(on)); volume.disabled = !on; });
    const motion = el('button', { class: 'toggle', type: 'button', id: 'ajusteMovimento', 'aria-pressed': String(!this.motion.calm) }, el('i'), 'Animações');
    motion.addEventListener('click', () => this.motion.setCalm(!this.motion.calm));
    const lock = () => { motion.disabled = this.motion.system.matches; motion.title = motion.disabled ? 'O aparelho pede movimento reduzido' : ''; };
    lock();
    this.bus.on('motion:change', calm => { motion.setAttribute('aria-pressed', String(!calm)); lock(); });
    const tour = el('button', { class: 'btn btn--quiet btn--small', type: 'button', id: 'visita' }, 'Visita guiada pelo Arthx');
    tour.addEventListener('click', () => { this.close({ quiet: true }); this.onTour(); });
    this.panel.append(
      el('div', { class: 'panel__cols' }, group('O site', 'site'), group('Projetos', 'projetos'), group('Canais', 'canais')),
      el('div', { class: 'panel__set' },
        el('div', { class: 'panel__cor' }, el('h2', {}, 'Cor de destaque'), accents),
        el('div', { class: 'sound' }, sound, volume),
        motion, tour),
    );
  }

  /** Destino que a ilha está mostrando agora, para os testes. */
  static label(id) { return WHERE[id] ?? destination(id)?.label ?? ''; }
}
