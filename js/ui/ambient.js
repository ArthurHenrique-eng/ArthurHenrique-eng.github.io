// O que cerca o conteúdo: o fundo que acende de leve perto do ponteiro, o botão de voltar ao topo e o
// de compartilhar, no rodapé. Nada aqui é necessário para ler o site.
import { $, $$, el, icon } from '../core/dom.js';
import { addressOf } from '../core/share.js';
import { destination, whereOf } from '../data/destinos.js';
import { project } from '../data/projetos.js';
import { PERSON } from '../data/pessoa.js';

/** Lado do círculo de luz do fundo, em px. */
const GLOW = 420;

/** Os ícones apagados do fundo ganham a cor de destaque em volta do mouse. Só existe com mouse e com animação ligada. */
export function initGlow({ motion }) {
  const base = $('.watermark');
  if (!base || !matchMedia('(hover: hover) and (pointer: fine)').matches) return null;
  const inner = el('i'), glow = el('div', { class: 'watermark__glow', 'aria-hidden': 'true' }, inner);
  base.append(glow);
  let waiting = false, x = 0, y = 0;
  const move = () => {
    waiting = false;
    if (motion.calm) return;
    const r = base.getBoundingClientRect(), left = x - r.left - GLOW / 2, top = y - r.top - GLOW / 2;   // o fundo anda com a rolagem
    glow.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    inner.style.transform = `translate3d(${-left}px, ${-top}px, 0)`;   // a estampa fica parada; quem anda é a janela
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || motion.calm) return;
    x = e.clientX;
    y = e.clientY;
    glow.classList.add('is-on');
    if (!waiting) { waiting = true; requestAnimationFrame(move); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('is-on'));
  return { glow };
}

/** Voltar ao topo: só aparece quando a pessoa já desceu e começa a subir, que é quando ela quer isso. */
export function initTop({ bus, nav }) {
  const button = el('button', { class: 'round totop', type: 'button', 'aria-label': 'Voltar ao topo', hidden: true, on: { click: () => nav.go('topo') } }, icon('topo'));
  document.body.append(button);
  let last = scrollY, up = 0;
  addEventListener('scroll', () => {
    const y = scrollY, by = y - last;
    last = y;
    up = by < 0 ? Math.min(up - by, 400) : Math.max(up - by, 0);
    const deep = y > innerHeight * 1.6;
    if (deep && up > 160) button.hidden = false;
    else if (!deep || up === 0) button.hidden = document.activeElement !== button;   // nunca some com o foco dentro
  }, { passive: true });
  bus.on('nav:end', () => { up = 0; button.hidden = true; });
  return button;
}

/** O que compartilhar de cada parte: nome, título da mensagem e endereço que volta para o mesmo lugar. */
export function sharing(id, page = 'inicio') {
  const one = project(id), d = destination(id);
  const file = page === 'projetos' || (one && !d) ? 'projetos.html' : page === 'experiencias' ? 'experiencias.html' : 'index.html';
  const name = one?.name ?? whereOf(id);
  const hash = page === 'projetos' && !one ? '' : id === 'inicio' || id === 'todas-experiencias' ? '' : id;
  return { name: id === 'inicio' || !name ? 'este site' : name, title: one ? `${one.name}, projeto de ${PERSON.name}` : id === 'inicio' || !name ? `Portfólio de ${PERSON.name}` : `${name}, no portfólio de ${PERSON.name}`, url: addressOf(file, hash) };
}

/** Compartilhar o site: um botão no rodapé. Uma parte ou um projeto se compartilha pelo menu, pela busca e no fim da apresentação. */
export function initShare({ menu }) {
  for (const b of $$('[data-share="site"]')) { b.hidden = false; b.addEventListener('click', () => menu.open(sharing('inicio'), b)); }
}
