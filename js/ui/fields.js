// Peças que se repetem nas listas do site: escolha única, campo de busca, resultado vazio e botão que confirma.
import { $, el, icon } from '../core/dom.js';

let made = 0;
/**
 * Escolha única com botões de rádio nativos: setas, foco e leitor de tela vêm prontos do navegador.
 * O conjunto é uma parada de Tab só, por maior que seja a lista.
 */
export function choices(legend, items, { value = '', onPick, hidden = false, name = `escolha-${++made}` }) {
  const box = el('fieldset', { class: 'choice' }, el('legend', { class: hidden ? 'sr' : 'choice__name' }, legend),
    el('div', { class: 'choice__row' }, items.map((item) => el('label', { class: 'choice__one' },
      el('input', { type: 'radio', name, value: item.id, checked: item.id === value, on: { change: () => onPick(item.id) } }),
      el('span', {}, item.icon ? icon(item.icon) : null, item.label, item.count === undefined ? null : el('small', {}, item.count))))));
  box.pick = (id) => { const input = $(`input[value="${id}"]`, box); if (input) input.checked = true; };
  return box;
}

/** Várias escolhas ao mesmo tempo, com caixas de seleção nativas. */
export function checks(legend, items, { value = [], onChange, name = `marca-${++made}` }) {
  const picked = new Set(value);
  return el('fieldset', { class: 'choice' }, el('legend', { class: 'choice__name' }, legend),
    el('div', { class: 'choice__row' }, items.map((item) => el('label', { class: 'choice__one choice__one--many' },
      el('input', { type: 'checkbox', name, value: item.id, checked: picked.has(item.id), on: { change: (e) => { if (e.target.checked) picked.add(item.id); else picked.delete(item.id); onChange([...picked]); } } }),
      el('span', {}, icon('ok'), item.label)))));
}

/** Campo de busca. O botão de apagar só aparece quando há o que apagar. */
export function searchBox(label, placeholder, onType) {
  const input = el('input', { type: 'search', placeholder, autocomplete: 'off', spellcheck: false, enterKeyHint: 'search', 'aria-label': label });
  const clear = el('button', { class: 'find__clear', type: 'button', 'aria-label': 'Apagar a busca', hidden: true, on: { click: () => { box.set(''); onType(''); input.focus(); } } }, icon('close'));
  const box = el('div', { class: 'find' }, icon('busca'), input, clear);
  box.input = input;
  box.set = (text) => { input.value = text; clear.hidden = !text; };
  input.addEventListener('input', () => { clear.hidden = !input.value; onType(input.value); });
  return box;
}

/** Resultado vazio: diz o que houve, por quê, e oferece o caminho de volta. */
export function nothing(box, { title, text, action = 'Limpar filtros', onClear }) {
  box.classList.add('nothing');
  box.replaceChildren(
    el('div', { class: 'nothing__face', 'aria-hidden': 'true' }, el('i'), el('i'), el('b')),
    el('div', {}, el('h3', {}, title), el('p', {}, text), el('button', { class: 'btn btn--quiet btn--small', type: 'button', on: { click: onClear } }, action)));
}

const waiting = new WeakMap();
/** Confirma no próprio botão: o rótulo vira "Copiado" por um instante e volta. A largura não muda. */
export function confirm(button, text = 'Copiado', seconds = 2.4) {
  const label = $('span:not(.sr)', button) ?? button, glyph = $('.ic', button);
  const before = waiting.get(button) ?? { text: label.textContent, glyph };
  clearTimeout(before.timer);
  button.style.minWidth = `${button.offsetWidth}px`;
  label.textContent = text;
  button.classList.add('is-ok');
  const ok = icon('ok');
  glyph?.replaceWith(ok);
  before.timer = setTimeout(() => {
    label.textContent = before.text;
    if (before.glyph) $('.ic', button)?.replaceWith(before.glyph);
    button.classList.remove('is-ok');
    button.style.minWidth = '';
    waiting.delete(button);
  }, seconds * 1000);
  waiting.set(button, before);
}
