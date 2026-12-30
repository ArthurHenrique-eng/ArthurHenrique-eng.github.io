// Navigation: a única lista de destinos do site. A ilha, o menu radial, a visita
// guiada e os links com data-go usam estes mesmos registros.
import { $, $$ } from './dom.js';

const HOME = 'index.html', ext = url => ({ kind: 'link', url });
const sec = (hash, context) => ({ kind: 'section', page: HOME, hash, context });

/** `area` agrupa o menu radial; `group`, as colunas da ilha. `hint` é a frase que o Arthx mostra. */
export const AREAS = [['arthur', 'Arthur'], ['projetos', 'Projetos'], ['percurso', 'Percurso'], ['canais', 'Canais']];
export const DESTINATIONS = [
  { id: 'inicio', label: 'Início', area: 'arthur', group: 'site', icon: 'inicio', hint: 'A abertura do site', ...sec('inicio', 'inicio') },
  { id: 'sobre', label: 'Sobre mim', area: 'arthur', group: 'site', icon: 'sobre', hint: 'Quem é o Arthur', ...sec('sobre', 'sobre') },
  { id: 'topo', label: 'Voltar ao topo', area: 'arthur', group: 'site', icon: 'topo', hint: 'Sobe esta página', kind: 'top', context: 'inicio' },
  { id: 'projetos', label: 'Projetos', area: 'projetos', group: 'projetos', icon: 'projetos', hint: 'Os principais, em sequência', ...sec('projetos', 'projetos') },
  { id: 'human3d', label: 'Human3D', area: 'projetos', group: 'projetos', icon: 'corpo', hint: 'Projeto principal', ...sec('human3d', 'human3d') },
  { id: 'churrasplan', label: 'ChurrasPlan', area: 'projetos', group: 'projetos', icon: 'brasa', hint: 'No ar', ...sec('churrasplan', 'churrasplan') },
  { id: 'enemtri', label: 'ENEM TRI', area: 'projetos', group: 'projetos', icon: 'prova', hint: 'No ar', ...sec('enemtri', 'enemtri') },
  { id: 'talentix', label: 'Talentix', area: 'projetos', group: 'projetos', icon: 'vagas', hint: 'Projeto acadêmico', ...sec('talentix', 'talentix') },
  { id: 'todos-projetos', label: 'Todos os projetos', area: 'projetos', group: 'projetos', icon: 'grade', hint: 'Página com filtro por linguagem', kind: 'page', page: 'projetos.html', context: 'todos-projetos' },
  { id: 'tecnologias', label: 'Tecnologias', area: 'percurso', group: 'site', icon: 'codigo', hint: 'Oito linguagens', ...sec('tecnologias', 'tecnologias') },
  { id: 'formacao', label: 'Formação', area: 'percurso', group: 'site', icon: 'formacao', hint: 'SENAC Minas e SESI', ...sec('formacao', 'formacao') },
  { id: 'certificados', label: 'Certificados', area: 'percurso', group: 'site', icon: 'certificado', hint: 'Cursos, com o documento', ...sec('certificados', 'formacao') },
  { id: 'experiencia', label: 'Experiência', area: 'percurso', group: 'site', icon: 'trabalho', hint: 'Freelance em tecnologia', ...sec('experiencia', 'experiencia') },
  { id: 'todas-experiencias', label: 'Todas as experiências', area: 'percurso', group: 'site', icon: 'percurso', hint: 'O percurso completo', kind: 'page', page: 'experiencias.html', context: 'todas-experiencias', radial: false },
  { id: 'github', label: 'GitHub', area: 'canais', group: 'canais', icon: 'github', hint: 'Abre em outra aba', ...ext('https://github.com/ArthurHenrique-eng'), context: 'tecnologias' },
  { id: 'linkedin', label: 'LinkedIn', area: 'canais', group: 'canais', icon: 'linkedin', hint: 'Abre em outra aba', ...ext('https://www.linkedin.com/in/arthurhenrique-eng/'), context: 'experiencia' },
  { id: 'instagram', label: 'Instagram', area: 'canais', group: 'canais', icon: 'instagram', hint: 'Abre em outra aba', ...ext('https://www.instagram.com/a.henriquexx7/'), context: 'contato' },
  { id: 'whatsapp', label: 'WhatsApp', area: 'canais', group: 'canais', icon: 'whatsapp', hint: 'Abre em outra aba', ...ext('https://wa.me/5531989695319'), context: 'contato', radial: false },
  { id: 'contato', label: 'Contato', area: 'canais', group: 'canais', icon: 'conversa', hint: 'Canais e formulário', ...sec('contato', 'contato') },
  { id: 'email', label: 'E-mail', area: 'canais', group: 'canais', icon: 'email', hint: 'Abre o seu aplicativo de e-mail', kind: 'mail', url: 'mailto:arthurhpb7@gmail.com', context: 'contato' },
  { id: 'duvidas', label: 'Dúvidas', area: 'canais', group: 'canais', icon: 'duvida', hint: 'Perguntas frequentes', ...sec('duvidas', 'contato') },
];
const BY_ID = new Map(DESTINATIONS.map(d => [d.id, d]));
export const destination = id => BY_ID.get(id) ?? null;
export const radialDestinations = () => DESTINATIONS.filter(d => d.radial !== false);

