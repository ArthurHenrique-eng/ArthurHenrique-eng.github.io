// Abertura: os dois caminhos do visitante, o nome que cede sob o mouse e a entrada do Arthx.
import { $, $$, el, icon, inPlace, reveal } from '../core/dom.js';
import { hrefFor, destination } from '../data/destinos.js';
import { DEFAULT_ACTS, PATHS } from '../data/caminhos.js';
import { NAME, PATH, PATH_OFF } from '../data/falas.js';

/** Escolher um caminho troca as chamadas e a roupa do Arthx. Escolher de novo desfaz. Nada some da página. */
export function initPaths({ bus, visit, audio, motion, arthx, onPath }) {
  const box = $('#caminhos'), acts = $('#chamadas');
  if (!box) return null;
  const buttons = $$('.paths__one', box).map((a) => {
    const id = a.dataset.choose, b = el('button', { class: 'paths__one', type: 'button', 'data-choose': id, 'aria-pressed': 'false', on: { click: () => { audio.play('toque'); visit.choose(visit.path === id ? null : id); } } }, el('span', {}, a.textContent));
    a.replaceWith(b);
    return b;
  });
  const near = (id) => { if (id) box.dataset.near = id; else delete box.dataset.near; };
  for (const b of buttons) {
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; near(b.dataset.choose); arthx.lookAt(b); arthx.actor.kick(0.05); });
    b.addEventListener('pointerleave', () => { near(null); arthx.actor.release(); });
    b.addEventListener('focus', () => near(b.dataset.choose));
    b.addEventListener('blur', () => near(null));
  }
  const status = el('p', { class: 'sr', role: 'status' });
  box.after(status);

  const link = (one) => el('a', { class: 'quiet-link', href: one.url ?? hrefFor(destination(one.go)), 'data-go': one.go, target: one.url && !one.url.startsWith('mailto:') ? '_blank' : null, rel: one.url ? 'noopener noreferrer' : null }, one.label, one.url ? icon('out') : null);
  const draw = () => {
    const { path } = visit;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.choose === path));
    if (path) box.dataset.on = path; else delete box.dataset.on;
    acts?.replaceChildren(...(path ? PATHS[path].acts : DEFAULT_ACTS).map(link));
    if (path === 'recrutador') reveal($('#resumo'));                // para quem recruta, o resumo já vem aberto
  };
  inPlace(draw);
  bus.on('visit:path', ({ path }) => {
    draw();
    status.textContent = path ? `${PATHS[path].label}: ${PATHS[path].acts.map((a) => a.label).join(', ')}.` : 'Caminho desmarcado.';
    if (acts && !motion.calm) motion.gsap.fromTo(acts.children, { y: 10 }, { y: 0, duration: 0.5, ease: 'assenta', stagger: { each: 0.04, ease: 'power2.out' }, clearProps: 'transform' });
    onPath?.(path, path ? PATH[path] : PATH_OFF);
  });
  return { buttons };
}

/** O nome é de borracha: as letras sobem perto do mouse e voltam sozinhas. O leitor de tela continua lendo o nome inteiro. */
export function initName({ motion, arthx, busy }) {
  const title = $('#titulo');
  if (!title || !matchMedia('(hover: hover) and (pointer: fine)').matches) return null;
  const letters = $$('.hero__word', title).flatMap((word) => {
    const text = word.textContent, glyphs = [...text].map((c) => el('span', { class: 'hero__letter' }, c));
    word.replaceChildren(el('span', { class: 'sr' }, text), el('span', { 'aria-hidden': 'true' }, glyphs));
    return glyphs;
  });
  let spots = [], waiting = false, last = -Infinity, line = 0;
  const measure = () => { const s = scrollY; spots = letters.map((l) => { const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2 + s, r.width]; }); };
  const rest = () => { for (const l of letters) l.style.transform = ''; };
  title.addEventListener('pointerenter', () => {
    if (motion.calm) return;
    rest();
    measure();
    if (busy() || performance.now() - last < 9000) return;
    last = performance.now();
    arthx.say(NAME[line++ % NAME.length], 3.6);
  });
  title.addEventListener('pointermove', (e) => {
    if (motion.calm || waiting || !spots.length) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      letters.forEach((l, i) => {
        const [x, , w] = spots[i], k = Math.exp(-(((e.clientX - x) / (w * 1.15)) ** 2)), same = Math.abs(e.clientY + scrollY - spots[i][1]) < w * 2.2;
        l.style.transform = same && k > 0.02 ? `translateY(${(-9 * k).toFixed(2)}%) scale(${(1 - 0.05 * k).toFixed(3)}, ${(1 + 0.12 * k).toFixed(3)})` : '';
      });
    });
  });
  title.addEventListener('pointerleave', rest);
  return { letters };
}

