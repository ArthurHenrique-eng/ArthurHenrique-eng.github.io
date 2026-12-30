// A página com os nove projetos. O filtro, a busca e a ordem são do JavaScript; a lista inteira está no HTML.
import { esc, page } from './base.mjs';
import { actions, caseOf, shot, state } from './pecas.mjs';
import { LIVE, OPEN, PROJECTS } from '../../js/data/projetos.js';
import { capital, inWords } from '../../js/data/resumo.js';

const tile = (k, one) => `            <li class="tile" id="${one.id}" data-project="${one.id}" data-host="${one.id}">
              <div class="tile__shot">${k.perch('tile')}<div class="screen${one.tall ? ' is-tall' : ''}">${shot(one, '(max-width: 560px) calc(160vw - 64px), (max-width: 760px) calc(100vw - 40px), min(44vw, 740px)')}</div></div>
              <div class="tile__text">
                <h2 class="tile__name">${esc(one.name)}</h2>
                <p class="card__kind">${esc(one.kind)}</p>
                <p>${esc(one.about)}</p>
                ${state(k, one)}
                ${k.chips(one.stack)}
                ${actions(k, one, ' btn--small')}
                <details class="tile__case"><summary>Problema e solução</summary>${caseOf(one, { cls: 'case case--tile' })}</details>
              </div>
            </li>`;

export const projetos = (version) => page(version, {
  file: 'projetos.html', id: 'projetos',
  head: {
    title: 'Todos os projetos de Arthur Barbosa',
    description: `${capital(inWords(PROJECTS.length))} projetos de Arthur Barbosa, com busca e filtro por linguagem e por tipo: Human3D, ChurrasPlan, ENEM TRI, Talentix, Lumora App, Biblioteca, Academia Fit, Gestão de Estoque e Sistema Python.`,
    social: `${capital(inWords(PROJECTS.length))} projetos, ${inWords(LIVE.length)} no ar e ${inWords(OPEN.length)} com código aberto. Busque por nome, linguagem ou tipo.`,
    path: 'projetos.html',
  },
  main: (k) => `      <section class="sec sec--page" data-host="todos-projetos" aria-labelledby="t-todos">
        <header class="sec__head">
          <h1 class="title" id="t-todos">Todos os projetos</h1>
          <p>São ${inWords(PROJECTS.length)}: ${inWords(LIVE.length)} no ar, ${inWords(OPEN.length)} com código aberto e um feito em equipe. Cada um diz o problema, a solução e como está hoje.</p>
        </header>
        <div class="tools" id="filtro" hidden></div>
        <div class="seat">
          ${k.perch('page')}
          <ul class="tiles" id="lista">
${PROJECTS.map((one) => tile(k, one)).join('\n')}
          </ul>
          <div class="nothing" id="vazio" hidden></div>
        </div>
      </section>`,
});
