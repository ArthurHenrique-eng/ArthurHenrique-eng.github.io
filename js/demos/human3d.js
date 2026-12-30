// Demonstração do Human3D: isolar uma estrutura e ler a ficha, como no site, em cima de uma captura real do
// esqueleto. É uma imagem com recorte, não o modelo 3D: nada pesado é baixado. A ficha é um exemplo curto.
import { $$, el, icon } from '../core/dom.js';

/** Partes do esqueleto: retângulos em % da imagem [x0, y0, x1, y1] e uma ficha de exemplo. */
export const ZONES = [
  { id: 'cranio', name: 'Crânio', boxes: [[34.5, 0, 60, 12.8]], text: 'São 22 ossos, sem contar os do ouvido: 8 em volta do encéfalo e 14 na face.' },
  { id: 'coluna', name: 'Coluna', boxes: [[42, 12, 52.4, 43.4]], text: 'Costuma ter 33 vértebras: 7 no pescoço, 12 no tórax, 5 na lombar e as que se unem no sacro e no cóccix.' },
  { id: 'costelas', name: 'Caixa torácica', boxes: [[28, 17.6, 68.4, 36.8]], text: 'Doze pares de costelas e o esterno formam a grade que protege o coração e os pulmões.' },
  { id: 'umero', name: 'Úmero', boxes: [[12, 17.4, 29.5, 35.4], [66.8, 17.4, 81.5, 35.4]], text: 'O osso do braço, do ombro ao cotovelo. É um de cada lado.' },
  { id: 'antebraco', name: 'Rádio e ulna', boxes: [[7.5, 34.2, 20, 48], [73.6, 34.2, 89, 48]], text: 'Dois ossos lado a lado. Quando a mão vira, o rádio cruza por cima da ulna.' },
  { id: 'mao', name: 'Mão', boxes: [[2.4, 47.4, 16.4, 57.8], [80.4, 47.4, 97, 57.8]], text: 'Cada mão tem 27 ossos: 8 no carpo, 5 no metacarpo e 14 falanges.' },
  { id: 'pelve', name: 'Pelve', boxes: [[26.8, 38.8, 69.6, 51.2]], text: 'Liga a coluna às pernas e recebe o peso do tronco. O sacro fica no meio, atrás.' },
  { id: 'femur', name: 'Fêmur', boxes: [[25.4, 46.2, 44, 72], [51, 46.2, 69, 72]], text: 'O osso mais longo do corpo. Vai do quadril ao joelho.' },
  { id: 'perna', name: 'Tíbia e fíbula', boxes: [[29.4, 71.4, 44, 94], [52.4, 71.4, 64.4, 94]], text: 'A tíbia sustenta o peso. A fíbula, mais fina, fica do lado de fora.' },
  { id: 'pe', name: 'Pé', boxes: [[26, 92, 41.6, 99.4], [51.8, 92, 75.8, 99.4]], text: 'Cada pé tem 26 ossos: 7 no tarso, 5 no metatarso e 14 falanges.' },
];

/** Um polígono só para um ou dois retângulos: os dois se ligam por uma linha sem largura. */
export function clip(boxes) {
  const points = boxes.flatMap(([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]);
  if (boxes.length > 1) points.push([boxes[0][0], boxes[0][1]]);
  return `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(', ')})`;
}

const RATIO = 1751 / 677;
/** Centro e aproximação para a parte caber na janela, sem perder a noção de onde ela fica no corpo. */
export function frame(boxes) {
  const x0 = Math.min(...boxes.map((b) => b[0])), y0 = Math.min(...boxes.map((b) => b[1])), x1 = Math.max(...boxes.map((b) => b[2])), y1 = Math.max(...boxes.map((b) => b[3]));
  const w = (x1 - x0) / RATIO, h = y1 - y0;                            // as duas medidas na mesma régua: % da altura
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, scale: Math.min(3.2, Math.max(1.35, 62 / Math.max(w * 1.15, h))) };
}

const SRC = 'assets/img/optimized/human3d-esqueleto.webp';
/** Até onde, em pixels, um toque fora ainda vale para a parte mais próxima. */
const REACH = 56;

