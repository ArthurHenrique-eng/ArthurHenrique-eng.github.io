// Peças que aparecem em mais de uma página: projeto, situação, certificados e formação.
import { esc } from './base.mjs';
import { CERTIFICATES, LINKEDIN_LIST, MONTHS, SCHOOL_NAMES, TOTAL, inMonth, sumHours } from '../../js/data/certificados.js';
import { facts, shots, situation } from '../../js/data/projetos.js';
import { SCHOOLS } from '../../js/data/pessoa.js';

export const state = (k, one) =>
  `<ul class="state" aria-label="Situação do projeto">${situation(one).map((s) => `<li data-state="${s.id}"${s.on ? ' data-on' : ''}>${k.ic(s.icon)}${esc(s.label)}</li>`).join('')}</ul>`;

/**
 * `sizes` diz com que largura a captura é desenhada: com ela o navegador escolhe o arquivo menor que ainda fica nítido.
 * Até 560 px a captura é recortada em um quadrado e desenhada 1,6 vez mais larga do que a caixa.
 */
export const shot = (one, sizes) => {
  const s = shots(one), set = s.small ? ` srcset="${s.small} 1100w, ${s.card} ${s.width}w" sizes="${sizes}"` : '';
  return `<img src="${s.small ?? s.card}"${set} width="${s.width}" height="${s.height}" alt="${esc(one.alt)}" loading="lazy" decoding="async" />`;
};

/** Uma ação principal (abrir o sistema ou, se ele não está no ar, ver o código) e uma discreta. */
export const actions = (k, one, small = '', second = 'quiet-link') => `<div class="acts acts--one">
                ${one.live ? k.link(one.live.url, esc(one.live.action), { cls: `btn btn--main${small}` }) : k.link(one.code, 'Ver o código', { cls: `btn btn--main${small}`, attrs: `aria-label="Ver o código: ${esc(one.name)}"` })}
                <button class="${second}${second === 'quiet-link' ? '' : small}" type="button" data-present="${one.id}" aria-label="Ver com o Arthx: ${esc(one.name)}" hidden>Ver com o Arthx</button>
              </div>`;

/** No cartão da página inicial, só o que o nome do tipo não diz: se está no ar ou se o código está aberto. */
export const status = (k, one) => {
  const s = situation(one).find((x) => x.id === (one.live ? 'publicacao' : 'codigo'));
  return `<ul class="state" aria-label="Situação do projeto"><li data-state="${s.id}" data-on>${k.ic(s.icon)}${esc(s.label)}</li></ul>`;
};

/** Como o projeto está e do que é feito, em uma linha. */
export const brief = (one) => `<p class="stack"><b>${one.live ? 'No ar' : one.nature === 'equipe' ? esc(one.kind) : 'Código aberto'}.</b> <span class="sr">Tecnologias: </span>${esc(one.stack.join(', '))}</p>`;

/** O estudo de caso, recolhido. Quem quer saber como foi feito abre aqui; o código de um sistema no ar também mora aqui. */
export const story = (k, one) => `<details class="fold card__more" data-story>
              <summary>Problema e solução</summary>
              <div class="card__story">
                ${one.short ? `<p class="card__full">${esc(one.about)}</p>` : ''}${caseOf(one)}
                <div class="card__foot">${state(k, one)}${one.live && one.code ? k.link(one.code, 'Ver o código', { cls: 'quiet-link', attrs: `aria-label="Ver o código: ${esc(one.name)}"` }) : ''}</div>
              </div>
            </details>`;

export const caseOf = (one, { cls = 'case' } = {}) =>
  `<dl class="${cls}">${facts(one).map(([label, text]) => `<div><dt>${label}</dt><dd>${esc(text)}${label === 'Meu papel' && one.roleLink ? ` <a href="${one.roleLink.url}" target="_blank" rel="noopener noreferrer">${esc(one.roleLink.label)}</a>` : ''}</dd></div>`).join('')}</dl>`;

/** Quantos certificados aparecem antes de "Ver todos". */
export const FIRST = 6;
/** O certificado: o link abre a imagem mesmo sem JavaScript; com ele, abre a janela. */
const row = (k, c, late) => `<li class="cert"${late ? ' data-late' : ''} data-id="${c.id}" data-by="${c.by}" data-month="${c.month}" data-langs="${c.langs.join(' ')}" data-hours="${c.hours}">
              <a class="cert__open" href="${c.image}" target="_blank" rel="noopener noreferrer" data-certificate="${c.id}">

                <span class="cert__name">${esc(c.name)}</span>
                <span class="cert__by">${esc(SCHOOL_NAMES[c.by])}</span>
                <span class="cert__hours">${c.hours ? `${c.hours} h` : 'Carga não informada'}</span>
                <span class="cert__go"><span class="sr">Ver certificado</span>${k.ic('right')}</span>
              </a>
            </li>`;
export const certificates = (k) => {
  let at = 0;
  return `<div class="certs__head">
            <h2 class="title title--mid">Certificados</h2>
            <p class="certs__sum">São ${TOTAL.count}, com ${TOTAL.hours} horas informadas. Cada linha abre o documento. As credenciais também estão no <a href="${LINKEDIN_LIST}" target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p>
          </div>
          <details class="fold certs__tools" id="certFiltro" hidden><summary>Filtrar</summary></details>
          <div class="certs__list" id="certLista">
${Object.keys(MONTHS).map((m) => { const list = inMonth(m), late = at >= FIRST; return `            <section class="certs__group"${late ? ' data-late' : ''} data-month="${m}">
            <h3 class="certs__month">${MONTHS[m]} <span>${list.length} certificados, ${sumHours(list)} h</span></h3>
            <ul class="certs">
            ${list.map((c) => row(k, c, at++ >= FIRST)).join('\n            ')}
            </ul>
            </section>`; }).join('\n')}
          </div>
          <button class="btn btn--quiet certs__all" type="button" id="certTodos" aria-expanded="false" aria-controls="certLista" hidden>Ver todos os ${TOTAL.count}</button>`;
};
export const COUNT = CERTIFICATES.length;

const fact = (k, icon, label, text) => `<div><dt>${k.ic(icon)}${label}</dt><dd>${esc(text)}</dd></div>`;
export const schools = (k) => `<ol class="schools">
            ${SCHOOLS.map((s) => `<li class="school${s.now ? ' school--now' : ''}">
              <p class="school__state">${s.state}</p>
              <h3>${esc(s.name)}</h3>
              <dl class="school__facts">
                ${[fact(k, 'escola', 'Instituição', s.school), s.where && fact(k, 'local', 'Localidade', s.where), fact(k, 'data', 'Período', s.when), s.shift && fact(k, 'turno', 'Turno', s.shift)].filter(Boolean).join('\n                ')}
              </dl>${s.about ? `\n              <p class="school__about">${esc(s.about)}</p>` : ''}
            </li>`).join('\n            ')}
          </ol>`;
