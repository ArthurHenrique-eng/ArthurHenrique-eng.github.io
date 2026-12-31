export const $ = (q, root = document) => root.querySelector(q);
export const $$ = (q, root = document) => [...root.querySelectorAll(q)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Cria um elemento. Texto entra sempre como texto, nunca como HTML. */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'on') for (const [type, fn] of Object.entries(v)) node.addEventListener(type, fn);
    else if (k in node && k !== 'list' && !k.startsWith('aria')) node[k] = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  node.append(...children.flat().filter(c => c !== null && c !== undefined && c !== false));
  return node;
}

/** Todos os ícones vêm de um arquivo só. A versão é a mesma deste módulo. */
export const SPRITE = `assets/icons/sprite.svg${new URL(import.meta.url).search}`;
export const icon = name => svg('svg', { class: 'ic', 'aria-hidden': 'true' }, svg('use', { href: `${SPRITE}#i-${name}` }));

/** O mesmo que el(), para elementos SVG. */
export function svg(tag, attributes = {}, ...children) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attributes)) node.setAttribute(k, v);
  node.append(...children);
  return node;
}

let toastTimer, sayTimer;
/** Aviso no pé da tela. O texto sai e volta para o leitor de tela falar de novo mesmo quando a frase é a mesma. */
export function toast(message) {
  const box = $('#aviso');
  if (!box) return;
  box.replaceChildren();
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => { box.append(el('span', {}, message)); box.classList.add('is-on'); }, 30);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('is-on'), 4000);
}

/** Abre o que estiver recolhido em volta de um elemento, e ele mesmo se for recolhível. */
export function reveal(node) { for (let d = node?.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true; }

/** Texto para busca: sem acento, sem maiúscula. */
export const fold = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

// ------------------------------------------------------ o lugar da pessoa
/** A pessoa já desceu a página? Fica anotado, porque perguntar a rolagem a cada sistema que sobe obrigaria o navegador a refazer a página inteira. */
let away = globalThis.scrollY > 1;
globalThis.document?.addEventListener('scroll', () => { away = scrollY > 1; }, { passive: true });

const sticks = (node) => /sticky|fixed/.test(getComputedStyle(node).position);
/** Os filhos que ocupam lugar na página. O Arthx e o que é só desenho não contam: mudam de lugar sozinhos. */
const boxes = (node) => [...node.children].flatMap((n) => {
  if (n.matches('.stage, dialog, [aria-hidden="true"]')) return [];
  if (n.getClientRects().length) return n;
  return getComputedStyle(n).display === 'contents' ? boxes(n) : [];
});
/** O elemento mais fundo num ponto da janela, mesmo com um diálogo na frente. Medir custa bem menos do que perguntar ao navegador o que está ali. */
function deepest(x, y) {
  const under = (list) => list.filter((n) => {
    const r = n.getBoundingClientRect();
    return r.left <= x && r.right >= x && r.top <= y && r.bottom >= y;
  }).pop();                                                       // num monte de cartões, o de cima é o último
  let node = null;
  for (let next = under($$('main, footer')); next; next = under(boxes(next))) node = next;
  return node;
}
/** O que a pessoa está olhando: um elemento pequeno perto do meio da janela. O que gruda na tela só serve se não houver outro. */
export function landmark() {
  const found = [];
  for (const [x, y] of [[0.5, 0.5], [0.7, 0.5], [0.3, 0.5], [0.5, 0.42], [0.5, 0.58], [0.5, 0.3], [0.5, 0.7]]) {
    const node = deepest(innerWidth * x, innerHeight * y);
    if (!node) continue;
    let stuck = false;
    for (let n = node; n && !stuck; n = n.parentElement) stuck = sticks(n);
    const rank = (stuck ? 2 : 0) + (node.getBoundingClientRect().height > innerHeight * 0.6 ? 1 : 0);
    found.push({ node, rank });
    if (!rank) break;                                             // do meio para fora: o primeiro que serve basta
  }
  return found.sort((a, b) => a.rank - b.rank)[0]?.node ?? null;
}

/** Onde a pessoa está, de um jeito que vale depois de recarregar: os blocos com nome em volta do que ela olha, do menor para o maior, e a altura de cada um na janela. */
export function whereAt() {
  let named = [];
  for (let n = landmark(); n && n !== document.body; n = n.parentElement) {
    if (sticks(n)) named = [];                                    // dentro do que gruda, a altura na janela não diz em que ponto da página se está
    else if (n.id || n.dataset.host) named.push([n.id ? `#${CSS.escape(n.id)}` : `[data-host="${n.dataset.host}"]`, Math.round(n.getBoundingClientRect().top)]);
  }
  return named;
}

/**
 * Faz uma mudança que pode mexer na altura da página sem tirar a pessoa do lugar: o que ela está olhando continua
 * no mesmo ponto da tela. Se aquilo deixou de existir, vale o ponto equivalente do que ficou em volta.
 * Nem todo navegador segura a rolagem sozinho, e o que segura às vezes escolhe a referência errada.
 */
export function inPlace(change) {
  const seen = away ? landmark() : null;
  if (!seen) return change();
  const at = seen.getBoundingClientRect().top, around = [];
  for (let n = seen; n && n !== document.body; n = n.parentElement) { const r = n.getBoundingClientRect(); around.push([n, r.height ? (at - r.top) / r.height : 0]); }
  const made = change();
  const [kept, part] = around.find(([n]) => n.isConnected && n.getClientRects().length) ?? [];
  if (kept) {
    const r = kept.getBoundingClientRect(), moved = r.top + r.height * part - at;
    if (Math.abs(moved) > 1) scrollBy({ top: moved, behavior: 'instant' });
  }
  return made;
}

/** Abre um diálogo modal, trava a rolagem e devolve o foco ao fechar. */
export function modal(dialog, { onClose } = {}) {
  let back = null;
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('modal-open');
    const target = back;
    back = null;
    try { onClose?.(); } finally { if (target?.isConnected && target.getClientRects().length) target.focus({ preventScroll: true }); }
  });
  return {
    open(from = document.activeElement) {
      back = from;
      document.documentElement.classList.add('modal-open');
      dialog.showModal();
    },
    /** Fecha sem devolver o foco, para quando a pessoa vai a outro lugar. */
    leave() { back = null; if (dialog.open) dialog.close(); },
  };
}