/**
 * Primeira visita: o Arthx já está lá, pequeno, apertado entre o nome e o sobrenome. Ele cresce e abre espaço.
 * Não existe quadro vazio: a imagem dele vem no HTML e é a primeira coisa pintada.
 */
export function opening({ motion, arthx, audio, session, hint }) {
  const stage = arthx.stage, a = $('.hero__word--a'), b = $('.hero__word--b');
  if (!a || !b || scrollY > 40 || motion.calm || location.hash) return false;
  try { if (session.getItem('arthx-abertura')) return false; session.setItem('arthx-abertura', '1'); } catch { /* sem sessão: a abertura toca de novo */ }
  const { gsap } = motion, A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), column = B.top > A.bottom - 4;
  const push = (column ? B.top - A.bottom : B.left - A.right) * 0.34, axis = column ? 'y' : 'x';
  gsap.timeline({ onComplete: () => { if (!column) hint?.(); } })
    .set(stage, { scale: 0.42, transformOrigin: '50% 60%' })
    .set(a, { [axis]: push }, 0)
    .set(b, { [axis]: -push }, 0)
    .call(() => { arthx.actor.kick(-0.14); audio.play('pulo'); }, null, 0.16)
    .to(stage, { scale: 1, duration: 0.85, ease: 'arthx', clearProps: 'transform' }, 0.18)
    .to(a, { [axis]: 0, duration: 0.9, ease: 'arthx', clearProps: 'transform' }, 0.2)
    .to(b, { [axis]: 0, duration: 0.9, ease: 'arthx', clearProps: 'transform' }, 0.2);
  return true;
}

/** Leitura guiada do resumo: cada linha acende por alguns segundos, e a barra mostra quanto falta. */
export function initPitch({ audio, arthx, story }) {
  const button = $('#ler30'), rows = $$('.pitch__rows > div');
  if (!button || !rows.length) return null;
  const list = rows[0].parentElement, label = $('span', button), text = label.textContent;
  const words = rows.map((r) => r.textContent.split(/\s+/).length), total = words.reduce((s, n) => s + n, 0);
  const seconds = words.map((n) => 4 + (30 - 4 * rows.length) * (n / total));                       // linha maior fica acesa por mais tempo; juntas, somam 30
  const status = el('p', { class: 'sr', role: 'status' });
  button.after(status);
  let timer = null, at = -1;
  const stop = (done = false) => {
    clearTimeout(timer);
    timer = null;
    at = -1;
    list.classList.remove('is-reading');
    for (const r of rows) r.classList.remove('is-now', 'is-read');
    label.textContent = text;
    status.textContent = done ? 'Fim do resumo.' : '';
    arthx.actor.release();
  };
  const next = () => {
    rows[at]?.classList.replace('is-now', 'is-read');
    at++;
    if (at >= rows.length) { audio.play('feliz'); stop(true); return; }
    rows[at].style.setProperty('--turn', `${seconds[at].toFixed(2)}s`);
    rows[at].classList.add('is-now');
    story.look?.(rows[at], { seconds: Math.min(seconds[at], 2.4), now: true });
    timer = setTimeout(next, seconds[at] * 1000);
  };
  button.hidden = false;
  button.addEventListener('click', () => {
    audio.play('toque');
    if (timer) { stop(); return; }
    list.classList.add('is-reading');
    label.textContent = 'Parar a leitura';
    status.textContent = 'Leitura guiada iniciada. São seis linhas em trinta segundos.';
    next();
  });
  return { stop, seconds, get isOn() { return !!timer; } };
}