/** Endereços da versão anterior do site que ainda podem estar salvos por aí. */
const OLD = { linguagens: 'tecnologias', cursos: 'certificados', trajetoria: 'formacao', freelance: 'experiencia', 'p-churrasplan': 'churrasplan', 'p-enemtri': 'enemtri', 'p-talentix': 'talentix' };
const OLD_PAGE = { 'p-lumora': 'lumora', 'p-biblioteca': 'biblioteca', 'p-academiafit': 'academia-fit', 'p-estoque': 'estoque', 'p-python': 'python' };

export function hrefFor(d) {
  if (d.url) return d.url;
  if (d.kind === 'top') return '#conteudo';
  return d.hash ? `${d.page}#${d.hash}` : d.page;
}

export class Navigation {
  constructor({ bus, motion, page = document.body.dataset.page }) {
    this.bus = bus;
    this.motion = motion;
    this.file = { inicio: HOME, projetos: 'projetos.html', experiencias: 'experiencias.html' }[page] ?? HOME;
    document.addEventListener('click', e => this.#click(e));
    addEventListener('popstate', () => { const t = this.#target(location.hash.slice(1)); if (t) this.scrollTo(t); });
    this.#legacy();
  }

  #target(hash) { return /^[\w-]+$/.test(hash) ? document.getElementById(hash) : null; }

  #legacy() {
    const hash = location.hash.slice(1);
    if (this.file !== HOME) return;
    if (OLD[hash]) { history.replaceState(null, '', `#${OLD[hash]}`); this.#target(OLD[hash])?.scrollIntoView(); }
    else if (OLD_PAGE[hash]) location.replace(`projetos.html#${OLD_PAGE[hash]}`);
  }

  #click(e) {
    const a = e.target.closest?.('[data-go]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const d = destination(a.dataset.go);
    if (!d) return;
    if (this.isHere(d)) { e.preventDefault(); this.go(d.id); } else this.bus.emit('nav:start', { dest: d, here: false });
  }

  isHere(d) { return d.kind === 'top' || ((d.kind === 'section' || d.kind === 'page') && d.page === this.file); }

  /** Vai a um destino. Devolve false se ele não existir. */
  go(id) {
    const d = destination(id);
    if (!d) return false;
    if (!this.isHere(d)) {
      this.bus.emit('nav:start', { dest: d, here: false });
      if (d.kind === 'link') window.open(d.url, '_blank', 'noopener,noreferrer');
      else location.assign(hrefFor(d));
      return true;
    }
    this.bus.emit('nav:start', { dest: d, here: true });
    const target = d.hash && d.hash !== 'inicio' ? this.#target(d.hash) : null;
    const url = d.kind === 'top' || d.hash === 'inicio' || !d.hash ? location.pathname + location.search : `#${d.hash}`;
    if (location.hash !== (d.hash ? `#${d.hash}` : '')) history.pushState(null, '', url);
    this.scrollTo(target).then(() => {
      this.bus.emit('nav:end', { dest: d });
      this.focus(target ?? $('main'));
    });
    return true;
  }

  focus(target) {
    const box = target.matches('.anchor') ? target.nextElementSibling : target;
    const head = box.matches('main') ? $('h1', box) : $('h1, h2, h3', box) ?? box;
    if (!head.hasAttribute('tabindex')) head.tabIndex = -1;
    head.focus({ preventScroll: true });
  }

  /** Rola até o elemento (ou o topo) e resolve quando a página para. */
  scrollTo(target) {
    const calm = this.motion.calm;
    return new Promise(done => {
      let still = 0, last = -1, frames = 0;
      const y = () => Math.round(scrollY);
      if (target) target.scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'start' });
      else scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
      const watch = () => {
        still = y() === last ? still + 1 : 0;
        last = y();
        if (still > 7 || ++frames > 360) done(); else requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    });
  }

  /** Marca a parte da página que está na tela e avisa: `id` é a parte, `dest` é o destino do menu em que a pessoa está. */
  watch() {
    const page = this.file === HOME ? null : DESTINATIONS.find(d => d.kind === 'page' && d.page === this.file)?.id;
    const marks = $$('[data-host], [data-section]').map(el => ({ el, id: el.dataset.host ?? el.dataset.section }));
    let current = null, queued = false;
    const read = () => {
      queued = false;
      // No topo, a linha de leitura fica alta; ela desce até 55% da tela no começo da rolagem.
      const line = innerHeight * Math.min(0.55, 0.3 + scrollY / innerHeight);
      let found = marks[0], before = null, nth = 0;
      for (const m of marks) {
        const r = m.el.getBoundingClientRect();
        if (!r.height) continue;                                  // escondido pelo filtro
        nth = before && Math.abs(before.top - r.top) < 4 && r.left >= before.right ? nth + 1 : 0;   // lado a lado: um depois do outro (cartões empilhados não contam)
        if (r.top + nth * r.height * 0.45 <= line) found = m;
        before = r;
      }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) found = marks.at(-1);
      const far = document.documentElement.scrollHeight - innerHeight;
      this.bus.emit('page:progress', far > 0 ? Math.min(1, Math.max(0, scrollY / far)) : 0);
      if (found && found.id !== current) { current = found.id; this.bus.emit('section:change', { id: current, dest: page ?? current }); }
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(read); } }, { passive: true });
    addEventListener('resize', read);
    read();
  }
}
