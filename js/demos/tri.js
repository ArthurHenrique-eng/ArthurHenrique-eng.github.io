// Demonstração do ENEM TRI: uma questão feita para este site, correção na hora e uma régua que mostra a ideia
// da TRI. O cálculo usa o modelo de três parâmetros com valores ilustrativos e nunca mostra uma "nota".
import { el, icon } from '../core/dom.js';

export const QUESTION = 'Uma bola perde 20% da altura a cada quique. Solta de 1 metro, que altura ela alcança depois do segundo quique?';
export const OPTIONS = [
  { id: 'A', value: 40, why: 'Aqui saiu 60% da altura. São dois quiques de 20%, e o segundo já parte de 80 cm.' },
  { id: 'B', value: 60, why: 'Este é o tropeço clássico: somar 20% com 20%. O segundo quique perde 20% de 80 cm, não de 1 metro.' },
  { id: 'C', value: 64, right: true, why: 'Isso. O primeiro quique leva a 80 cm. O segundo perde 20% de 80 cm: sobram 64 cm.' },
  { id: 'D', value: 80, why: 'Esta é a altura depois do primeiro quique. Ainda falta o segundo.' },
  { id: 'E', value: 96, why: 'Aqui os 20% viraram 2%. Vinte por cento de 1 metro são 20 cm.' },
];

/** Cinco itens ilustrativos, do mais fácil ao mais difícil: `b` é a dificuldade na escala da habilidade. */
export const ITEMS = [-1.6, -0.8, 0, 0.8, 1.6].map((b) => ({ a: 1.3, b, c: 0.2 }));
const chance = (theta, { a, b, c }) => c + (1 - c) / (1 + Math.exp(-1.7 * a * (theta - b)));

/** Habilidade estimada (média a posteriori, com a população centrada em zero). Não é uma nota. */
export function ability(answers) {
  let top = 0, sum = 0;
  for (let theta = -4; theta <= 4.0001; theta += 0.05) {
    const like = ITEMS.reduce((p, item, i) => p * (answers[i] ? chance(theta, item) : 1 - chance(theta, item)), Math.exp(-theta * theta / 2));
    top += theta * like;
    sum += like;
  }
  return top / sum;
}
/** O mesmo número de acertos, todos nos itens mais fáceis. */
export const easiest = (n) => ITEMS.map((_, i) => i < n);

const LOW = ability(easiest(0)), HIGH = ability(easiest(5));
const place = (answers) => (ability(answers) - LOW) / (HIGH - LOW);

