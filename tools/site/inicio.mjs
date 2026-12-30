// A página inicial.
import { esc, page } from './base.mjs';
import { actions, caseOf, certificates, schools, shot, state } from './pecas.mjs';
import { CHANNELS, EMAIL, JOBS, LOOKING, PERSON, PHONE, SITE, STEPS } from '../../js/data/pessoa.js';
import { ACADEMIC, LIVE, MAIN, OPEN, OTHERS, PROJECTS } from '../../js/data/projetos.js';
import { TOTAL } from '../../js/data/certificados.js';
import { GROUPS, LEVELS, TECHS, TOOLS, proof, summary } from '../../js/data/tecnologias.js';
import { DEFAULT_ACTS, PATHS } from '../../js/data/caminhos.js';
import { AUDIT, FLOW, IN_PROJECTS, LOCKS, PROMPT, REASON } from '../../js/data/ia.js';
import { PITCH, VCARD_FILE, capital, listed } from '../../js/data/resumo.js';
import { forIntent, mail, whatsapp } from '../../js/data/mensagens.js';
import { TERMS, TYPES } from '../../js/data/briefing.js';
import { FAQ } from '../../js/data/respostas.js';

const n = (value) => `<b data-count="${value}">${value}</b>`;
/** Links com o mesmo texto dizem, no nome, de qual projeto falam. */
const named = (p) => `aria-label="${p.link}: ${p.name}"`;

const hero = (k) => `      <section class="hero" id="inicio" data-host="inicio" aria-labelledby="titulo">
        <div class="hero__stage">
          <h1 class="hero__name" id="titulo"><span class="hero__word hero__word--a">${PERSON.first}</span> <span class="hero__word hero__word--b">${PERSON.last}</span></h1>
          ${k.perch('hero', '<img class="hero__still" id="arthxInicial" src="assets/arthx/arthx-base.webp" width="800" height="800" alt="" fetchpriority="high" decoding="sync" />')}
        </div>
        <div class="hero__foot">
          <div class="hero__intro">
            <p class="hero__lede"><span>Desenvolvedor full stack em formação no SENAC Minas.</span> <span>Construo do banco de dados à interface, e três sistemas meus já estão no ar.</span></p>
            <p class="hero__status">${k.ic('local')}<span>${LOOKING.short}. ${LOOKING.place}.</span></p>
          </div>
          <div class="hero__side">
            <div class="paths" id="caminhos" role="group" aria-label="O que você procura?">
              ${Object.entries(PATHS).map(([id, p]) => k.go(p.go, p.label, { cls: 'paths__one', attrs: `data-choose="${id}"` })).join('\n              ')}
              <span class="paths__ball" aria-hidden="true"></span>
            </div>
            <div class="acts" id="chamadas">
              ${DEFAULT_ACTS.map(k.act).join('\n              ')}
            </div>
          </div>
        </div>
      </section>`;

const strip = (k) => {
  const others = LIVE.filter((one) => one.id !== 'human3d');
  return `      <section class="proof" aria-label="O que já existe">
        <p>No ar, ${k.go('human3d', 'Human3D')}, o projeto principal, e mais ${n(others.length)} sistemas: ${listed(others.map((one) => k.go(one.id, one.name)))}. São ${n(PROJECTS.length)} projetos, ${k.go('todos-projetos', `${n(OPEN.length)} com código aberto`)} e um ${k.go('talentix', 'feito em equipe')}. Nos estudos, ${k.go('certificados', `${n(TOTAL.count)} certificados e ${n(TOTAL.hours)} horas informadas`)}, com o ${k.go('formacao', 'curso técnico')} em andamento.</p>
      </section>`;
};

