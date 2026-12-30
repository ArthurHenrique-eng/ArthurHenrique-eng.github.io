// Demonstração do ChurrasPlan: uma conta pequena com as mesmas regras do sistema (as do repositório público):
// 400 g de carne por adulto e 200 g por criança; 750 ml de água e 500 ml de refrigerante por pessoa; carvão
// igual à metade do peso da carne; 500 g de gelo por pessoa; cerveja, 450 ml por adulto a cada hora.
import { el, icon } from '../core/dom.js';
import { choices } from '../ui/fields.js';

export const HOURS = 4;
export const LIMIT = 500;
export const PACES = [
  { id: 'leve', label: 'Comem pouco', factor: 0.85 },
  { id: 'normal', label: 'Normal', factor: 1 },
  { id: 'alto', label: 'Comem bem', factor: 1.2 },
];
const PACK = { water: 1.5, soda: 2, coal: 3, ice: 5 };

const whole = (n) => Math.max(0, Math.floor(Number(n)) || 0);
/** As quantidades para uma turma. O ritmo mexe em carne e bebida; o carvão acompanha a carne; o gelo, não. */
export function estimate({ adults, kids, pace = 'normal', beer = false }) {
  const a = Math.min(whole(adults), LIMIT), k = Math.min(whole(kids), LIMIT - a), people = a + k;
  const factor = PACES.find((p) => p.id === pace)?.factor ?? 1;
  const meat = (a * 0.4 + k * 0.2) * factor, water = people * 0.75 * factor, soda = people * 0.5 * factor;
  return { people, adults: a, kids: k, meat, water, soda, drink: water + soda, beer: beer ? a * 0.45 * HOURS * factor : 0, coal: meat * 0.5, ice: people * 0.5 };
}
/** Quantas embalagens comprar: sempre para cima. */
export const packs = (amount, size) => Math.max(0, Math.ceil(amount / size - 1e-9));

const show = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const DRAWN = 48;

