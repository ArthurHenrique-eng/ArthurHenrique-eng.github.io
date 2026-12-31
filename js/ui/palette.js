// Busca geral do site (Ctrl ou Cmd + K): seções, projetos, tecnologias, certificados e ações em um campo só.
// A lista sai da fonte de dados; o que não for encontrado vira pergunta para o Arthx.
import { $, $$, clamp, el, fold, icon, modal } from '../core/dom.js';
import { found, plural } from '../core/find.js';
import { DESTINATIONS } from '../data/destinos.js';
import { ACADEMIC, MAIN, PROJECTS, situation } from '../data/projetos.js';
import { TECHS, summary } from '../data/tecnologias.js';
import { CERTIFICATES, SCHOOL_NAMES } from '../data/certificados.js';

const COLORS = [['vermelho', 'Cor vermelha'], ['coral', 'Cor coral'], ['amarelo', 'Cor amarela'], ['branco', 'Cor branca', 'Cor grafite']];
/** Sem nada digitado, a lista mostra só o que mais se procura. */
const ESSENTIAL = ['ir:projetos', 'projeto:human3d', 'acao:resumo', 'acao:curriculo', 'ir:briefing', 'ir:contato', 'acao:email', 'acao:visita', 'acao:perguntar', 'acao:provador'];

/** Tudo o que a busca conhece. `run` diz o que fazer; quem faz é o main.js. */
export function commands({ calm = false, sound = false, light = false } = {}) {
  const featured = [...MAIN, ...ACADEMIC].map((p) => p.id);
  const act = (name, label, glyph, hint, words = '') => ({ id: `acao:${name}`, group: 'Ações', label, icon: glyph, hint, words, run: { act: name } });
  return [
    act('email', 'Copiar e-mail', 'copy', 'Vai para a área de transferência', 'contato mail endereço'),
    act('telefone', 'Copiar telefone', 'telefone', 'WhatsApp do Arthur', 'contato celular numero whatsapp'),
    act('resumo', 'Copiar resumo de 30 segundos', 'relogio', 'Pronto para colar', 'recrutador pitch apresentação'),
    act('curriculo', 'Abrir currículo', 'documento', 'Para imprimir ou baixar em PDF', 'cv imprimir baixar pdf vaga'),
    act('vcard', 'Salvar contato na agenda', 'contato', 'Baixa o cartão .vcf', 'vcard cartão telefone'),
    act('visita', 'Começar a visita guiada', 'visita', 'O Arthx mostra o site', 'tour passeio conhecer'),
    act('radial', 'Abrir o mapa do Arthx', 'alvo', 'Todos os destinos em volta dele', 'menu radial navegação'),
    act('provador', 'Vestir o Arthx', 'roupa', 'Oito personalidades', 'provador figurino fantasia trocar roupa'),
    act('perguntar', 'Perguntar ao Arthx', 'duvida', 'Respostas tiradas do site', 'assistente dúvida faq ajuda'),
    act('link', 'Copiar link desta parte', 'link', 'Volta direto para onde você está', 'endereço url'),
    act('compartilhar', 'Compartilhar esta parte', 'compartilhar', 'WhatsApp, LinkedIn ou e-mail', 'enviar mandar'),
    act('animacoes', calm ? 'Ligar animações' : 'Desligar animações', 'movimento', calm ? 'O Arthx volta a pular' : 'Tudo parado e completo', 'movimento reduzido'),
    act('som', sound ? 'Desligar o som' : 'Ligar o som', sound ? 'som' : 'mudo', sound ? 'Silêncio total' : 'Sons curtos, em volume baixo', 'audio volume'),
    act('atalhos', 'Ver atalhos do teclado', 'atalhos', 'Lista curta', 'ajuda teclas'),
    act('fundo-preto', 'Fundo preto', 'fundo', 'O site no escuro', 'tema escuro dark modo noturno'),
    act('fundo-branco', 'Fundo branco', 'fundo', 'O site no claro', 'tema claro light modo diurno'),
    ...COLORS.map(([id, label, pale]) => act(`cor-${id}`, (light && pale) || label, 'cor', 'Muda o destaque do site', `trocar cor destaque ${id}`)),
    ...DESTINATIONS.filter((d) => !featured.includes(d.id) && d.id !== 'curriculo' && d.id !== 'resumo').map((d) => ({ id: `ir:${d.id}`, group: 'Ir para', label: d.label, icon: d.icon, hint: d.hint, words: d.where ?? '', run: { go: d.id } })),
    ...PROJECTS.map((p) => ({ id: `projeto:${p.id}`, group: 'Projetos', label: p.name, icon: featured.includes(p.id) ? DESTINATIONS.find((d) => d.id === p.id).icon : 'pasta', hint: situation(p).filter((s) => s.on).map((s) => s.label).join(', '), words: `${p.kind} ${p.stack.join(' ')}`, run: { project: p.id } })),
    ...TECHS.map((t) => ({ id: `tec:${t.id}`, group: 'Tecnologias', label: t.name, icon: t.icon, hint: summary(t.id), words: 'tecnologia', run: { tech: t.id } })),
    ...CERTIFICATES.map((c) => ({ id: `cert:${c.id}`, group: 'Certificados', label: c.name, icon: 'certificado', hint: [SCHOOL_NAMES[c.by], c.hours && `${c.hours} h`].filter(Boolean).join(', '), words: c.title, run: { certificate: c.id } })),
  ];
}

