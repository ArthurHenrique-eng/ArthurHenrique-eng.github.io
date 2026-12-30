// O percurso: trabalho, estudo e projetos em uma linha só, com data de onde existe data.
import { esc, page } from './base.mjs';
import { CHANNELS, JOBS } from '../../js/data/pessoa.js';
import { PATH_LINE } from '../../js/data/percurso.js';

const job = (k, one) => `            <li class="job">
              <h2>${esc(one.role)}</h2>
              <p class="job__where">${esc(one.where)}</p>
              <p class="job__when">${esc(one.when)}</p>${one.about ? `
              <p class="job__about">${esc(one.about)} ${esc(one.terms)}</p>
              <div class="acts">
                ${k.go('briefing', 'Montar o briefing', { cls: 'btn btn--main' })}
                ${k.go('experiencia', 'Ver como eu trabalho', { cls: 'btn btn--quiet' })}
              </div>` : ''}
            </li>`;

const step = (k, s) => `            <li class="line__stop${s.now ? ' is-now' : ''}">
              <span class="line__dot">${k.ic(s.icon)}</span>
              <p class="line__when">${esc(s.when)}</p>
              <h3>${esc(s.title)}</h3>${s.where ? `\n              <p class="line__where">${esc(s.where)}</p>` : ''}${s.text ? `\n              <p>${esc(s.text)}</p>` : ''}${s.go ? `\n              ${k.go(s.go, s.link)}` : s.url ? `\n              ${k.link(s.url, s.link)}` : ''}
            </li>`;

export const experiencias = (version) => page(version, {
  file: 'experiencias.html', id: 'experiencias',
  head: {
    title: 'Percurso e experiência de Arthur Barbosa',
    description: 'Percurso de Arthur Barbosa: Jovem Aprendiz na Faleiro desde novembro de 2026, desenvolvedor freelance, curso técnico no SENAC Minas, certificados e projetos, em ordem de data. Em busca da primeira oportunidade em tecnologia.',
    social: 'Trabalho, estudo, certificados e projetos em uma linha só, em busca da primeira oportunidade em tecnologia.',
    path: 'experiencias.html',
  },
  main: (k) => `      <section class="sec sec--page" data-host="todas-experiencias" aria-labelledby="t-exps">
        <header class="sec__head">
          <h1 class="title" id="t-exps">Experiência profissional</h1>
          <p>O que faço hoje, dentro e fora da tecnologia.</p>
        </header>
        <div class="seat">
          ${k.perch('page')}
          <ol class="jobs">
${JOBS.map((one) => job(k, one)).join('\n')}
          </ol>
        </div>
        <div class="line" id="linha">
          <header>
            <h2 class="title title--mid">A linha do percurso</h2>
            <p>Estudo, trabalho e projetos, do mais novo para o mais antigo. Só entra o que tem data confirmada.</p>
          </header>
          <ol class="line__stops">
${PATH_LINE.map((s) => step(k, s)).join('\n')}
          </ol>
        </div>
        <div class="closing">
          <h2 class="title title--mid">Tem uma vaga ou um projeto?</h2>
          <p>Busco minha primeira oportunidade na área de tecnologia, como estagiário ou desenvolvedor júnior.</p>
          <div class="acts">
            ${k.go('contato', 'Falar comigo', { cls: 'btn btn--main' })}
            ${k.go('curriculo', 'Ver o currículo', { cls: 'btn btn--quiet' })}
            ${k.link(CHANNELS.linkedin.url, 'Ver o LinkedIn', { cls: 'btn btn--quiet' })}
          </div>
        </div>
      </section>`,
});
