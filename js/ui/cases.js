// Cartões dos projetos principais: a demonstração dentro do cartão, o pulo entre "testar" e "ver a tela"
// e a pilha que para no topo. A demonstração só é baixada quando o cartão está perto.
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

  // ----------------------------------------------------- demonstrações
  async function show(view) {
    if (live.has(view)) return live.get(view);
    const card = view.closest('[data-project]'), one = project(card.dataset.project), name = view.dataset.view;
    const task = (async () => {
      const { mount } = await DEMOS[name]();
      const stage = el('div', { class: `demo demo--${name}`, role: 'group', 'aria-label': `Demonstração: ${one.name}` });
      const demo = mount(stage, { audio, motion, arthx, animation });
      /** Um botão só, que diz para onde leva: da demonstração para a tela do sistema, e de volta. */
      const swap = el('button', { class: 'btn btn--quiet btn--small view__switch', type: 'button', on: { click: () => pick(view.dataset.show === 'demo' ? 'tela' : 'demo') } });
      const pick = (id, sound = true) => {
        const before = swap.getBoundingClientRect().top;
        view.dataset.show = id;
        swap.textContent = id === 'demo' ? 'Ver a tela' : 'Testar aqui';
        swap.setAttribute('aria-label', id === 'demo' ? `Ver a tela do ${one.name}` : `Testar o ${one.name} aqui`);
        if (!sound) return;
        // No celular as duas têm alturas diferentes: o botão continua debaixo do dedo.
        const moved = swap.getBoundingClientRect().top - before;
        if (Math.abs(moved) > 1) scrollBy({ top: moved, behavior: 'instant' });
        audio.play('toque');
      };
      // Com a demonstração no lugar, a captura só é baixada por quem mostrar que vai vê-la.
      const shot = $('.view__screen img', view), from = ['srcset', 'src'].filter((name) => shot.hasAttribute(name)).map((name) => [name, shot.getAttribute(name)]);
      const load = () => { if (!shot.hasAttribute('src')) for (const [name, value] of from) shot.setAttribute(name, value); };
      if (!shot.complete) for (const [name] of from) shot.removeAttribute(name);
      for (const t of ['pointerenter', 'focus', 'click']) swap.addEventListener(t, load);
      inPlace(() => { view.append(stage, swap); pick('demo', false); fit(); });
      return { ...demo, demo, pick, stage };
    })();
    live.set(view, task);
    try { const ready = await task; live.set(view, ready); fit(); onLayout?.(); return ready; }
    catch (error) { live.delete(view); onError?.(`demo ${name}`, error); return null; }   // a captura do sistema continua no lugar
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