export function mount(root, { audio, motion, animation, arthx }) {
  const state = { adults: 12, kids: 2, pace: 'normal', beer: false };
  const crowd = el('div', { class: 'grill__crowd', 'aria-hidden': 'true' }), more = el('span', { class: 'grill__more' });
  const status = el('p', { class: 'sr', role: 'status' });
  const counter = (key, label, max) => {
    const input = el('input', { type: 'number', inputMode: 'numeric', min: 0, max, value: state[key], id: `churras-${key}`, on: { input: () => set(key, input.value, true), blur: () => { input.value = state[key]; } } });
    const by = (n) => { set(key, state[key] + n); input.value = state[key]; };
    return { input, node: el('div', { class: 'stepper' }, el('label', { htmlFor: input.id }, label), el('div', { class: 'stepper__row' },
      el('button', { type: 'button', 'aria-label': `Tirar um: ${label.toLowerCase()}`, on: { click: () => by(-1) } }, icon('menos')), input,
      el('button', { type: 'button', 'aria-label': `Pôr mais um: ${label.toLowerCase()}`, on: { click: () => by(1) } }, icon('mais')))) };
  };
  const adults = counter('adults', 'Adultos', 200), kids = counter('kids', 'Crianças', 100);
  const pace = choices('Apetite', PACES, { value: state.pace, onPick: (id) => { state.pace = id; audio.play('toque'); draw(true); } });
  const beer = el('label', { class: 'grill__beer' }, el('input', { type: 'checkbox', on: { change: (e) => { state.beer = e.target.checked; audio.play('toque'); draw(true); } } }), el('span', {}, 'Com cerveja'));
  const rows = Object.fromEntries([['meat', 'carne', 'Carne', 'kg'], ['drink', 'bebida', 'Água e refrigerante', 'L'], ['beer', 'bebida', 'Cerveja', 'L'], ['coal', 'brasa', 'Carvão', 'kg'], ['ice', 'gelo', 'Gelo', 'kg']].map(([key, glyph, name, unit]) => {
    const amount = el('b'), pack = el('small');
    return [key, { amount, pack, unit, now: 0, node: el('li', { 'data-item': key }, icon(glyph), el('span', {}, name), amount, pack) }];
  }));

  function set(key, value, typed) {
    const max = key === 'adults' ? 200 : 100, next = Math.min(max, whole(value));
    if (next === state[key]) return;
    const way = Math.sign(next - state[key]);
    state[key] = next;
    if (!typed) audio.play('toque');
    draw(true);
    react(way);
  }
  function draw(moving) {
    const e = estimate(state);
    const bags = (key, size) => { const n = packs(e[key], PACK[key]); return n ? `${n} ${n > 1 ? 'sacos' : 'saco'} de ${size}` : ''; };
    const packed = { drink: e.people ? `${packs(e.water, PACK.water)} de 1,5 L e ${packs(e.soda, PACK.soda)} de 2 L` : '', coal: bags('coal', '3 kg'), ice: bags('ice', '5 kg') };
    for (const [key, row] of Object.entries(rows)) {
      row.node.hidden = key === 'beer' && !state.beer;
      row.pack.textContent = packed[key] ?? '';
      if (moving && !motion.calm) {
        const from = { v: row.now };
        row.tween?.kill();
        row.tween = motion.gsap.to(from, { v: e[key], duration: 0.4, ease: 'power2.out', onUpdate: () => { row.now = from.v; row.amount.textContent = `${show(from.v)} ${row.unit}`; } });
      } else { row.now = e[key]; row.amount.textContent = `${show(e[key])} ${row.unit}`; }
    }
    // cada convidado é uma bola; criança é uma bola menor
    const people = [...Array(e.adults).fill('a'), ...Array(e.kids).fill('k')], shown = people.length > DRAWN ? people.slice(0, DRAWN) : people;
    if (people.length > DRAWN && e.kids) for (let i = 1; i <= Math.min(e.kids, 8); i++) shown[DRAWN - i] = 'k';
    while (crowd.children.length > shown.length) crowd.lastChild.remove();
    shown.forEach((kind, i) => { const ball = crowd.children[i] ?? crowd.appendChild(el('i', { class: moving && !motion.calm ? 'is-new' : '' })); ball.toggleAttribute('data-kid', kind === 'k'); });
    more.textContent = people.length > DRAWN ? `e mais ${people.length - DRAWN}` : '';
    clearTimeout(draw.said);
    draw.said = setTimeout(() => { status.textContent = moving ? `Para ${e.people} ${e.people === 1 ? 'pessoa' : 'pessoas'}: ${show(e.meat)} quilos de carne, ${show(e.drink)} litros de bebida, ${show(e.coal)} quilos de carvão e ${show(e.ice)} quilos de gelo.` : ''; }, 700);
  }
  let spoke = 0;
  function react(way) {
    const { people } = estimate(state), now = performance.now();
    if (now - spoke < 5000) { arthx.actor.kick?.(0.04); return; }
    const line = people === 0 ? 'Ninguém? Então sobra tudo para mim.' : people >= 100 ? 'Isso já é festa de rua.' : people >= 40 ? 'Vai precisar de outra churrasqueira.' : way > 0 ? 'Mais um prato na mesa.' : 'Menos um. Alguém desistiu da farofa.';
    spoke = now;
    arthx.say(line, 3.2);
    animation.play(people >= 40 || !people ? 'surpresa' : 'feliz');
  }

  root.classList.add('grill');
  root.append(
    el('div', { class: 'grill__form' }, adults.node, kids.node, pace, beer),
    el('div', { class: 'grill__out' }, el('div', { class: 'grill__people' }, crowd, more), el('ul', { class: 'grill__list' }, Object.values(rows).map((r) => r.node))),
    el('p', { class: 'demo__note' }, 'Conta simplificada de um almoço de quatro horas, com as regras do ChurrasPlan. O sistema também estima custo, divide a conta e gera a lista.'), status);
  draw(false);
  return { set(part) { for (const [k, v] of Object.entries(part)) if (k in state) state[k] = v; adults.input.value = state.adults; kids.input.value = state.kids; draw(false); }, get state() { return { ...state }; } };
}