/** Do mais parecido para o menos: nome igual, começo do nome, começo de palavra, meio do nome e só então a descrição. */
export function search(list, query) {
  const q = fold(query).trim();
  if (!q) return ESSENTIAL.map((id) => list.find((c) => c.id === id)).filter(Boolean);
  const rank = (c) => {
    const name = fold(c.label);
    if (name === q) return 0;
    if (name.startsWith(q)) return 1;
    if (name.split(/\s+/).some((w) => w.startsWith(q))) return 2;
    if (found(name, q)) return 3;
    return found(`${name} ${c.words} ${c.hint ?? ''}`, q) ? 4 : 9;
  };
  return list.map((c, i) => ({ c, i, r: rank(c) })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r || a.i - b.i).slice(0, 24).map((x) => x.c);
}

const MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform ?? '');
export const KEY_NAME = MAC ? 'Cmd' : 'Ctrl';
const withKey = (e) => (MAC ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey) && !e.altKey && !e.shiftKey;

export class Palette {
  /** `onRun` recebe o comando e quem abriu a busca. `state` diz se as animações e o som estão ligados. */
  constructor({ audio, state, onRun, onAsk, onHelp }) {
    Object.assign(this, { audio, state, onRun, onAsk });
    this.input = el('input', { id: 'buscaCampo', type: 'text', role: 'combobox', autocomplete: 'off', spellcheck: false, enterKeyHint: 'go', placeholder: 'Buscar projeto, tecnologia, ação…', 'aria-label': 'Buscar no site', 'aria-controls': 'buscaLista', 'aria-expanded': 'true', 'aria-autocomplete': 'list' });
    this.list = el('div', { class: 'seek__list', id: 'buscaLista', role: 'listbox', 'aria-label': 'Resultados' });
    this.status = el('p', { class: 'sr', role: 'status' });
    this.dialog = el('dialog', { class: 'seek', id: 'busca', 'aria-label': 'Busca do site' },
      el('div', { class: 'seek__box' },
        el('div', { class: 'seek__field' }, icon('busca'), this.input, el('button', { class: 'round', type: 'button', 'aria-label': 'Fechar a busca', on: { click: () => this.dialog.close() } }, icon('close'))),
        this.list,
        el('p', { class: 'seek__keys only-keys', 'aria-hidden': 'true' }, el('span', {}, el('kbd', {}, '↑'), el('kbd', {}, '↓'), ' escolher'), el('span', {}, el('kbd', {}, 'Enter'), ' abrir'), el('span', {}, el('kbd', {}, 'Esc'), ' fechar'))),
      this.status);
    document.body.append(this.dialog);
    this.modal = modal(this.dialog, { onClose: () => { this.audio.play('fechar'); this.next?.(); this.next = null; } });
    this.dialog.addEventListener('click', (e) => { if (e.target === this.dialog) this.dialog.close(); });
    this.input.addEventListener('input', () => this.#fill());
    this.input.addEventListener('keydown', (e) => this.#key(e));
    document.addEventListener('keydown', (e) => {
      if (!withKey(e)) return;
      const key = e.key.toLowerCase();
      if (key === 'k') { e.preventDefault(); if (this.isOpen) this.dialog.close(); else this.open(); }
      if (key === '/' || e.code === 'Slash') { e.preventDefault(); if (this.isOpen) this.dialog.close(); onHelp?.(); }
    });
  }
  get isOpen() { return this.dialog.open; }

  open(from) {
    if (this.isOpen) return;
    for (const other of $$('dialog[open]')) other.close();             // uma janela por vez; a anterior devolve o foco antes
    this.from = from ?? document.activeElement;
    this.all = commands(this.state());
    this.input.value = '';
    this.#fill();
    this.modal.open(this.from);
    this.input.focus();
    this.audio.play('abrir');
  }

  #fill() {
    const query = this.input.value.trim(), shown = search(this.all, query);
    this.shown = query && !shown.length ? [{ id: 'acao:perguntar-isto', group: 'Nada com esse nome', label: `Perguntar ao Arthx: ${query}`, hint: 'Ele responde com o que está no site', icon: 'duvida', ask: query }] : shown;
    const groups = new Map();
    for (const c of this.shown) { if (!groups.has(c.group)) groups.set(c.group, []); groups.get(c.group).push(c); }
    this.rows = [];
    this.list.replaceChildren(...[...groups].map(([name, items], g) => el('div', { class: 'seek__group', role: 'group', 'aria-labelledby': `buscaGrupo${g}` },
      el('p', { class: 'seek__name', id: `buscaGrupo${g}`, role: 'presentation' }, query ? name : g ? name : 'Mais procurados'),
      items.map((c) => {
        const row = el('div', { class: 'seek__row', role: 'option', id: `buscaItem${this.rows.length}`, 'aria-selected': 'false', on: { click: () => this.#run(c), pointermove: () => this.#aim(this.rows.indexOf(row)) } }, icon(c.icon), el('span', { class: 'seek__label' }, c.label), c.hint ? el('span', { class: 'seek__hint' }, c.hint) : null);
        row.command = c;
        this.rows.push(row);
        return row;
      }))));
    this.at = -1;
    this.#aim(0);
    this.list.scrollTop = 0;
    this.status.textContent = query ? (shown.length ? plural(shown.length, 'resultado', 'resultados') : 'Nenhum resultado. Pergunte ao Arthx.') : '';
  }

  #aim(at) {
    if (at === this.at || !this.rows[at]) return;
    this.rows[this.at]?.setAttribute('aria-selected', 'false');
    this.at = at;
    this.rows[at].setAttribute('aria-selected', 'true');
    this.input.setAttribute('aria-activedescendant', this.rows[at].id);
  }
  #key(e) {
    const last = this.rows.length - 1;
    const to = { ArrowDown: this.at === last ? 0 : this.at + 1, ArrowUp: this.at <= 0 ? last : this.at - 1, PageDown: clamp(this.at + 6, 0, last), PageUp: clamp(this.at - 6, 0, last) }[e.key];
    if (to !== undefined) { e.preventDefault(); this.#aim(to); this.rows[to].scrollIntoView({ block: 'nearest' }); return; }
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const row = this.rows[this.at]; if (row) this.#run(row.command); }
  }
  /** Fecha primeiro e age depois: a ação pode abrir outra janela ou mudar o foco. */
  #run(command) {
    const { from } = this;
    this.next = () => (command.ask ? this.onAsk(command.ask) : this.onRun(command.run, from));
    this.dialog.close();
  }
}

/** Janela curta com os atalhos do teclado. */
export function shortcutsHelp({ audio }) {
  const rows = [
    [[KEY_NAME, 'K'], 'Abrir ou fechar a busca'],
    [[KEY_NAME, '/'], 'Ver esta lista'],
    [['Tab'], 'Ir ao próximo botão ou link'],
    [['Esc'], 'Fechar o que estiver aberto ou parar a visita'],
    [['←', '→'], 'Andar no mapa do Arthx, nas etapas e na apresentação'],
    [['Home', 'End'], 'Primeiro e último item do mapa e das etapas'],
  ];
  const dialog = el('dialog', { class: 'sheet-modal', id: 'atalhos', 'aria-labelledby': 'atalhosTitulo' },
    el('div', { class: 'sheet-modal__box' },
      el('div', { class: 'sheet-modal__top' }, el('h2', { id: 'atalhosTitulo' }, 'Atalhos do teclado'), el('button', { class: 'round', type: 'button', 'aria-label': 'Fechar os atalhos', on: { click: () => dialog.close() } }, icon('close'))),
      el('dl', { class: 'keys' }, rows.map(([keys, text]) => el('div', {}, el('dt', {}, keys.map((k, i) => [i ? ' + ' : '', el('kbd', {}, k)]).flat()), el('dd', {}, text)))),
      el('p', {}, 'Nenhum atalho usa uma letra sozinha, para não atrapalhar leitor de tela nem quem está digitando.')));
  document.body.append(dialog);
  const box = modal(dialog, { onClose: () => audio.play('fechar') });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  return { open(from) { if (dialog.open) return; for (const other of $$('dialog[open]')) other.close(); box.open(from); audio.play('abrir'); }, get isOpen() { return dialog.open; }, dialog };
}
