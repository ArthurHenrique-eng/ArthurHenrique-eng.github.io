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

let toastTimer;
export function toast(message) {
  const box = $('#aviso');
  if (!box) return;
  box.textContent = message;
  box.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('is-on'), 4000);
}

/** Abre um diálogo modal, trava a rolagem e devolve o foco ao fechar. */
export function modal(dialog, { onClose } = {}) {
  let back = null;
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('modal-open');
    onClose?.();
    const target = back;
    back = null;
    if (target?.isConnected && target.getClientRects().length) target.focus({ preventScroll: true });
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
