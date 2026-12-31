// Página de projetos: busca, filtro por linguagem e por tipo, ordem e o que fazer quando nada aparece.
// Quem decide é a fonte de dados; a página só mostra, esconde e reordena os cartões que já vieram no HTML.
import { $, $$, el } from '../core/dom.js';
import { found, plural } from '../core/find.js';
import { choices, nothing, searchBox } from './fields.js';
import { PROJECTS } from '../data/projetos.js';
import { tech } from '../data/tecnologias.js';

export const KINDS = [
  { id: 'ar', label: 'No ar', test: (p) => !!p.live },
  { id: 'aberto', label: 'Código aberto', test: (p) => !!p.code },
  { id: 'equipe', label: 'Em equipe', test: (p) => p.nature === 'equipe' },
  { id: 'desktop', label: 'Desktop', test: (p) => p.kind === 'Desktop' },
];
export const ORDERS = [
  { id: 'destaque', label: 'Principais primeiro', sort: () => 0 },
  { id: 'nome', label: 'Nome, de A a Z', sort: (a, b) => a.name.localeCompare(b.name, 'pt-BR') },
  { id: 'ar', label: 'No ar primeiro', sort: (a, b) => Number(!!b.live) - Number(!!a.live) },
];
const words = (p) => [p.name, p.kind, p.about, p.problem, p.solution, ...p.stack].join(' ');

/** Os projetos que combinam com a escolha, na ordem pedida. */
export function pickProjects({ lang = '', kind = '', query = '', order = 'destaque' } = {}) {
  const type = KINDS.find((k) => k.id === kind), by = ORDERS.find((o) => o.id === order) ?? ORDERS[0];
  return PROJECTS.filter((p) => (!lang || p.langs.includes(lang)) && (!type || type.test(p)) && found(words(p), query)).sort(by.sort);
}

/** As linguagens que aparecem em algum projeto. */
export const LANGS = [...new Set(PROJECTS.flatMap((p) => p.langs))].map(tech).filter(Boolean);

export function initProjects({ audio, onChange }) {
  const box = $('#filtro'), list = $('#lista'), empty = $('#vazio');
  if (!box || !list) return null;
  const tiles = new Map($$('[data-project]', list).map((t) => [t.dataset.project, t]));
  const start = { lang: '', kind: '', query: '', order: 'destaque' };
  let choice = { ...start };
  const status = el('p', { class: 'tools__count', id: 'filtroStatus', role: 'status' });
  const reset = el('button', { class: 'btn btn--quiet btn--small', type: 'button', hidden: true, on: { click: () => clear() } }, 'Limpar filtros');
  const change = (part, sound = true) => { choice = { ...choice, ...part }; apply(); if (sound) audio.play('toque'); };
  const search = searchBox('Buscar projeto', 'Nome, problema ou tecnologia', (query) => change({ query }, false));
  const langs = choices('Linguagem', [{ id: '', label: 'Todas' }, ...LANGS.map((t) => ({ id: t.id, label: t.name }))], { onPick: (lang) => change({ lang }) });
  const kinds = choices('Tipo', [{ id: '', label: 'Todos' }, ...KINDS], { onPick: (kind) => change({ kind }) });
  const order = el('select', { id: 'filtroOrdem', on: { change: () => change({ order: order.value }) } }, ORDERS.map((o) => el('option', { value: o.id }, o.label)));

  function apply() {
    const shown = pickProjects(choice), ids = new Set(shown.map((p) => p.id));
    for (const p of PROJECTS) if (!ids.has(p.id) && tiles.has(p.id)) tiles.get(p.id).hidden = true;
    for (const p of shown) { const tile = tiles.get(p.id); if (tile) { tile.hidden = false; list.append(tile); } }   // a ordem do teclado acompanha a da tela
    const one = tech(choice.lang), kind = KINDS.find((k) => k.id === choice.kind), filtered = !!(choice.lang || choice.kind || choice.query.trim());
    status.textContent = [plural(shown.length, 'projeto', 'projetos'), one && `com ${one.name}`, kind && `em "${kind.label}"`, choice.query.trim() && `para "${choice.query.trim()}"`].filter(Boolean).join(' ');
    reset.hidden = !filtered;
    empty.hidden = shown.length > 0;
    list.hidden = !shown.length;
    onChange?.({ ...choice, count: shown.length, filtered });
  }
  function clear() {
    choice = { ...start, order: choice.order };
    search.set('');
    langs.pick('');
    kinds.pick('');
    apply();
    audio.play('fechar');
    more.open = true;
    search.input.focus({ preventScroll: true });
  }
  nothing(empty, { title: 'Nenhum projeto combina com isso', text: 'A busca olha nome, problema, solução e tecnologias. Tente uma palavra só ou tire um filtro.', onClear: clear });
  const more = el('details', { class: 'fold', id: 'filtroMais' }, el('summary', {}, 'Filtrar'), el('div', { class: 'tools__in' }, el('div', { class: 'tools__top' }, search, el('label', { class: 'tools__order' }, 'Ordem', order)), langs, kinds));
  box.replaceChildren(more, el('div', { class: 'tools__end' }, status, reset));   // o filtro ativo continua escrito fora da gaveta
  box.hidden = false;
  apply();
  return {
    get choice() { return choice; },
    set(part) {
      if (part.lang !== undefined) langs.pick(part.lang);
      if (part.kind !== undefined) kinds.pick(part.kind);
      if (part.query !== undefined) search.set(part.query);
      change(part, false);
    },
    clear,
  };
}
