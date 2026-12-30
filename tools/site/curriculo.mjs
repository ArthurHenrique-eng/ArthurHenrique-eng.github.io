// O currículo. Mesmos dados do site, em uma folha que imprime limpa. Funciona sem JavaScript:
// quem quiser usa o próprio comando de imprimir do navegador ou baixa o PDF pronto.
import { esc, plainPage } from './base.mjs';
import { CHANNELS, EMAIL, JOBS, LOOKING, PERSON, PHONE, SCHOOLS, SITE } from '../../js/data/pessoa.js';
import { LIVE, PROJECTS } from '../../js/data/projetos.js';
import { CERTIFICATES, SCHOOL_NAMES, TOTAL } from '../../js/data/certificados.js';
import { TECHS, TOOLS, proof } from '../../js/data/tecnologias.js';
import { listed } from '../../js/data/resumo.js';
import { RESUME, mail, whatsapp } from '../../js/data/mensagens.js';

export const PDF = 'assets/curriculo-arthur-barbosa.pdf';
const short = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const names = (test) => listed(TECHS.filter((t) => test(proof(t.id))).map((t) => t.name));
const others = PROJECTS.filter((one) => !one.main);

export const curriculo = (version) => plainPage(version, {
  file: 'curriculo.html', id: 'curriculo',
  module: { src: 'js/curriculo.js', uses: [] },
  head: {
    title: 'Currículo de Arthur Barbosa',
    description: 'Currículo de Arthur Barbosa, desenvolvedor full stack em formação: projetos no ar, tecnologias, formação, certificados e contato. Uma página, para imprimir ou salvar em PDF.',
    path: 'curriculo.html', type: 'profile',
  },
  main: (k) => `    <nav class="bar" aria-label="Ações do currículo">
      <a class="btn btn--quiet" href="index.html">${k.ic('left')}Voltar ao portfólio</a>
      <div class="acts">
        <a class="btn btn--main" href="${PDF}" download="curriculo-arthur-barbosa.pdf">${k.ic('baixar')}Baixar em PDF</a>
        <button class="btn btn--quiet" type="button" id="imprimir" hidden>${k.ic('imprimir')}Imprimir</button>
      </div>
    </nav>
    <main id="conteudo" class="sheet" tabindex="-1">
      <header class="sheet__head">
        <h1>${esc(PERSON.name)}</h1>
        <p class="sheet__role">${esc(PERSON.role)}</p>
        <ul class="sheet__contact">
          <li>${esc(PERSON.city)}</li>
          <li><a href="${esc(whatsapp(RESUME.message))}">${PHONE.shown}</a></li>
          <li><a href="${esc(mail(RESUME))}">${EMAIL}</a></li>
          <li><a href="${CHANNELS.linkedin.url}">${short(CHANNELS.linkedin.url)}</a></li>
          <li><a href="${CHANNELS.github.url}">${short(CHANNELS.github.url)}</a></li>
          <li><a href="${SITE}">${short(SITE)}</a></li>
        </ul>
      </header>
      <section>
        <h2>Objetivo</h2>
        <p>Estágio ou vaga de desenvolvedor júnior. ${LOOKING.place}.</p>
        <p>${esc(PERSON.about)}</p>
      </section>
      <section>
        <h2>Projetos no ar</h2>
        ${LIVE.map((one) => `<article><h3>${one.name} <a href="${one.live.url}">${short(one.live.url)}</a></h3><p>${esc(one.about)}</p><p class="sheet__stack">${one.stack.join(', ')}. ${one.code ? 'Código aberto' : 'Código privado'}.</p></article>`).join('\n        ')}
      </section>
      <section>
        <h2>Projeto em equipe</h2>
        ${PROJECTS.filter((one) => one.academic).map((one) => `<article><h3>${one.name} <a href="${one.code}">${short(one.code)}</a></h3><p>${esc(one.about)} ${esc(one.role)}</p><p class="sheet__stack">${one.stack.join(', ')}. Código aberto.</p></article>`).join('\n        ')}
      </section>
      <section>
        <h2>Outros projetos, com código aberto</h2>
        <p>${listed(others.map((one) => `${one.name} (${one.stack.join(', ')})`))}.</p>
      </section>
      <section>
        <h2>Tecnologias</h2>
        <dl>
          <div><dt>Em produto no ar</dt><dd>${names((p) => p.levels.includes('produto'))}</dd></div>
          <div><dt>Em projetos com código aberto</dt><dd>${names((p) => !p.levels.includes('produto') && p.levels.includes('projeto'))}</dd></div>
          <div><dt>Em curso, ainda sem projeto</dt><dd>${names((p) => !p.projects.length && p.courses.length)}</dd></div>
          <div><dt>Em estudo</dt><dd>${names((p) => p.levels[0] === 'estudo')}</dd></div>
          <div><dt>Ferramentas</dt><dd>${listed(TOOLS)}</dd></div>
        </dl>
      </section>
      <section>
        <h2>Formação</h2>
        ${SCHOOLS.map((s) => `<article><h3>${esc(s.name)} <span>${esc(s.when)}</span></h3><p>${esc([s.school, s.where, s.shift].filter(Boolean).join(', '))}</p></article>`).join('\n        ')}
      </section>
      <section>
        <h2>Experiência</h2>
        ${JOBS.map((j) => `<article><h3>${esc(j.role)} <span>${esc(j.when)}</span></h3><p>${esc(j.where)}${j.about ? `. ${esc(j.about)}` : ''}</p></article>`).join('\n        ')}
      </section>
      <section>
        <h2>Certificados <span>${TOTAL.count}, com ${TOTAL.hours} horas informadas</span></h2>
        <ul class="sheet__certs">
          ${CERTIFICATES.map((c) => `<li>${esc(c.name)} <span>${SCHOOL_NAMES[c.by]}${c.hours ? `, ${c.hours} h` : ''}</span></li>`).join('\n          ')}
        </ul>
      </section>
      <section>
        <h2>Idiomas</h2>
        <p>${PERSON.facts.find(([label]) => label === 'Idiomas')[1]}.</p>
      </section>
    </main>`,
});