const about = (k) => `      <section class="sec about" id="sobre" data-host="sobre" aria-labelledby="t-sobre">
        <div class="about__photo">
          ${k.perch('photo')}
          <div class="about__frame"><img src="${PERSON.photo}" srcset="${PERSON.photoSmall} 640w, ${PERSON.photo} 1000w" sizes="(max-width: 900px) min(105vw - 42px, 504px), 454px" width="1000" height="1333" alt="Arthur em sua mesa de trabalho, de camisa preta, com o notebook aberto" loading="lazy" decoding="async" /></div>
        </div>
        <div class="about__text">
          <h2 class="title" id="t-sobre">Sobre mim</h2>
          <p class="about__say">${PERSON.say}</p>
          <p>${PERSON.about}</p>
          <dl class="facts">
            ${PERSON.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('\n            ')}
          </dl>
        </div>
        <div class="pitch" id="resumo" data-section="resumo">
          <div class="pitch__head">
            <h3>Resumo de 30 segundos</h3>
            <p>O essencial para repassar a vaga ou a indicação.</p>
          </div>
          <dl class="pitch__rows">
            ${PITCH.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('\n            ')}
          </dl>
          <div class="acts">
            <button class="btn btn--main" type="button" data-copy="resumo" hidden>${k.ic('copy')}<span>Copiar resumo</span></button>
            <button class="btn btn--quiet" type="button" id="ler30" hidden>${k.ic('relogio')}<span>Ler em 30 segundos</span></button>
            ${k.go('curriculo', 'Ver o currículo', { cls: 'btn btn--quiet' })}
          </div>
        </div>
      </section>`;

const KIND = { human3d: 'card--lead', churrasplan: 'card--a', enemtri: 'card--b', talentix: 'card--c' };
const card = (k, one) => `          <span class="anchor" id="${one.id}"></span>
          <article class="card ${KIND[one.id]}" data-project="${one.id}" data-host="${one.id}" aria-labelledby="t-${one.id}">
            <div class="card__text">
              <div class="card__top">
                ${k.perch('shot')}
                <h3 class="card__name" id="t-${one.id}">${one.name}</h3>
                <p class="card__kind">${esc(one.kind)}</p>
              </div>
              <div class="card__body">
                <p class="card__about">${esc(one.about)}</p>
                ${state(k, one)}
                ${k.chips(one.stack)}
                ${actions(k, one)}
              </div>
            </div>
            <div class="card__shot">
              <div class="view" data-view="${one.demo}">
                <figure class="view__screen"><figcaption class="view__note"><strong>A tela do ${esc(one.name)}</strong> ${esc(one.screen)}</figcaption>${shot(one, '(max-width: 560px) calc(160vw - 128px), (max-width: 900px) calc(100vw - 80px), min(53vw, 880px)')}</figure>
              </div>
            </div>
            ${caseOf(one)}
          </article>`;

const projects = (k) => `      <section class="sec projects" id="projetos" data-section="projetos" aria-labelledby="t-projetos">
        <header class="sec__head">
          <h2 class="title" id="t-projetos">Projetos</h2>
          <p>Três estão no ar e um foi feito em equipe. <span class="needs-js">Mexa em cada um aqui mesmo, antes de abrir.</span></p>
        </header>
        <div class="deck">
${[...MAIN, ...ACADEMIC].map((one) => card(k, one)).join('\n')}
        </div>
        <div class="more">
          <h3 class="more__title">Outros ${OTHERS.length === 5 ? 'cinco' : OTHERS.length} projetos</h3>
          <ul class="more__list">
            ${OTHERS.map((one) => `<li><a href="projetos.html#${one.id}"><span class="more__name">${one.name}</span><span class="more__what">${esc(one.about)}</span><span class="more__stack">${one.stack.join(', ')}</span>${k.ic('right')}</a></li>`).join('\n            ')}
          </ul>
          ${k.go('todos-projetos', 'Buscar e filtrar os nove', { cls: 'btn btn--quiet' })}
        </div>
      </section>`;

