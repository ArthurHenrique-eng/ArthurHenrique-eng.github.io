// Cartões dos projetos principais: a demonstração dentro do cartão e a pilha que para no topo.
// A demonstração só é baixada quando o cartão está perto. Com ela no lugar, a captura do sistema vai para "Problema e solução".
import { $, $$, el, inPlace } from '../core/dom.js';
import { project } from '../data/projetos.js';

const DEMOS = {
  human3d: () => import('../demos/human3d.js'),
  churrasco: () => import('../demos/churrasco.js'),
  tri: () => import('../demos/tri.js'),
  talentix: () => import('../demos/talentix.js'),
};
/** Distância, em alturas de tela, em que a demonstração começa a ser baixada. */
const AHEAD = 1.2;

export function initCases({ audio, motion, arthx, animation, onError, onLayout }) {
  const cards = $$('.deck > .card, .deck .card');
  const live = new Map();
  if (!cards.length) return { live, fit() {}, async show() {} };

  // ------------------------------------------------------------- pilha
  /** Cada cartão sabe a própria altura: se for mais alto que a tela, para com o pé à vista, não com o topo. */
  const fit = () => { for (const c of cards) c.style.setProperty('--h', `${c.offsetHeight}px`); };
  if (window.ResizeObserver) { const seen = new ResizeObserver(() => { fit(); clearTimeout(fit.t); fit.t = setTimeout(() => onLayout?.(), 180); }); for (const c of cards) seen.observe(c); }
  fit();
  // Abrir um estudo de caso solta a pilha. O que a pessoa tocou continua no mesmo lugar da tela.
  for (const more of cards.map((c) => $('.card__more', c))) {
    const name = more && $('summary', more);
    name?.addEventListener('click', (e) => {
      e.preventDefault();
      const was = name.getBoundingClientRect().top;
      more.open = !more.open;
      audio.play(more.open ? 'abrir' : 'fechar');
      scrollBy({ top: name.getBoundingClientRect().top - was, behavior: 'instant' });
    });
  }

  // ----------------------------------------------------- demonstrações
  async function show(view) {
    if (live.has(view)) return live.get(view);
    const card = view.closest('[data-project]'), one = project(card.dataset.project), name = view.dataset.view;
    const task = (async () => {
      const { mount } = await DEMOS[name]();
      const stage = el('div', { class: `demo demo--${name}`, role: 'group', 'aria-label': `Demonstração: ${one.name}` });
      const demo = mount(stage, { audio, motion, arthx, animation });
      const shot = $('.view__screen', view), story = $('.card__story', card);
      inPlace(() => { view.append(stage); view.dataset.show = 'demo'; story?.append(shot); fit(); });
      return { ...demo, demo, stage };
    })();
    live.set(view, task);
    try { const ready = await task; live.set(view, ready); fit(); onLayout?.(); return ready; }
    catch (error) { live.delete(view); view.dataset.show = 'tela'; onError?.(`demo ${name}`, error); return null; }   // a captura do sistema continua no lugar
  }
  const views = $$('.view[data-view]');
  if (window.IntersectionObserver) {
    const seen = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) { seen.unobserve(e.target); show(e.target); } }, { rootMargin: `${AHEAD * 100}% 0px` });
    for (const v of views) seen.observe(v);
    // Com a página parada, monta as que faltam: quem desce depois não vê cartão mudar de tamanho.
    const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 1200));
    idle(() => { for (const v of views) { seen.unobserve(v); show(v); } }, { timeout: 5000 });
  } else for (const v of views) show(v);
  return { live, fit, show: (id) => show($(`[data-project="${id}"] .view`)) };
}
