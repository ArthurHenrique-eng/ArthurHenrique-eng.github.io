// IA no meu fluxo: as dez etapas viram uma linha com o Arthx pulando de estação em estação, e o prompt
// de exemplo vira um texto em que cada trecho conta para que serve. Sem JavaScript, tudo está na lista.
import { $, el, icon } from '../core/dom.js';
import { FLOW, PROMPT } from '../data/ia.js';

/** Abas com setas, Home e End. `onPick(at)` recebe a posição escolhida. */
function tabs(list, buttons, onPick) {
  const go = (at, focus) => {
    buttons.forEach((b, i) => { b.setAttribute('aria-selected', String(i === at)); b.tabIndex = i === at ? 0 : -1; });
    if (focus) buttons[at].focus({ preventScroll: true });
    onPick(at);
  };
  list.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const at = buttons.indexOf(document.activeElement), n = buttons.length;
    const to = { ArrowRight: (at + 1) % n, ArrowDown: (at + 1) % n, ArrowLeft: (at - 1 + n) % n, ArrowUp: (at - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (at < 0 || to === undefined) return;
    e.preventDefault();
    go(to, true);
  });
  buttons.forEach((b, i) => b.addEventListener('click', () => go(i, false)));
  return go;
}

export function initFlow({ audio, motion, arthx, onStep }) {
  const box = $('#fluxo');
  if (!box) return null;
  const perch = $('.perch--flow', box);
  const stations = FLOW.map((s, i) => el('button', { class: 'flow__stop', type: 'button', role: 'tab', id: `etapa-${s.id}`, 'aria-controls': 'etapaPainel', 'aria-selected': 'false', tabIndex: -1 },
    el('span', { class: 'flow__dot', 'aria-hidden': 'true' }), el('span', { class: 'flow__name' }, el('small', { 'aria-hidden': 'true' }, i + 1), s.title)));
  const fill = el('i'), track = el('div', { class: 'flow__track', role: 'tablist', 'aria-label': 'Etapas do fluxo com IA' }, el('span', { class: 'flow__rail', 'aria-hidden': 'true' }, fill), stations);
  const title = el('h3'), count = el('p', { class: 'flow__count' }), who = el('dl', { class: 'flow__who' });
  const back = el('button', { class: 'btn btn--quiet btn--small', type: 'button', on: { click: () => step(-1) } }, icon('left'), 'Etapa anterior');
  const next = el('button', { class: 'btn btn--small', type: 'button', on: { click: () => step(1) } }, 'Próxima etapa', icon('right'));
  const stage = el('div', { class: 'flow__stage', role: 'tabpanel', id: 'etapaPainel', tabIndex: 0 }, el('div', { class: 'flow__top' }, title, count), who, el('div', { class: 'acts' }, back, next));
  let at = -1;
  const line = (glyph, name, text, lock) => el('div', { class: lock ? 'is-lock' : null }, el('dt', {}, icon(glyph), name), el('dd', {}, text));
  const show = (to, quiet) => {
    if (to === at) return;
    const way = Math.sign(to - at) || 1, s = FLOW[to];
    at = to;
    stations.forEach((b, i) => b.toggleAttribute('data-done', i < to));
    fill.style.transform = `scaleX(${(to / (FLOW.length - 1)).toFixed(4)})`;
    stage.setAttribute('aria-labelledby', stations[to].id);
    title.textContent = s.title;
    count.textContent = `Etapa ${to + 1} de ${FLOW.length}`;
    who.replaceChildren(line('sobre', 'O que eu faço', s.me), line('robo', 'O que a IA faz', s.ai), line('trava', 'A trava', s.lock, true));
    back.disabled = to === 0;
    next.disabled = to === FLOW.length - 1;
    // o apoio do Arthx mora na estação escolhida: quem pula é ele, o apoio só diz onde
    const spot = $('.flow__perch', stations[to]) ?? stations[to].appendChild(el('span', { class: 'flow__perch perch', 'aria-hidden': 'true' }));
    arthx.moveHost?.('ia', spot);
    if (quiet) return;
    // Na tela estreita a linha rola: a etapa escolhida vem para o meio.
    const stop = stations[to];
    track.scrollTo({ left: stop.offsetLeft - (track.clientWidth - stop.offsetWidth) / 2, behavior: motion.calm ? 'auto' : 'smooth' });
    audio.play('toque');
    if (!motion.calm) motion.gsap.fromTo(who.children, { x: 36 * way, opacity: 0.35 }, { x: 0, opacity: 1, duration: 0.42, ease: 'assenta', stagger: 0.05, clearProps: 'all' });
    onStep?.(s, to);
  };
  const go = tabs(track, stations, (to) => show(to));
  const step = (way) => { const to = at + way; if (!FLOW[to]) return; go(to, false); if (document.activeElement?.disabled) (way > 0 ? back : next).focus({ preventScroll: true }); };
  box.classList.add('is-live');
  $('.flow__list', box).replaceWith(track, stage);
  perch?.remove();
  stations.forEach((b, i) => { b.setAttribute('aria-selected', String(!i)); b.tabIndex = i ? -1 : 0; });
  show(0, true);
  return { go: (to) => go(to, false), get at() { return at; } };
}

/** O prompt de exemplo como um texto só: escolher um trecho mostra o que ele faz. */
export function initPrompt({ audio, motion, onPick }) {
  const list = $('#prompt .prompt__parts');
  if (!list) return null;
  const why = el('div', { class: 'prompt__why', id: 'promptPorque', role: 'tabpanel', tabIndex: 0 }), name = el('h4'), text = el('p');
  why.append(name, text);
  const parts = PROMPT.parts.map((p) => el('button', { class: 'prompt__quote', type: 'button', role: 'tab', id: `trecho-${p.id}`, 'aria-controls': 'promptPorque' }, el('b', {}, p.name), el('span', {}, p.quote)));
  const paper = el('div', { class: 'prompt__paper', role: 'tablist', 'aria-label': 'Partes do prompt', 'aria-orientation': 'vertical' }, parts);
  let ready = false;
  const go = tabs(paper, parts, (at) => {
    const p = PROMPT.parts[at];
    why.setAttribute('aria-labelledby', parts[at].id);
    name.textContent = p.name;
    text.textContent = p.why;
    if (!ready) return;
    audio.play('toque');
    if (!motion.calm) motion.gsap.fromTo(why, { scaleY: 0.92, scaleX: 1.02 }, { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'arthx', transformOrigin: '50% 0', clearProps: 'transform' });
    onPick?.(p, parts[at]);
  });
  list.replaceWith(el('div', { class: 'prompt__live' }, paper, why));
  go(0, false);
  ready = true;
  return { go };
}