const flow = (k) => `      <section class="sec ai" id="ia" data-host="ia" aria-labelledby="t-ia">
        <header class="sec__head">
          <h2 class="title" id="t-ia">IA no meu fluxo</h2>
          <p>Uso IA como ferramenta de desenvolvimento. Eu escrevo o pedido, decido, reviso e testo. Não treino modelos, e cada etapa tem uma trava para o erro não passar.</p>
        </header>
        <div class="flow" id="fluxo">
          ${k.perch('flow')}
          <ol class="flow__list">
            ${FLOW.map((s) => `<li data-step="${s.id}"><h3>${s.title}</h3><dl class="flow__who"><div><dt>${k.ic('sobre')}Eu</dt><dd>${esc(s.me)}</dd></div><div><dt>${k.ic('robo')}A IA</dt><dd>${esc(s.ai)}</dd></div><div class="is-lock"><dt>${k.ic('trava')}A trava</dt><dd>${esc(s.lock)}</dd></div></dl></li>`).join('\n            ')}
          </ol>
        </div>
        <div class="ai__work">
          <section class="prompt" id="prompt" aria-labelledby="t-prompt">
            <h3 id="t-prompt">${PROMPT.title}</h3>
            <p>${PROMPT.text.replace(' Escolha uma parte para ver o que ela faz.', ' <span class="needs-js">Escolha uma parte para ver o que ela faz.</span>')}</p>
            <ol class="prompt__parts">
              ${PROMPT.parts.map((p) => `<li data-part="${p.id}"><h4>${p.name}</h4><blockquote>${esc(p.quote)}</blockquote><p>${esc(p.why)}</p></li>`).join('\n              ')}
            </ol>
          </section>
          <div class="ai__cases">
            ${[AUDIT, REASON].map((c) => `<section class="trace"><h3>${c.title}</h3><p>${esc(c.text)}</p><dl>${c.steps.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>`).join('\n            ')}
          </div>
        </div>
        <div class="ai__end">
          <section aria-labelledby="t-travas">
            <h3 id="t-travas">O que eu não negocio</h3>
            <ul class="locks">
              ${LOCKS.map(([a, b]) => `<li>${k.ic('trava')}<b>${a}</b> <span>${esc(b)}</span></li>`).join('\n              ')}
            </ul>
          </section>
          <section aria-labelledby="t-onde">
            <h3 id="t-onde">Onde isso aparece</h3>
            <ul class="where">
              ${IN_PROJECTS.map((p) => `<li><h4>${p.name}</h4><p>${esc(p.text)}</p>${p.go ? k.go(p.go, p.link, { attrs: named(p) }) : k.link(p.href, p.link, { attrs: named(p) })}</li>`).join('\n              ')}
            </ul>
          </section>
        </div>
      </section>`;

const tech = (k) => `      <section class="sec tech" id="tecnologias" data-host="tecnologias" aria-labelledby="t-tec">
        <div class="trail" id="trilho" aria-hidden="true">${TECHS.map((t) => `<span data-name="${t.name}">${k.ic(t.icon)}</span>`).join('')}</div>
        <header class="sec__head">
          <div class="perch perch--tech-head" aria-hidden="true"></div>
          <h2 class="title" id="t-tec">Tecnologias</h2>
          <p>O que já usei em produto, em equipe, em curso e em estudo. Curso não é experiência, então cada uma mostra a própria prova.</p>
        </header>
        <div class="tech__grid">
          <div class="tech__pick" id="tecEscolha">
            ${Object.entries(GROUPS).map(([g, label]) => `<h3 class="tech__group">${label}</h3>
            <ul class="tech__list">
              ${TECHS.filter((t) => t.group === g).map((t) => `<li data-tech="${t.id}">${k.ic(t.icon, 'ic tech__logo')}<b>${t.name}</b> <span>${summary(t.id)}. ${proof(t.id).levels.map((l) => LEVELS[l]).join(', ')}.</span></li>`).join('\n              ')}
            </ul>`).join('\n            ')}
          </div>
          <div class="tech__side">
            ${k.perch('tech')}
            <div class="tech__proof" id="provas" hidden></div>
            <p class="tech__also">No dia a dia, também uso ${listed(TOOLS)}.</p>
          </div>
        </div>
      </section>`;

const study = (k) => `      <section class="sec study" id="formacao" data-host="formacao" aria-labelledby="t-form">
        <div class="study__side">
          ${k.perch('study')}
          <h2 class="title" id="t-form">Formação</h2>
        </div>
        <div class="study__main">
          ${schools(k)}
          <div class="certs__wrap" id="certificados" data-section="certificados">
            ${certificates(k)}
          </div>
        </div>
      </section>`;

const job = JOBS.find((one) => one.tech);
const work = (k) => `      <section class="sec work" id="experiencia" data-host="experiencia" aria-labelledby="t-exp">
        <header class="sec__head">
          <h2 class="title" id="t-exp">Experiência em tecnologia</h2>
        </header>
        <div class="work__grid">
          <div class="work__offer">
            <h3 class="work__say">${job.role}</h3>
            <p class="work__what">${job.about}</p>
            <p>${job.terms} ${job.does}</p>
            <div class="acts">
              ${k.go('briefing', 'Montar o briefing', { cls: 'btn btn--main' })}
              ${k.link(whatsapp('Olá, Arthur! Vi seu portfólio e quero um orçamento.'), 'Pedir orçamento no WhatsApp', { cls: 'btn btn--quiet' })}
            </div>
          </div>
          ${k.perch('work')}
          <ol class="steps">
            ${STEPS.map(([a, b]) => `<li><h4>${a}</h4><p>${b}</p></li>`).join('\n            ')}
          </ol>
        </div>
        ${k.go('todas-experiencias', 'Ver todas as experiências profissionais', { cls: 'btn btn--quiet work__all' })}
      </section>`;

const briefing = (k) => `      <section class="sec order" id="briefing" data-host="briefing" aria-labelledby="t-brief">
        <header class="sec__head">
          <h2 class="title" id="t-brief">Monte o seu briefing</h2>
          <p>Cinco passos e a sua ideia vira um texto pronto para enviar por WhatsApp ou e-mail. ${TERMS}</p>
        </header>
        <div class="order__grid">
          ${k.perch('order')}
          <div class="order__card" id="montador">
            <h3>O que ajuda na primeira conversa</h3>
            <ul class="order__plain">
              <li><b>Tipo de projeto.</b> ${capital(listed(TYPES.slice(0, 6).map((t) => t.label.replace(/^(Site|Landing|Sistema|Manutenção)/, (w) => w.toLowerCase()))))}.</li>
              <li><b>Objetivo.</b> O que precisa ser resolvido e quem vai usar.</li>
              <li><b>Funcionalidades.</b> O que não pode faltar na primeira versão.</li>
              <li><b>Prazo e investimento.</b> Se ainda não souber, tudo bem.</li>
            </ul>
            <div class="acts">
              ${k.link(whatsapp(forIntent('freelance').message), 'Contar pelo WhatsApp', { cls: 'btn btn--main' })}
              ${k.link(mail(forIntent('freelance')), 'Contar por e-mail', { cls: 'btn btn--quiet' })}
            </div>
          </div>
        </div>
      </section>`;

const row = (k, c, url = c.url) => `<li>${k.link(url, `<span class="channels__name">${c.label}</span><span class="channels__who">${esc(c.who)}</span>${k.ic('out', 'ic channels__go')}`, { icon: c.icon, attrs: `data-channel="${c.label.toLowerCase()}"` })}</li>`;
const talk = (k) => `      <section class="sec talk" id="contato" data-host="contato" aria-labelledby="t-cont">
        <header class="sec__head">
          <h2 class="title" id="t-cont">Vamos conversar</h2>
          <p>Para vaga de estágio ou júnior, projeto freelance ou só trocar ideia sobre código.</p>
        </header>
        <div class="intent" id="intencao" hidden></div>
        <div class="talk__grid">
          ${k.perch('talk')}
          <div class="talk__channels">
            <div class="mail">
              <a href="${esc(mail())}" data-channel="email">${EMAIL}</a>
              <button class="btn btn--quiet btn--small" type="button" data-copy="email" hidden>${k.ic('copy')}<span>Copiar e-mail</span></button>
            </div>
            <div class="mail">
              <a href="tel:+${PHONE.digits}">${PHONE.shown}</a>
              <button class="btn btn--quiet btn--small" type="button" data-copy="telefone" hidden>${k.ic('copy')}<span>Copiar telefone</span></button>
            </div>
            <ul class="channels">
              ${[row(k, CHANNELS.whatsapp, whatsapp()), row(k, CHANNELS.linkedin), row(k, CHANNELS.github), row(k, CHANNELS.instagram), row(k, CHANNELS.lattes)].join('\n              ')}
            </ul>
            <div class="acts">
              <a class="btn btn--quiet btn--small" href="${VCARD_FILE}" download="arthur-barbosa.vcf" data-vcard>${k.ic('contato')}Salvar na agenda</a>
              <button class="btn btn--quiet btn--small" type="button" data-share="site" hidden>${k.ic('compartilhar')}<span>Compartilhar</span></button>
            </div>
          </div>
          <form class="form" id="formContato" hidden novalidate>
            <div class="form__pair">
              <label>Seu nome<input id="fNome" type="text" autocomplete="name" placeholder="Ex.: Ana Souza" minlength="2" maxlength="80" required aria-describedby="dNome" /><small id="dNome">Pelo menos 2 letras.</small></label>
              <label>Seu e-mail<input id="fEmail" type="email" autocomplete="email" placeholder="voce@exemplo.com" maxlength="120" aria-describedby="dEmail" /><small id="dEmail">Opcional, para a resposta.</small></label>
            </div>
            <label>Mensagem<textarea id="fMensagem" rows="6" placeholder="Conte sobre a vaga ou o projeto." minlength="10" maxlength="1500" required aria-describedby="dMensagem"></textarea><small id="dMensagem">Pelo menos 10 letras.</small></label>
            <div class="acts">
              <button class="btn btn--main" type="submit" value="email">Preparar e-mail</button>
              <button class="btn btn--quiet" type="submit" value="whatsapp">Preparar WhatsApp</button>
            </div>
            <p class="form__status" id="fStatus" role="status"></p>
          </form>
        </div>
        <div class="faq" id="duvidas" data-section="duvidas" data-host="duvidas">
          <div class="faq__side">
            ${k.perch('faq')}
            <h2 class="title title--mid">Pergunte ao Arthx</h2>
          </div>
          <div class="faq__box" id="assistente">
            <p>Respostas prontas, tiradas do que está escrito neste site.</p>
            <div class="faq__list">
              ${FAQ.map((f) => `<details><summary>${esc(f.ask)}</summary><p>${esc(f.text)}</p>${f.links.some((l) => l.go || l.url) ? `<p class="faq__go">${f.links.filter((l) => l.go || l.url).map((l) => (l.go ? k.go(l.go, esc(l.label)) : k.link(l.url, esc(l.label)))).join(' ')}</p>` : ''}</details>`).join('\n              ')}
            </div>
          </div>
        </div>
      </section>`;

/** Só o que é verdade e está na página: quem é, onde estuda e o que construiu. */
const DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person', '@id': `${SITE}#arthur`, name: PERSON.name, alternateName: PERSON.fullName, url: SITE, image: `${SITE}${PERSON.photo}`,
      jobTitle: 'Desenvolvedor full stack em formação', email: `mailto:${EMAIL}`, telephone: `+${PHONE.digits}`,
      address: { '@type': 'PostalAddress', addressLocality: 'Belo Horizonte', addressRegion: 'MG', addressCountry: 'BR' },
      affiliation: { '@type': 'EducationalOrganization', name: 'SENAC Minas' },
      knowsLanguage: ['pt-BR', 'en', 'es'],
      knowsAbout: TECHS.filter((t) => proof(t.id).projects.length).map((t) => t.name),
      sameAs: [CHANNELS.github.url, CHANNELS.linkedin.url, CHANNELS.instagram.url, CHANNELS.lattes.url],
    },
    { '@type': 'WebSite', '@id': `${SITE}#site`, url: SITE, name: `Portfólio de ${PERSON.name}`, inLanguage: 'pt-BR', author: { '@id': `${SITE}#arthur` } },
    ...LIVE.map((one) => ({
      '@type': 'WebApplication', name: one.name, url: one.live.url, description: one.about, inLanguage: 'pt-BR',
      applicationCategory: one.id === 'churrasplan' ? 'LifestyleApplication' : 'EducationalApplication', operatingSystem: 'Web', author: { '@id': `${SITE}#arthur` },
    })),
  ],
};

export const inicio = (version) => page(version, {
  file: 'index.html', id: 'inicio', data: DATA,
  extra: '<link rel="preload" href="assets/arthx/mini.webp" as="image" type="image/webp" />',
  head: {
    title: 'Arthur Barbosa, desenvolvedor full stack',
    description: `Portfólio de Arthur Barbosa, desenvolvedor full stack em formação no SENAC Minas. Human3D, ChurrasPlan e ENEM TRI no ar, com demonstrações para testar na página. Aberto a estágio, vaga júnior e freelance em Belo Horizonte.`,
    social: 'Três sistemas no ar, demonstrações para testar na página e o Arthx como guia. Aberto a estágio, vaga júnior e freelance.',
  },
  main: (k) => [hero, strip, about, projects, flow, tech, study, work, briefing, talk].map((part) => part(k)).join('\n\n'),
});