export function mount(root, { audio, arthx, animation }) {
  const image = () => el('img', { src: SRC, width: 677, height: 1751, alt: '', loading: 'lazy', decoding: 'async', draggable: false });
  const lit = el('div', { class: 'bones__lit', hidden: true }, image());
  const hits = ZONES.map((z) => z.boxes.map((b) => {
    const spot = el('i', { class: 'bones__spot', 'data-zone': z.id });
    Object.assign(spot.style, { left: `${b[0]}%`, top: `${b[1]}%`, width: `${b[2] - b[0]}%`, height: `${b[3] - b[1]}%` });
    return spot;
  })).flat();
  const plane = el('div', { class: 'bones__plane' }, el('div', { class: 'bones__base' }, image()), lit, hits);
  // O dedo é maior que um osso: o toque vale para a parte mais próxima. Por teclado e leitor de tela, os nomes ao lado fazem o mesmo.
  const nearest = ({ clientX: x, clientY: y }) => {
    let id = null, least = REACH;
    for (const h of hits) {
      const r = h.getBoundingClientRect(), far = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (far < least) { least = far; id = h.dataset.zone; }
    }
    return id;
  };
  const near = (id) => { for (const h of hits) h.classList.toggle('is-near', h.dataset.zone === id); };
  const view = el('div', { class: 'bones__view', 'aria-hidden': 'true', on: {
    click: (e) => { const id = nearest(e); if (id) pick(id); },
    pointermove: (e) => { if (e.pointerType === 'mouse') near(nearest(e)); },
    pointerleave: () => near(null),
  } }, plane);
  const name = el('h4'), text = el('p'), tag = el('p', { class: 'bones__tag' });
  const alone = el('button', { class: 'btn btn--quiet btn--small', type: 'button', 'aria-pressed': 'false', disabled: true, on: { click: () => isolate(!root.hasAttribute('data-alone')) } }, icon('isolar'), 'Isolar');
  const whole = el('button', { class: 'btn btn--quiet btn--small', type: 'button', disabled: true, on: { click: () => pick(null) } }, icon('corpo'), 'Corpo inteiro');
  const set = el('fieldset', { class: 'bones__picks' }, el('legend', { class: 'sr' }, 'Parte do esqueleto'), ZONES.map((z) => el('label', { class: 'bones__pick', 'data-zone': z.id }, el('input', { type: 'radio', name: 'estrutura', value: z.id, on: { change: () => pick(z.id) } }), el('span', {}, z.name))));
  const inputs = $$('input', set);
  let now = null;

  function pick(id) {
    const z = ZONES.find((one) => one.id === id) ?? null;
    if ((z?.id ?? null) === now) return;
    now = z?.id ?? null;
    for (const i of inputs) i.checked = i.value === now;
    for (const h of hits) h.classList.toggle('is-on', h.dataset.zone === now);
    root.toggleAttribute('data-picked', !!z);
    lit.hidden = !z;
    alone.disabled = whole.disabled = !z;
    if (z) {
      const f = frame(z.boxes);
      lit.style.clipPath = clip(z.boxes);
      plane.style.transform = `translate(${(50 - f.x) * f.scale}%, ${(50 - f.y) * f.scale}%) scale(${f.scale})`;
      name.textContent = z.name;
      text.textContent = z.text;
      tag.textContent = 'Ficha de exemplo. No Human3D, cada ficha mostra a fonte.';
      arthx.glance?.(lit, 1.4);
      animation.play('concordar');
    } else {
      plane.style.transform = '';
      isolate(false, true);
      name.textContent = 'Escolha uma parte';
      text.textContent = 'Toque no esqueleto ou em um dos nomes. A parte acende, a imagem se aproxima e a ficha aparece aqui.';
      tag.textContent = 'Demonstração sobre uma captura do sistema. O modelo em 3D está no site.';
    }
    audio.play('toque');
  }
  function isolate(on, quiet) {
    root.toggleAttribute('data-alone', on);
    alone.setAttribute('aria-pressed', String(on));
    if (!quiet) audio.play(on ? 'ligar' : 'fechar');
  }
  for (const label of $$('.bones__pick', set)) {
    label.addEventListener('pointerenter', () => near(label.dataset.zone));
    label.addEventListener('pointerleave', () => near(null));
  }
  root.classList.add('bones');
  root.append(
    view,
    el('div', { class: 'bones__side' }, el('div', { class: 'bones__sheet', role: 'status' }, name, text, tag), el('div', { class: 'acts bones__acts' }, alone, whole), set));
  now = undefined;
  pick(null);
  return { pick, isolate, get picked() { return now; } };
}
