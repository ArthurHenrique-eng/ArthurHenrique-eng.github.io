// Tecnologias: escolher uma mostra a prova. Os projetos e cursos ligados a ela, o que já foi usado em
// produto, em equipe ou em curso e, quando ainda não há projeto, qual é o próximo passo.
import { $, el, icon } from '../core/dom.js';
import { found, plural } from '../core/find.js';
import { choices, nothing, searchBox } from './fields.js';
import { GROUPS, LEVELS, TECHS, gap, hoursLine, proof, summary } from '../data/tecnologias.js';

const LEVEL_ICONS = { produto: 'mundo', equipe: 'equipe', projeto: 'github', curso: 'certificado', estudo: 'formacao' };

/** As tecnologias que combinam com o nome digitado e com o nível de prova. */
export function pickTechs({ query = '', level = '' } = {}) {
  return TECHS.filter((t) => found(`${t.name} ${GROUPS[t.group]}`, query) && (!level || proof(t.id).levels.includes(level)));
}

export function initTech({ audio, motion, onProject, onCourse, onPick }) {
  const box = $('#tecEscolha'), panel = $('#provas');
  if (!box || !panel) return null;
  let choice = { query: '', level: '' }, picked = null;
  const chips = new Map();
  const search = searchBox('Buscar tecnologia', 'Buscar tecnologia', (query) => { choice = { ...choice, query }; apply(); });
  const levels = choices('Onde já usei', [{ id: '', label: 'Todas' }, ...Object.entries(LEVELS).map(([id, label]) => ({ id, label, count: pickTechs({ level: id }).length }))],
    { onPick: (level) => { choice = { ...choice, level }; apply(); audio.play('toque'); } });
  const status = el('p', { class: 'sr', role: 'status' });
  const empty = el('div', { hidden: true });
  nothing(empty, { title: 'Essa ainda não está na lista', text: 'Só entram tecnologias com prova ou em estudo de verdade. Veja as outras.', action: 'Ver todas', onClear: () => clear() });

  const set = el('fieldset', { class: 'tech__set' }, el('legend', { class: 'sr' }, 'Tecnologia'),
    Object.entries(GROUPS).map(([group, name]) => el('div', { class: 'tech__block' }, el('h3', { class: 'tech__group' }, name),
      el('div', { class: 'tech__list' }, TECHS.filter((t) => t.group === group).map((t) => {
        const input = el('input', { type: 'radio', name: 'tecnologia', value: t.id, on: { change: () => pick(t.id) } });
        const chip = el('label', { class: 'tech__one' }, input, el('span', { class: 'tech__face' }, icon(t.icon), el('b', {}, t.name)), el('small', { class: 'sr' }, summary(t.id)));
        chips.set(t.id, { chip, input });
        return chip;
      })))));
  box.replaceChildren(el('div', { class: 'tech__tools' }, search, levels), set, empty, status);

  function apply() {
    const shown = pickTechs(choice), ids = new Set(shown.map((t) => t.id));
    for (const [id, { chip }] of chips) chip.hidden = !ids.has(id);
    for (const block of set.querySelectorAll('.tech__block')) block.hidden = !block.querySelector('.tech__one:not([hidden])');
    set.hidden = !shown.length;
    empty.hidden = shown.length > 0;
    status.textContent = plural(shown.length, 'tecnologia', 'tecnologias');
    if (shown.length && !ids.has(picked)) fill(shown[0].id);          // a prova na tela é sempre de uma tecnologia que está à vista
  }
  function clear() { choice = { query: '', level: '' }; search.set(''); levels.pick(''); apply(); search.input.focus({ preventScroll: true }); }

  const block = (title, name, items, note) => items.length ? el('div', { class: 'tech__part' }, el('h4', {}, icon(name), title), el('ul', {}, items.map((i) => el('li', {}, i))), note && el('p', { class: 'tech__note' }, note)) : null;
  function fill(id) {
    const p = proof(id), missing = gap(id), said = hoursLine(id);
    picked = id;
    chips.get(id).input.checked = true;
    panel.replaceChildren(...[
      el('header', { class: 'tech__top' }, icon(p.icon), el('div', {}, el('h3', {}, p.name), el('p', {}, summary(id)))),
      el('ul', { class: 'state', 'aria-label': 'Onde já usei' }, p.levels.map((l) => el('li', { 'data-on': true }, icon(LEVEL_ICONS[l]), LEVELS[l]))),
      block('Projetos', 'projetos', p.projects.map((one) => el('button', { type: 'button', on: { click: (e) => onProject(one.id, e.currentTarget) } }, el('span', {}, one.name), el('small', {}, one.live ? 'No ar' : one.nature === 'equipe' ? 'Em equipe' : 'Código aberto'), icon('right')))),
      block('Cursos', 'certificado', p.courses.map((c) => el('button', { type: 'button', on: { click: (e) => onCourse(c.id, e.currentTarget) } }, el('span', {}, c.name), el('small', {}, c.hours ? `${c.hours} h` : ''), icon('right'))),
        said && `${said}. É a carga completa ${p.courses.length > 1 ? 'dos cursos' : 'do curso'}, não só a parte de ${p.name}.`),
      missing && el('div', { class: 'tech__part tech__gap' }, el('h4', {}, icon('trava'), 'O que falta'), el('p', {}, missing.have), el('p', {}, missing.next)),
    ].filter(Boolean));
  }
  function pick(id, { quiet = false } = {}) {
    if (!chips.has(id)) return;
    if (chips.get(id).chip.hidden) { choice = { query: '', level: '' }; search.set(''); levels.pick(''); apply(); }
    fill(id);
    if (quiet) return;
    status.textContent = `${proof(id).name}: ${summary(id)}`;
    audio.play('toque');
    if (!motion.calm) motion.gsap.fromTo(panel, { scaleY: 0.94, scaleX: 1.02 }, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'arthx', transformOrigin: '50% 0', clearProps: 'transform' });
    onPick?.(id, chips.get(id).chip, panel);
  }
  panel.hidden = false;
  fill(TECHS[0].id);
  return { pick, focus(id) { pick(id, { quiet: true }); chips.get(id)?.input.focus({ preventScroll: true }); }, get picked() { return picked; } };
}