export function mount(root, { audio, motion, animation, arthx }) {
  const stage = el('div', { class: 'exam__stage' }), status = el('p', { class: 'sr', role: 'status' });
  let answers = [false, true, true, false, true];

  function question() {
    const why = el('p', { class: 'exam__why', hidden: true }), next = el('button', { class: 'btn btn--small', type: 'button', hidden: true, on: { click: () => ruler(true) } }, 'Ver como a TRI estima', icon('right'));
    const list = el('div', { class: 'exam__options', role: 'group', 'aria-label': 'Cartão-resposta' }, OPTIONS.map((o) => el('button', { class: 'exam__option', type: 'button', 'data-option': o.id, on: { click: (e) => mark(o, e.currentTarget) } }, el('span', { class: 'exam__bubble', 'aria-hidden': 'true' }, o.id), el('span', {}, el('span', { class: 'sr' }, `Alternativa ${o.id}: `), `${o.value} cm`))));
    const mark = (o, button) => {
      if (button.getAttribute('aria-disabled')) return;
      for (const b of list.children) { b.removeAttribute('data-picked'); if (b.dataset.option === 'C' && o.right) b.setAttribute('data-right', ''); }
      button.setAttribute('data-picked', '');
      button.setAttribute(o.right ? 'data-right' : 'data-wrong', '');
      why.textContent = o.why;
      why.hidden = false;
      why.toggleAttribute('data-right', !!o.right);
      status.textContent = `${o.right ? 'Resposta certa.' : 'Ainda não.'} ${o.why}`;
      audio.play(o.right ? 'feliz' : 'fechar');
      animation.play(o.right ? 'comemorar' : 'negar');
      arthx.say(o.right ? 'Certo! Dez para você e dez para a bola.' : 'Quase. Leia o porquê e tente outra.', 3.4);
      if (o.right) { for (const b of list.children) b.setAttribute('aria-disabled', 'true'); next.hidden = false; }
      if (!motion.calm) motion.gsap.fromTo(why, { y: 12, scaleY: 0.9 }, { y: 0, scaleY: 1, duration: 0.5, ease: 'arthx', transformOrigin: '50% 0', clearProps: 'transform' });
    };
    const skip = el('button', { class: 'btn btn--quiet btn--small', type: 'button', on: { click: () => ruler(true) } }, 'Pular para a régua');
    stage.replaceChildren(el('p', { class: 'exam__tag' }, 'Questão de exemplo, criada para esta página'), el('p', { class: 'exam__text' }, QUESTION), list, why, el('div', { class: 'acts' }, next, skip));
    list.addEventListener('click', () => { skip.hidden = !next.hidden; });
  }

  function ruler(focus) {
    const mine = el('i', { class: 'exam__pin' }), other = el('i', { class: 'exam__pin exam__pin--ghost' }), said = el('p', { class: 'exam__why', role: 'status' }), title = el('h4', { tabIndex: -1 }, 'Mesmos acertos, estimativas diferentes');
    const strip = el('div', { class: 'exam__strip', role: 'group', 'aria-label': 'Itens, do mais fácil ao mais difícil' }, ITEMS.map((_, i) => el('button', { type: 'button', 'aria-pressed': String(answers[i]), 'aria-label': `Item ${i + 1}, ${['muito fácil', 'fácil', 'médio', 'difícil', 'muito difícil'][i]}`, on: { click: () => { answers = answers.with ? answers.with(i, !answers[i]) : answers.map((v, k) => (k === i ? !v : v)); audio.play('toque'); draw(); } } }, icon('ok'))));
    const draw = () => {
      const n = answers.filter(Boolean).length, mineAt = place(answers), otherAt = place(easiest(n)), gap = otherAt - mineAt;
      [...strip.children].forEach((b, i) => b.setAttribute('aria-pressed', String(answers[i])));
      mine.style.setProperty('--at', mineAt.toFixed(4));
      other.style.setProperty('--at', otherAt.toFixed(4));
      other.hidden = gap < 0.01;
      said.textContent = `${n} ${n === 1 ? 'acerto' : 'acertos'}. ${n === 0 || n === 5 ? 'Nos extremos só existe um padrão possível. Marque de um a quatro itens.' : gap < 0.01 ? 'Padrão coerente: quem acerta o difícil costuma acertar o fácil também. A estimativa é a maior possível para esse número de acertos.' : 'Errar o fácil e acertar o difícil parece chute, então a estimativa cai. O marcador vazado mostra o mesmo número de acertos começando pelos fáceis.'}`;
    };
    stage.replaceChildren(title, el('p', { class: 'exam__text' }, 'Ligue e desligue os acertos. Do mais fácil, à esquerda, ao mais difícil, à direita.'), strip,
      el('div', { class: 'exam__ruler' }, el('span', { class: 'exam__line' }, other, mine), el('small', {}, 'menor'), el('small', {}, 'estimativa'), el('small', {}, 'maior')), said,
      el('div', { class: 'acts' }, el('button', { class: 'btn btn--quiet btn--small', type: 'button', on: { click: () => { question(); stage.querySelector('button')?.focus({ preventScroll: true }); } } }, icon('left'), 'Voltar à questão')));
    draw();
    if (focus) title.focus({ preventScroll: true });
    if (focus) arthx.say('Não é quanto você acertou. É o que você acertou.', 4);
  }

  root.classList.add('exam');
  root.append(stage, el('p', { class: 'demo__note' }, 'Demonstração com itens ilustrativos. Não é uma nota: resultado oficial, só o do INEP. No sistema, as provas são as oficiais.'), status);
  question();
  return { question, ruler, get answers() { return [...answers]; } };
}
