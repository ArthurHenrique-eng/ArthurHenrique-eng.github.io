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

/** Botões de um projeto: abrir ou ver o código, conhecer com o Arthx e pedir algo parecido. */
export const actions = (k, one, small = '') => {
  const cls = (main) => `btn ${main ? 'btn--main' : 'btn--quiet'}${small}`;
  const list = [];
  if (one.live) list.push(k.link(one.live.url, esc(one.live.action), { cls: cls(true) }));
  if (one.code) list.push(k.link(one.code, 'Ver o código', { cls: cls(!one.live), attrs: `aria-label="Ver o código: ${esc(one.name)}"` }));
  list.push(`<button class="${cls(!list.length)}" type="button" data-present="${one.id}" aria-label="Ver com o Arthx: ${esc(one.name)}" hidden>Ver com o Arthx</button>`);
  return `<div class="acts">\n              ${list.join('\n              ')}\n            </div>`;
};

export const caseOf = (one, { cls = 'case' } = {}) =>
  `<dl class="${cls}">${facts(one).map(([label, text]) => `<div><dt>${label}</dt><dd>${esc(text)}${label === 'Meu papel' && one.roleLink ? ` <a href="${one.roleLink.url}" target="_blank" rel="noopener noreferrer">${esc(one.roleLink.label)}</a>` : ''}</dd></div>`).join('')}</dl>`;

/** O certificado: o link abre a imagem mesmo sem JavaScript; com ele, abre a janela. */
const row = (k, c) => `<li class="cert" data-id="${c.id}" data-by="${c.by}" data-month="${c.month}" data-langs="${c.langs.join(' ')}" data-hours="${c.hours}">
              <a class="cert__open" href="${c.image}" target="_blank" rel="noopener noreferrer" data-certificate="${c.id}">
                <span class="cert__icon">${k.ic('certificado')}</span>
                <span class="cert__name">${esc(c.name)}</span>
                <span class="cert__by">${esc(SCHOOL_NAMES[c.by])}</span>
                <span class="cert__hours">${c.hours ? `${c.hours} h` : 'Carga não informada'}</span>
                <span class="cert__go">Ver certificado ${k.ic('right')}</span>
              </a>
            </li>`;
export const certificates = (k) => `<h2 class="title title--mid">Certificados</h2>
            <p class="certs__sum">São ${TOTAL.count} certificados e ${TOTAL.hours} horas informadas, de IFRS, IFMG, Cisco e Fundação Bradesco. Cada linha abre o documento. As credenciais também estão no <a href="${LINKEDIN_LIST}" target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p>
            <div class="certs__tools" id="certFiltro" hidden></div>
            <div class="certs__list" id="certLista">
${Object.keys(MONTHS).map((m) => { const list = inMonth(m); return `            <section class="certs__group" data-month="${m}">
            <h3 class="certs__month">${MONTHS[m]} <span>${list.length} certificados, ${sumHours(list)} h</span></h3>
            <ul class="certs">
            ${list.map((c) => row(k, c)).join('\n            ')}
            </ul>
            </section>`; }).join('\n')}
            </div>`;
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
